// The page's own source, kept before anything changes the page, for the offline copy (see 10-io.js):
// the whole app in one file. The session an offline copy carries is read here, and left out of the
// source, so that a copy of a copy carries only the session it is made with.

const SESSION_ID = 'causewaySession';
const [APP_SOURCE, CARRIED_SESSION] = (() => {
  const page = document.documentElement.cloneNode(true), carried = page.querySelector('#' + SESSION_ID);
  let session = null;
  try { session = carried && JSON.parse(carried.textContent); } catch {}
  // With the line break the copy put after it.
  if (carried?.nextSibling?.nodeType === Node.TEXT_NODE && carried.nextSibling.data === '\n') carried.nextSibling.remove();
  carried?.remove();
  return ['<!DOCTYPE html>\n' + page.outerHTML, session?.type === 'causeway-session' ? session : null];
})();
