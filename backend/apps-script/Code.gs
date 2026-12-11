/**
 * API de Rutas T5105.
 * Configurar SHEET_ID en Propiedades del proyecto de Apps Script.
 * Los nombres/direcciones/coordenadas reales viven solamente en Google Sheets.
 */
const CONFIG = {
  SHEET_ID_PROPERTY: "T5105_SHEET_ID",
  SHEET_NAME: "Hoja1"
};
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "health";
  let result;
  try {
    if (action === "health") result = { ok:true, service:"Rutas T5105 API" };
    else if (action === "customers") result = { ok:true, customers:getCustomers_(e.parameter.day || "") };
    else throw new Error("Acción GET no reconocida.");
  } catch (err) { result = { ok:false, error:String(err.message || err) }; }
  const json = JSON.stringify(result);
  const callback = e && e.parameter && e.parameter.callback;
  if (callback && /^[\w.$]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
function getCustomers_(day) {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(CONFIG.SHEET_ID_PROPERTY));
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) throw new Error("No existe la pestaña " + CONFIG.SHEET_NAME);
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  const idx = name => headers.indexOf(name);
  const dayCol = idx(day);
  ["CLIENTE","NOMBRE1","LATITUD","LONGITUD"].forEach(h=>{if(idx(h)<0)throw new Error("Falta columna "+h);});
  if (day && dayCol < 0) throw new Error("Día no reconocido: "+day);
  return values.slice(1).filter(r=>!day || Number(r[dayCol])>0).map(r=>({
    id:String(r[idx("CLIENTE")]), name:String(r[idx("NOMBRE1")]),
    lat:Number(r[idx("LATITUD")]), lng:Number(r[idx("LONGITUD")])
  })).filter(c=>c.id && Number.isFinite(c.lat) && Number.isFinite(c.lng));
}
function doPost(e) {
  // Los registros de recorrido se habilitarán después de definir autenticación y permisos.
  return ContentService.createTextOutput(JSON.stringify({
    ok:false, error:"Registro de recorridos aún no habilitado; falta configurar autenticación."
  })).setMimeType(ContentService.MimeType.JSON);
}
