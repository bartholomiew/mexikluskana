/** @OnlyCurrentDoc */
/**
 * FIESTA MEXIKLUSKANA – Backend in Google Apps Script
 * Gehört in die Tabelle „Fiesta Mexikluskana – Gäste“: dort Erweiterungen → Apps Script öffnen.
 * Dank @OnlyCurrentDoc darf das Skript nur diese eine Tabelle lesen und schreiben.
 */

// ===== EINSTELLUNGEN =====
const CONFIG = {
  // SHA-256 des Gäste-Passworts (das Passwort selbst steht nicht im Code, weil das Repo öffentlich ist)
  PASSWORD_SHA256: '779e6e7db9ae70c23eb9629c7fcda2d2b464c6e6eb300e2bf9ffc6035e65d301',
  // Ziel pro Flasche (Name genau wie auf der Seite); Flaschen, die hier fehlen, haben das Ziel 1
  GOALS: { 'Tequila Blanco': 2, 'Cointreau': 1, 'Weißer Rum': 1, 'Whisky': 2 },
  PARTY_DATE: '2026-12-19T17:00',       // Datum und Uhrzeit (JJJJ-MM-TTTHH:MM)
  PLACE: ''                             // z. B. 'Bei Familie Kluska, München'
};

// Seite direkt aus Apps Script (nur wenn eine Datei "Index" im Projekt liegt)
function doGet() {
  try {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Fiesta Mexikluskana')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (e) {
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  }
}

// Schnittstelle für die Seite auf GitHub Pages
function doPost(e) {
  let out;
  try {
    out = api(JSON.parse(e.postData.contents));
  } catch (err) {
    out = { error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// Ein Einstieg für alle Aktionen der Seite
function api(req) {
  req = req || {};
  if (sha256_(String(req.pw || '')) !== CONFIG.PASSWORD_SHA256) throw new Error('BAD_PASSWORD');
  const name = norm_(req.name);
  if (!name) throw new Error('NO_NAME');
  if (req.action === 'state') return state_();

  const item = norm_(req.item).slice(0, 40);
  if (!item || item.length > 40 || /^[=+\-@]/.test(item)) throw new Error('BAD_ITEM');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (req.action === 'claim') {
      const sh = sheet_('Flaschen');
      const mine = rows_(sh).filter(r => same_(r[1], name));
      if (mine.some(r => r[2] === item)) return state_();
      if (mine.length >= 1) throw new Error('LIMIT');   // eine Flasche pro Gast bzw. Familie
      const goal = CONFIG.GOALS[item] || 1;
      if (rows_(sh).filter(r => r[2] === item).length >= goal) throw new Error('FULL');   // Flasche schon komplett
      sh.appendRow([new Date(), name, item]);
    } else if (req.action === 'unclaim') {
      removeOne_(sheet_('Flaschen'), name, item);
    } else if (req.action === 'drink') {
      let qty = req.qty;
      if (qty !== 'maybe') qty = Math.max(0, Math.min(99, parseInt(qty, 10) || 0));
      const sh = sheet_('Drinks');
      removeOne_(sh, name, item);
      if (qty) sh.appendRow([new Date(), name, item, qty === 'maybe' ? 'Lust drauf' : qty]);
    } else {
      throw new Error('BAD_ACTION');
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return state_();
}

// ===== Hilfsfunktionen =====
function state_() {
  const b = rows_(sheet_('Flaschen'));
  const d = rows_(sheet_('Drinks'));
  const out = { bottles: {}, drinks: {}, party: { date: CONFIG.PARTY_DATE, place: CONFIG.PLACE } };
  // Ziele aus CONFIG, dazu jede Flasche, die schon in der Tabelle steht (neue Flaschen brauchen kein neues Deployment)
  const keys = Object.keys(CONFIG.GOALS);
  b.forEach(r => { if (keys.indexOf(String(r[2])) < 0) keys.push(String(r[2])); });
  keys.forEach(k => {
    out.bottles[k] = { goal: CONFIG.GOALS[k] || 1, names: b.filter(r => r[2] === k).map(r => String(r[1])) };
  });
  d.forEach(r => {
    const k = String(r[2]);
    const q = r[3] === 'Lust drauf' ? 'maybe' : Number(r[3]) || 0;
    (out.drinks[k] = out.drinks[k] || []).push({ n: String(r[1]), q: q });
  });
  return out;
}

function sheet_(name) {
  const ss = SpreadsheetApp.getActive();   // nur diese eine Tabelle (@OnlyCurrentDoc)
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(name === 'Flaschen' ? ['Zeit', 'Name', 'Flasche'] : ['Zeit', 'Name', 'Drink', 'Menge']);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold');
  }
  return sh;
}

function rows_(sh) {
  const v = sh.getDataRange().getValues();
  v.shift();
  return v.filter(r => r[1] !== '');
}

function removeOne_(sh, name, item) {
  const v = sh.getDataRange().getValues();
  for (let i = v.length - 1; i >= 1; i--) {
    if (v[i][2] === item && same_(v[i][1], name)) { sh.deleteRow(i + 1); return true; }
  }
  return false;
}

function norm_(s) { return String(s || '').replace(/\s+/g, ' ').trim().replace(/^[=+\-@]+/, '').slice(0, 40); }
function same_(a, b) { return norm_(a).toLowerCase() === norm_(b).toLowerCase(); }

function sha256_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

// Zum Testen im Editor: gibt den aktuellen Stand aus
function test() {
  Logger.log(JSON.stringify(state_()));
}
