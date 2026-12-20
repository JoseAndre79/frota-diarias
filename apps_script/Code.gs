function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("Pedido vazio.");
    }

    const payload = JSON.parse(e.postData.contents);
    const expectedToken = PropertiesService.getScriptProperties().getProperty("FROTA_API_TOKEN");
    if (!expectedToken || typeof payload.token !== "string" || payload.token !== expectedToken) {
      throw new Error("Não autorizado.");
    }

    const env = String(payload.env || "").toLowerCase();
    const prefixes = { demo: "demo_", homolog: "hml_", prod: "prod_" };
    if (!Object.prototype.hasOwnProperty.call(prefixes, env) || payload.prefix !== prefixes[env]) {
      throw new Error("Ambiente ou prefixo inválido.");
    }

    const type = String(payload.type || "").toUpperCase();
    if (type !== "TURNO" && type !== "COMBUSTÍVEL") {
      throw new Error("Tipo inválido.");
    }

    const date = String(payload.date || "");
    const value = Number(payload.value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(value)) {
      throw new Error("Data ou valor inválido.");
    }

    const sheetName = prefixes[env] + (type === "COMBUSTÍVEL" ? "Combustivel" : "Ponto");
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = spreadsheet.getSheetByName(sheetName);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(sheetName);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["timestamp", "env", "type", "user", "name", "date", "details", "value"]);
    }

    sheet.appendRow([
      new Date().toISOString(),
      env,
      type,
      safeCellValue(payload.user),
      safeCellValue(payload.name),
      date,
      safeCellValue(payload.details),
      value
    ]);

    return jsonResponse({ ok: true, sheet: sheetName });
  } catch (error) {
    return jsonResponse({ ok: false, error: error.message });
  }
}

function safeCellValue(value) {
  const text = String(value == null ? "" : value).slice(0, 500);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
