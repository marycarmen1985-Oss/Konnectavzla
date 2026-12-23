const SPREADSHEET_ID = "PEGA_AQUI_EL_ID_DE_TU_GOOGLE_SHEET";
const SHEET_NAME = "Diagnosticos";
const NOTIFY_EMAIL = "konnectavzla@gmail.com";

function doPost(e) {
  try {
    const rawData = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(rawData);

    // Honeypot anti-spam
    if (data.website_url) {
      return ContentService.createTextOutput(JSON.stringify({ ok: true, skipped: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        "Fecha",
        "Origen",
        "Nombre",
        "Negocio",
        "Correo",
        "WhatsApp",
        "Ciudad",
        "Alcance",
        "Cuello de botella",
        "Volumen",
        "Presupuesto",
        "Proceso actual",
        "Urgencia",
        "Canal preferido"
      ]);
    }

    sheet.appendRow([
      new Date(),
      data.origen || "solicitar_diagnostico",
      data.nombre || "",
      data.negocio || "",
      data.correo || "",
      data.whatsapp || "",
      data.ciudad || "",
      data.alcance || "",
      data.cuello_botella || "",
      data.volumen || "",
      data.presupuesto || "",
      data.proceso || "",
      data.urgencia || "",
      data.canal || ""
    ]);

    const subject = `[Konnecta AI] Nuevo Diagnóstico — ${data.negocio || data.nombre || "Prospecto"}`;
    const body = [
      "Se recibió una nueva solicitud de diagnóstico desde Konnecta.ai:",
      "",
      `Nombre: ${data.nombre || "-"}`,
      `Negocio/Clínica/Cooperativa: ${data.negocio || "-"}`,
      `Correo: ${data.correo || "-"}`,
      `WhatsApp: ${data.whatsapp || "-"}`,
      `Ciudad/Estado: ${data.ciudad || "-"}`,
      `Alcance: ${data.alcance || "-"}`,
      `Cuello de botella: ${data.cuello_botella || "-"}`,
      `Volumen: ${data.volumen || "-"}`,
      `Presupuesto estimado: ${data.presupuesto || "-"}`,
      `Urgencia: ${data.urgencia || "-"}`,
      `Canal preferido: ${data.canal || "-"}`,
      "",
      "Proceso actual:",
      data.proceso || "-"
    ].join("\n");

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: subject,
      body: body,
      replyTo: data.correo || NOTIFY_EMAIL
    });

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
