// Saves early-access sign-ups from the website form into this Google Sheet.
//
// Setup:
// 1. Create a Google Sheet. Choose Extensions > Apps Script, replace the code
//    there with this file, and save.
// 2. Choose Deploy > New deployment. Click the gear icon, pick "Web app", set
//    "Execute as" to Me and "Who has access" to Anyone, then Deploy. Approve
//    the permissions it asks for.
// 3. Copy the web app URL (ends in /exec) into data-endpoint on the form in
//    index.html.
// After editing this script, use Deploy > Manage deployments > Edit > New
// version, so the same URL keeps working.

const SHEET_NAME = 'Sign-ups';
const COLUMNS = [
  'email', 'name', 'role', 'role_other', 'field', 'field_other',
  'tools', 'tools_other', 'computer', 'pay', 'wish', 'source',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['time'].concat(COLUMNS));
      sheet.setFrozenRows(1);
    }
    const p = e.parameter || {};
    const row = COLUMNS.map((k) => clean(p[k]));
    sheet.appendRow([new Date()].concat(row));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// Caps length, and stops text that starts with = + - or @ from being run as a
// spreadsheet formula.
function clean(value) {
  const s = String(value || '').slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
