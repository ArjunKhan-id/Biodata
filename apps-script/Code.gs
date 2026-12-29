/**
 * Hybrid portfolio Drive backend.
 * Script Properties:
 * ACCESS_PASSWORD, PRIVATE_PROFILE_FILE_ID, PRIVATE_CV_FILE_ID,
 * PUBLIC_PROJECTS_FOLDER_ID, PUBLIC_DOCUMENTATION_FOLDER_ID,
 * PUBLIC_ACHIEVEMENTS_FOLDER_ID, PRIVATE_DOCUMENTATION_FOLDER_ID.
 * Legacy fallback: DOCUMENTATION_FOLDER_ID.
 */
const SESSION_TTL_SECONDS = 20 * 60;
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 10 * 60;
const MAX_PUBLIC_FILES = 150;
const MAX_PRIVATE_FILE_BYTES = 8 * 1024 * 1024;

function doGet(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (params.action === "list") return publicDocumentationResponse_(params.callback || "");
  return HtmlService.createHtmlOutputFromFile("Login")
    .setTitle("Private Biodata Access")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function publicDocumentationResponse_(callback) {
  const result = listPublicDocumentation_();
  const safeCallback = /^[A-Za-z_$][0-9A-Za-z_$.]{0,100}$/.test(callback) ? callback : "";
  if (safeCallback) {
    return ContentService.createTextOutput(safeCallback + "(" + JSON.stringify(result) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function listPublicDocumentation_() {
  const props = PropertiesService.getScriptProperties();
  const sources = [
    { key: "PUBLIC_PROJECTS_FOLDER_ID", category: "Projek" },
    { key: "PUBLIC_DOCUMENTATION_FOLDER_ID", category: "Dokumentasi" },
    { key: "PUBLIC_ACHIEVEMENTS_FOLDER_ID", category: "Prestasi" }
  ];
  const files = [];
  const errors = [];

  sources.forEach(function(source) {
    const id = props.getProperty(source.key) ||
      (source.key === "PUBLIC_DOCUMENTATION_FOLDER_ID" ? props.getProperty("DOCUMENTATION_FOLDER_ID") : "");
    if (!id) {
      errors.push(source.category + " folder is not configured.");
      return;
    }
    let folder;
    try {
      folder = DriveApp.getFolderById(id);
    } catch (err) {
      errors.push(source.category + " folder could not be accessed.");
      return;
    }
    const iterator = folder.getFiles();
    while (iterator.hasNext() && files.length < MAX_PUBLIC_FILES) {
      const file = iterator.next();
      const mime = file.getMimeType();
      const isImage = mime.indexOf("image/") === 0;
      const isPdf = mime === "application/pdf";
      if (!isImage && !isPdf) continue;
      const access = file.getSharingAccess();
      if (access !== DriveApp.Access.ANYONE_WITH_LINK && access !== DriveApp.Access.ANYONE) continue;
      const fileId = file.getId();
      files.push({
        id: fileId,
        name: file.getName(),
        mimeType: mime,
        kind: isImage ? "image" : "pdf",
        description: file.getDescription() || "",
        category: source.category,
        updatedAt: file.getLastUpdated().toISOString(),
        thumbnailUrl: isImage ? "https://drive.google.com/thumbnail?id=" + encodeURIComponent(fileId) + "&sz=w1000" : "",
        previewUrl: isImage
          ? "https://drive.google.com/uc?export=view&id=" + encodeURIComponent(fileId)
          : "https://drive.google.com/file/d/" + encodeURIComponent(fileId) + "/preview",
        downloadUrl: "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(fileId)
      });
    }
  });

  files.sort(function(a, b) { return b.updatedAt.localeCompare(a.updatedAt); });
  return { ok: true, files: files, warnings: errors };
}

function verifyPassword(password, clientId) {
  if (typeof password !== "string" || !password ||
      typeof clientId !== "string" || !/^[a-zA-Z0-9_-]{20,80}$/.test(clientId)) {
    return { ok: false, message: "Invalid request. Please reload and try again." };
  }
  const cache = CacheService.getScriptCache();
  const key = "attempts:" + clientId;
  const attempts = Number(cache.get(key) || 0);
  if (attempts >= MAX_ATTEMPTS) {
    return { ok: false, message: "Too many attempts. Please wait 10 minutes before trying again." };
  }
  const stored = PropertiesService.getScriptProperties().getProperty("ACCESS_PASSWORD");
  if (!stored) return { ok: false, message: "The site owner has not configured the private password yet." };
  if (!constantTimeEquals_(password, stored)) {
    cache.put(key, String(attempts + 1), LOCKOUT_SECONDS);
    return { ok: false, message: "Password is incorrect. Please try again." };
  }
  cache.remove(key);
  const token = Utilities.getUuid() + Utilities.getUuid();
  cache.put("session:" + token, "valid", SESSION_TTL_SECONDS);
  return { ok: true, token: token, expiresIn: SESSION_TTL_SECONDS };
}

function validateSession_(token) {
  if (typeof token !== "string" || !/^[a-f0-9-]{60,80}$/i.test(token)) {
    throw new Error("Session is invalid. Please authenticate again.");
  }
  if (CacheService.getScriptCache().get("session:" + token) !== "valid") {
    throw new Error("Your session has expired. Please authenticate again.");
  }
}

function getPrivateData(token) {
  validateSession_(token);
  const id = PropertiesService.getScriptProperties().getProperty("PRIVATE_PROFILE_FILE_ID");
  if (!id) return { sections: [] };
  let data;
  try {
    data = JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString("UTF-8"));
  } catch (err) {
    throw new Error("The academic profile file could not be read. Check PRIVATE_PROFILE_FILE_ID and its JSON format.");
  }
  if (!data || !Array.isArray(data.sections)) {
    throw new Error("The academic profile JSON must contain a sections array.");
  }
  return data;
}

function getPrivateCv(token) {
  validateSession_(token);
  const id = PropertiesService.getScriptProperties().getProperty("PRIVATE_CV_FILE_ID");
  if (!id) return { ok: false, message: "CV PDF has not been configured in Google Drive." };
  const file = DriveApp.getFileById(id);
  const blob = file.getBlob();
  const bytes = blob.getBytes();
  if (bytes.length > MAX_PRIVATE_FILE_BYTES) {
    return { ok: false, message: "CV PDF is larger than 8 MB. Please upload a compressed PDF." };
  }
  if (blob.getContentType() !== "application/pdf") {
    return { ok: false, message: "The configured CV file must be a PDF." };
  }
  return { ok: true, name: file.getName(), mimeType: "application/pdf", base64: Utilities.base64Encode(bytes) };
}

function getPrivateDocumentation(token) {
  validateSession_(token);
  const folderId = PropertiesService.getScriptProperties().getProperty("PRIVATE_DOCUMENTATION_FOLDER_ID");
  if (!folderId) return { ok: true, files: [], message: "Private documentation folder is not configured." };
  let folder;
  try {
    folder = DriveApp.getFolderById(folderId);
  } catch (err) {
    throw new Error("Private documentation folder could not be accessed. Check PRIVATE_DOCUMENTATION_FOLDER_ID.");
  }
  const iterator = folder.getFiles();
  const files = [];
  while (iterator.hasNext() && files.length < 100) {
    const file = iterator.next();
    const mime = file.getMimeType();
    const isImage = mime.indexOf("image/") === 0;
    const isPdf = mime === "application/pdf";
    if (!isImage && !isPdf) continue;
    files.push({
      id: file.getId(),
      name: file.getName(),
      mimeType: mime,
      kind: isImage ? "image" : "pdf",
      description: file.getDescription() || "",
      updatedAt: file.getLastUpdated().toISOString(),
      size: file.getSize()
    });
  }
  files.sort(function(a, b) { return b.updatedAt.localeCompare(a.updatedAt); });
  return { ok: true, files: files };
}

function getPrivateDocumentationFile(token, fileId) {
  validateSession_(token);
  if (typeof fileId !== "string" || !/^[a-zA-Z0-9_-]{10,}$/.test(fileId)) {
    throw new Error("Invalid file identifier.");
  }
  const folderId = PropertiesService.getScriptProperties().getProperty("PRIVATE_DOCUMENTATION_FOLDER_ID");
  if (!folderId) throw new Error("Private documentation folder is not configured.");

  const file = DriveApp.getFileById(fileId);
  const parents = file.getParents();
  let belongsToFolder = false;
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) {
      belongsToFolder = true;
      break;
    }
  }
  if (!belongsToFolder) throw new Error("This file is not part of the private documentation folder.");

  const blob = file.getBlob();
  const bytes = blob.getBytes();
  if (bytes.length > MAX_PRIVATE_FILE_BYTES) {
    throw new Error("This file is larger than 8 MB and cannot be previewed here.");
  }
  const mime = blob.getContentType();
  if (mime.indexOf("image/") !== 0 && mime !== "application/pdf") {
    throw new Error("Only image and PDF files are supported.");
  }
  return {
    ok: true,
    name: file.getName(),
    mimeType: mime,
    base64: Utilities.base64Encode(bytes)
  };
}

function constantTimeEquals_(a, b) {
  const x = Utilities.newBlob(a).getBytes();
  const y = Utilities.newBlob(b).getBytes();
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) {
    diff |= (x[i % (x.length || 1)] || 0) ^ (y[i % (y.length || 1)] || 0);
  }
  return diff === 0;
}
