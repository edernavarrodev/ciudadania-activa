/**
 * Ciudadanía Activa — receptor de inscripciones (Google Apps Script)
 *
 * PASOS:
 * 1. Crea una Hoja de cálculo de Google (ej. "Inscripciones Ciudadanía Activa").
 * 2. Menú Extensiones > Apps Script. Borra el contenido y pega este archivo. Guarda.
 * 3. Implementar > Nueva implementación > Tipo: Aplicación web.
 *      Ejecutar como: Yo   |   Quién tiene acceso: Cualquier usuario
 * 4. Autoriza los permisos y copia la URL que termina en /exec.
 * 5. En index.html, pega esa URL en CONFIG.ENDPOINT.
 * Cada inscripción llega como una fila nueva en la pestaña "Inscripciones".
 */
const SHEET_NAME = 'Inscripciones';
const HEADERS = ['Fecha registro', 'Nombres', 'Apellidos', 'Tipo doc', 'Documento', 'Celular',
  'Correo', 'Municipio', 'Barrio / comunidad', 'Ocupación', 'Participación', 'Autorización datos'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#00843d').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    }
    const p = (e && e.parameter) || {};
    const doc = safe(p.documento);
    if (!p.nombres || !doc || !p.autoriza) return out({ ok: false, error: 'datos incompletos' });

    // Evita inscripciones duplicadas por número de documento
    if (sh.getLastRow() > 1) {
      const docs = sh.getRange(2, 5, sh.getLastRow() - 1, 1).getValues().flat().map(String);
      if (docs.indexOf(doc) !== -1) return out({ ok: false, duplicado: true });
    }
    sh.appendRow([new Date(), safe(p.nombres), safe(p.apellidos), safe(p.tipo_doc), doc, safe(p.celular),
      safe(p.correo), safe(p.municipio), safe(p.barrio), safe(p.sector), safe(p.participacion), safe(p.autoriza)]);
    sh.getRange(sh.getLastRow(), 5).setNumberFormat('@');
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Evita que un texto se interprete como fórmula en la hoja
function safe(v) {
  const s = String(v || '').trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
