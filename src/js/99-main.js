// Startup: restore the autosaved RCA after a crash or a closed tab, or start a new one. An offline
// copy opens with the RCA and DFMEA it carries, unless this browser has newer work on the same one.

// Whether to open what an offline copy carries, rather than this browser's autosave: when there is no
// autosave, when the copy is newer than the autosave of the same RCA or DFMEA, or when the autosave is
// of another one, saved to its file. 'ask' when the autosave is of another one with unsaved changes.
function carriedChoice(saved, carried) {
  if (!carried?.id) return false;
  if (!saved?.id) return true;
  if (saved.id === carried.id) return !(saved.at > CARRIED_SESSION.exportedAt);
  return saved.dirty ? 'ask' : true;
}
const startChoices = {};
(() => {
  let saved = null;
  // The autosave of the tool's earlier name is taken over once, then removed.
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY)); localStorage.removeItem(LEGACY_STORAGE_KEY); } catch {}
  const carried = CARRIED_SESSION?.rca;
  startChoices.rca = carriedChoice(saved?.rca && {id: saved.rca.id, at: saved.savedAt, dirty: saved.dirty}, carried);
  if (startChoices.rca === true) {
    try { replaceState(normalizeProject(carried)); return; } catch { startChoices.rca = false; }
  }
  if (saved?.rca) {
    try {
      replaceState(normalizeProject(saved.rca), {saved: !saved.dirty});
      if (saved.dirty) setStatus('Recovered unsaved changes from ' + new Date(saved.savedAt).toLocaleString());
      return;
    } catch {}
  }
  replaceState(blankState());
})();
startDfmea();
// An offline copy: its module is shown, and where this browser holds another RCA or DFMEA with unsaved
// changes, it asks before replacing it.
if (CARRIED_SESSION) {
  const opened = startChoices.rca === true || startChoices.dfmea === true;
  // The module it was made from, if what it carries for that module was opened; otherwise the other.
  const module = CARRIED_SESSION.module === 'dfmea' ? 'dfmea' : 'rca', other = module === 'dfmea' ? 'rca' : 'dfmea';
  if (opened) setModule(startChoices[module] === true ? module : other);
  const ask = ['rca', 'dfmea'].filter(k => startChoices[k] === 'ask');
  const what = k => k === 'rca' ? `the RCA “${escapeHtml(CARRIED_SESSION.rca.problem?.primaryEffectId && CARRIED_SESSION.rca.nodes?.find(n => n.id === CARRIED_SESSION.rca.problem.primaryEffectId)?.title || 'Untitled')}”`
    : `the DFMEA “${escapeHtml(CARRIED_SESSION.dfmea.root?.title || 'Untitled DFMEA')}”`;
  if (ask.length) openDialog(`<h2>Open what this offline copy carries?</h2>
    <p>This copy carries ${ask.map(what).join(' and ')}. This browser holds ${ask.length > 1 ? 'another RCA and DFMEA' : `another ${ask[0] === 'rca' ? 'RCA' : 'DFMEA'}`} with unsaved changes, which would be lost.</p>
    <div class="dialog-foot"><button class="button" data-choice="">Keep mine</button><button class="button primary" data-choice="open" autofocus>Open the copy's</button></div>`, () => {
    if (ask.includes('rca')) replaceState(normalizeProject(CARRIED_SESSION.rca));
    if (ask.includes('dfmea')) replaceDfmea(normalizeDfmea(CARRIED_SESSION.dfmea));
    setModule(ask.includes('rca') ? 'rca' : 'dfmea');
    setStatus('Opened what the offline copy carries');
  });
  else if (opened) setStatus('Opened the offline copy');
}
