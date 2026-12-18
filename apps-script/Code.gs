/**
 * Escaquer · sincronització amb Google Sheets
 * Enganxa aquest codi en Extensions > Apps Script del full de càlcul.
 * Canvia la CLAU per una paraula teua i posa la mateixa a l'app (Configuració).
 */
const CLAU = 'canvia-aquesta-clau';
// Si el script no està dins del full, posa ací l'identificador del full de càlcul:
const ID_FULL = '';
const FULL = 'Dades';
const CAPS = ['id', 'llista', 'tipus', 'títol', 'nota', 'data', 'temporades', 'persona', 'on', 'amb qui', 'comentari', 'afegit', 'eliminat', 'updatedAt', 'serverTime', 'json'];

function doGet() {
  return json_({ ok: true, app: 'escaquer' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.key !== CLAU) return json_({ ok: false, error: 'Clau incorrecta' });
    const sh = full_();
    const now = Date.now();
    const data = sh.getDataRange().getValues();
    const rowById = {};
    for (let r = 1; r < data.length; r++) rowById[data[r][0]] = r + 1;

    (body.changes || []).forEach(function (it) {
      if (!it || !it.id) return;
      const row = rowById[it.id];
      if (row) {
        const prev = Number(sh.getRange(row, 14).getValue()) || 0;
        if ((it.updatedAt || 0) < prev) return; // ja hi ha una versió més nova
        sh.getRange(row, 1, 1, CAPS.length).setValues([fila_(it, now)]);
      } else {
        sh.appendRow(fila_(it, now));
        rowById[it.id] = sh.getLastRow();
      }
    });

    const since = Number(body.since) || 0;
    const all = sh.getDataRange().getValues();
    const out = [];
    for (let r = 1; r < all.length; r++) {
      if (Number(all[r][14]) > since) {
        try { out.push(JSON.parse(all[r][15])); } catch (err) {}
      }
    }
    return json_({ ok: true, now: now, items: out });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function fila_(it, now) {
  const t = function (v) { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; };
  return [
    t(it.id), t(it.list), t(it.type), t(it.title), it.rating || '', t(it.date),
    (it.seasons || []).map(function (n) { return 'T' + n; }).join(', '),
    t(it.person), t(it.where), t(it.withWho), t(it.comment), t(it.addedAt),
    it.deleted ? 'sí' : '', it.updatedAt || now, now, JSON.stringify(it)
  ];
}

function full_() {
  const ss = ID_FULL ? SpreadsheetApp.openById(ID_FULL) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(FULL);
  if (!sh) {
    sh = ss.insertSheet(FULL);
    sh.appendRow(CAPS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, CAPS.length).setFontWeight('bold');
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
