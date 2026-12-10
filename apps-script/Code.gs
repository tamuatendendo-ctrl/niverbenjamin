/**
 * Confirmações de presença - Aniversário do Benjamin
 * Vincule este projeto Apps Script a uma planilha Google Sheets.
 * A primeira execução de setupRsvpSheet() cria a aba e os cabeçalhos.
 */
function setupRsvpSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Abra o Apps Script a partir de uma planilha Google Sheets.');
  let sheet = ss.getSheetByName('Confirmacoes');
  if (!sheet) sheet = ss.insertSheet('Confirmacoes');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Data/Hora', 'Nome', 'Adultos', 'Crianças', 'Total de pessoas']);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
    sheet.autoResizeColumns(1, 5);
  }
  return ss.getUrl();
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    const name = String(data.name || '').trim().slice(0, 100);
    const adults = Number(data.adults);
    const children = Number(data.children);
    if (!name || !Number.isInteger(adults) || !Number.isInteger(children) ||
        adults < 0 || children < 0 || adults + children < 1 ||
        adults > 30 || children > 30) {
      throw new Error('Dados inválidos.');
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Confirmacoes') || ss.insertSheet('Confirmacoes');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Data/Hora', 'Nome', 'Adultos', 'Crianças', 'Total de pessoas']);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), name, adults, children, adults + children]);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
