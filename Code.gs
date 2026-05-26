// ============================================================
// TALLER INDUCCIÓN IA RELIX WATER - Google Apps Script
// ============================================================
// INSTRUCCIONES:
// 1. Crea un proyecto en Google Apps Script (script.google.com)
// 2. Pega este código en Code.gs
// 3. Crea un archivo HTML llamado exactamente "index" y pega el index.html
// 4. Deploy → New deployment → Tipo: "Web app"
//    · Execute as: "Me"
//    · Who has access: "Anyone within RELIX Water"   ← IMPORTANTE
//      (esto permite capturar automáticamente el correo del usuario)
// 5. Comparte la URL terminada en /exec con tus colaboradores
// ============================================================

// ID de la hoja de cálculo (se guarda automáticamente la primera vez)
var SPREADSHEET_ID = PropertiesService.getScriptProperties().getProperty('SHEET_ID') || '';

// Correo donde quieres recibir las notificaciones de cada respuesta
var NOTIFICACION_EMAIL = 'jesus.gonzalez@relixwater.com';

// ============================================================
// doGet() - SIRVE LA PÁGINA WEB COMPLETA
// ============================================================
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('RELIX Water · Inducción a la Inteligencia Artificial')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

// ============================================================
// guardarEncuesta() - LLAMADA DESDE EL HTML (google.script.run)
// Captura automáticamente el correo de quien envía la encuesta.
// ============================================================
function guardarEncuesta(estrellas, claridad, herramienta, duracion, preparado, comentario) {
  try {
    // 1) Capturar el correo del usuario que está respondiendo
    var emailUsuario = '';
    try {
      emailUsuario = Session.getActiveUser().getEmail() || '';
    } catch (e) {
      emailUsuario = '';
    }
    if (!emailUsuario) emailUsuario = 'Anónimo';

    // 2) Abrir (o crear) la hoja de cálculo
    var ss;
    if (SPREADSHEET_ID) {
      ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    } else {
      ss = SpreadsheetApp.create('Respuestas Taller IA RELIX');
      SPREADSHEET_ID = ss.getId();
      PropertiesService.getScriptProperties().setProperty('SHEET_ID', SPREADSHEET_ID);
    }

    var sheet = ss.getActiveSheet();

    // 3) Si la hoja está vacía, escribir encabezados
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp',
        'Email',
        'Estrellas',
        'Claridad',
        'Herramienta',
        'Duracion',
        'Preparado',
        'Comentario'
      ]);
    }

    // 4) Agregar la respuesta como nueva fila
    sheet.appendRow([
      new Date(),
      emailUsuario,
      estrellas,
      claridad,
      herramienta,
      duracion,
      preparado,
      comentario
    ]);

    // 5) Notificación por correo al equipo
    try {
      var asunto = 'Nueva respuesta - Taller IA RELIX · ' + emailUsuario;
      var cuerpo = 'Se ha recibido una nueva respuesta de la encuesta del Taller de IA:\n\n' +
                   '👤 De: ' + emailUsuario + '\n' +
                   '⭐ Calificación: ' + estrellas + ' estrellas\n' +
                   '📚 Claridad: ' + claridad + '\n' +
                   '🛠️ Herramienta favorita: ' + herramienta + '\n' +
                   '⏱ Duración: ' + duracion + '\n' +
                   '💪 Preparado: ' + preparado + '\n' +
                   '💡 Comentario: ' + (comentario || '(sin comentario)') + '\n\n' +
                   '📊 Ver respuestas en: https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID;

      MailApp.sendEmail(NOTIFICACION_EMAIL, asunto, cuerpo);
    } catch (mailError) {
      console.log('Error al enviar correo (no crítico): ' + mailError.toString());
    }

    return { success: true, message: 'Respuesta guardada correctamente', email: emailUsuario };

  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

// ============================================================
// doPost() - RECIBE DATOS VÍA POST (para compatibilidad)
// ============================================================
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var resultado = guardarEncuesta(
      data.estrellas || 0,
      data.claridad || '',
      data.herramienta || '',
      data.duracion || '',
      data.preparado || '',
      data.comentario || ''
    );

    return ContentService
      .createTextOutput(JSON.stringify(resultado))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
