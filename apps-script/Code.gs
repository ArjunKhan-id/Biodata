/**
 * Private biodata backend. Store secrets only in Apps Script Script Properties:
 * ACCESS_PASSWORD and PRIVATE_BIODATA_JSON. Never commit either value to GitHub.
 * Deploy as Web App: Execute as Me; access: Anyone.
 */
const SESSION_TTL_SECONDS=20*60,MAX_ATTEMPTS=5,LOCKOUT_SECONDS=10*60;
function doGet(){return HtmlService.createHtmlOutputFromFile("Login").setTitle("Private Biodata Access").setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);}
function verifyPassword(password,clientId){
  if(typeof password!=="string"||!password||typeof clientId!=="string"||!/^[a-zA-Z0-9_-]{20,80}$/.test(clientId))return{ok:false,message:"Invalid request. Please reload and try again."};
  const cache=CacheService.getScriptCache(),key="attempts:"+clientId,attempts=Number(cache.get(key)||0);
  if(attempts>=MAX_ATTEMPTS)return{ok:false,message:"Too many attempts. Please wait 10 minutes before trying again."};
  const stored=PropertiesService.getScriptProperties().getProperty("ACCESS_PASSWORD");
  if(!stored)return{ok:false,message:"The site owner has not configured the private password yet."};
  if(!constantTimeEquals_(password,stored)){cache.put(key,String(attempts+1),LOCKOUT_SECONDS);return{ok:false,message:"Password is incorrect. Please try again."};}
  cache.remove(key);const token=Utilities.getUuid()+Utilities.getUuid();cache.put("session:"+token,"valid",SESSION_TTL_SECONDS);return{ok:true,token:token,expiresIn:SESSION_TTL_SECONDS};
}
function getPrivateData(token){
  if(typeof token!=="string"||!/^[a-f0-9-]{60,80}$/i.test(token))throw new Error("Session is invalid. Please authenticate again.");
  const cache=CacheService.getScriptCache();if(cache.get("session:"+token)!=="valid")throw new Error("Your session has expired. Please authenticate again.");
  const raw=PropertiesService.getScriptProperties().getProperty("PRIVATE_BIODATA_JSON");if(!raw)return{sections:[]};
  let data;try{data=JSON.parse(raw);}catch(e){throw new Error("Private biodata configuration is not valid JSON.");}
  if(!data||!Array.isArray(data.sections))throw new Error("Private biodata must contain a sections array.");return data;
}
function constantTimeEquals_(a,b){const x=Utilities.newBlob(a).getBytes(),y=Utilities.newBlob(b).getBytes();let diff=x.length^y.length;const n=Math.max(x.length,y.length);for(let i=0;i<n;i++)diff|=(x[i%(x.length||1)]||0)^(y[i%(y.length||1)]||0);return diff===0;}
