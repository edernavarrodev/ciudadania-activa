/**
 * Ciudadanía Activa — registro de inscripciones y panel de consulta (Google Apps Script)
 *
 * INSTALACIÓN (una sola vez):
 * 1. Entra a script.google.com con la cuenta dueña de la hoja > Nuevo proyecto
 *    (o, desde la hoja, Extensiones > Apps Script).
 * 2. Borra lo que haya y pega este archivo completo. Guarda.
 * 3. Implementar > Nueva implementación > ⚙ Tipo: Aplicación web.
 *      Ejecutar como: Yo   |   Quién tiene acceso: Cualquier usuario
 * 4. Autoriza los permisos y copia la URL que termina en /exec.
 * 5. Pega esa URL en config.js (ENDPOINT) del sitio web.
 *
 * CLAVES DEL PANEL (personas autorizadas a ver el listado):
 *   En la pestaña "Claves" de esta hoja (se puede editar desde la app del celular):
 *     Nombre | Clave | Activa      ej.  Coordinador Uribia | maicao-7Kq2-verde-91 | Sí
 *   Para quitarle el acceso a alguien, pon "No" en Activa o borra su fila.
 *
 * Si cambias este código: Implementar > Administrar implementaciones > ✏ > Versión: Nueva > Implementar.
 */
// ID de la hoja "Inscritos - Ciudadanía Activa". Permite usar este código también como proyecto independiente (script.google.com).
const SPREADSHEET_ID = '1mNMblyBWj0D-0uUgamTpFGfwFidycsaPxyh8nONzhus';
const SHEET_NAME = 'Inscripciones';
const HEADERS = ['Fecha registro', 'Nombres', 'Apellidos', 'Tipo doc', 'Documento', 'Celular', 'Correo',
  'Municipio', 'Barrio / comunidad', 'Categoría económica', 'Actividad', 'Participación', 'Autorización datos'];
const DOC_COL = 5;

function book_() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_() {
  const ss = book_();
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#13287a').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Recibe una inscripción desde el formulario del sitio. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_();
    const p = (e && e.parameter) || {};
    const doc = safe_(p.documento);
    if (!p.nombres || !doc || !p.autoriza) return out_({ ok: false, error: 'datos incompletos' });
    if (sh.getLastRow() > 1) {
      const docs = sh.getRange(2, DOC_COL, sh.getLastRow() - 1, 1).getValues().flat().map(String);
      if (docs.indexOf(doc) !== -1) return out_({ ok: false, duplicado: true });
    }
    sh.appendRow([new Date(), safe_(p.nombres), safe_(p.apellidos), safe_(p.tipo_doc), doc, safe_(p.celular),
      safe_(p.correo), safe_(p.municipio), safe_(p.barrio), safe_(p.categoria), safe_(p.actividad),
      safe_(p.participacion), safe_(p.autoriza)]);
    sh.getRange(sh.getLastRow(), DOC_COL).setNumberFormat('@');
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/** Panel: devuelve el listado solo si la clave es válida. */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.accion !== 'listado') return out_({ ok: true, servicio: 'Ciudadanía Activa' });
  const quien = autorizado_(String(p.clave || ''));
  if (!quien) { Utilities.sleep(1500); return out_({ ok: false, error: 'clave' }); }
  const sh = sheet_();
  const values = sh.getDataRange().getValues();
  const tz = Session.getScriptTimeZone();
  const rows = values.slice(1).map(r => r.map((v, i) =>
    i === 0 && v instanceof Date ? Utilities.formatDate(v, tz, 'yyyy-MM-dd HH:mm') : String(v)));
  return out_({ ok: true, quien: quien, columnas: HEADERS, filas: rows, generado: new Date().toISOString() });
}

function autorizado_(clave) {
  if (clave.length < 6) return null;
  // 1) Pestaña "Claves" de la hoja: columnas Nombre | Clave | Activa (Sí/No). Se puede editar desde la app del celular.
  const ks = book_().getSheetByName('Claves');
  if (ks && ks.getLastRow() > 1) {
    const rows = ks.getRange(2, 1, ks.getLastRow() - 1, 3).getValues();
    for (const r of rows) {
      const activa = String(r[2]).trim().toLowerCase();
      if (String(r[1]).trim() === clave && activa !== 'no') return String(r[0]).trim() || 'Autorizado';
    }
  }
  // 2) Alternativa: propiedades del script llamadas CLAVE_Nombre
  const props = PropertiesService.getScriptProperties().getProperties();
  for (const k in props) {
    if (k.indexOf('CLAVE_') === 0 && props[k] === clave) return k.slice(6).replace(/_/g, ' ');
  }
  return null;
}

// Evita que un texto se interprete como fórmula en la hoja
function safe_(v) {
  const s = String(v || '').trim().slice(0, 200);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
