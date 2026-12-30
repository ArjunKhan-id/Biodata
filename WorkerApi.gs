/**
 * Tambahan untuk Code.gs lama.
 * Jangan hapus doGet atau fungsi autentikasi/Drive yang sudah ada.
 * Tambahkan Script Property: WORKER_API_KEY.
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return workerJson_({ok:false,error:"Request kosong."});
    }
    const request = JSON.parse(e.postData.contents);
    const expectedKey = PropertiesService.getScriptProperties()
      .getProperty("WORKER_API_KEY");

    if (!expectedKey || !request.apiKey ||
        !constantTimeEquals_(expectedKey, request.apiKey)) {
      return workerJson_({ok:false,error:"Akses ditolak."});
    }

    const payload = request.payload || {};
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return workerJson_({ok:false,error:"Payload tidak valid."});
    }

    let data;
    switch (request.action) {
      case "verifyPassword":
        data = verifyPassword(payload.password, payload.clientId);
        break;
      case "getPrivateData":
        data = getPrivateData(payload.token);
        break;
      case "getPrivateCv":
        data = getPrivateCv(payload.token);
        break;
      case "getPrivateDocumentation":
        data = getPrivateDocumentation(payload.token);
        break;
      case "getPrivateDocumentationFile":
        data = getPrivateDocumentationFile(payload.token, payload.fileId);
        break;
      default:
        return workerJson_({ok:false,error:"Action tidak dikenal."});
    }
    return workerJson_({ok:true,data:data});
  } catch (error) {
    console.error("Worker API error:", error);
    return workerJson_({ok:false,error:"Kesalahan backend."});
  }
}
function workerJson_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}