/**
 * Private biodata backend. Store secrets only in Apps Script Script Properties:
 * ACCESS_PASSWORD, PRIVATE_PROFILE_FILE_ID and PRIVATE_CV_FILE_ID. Never commit secrets to GitHub.
 * Deploy as Web App: Execute as Me; access: Anyone.
 */
const SESSION_TTL_SECONDS=20*60,MAX_ATTEMPTS=5,LOCKOUT_SECONDS=10*60;
function doGet(e){
  const params=e&&e.parameter?e.parameter:{};
  if(params.action==="list")return publicDocumentationResponse_(params.callback||"");
  return HtmlService.createHtmlOutputFromFile("Login").setTitle("Private Biodata Access").setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function publicDocumentationResponse_(callback){
  const result=listPublicDocumentation_();
  const safeCallback=/^[A-Za-z_$][0-9A-Za-z_$\.]{0,100}$/.test(callback)?callback:"";
  if(safeCallback)return ContentService.createTextOutput(safeCallback+"("+JSON.stringify(result)+");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
function listPublicDocumentation_(){
  const folderId=PropertiesService.getScriptProperties().getProperty("DOCUMENTATION_FOLDER_ID");
  if(!folderId)return{ok:false,message:"Documentation folder is not configured.",files:[]};
  let folder;try{folder=DriveApp.getFolderById(folderId);}catch(err){return{ok:false,message:"The documentation folder could not be accessed.",files:[]};}
  const iterator=folder.getFiles(),files=[];
  while(iterator.hasNext()&&files.length<100){
    const file=iterator.next(),mime=file.getMimeType(),isImage=mime.indexOf("image/")===0,isPdf=mime==="application/pdf";
    if(!isImage&&!isPdf)continue;
    const access=file.getSharingAccess();
    if(access!==DriveApp.Access.ANYONE_WITH_LINK&&access!==DriveApp.Access.ANYONE)continue;
    const id=file.getId(),name=file.getName();
    files.push({
      id:id,name:name,mimeType:mime,kind:isImage?"image":"pdf",
      description:file.getDescription()||"",category:isImage?"Photo":"PDF",
      updatedAt:file.getLastUpdated().toISOString(),
      thumbnailUrl:isImage?"https://drive.google.com/thumbnail?id="+encodeURIComponent(id)+"&sz=w1000":"",
      previewUrl:isImage?"https://drive.google.com/uc?export=view&id="+encodeURIComponent(id):"https://drive.google.com/file/d/"+encodeURIComponent(id)+"/preview",
      downloadUrl:"https://drive.google.com/uc?export=download&id="+encodeURIComponent(id)
    });
  }
  files.sort(function(a,b){return b.updatedAt.localeCompare(a.updatedAt);});
  return{ok:true,files:files};
}
function verifyPassword(password,clientId){
  if(typeof password!=="string"||!password||typeof clientId!=="string"||!/^[a-zA-Z0-9_-]{20,80}$/.test(clientId))return{ok:false,message:"Invalid request. Please reload and try again."};
  const cache=CacheService.getScriptCache(),key="attempts:"+clientId,attempts=Number(cache.get(key)||0);
  if(attempts>=MAX_ATTEMPTS)return{ok:false,message:"Too many attempts. Please wait 10 minutes before trying again."};
  const stored=PropertiesService.getScriptProperties().getProperty("ACCESS_PASSWORD");
  if(!stored)return{ok:false,message:"The site owner has not configured the private password yet."};
  if(!constantTimeEquals_(password,stored)){cache.put(key,String(attempts+1),LOCKOUT_SECONDS);return{ok:false,message:"Password is incorrect. Please try again."};}
  cache.remove(key);const token=Utilities.getUuid()+Utilities.getUuid();cache.put("session:"+token,"valid",SESSION_TTL_SECONDS);return{ok:true,token:token,expiresIn:SESSION_TTL_SECONDS};
}
function validateSession_(token){
  if(typeof token!=="string"||!/^[a-f0-9-]{60,80}$/i.test(token))throw new Error("Session is invalid. Please authenticate again.");
  if(CacheService.getScriptCache().get("session:"+token)!=="valid")throw new Error("Your session has expired. Please authenticate again.");
}
function getPrivateData(token){
  validateSession_(token);
  const id=PropertiesService.getScriptProperties().getProperty("PRIVATE_PROFILE_FILE_ID");
  if(!id)return{sections:[]};
  let data;try{data=JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString("UTF-8"));}catch(e){throw new Error("The academic profile file could not be read. Check PRIVATE_PROFILE_FILE_ID and its JSON format.");}
  if(!data||!Array.isArray(data.sections))throw new Error("The academic profile JSON must contain a sections array.");
  return data;
}
function getPrivateCv(token){
  validateSession_(token);
  const id=PropertiesService.getScriptProperties().getProperty("PRIVATE_CV_FILE_ID");
  if(!id)return{ok:false,message:"CV PDF has not been configured in Google Drive."};
  const file=DriveApp.getFileById(id),blob=file.getBlob(),bytes=blob.getBytes();
  if(bytes.length>8*1024*1024)return{ok:false,message:"CV PDF is larger than 8 MB. Please upload a compressed PDF."};
  if(blob.getContentType()!=="application/pdf")return{ok:false,message:"The configured CV file must be a PDF."};
  return{ok:true,name:file.getName(),mimeType:"application/pdf",base64:Utilities.base64Encode(bytes)};
}
function constantTimeEquals_(a,b){const x=Utilities.newBlob(a).getBytes(),y=Utilities.newBlob(b).getBytes();let diff=x.length^y.length;const n=Math.max(x.length,y.length);for(let i=0;i<n;i++)diff|=(x[i%(x.length||1)]||0)^(y[i%(y.length||1)]||0);return diff===0;}
