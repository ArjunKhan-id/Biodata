/* Private biodata page. Public configuration only; never store passwords here. */
const PRIVATE_ACCESS_CONFIG={appsScriptUrl:"https://script.google.com/macros/s/AKfycby0IbUs_wRjpyOvWtIvt8s_vHrGgd-ctlA134YoDQK75mg0JcUDzcion0-fVgHCDRQNow/exec"};
const frame=document.getElementById("login-frame");
const setupNotice=document.getElementById("setup-notice");
const privateResult=document.getElementById("private-result");
const isConfigured=/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(?:\?.*)?$/.test(PRIVATE_ACCESS_CONFIG.appsScriptUrl);
let privateExpiryTimer=null,privateCvObjectUrl=null,privateDocumentObjectUrls=[];
if(!isConfigured){setupNotice.hidden=false;frame.hidden=true;}else{frame.src=PRIVATE_ACCESS_CONFIG.appsScriptUrl;}

function addPrivateRow(container,label,value){
 if(value===undefined||value===null||value==="")return;
 const row=document.createElement("div");row.className="private-row";
 const heading=document.createElement("div");heading.className="private-label";heading.textContent=label;
 const content=document.createElement("p");content.className="private-value";content.textContent=String(value);
 row.append(heading,content);container.appendChild(row);
}
function clearPrivateData(){
 if(privateExpiryTimer)clearTimeout(privateExpiryTimer);
 privateExpiryTimer=null;
 if(privateCvObjectUrl){URL.revokeObjectURL(privateCvObjectUrl);privateCvObjectUrl=null;}
 privateDocumentObjectUrls.forEach(url=>URL.revokeObjectURL(url));privateDocumentObjectUrls=[];
}
function makeFileUrl(base64,mimeType){
 const binary=atob(base64),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([bytes],{type:mimeType}));
 privateDocumentObjectUrls.push(url);return url;
}
function renderPrivateData(payload){
 clearPrivateData();frame.hidden=true;privateResult.hidden=false;privateResult.replaceChildren();
 const profile=payload&&payload.profile?payload.profile:payload;
 const cv=payload&&payload.cv?payload.cv:null;
 const docs=payload&&payload.docs&&Array.isArray(payload.docs.files)?payload.docs.files:[];
 const tabs=document.createElement("div");tabs.className="private-tabs";tabs.setAttribute("role","tablist");
 const panels={};
 const definitions=[["academic","Akademisi"],["cv","File CV"],["docs","Dokumentasi"]];
 definitions.forEach(([key,label],index)=>{
  const tab=document.createElement("button");tab.type="button";tab.className="private-tab"+(index===0?" is-active":"");
  tab.textContent=label;tab.setAttribute("role","tab");tab.setAttribute("aria-selected",String(index===0));
  const panel=document.createElement("section");panel.className="private-panel";panel.hidden=index!==0;panels[key]=panel;
  tab.addEventListener("click",()=>activateTab(key,index));
  tabs.appendChild(tab);
 });
 function activateTab(key,index){
  Object.keys(panels).forEach(name=>panels[name].hidden=name!==key);
  tabs.querySelectorAll(".private-tab").forEach((tab,i)=>{tab.classList.toggle("is-active",i===index);tab.setAttribute("aria-selected",String(i===index));});
 }
 const intro=document.createElement("p");intro.className="private-intro";intro.textContent="Academic profile";panels.academic.appendChild(intro);
 const sections=profile&&Array.isArray(profile.sections)?profile.sections:[];
 sections.forEach(section=>{
  const card=document.createElement("div");card.className="private-section";
  const h=document.createElement("h3");h.textContent=section.title||"Academic information";card.appendChild(h);
  if(section.fields&&typeof section.fields==="object")Object.entries(section.fields).forEach(([label,value])=>addPrivateRow(card,label,value));
  panels.academic.appendChild(card);
 });
 if(!sections.length){const p=document.createElement("p");p.textContent="Academic profile has not been configured in Google Drive yet.";panels.academic.appendChild(p);}
 const cvHeading=document.createElement("h3");cvHeading.textContent="Curriculum Vitae";panels.cv.appendChild(cvHeading);
 if(cv&&cv.base64&&cv.mimeType==="application/pdf"){
  const url=makeFileUrl(cv.base64,cv.mimeType);privateCvObjectUrl=url;
  const viewer=document.createElement("iframe");viewer.className="private-cv-viewer";viewer.src=url+"#toolbar=1&navpanes=0";viewer.title="CV PDF preview";panels.cv.appendChild(viewer);
  const actions=document.createElement("div");actions.className="private-cv-actions";
  const download=document.createElement("a");download.className="button button-primary";download.href=url;download.download=cv.name||"CV.pdf";download.textContent="Download CV";
  actions.appendChild(download);panels.cv.appendChild(actions);
 }else{const p=document.createElement("p");p.textContent=(cv&&cv.message)||"CV PDF has not been configured in Google Drive.";panels.cv.appendChild(p);}
 const docsIntro=document.createElement("p");docsIntro.className="private-intro";docsIntro.textContent="Dokumentasi privat yang tersimpan di Google Drive.";panels.docs.appendChild(docsIntro);
 if(!docs.length){const p=document.createElement("p");p.textContent=payload&&payload.docs&&payload.docs.message?payload.docs.message:"Belum ada dokumentasi privat yang dapat ditampilkan.";panels.docs.appendChild(p);}
 docs.forEach(file=>{
  const card=document.createElement("div");card.className="private-section";card.style.marginBottom="12px";
  const title=document.createElement("h3");title.textContent=file.name;
  const meta=document.createElement("p");meta.className="private-intro";meta.textContent=(file.kind==="pdf"?"PDF":"Gambar")+" · "+Math.max(1,Math.round((file.size||0)/1024))+" KB";
  const actions=document.createElement("div");actions.className="private-cv-actions";
  const previewButton=document.createElement("button");previewButton.type="button";previewButton.className="button button-ghost";previewButton.textContent="Preview";
  previewButton.addEventListener("click",()=>requestPrivateFile(file,card,previewButton));
  actions.appendChild(previewButton);card.append(title,meta,actions);panels.docs.appendChild(card);
 });
 [panels.academic,panels.cv,panels.docs].forEach((panel,index)=>{panel.id="private-panel-"+index;});
 tabs.querySelectorAll(".private-tab").forEach((tab,index)=>tab.setAttribute("aria-controls","private-panel-"+index));
 privateResult.append(tabs,panels.academic,panels.cv,panels.docs);
 privateExpiryTimer=setTimeout(()=>{
  clearPrivateData();privateResult.replaceChildren();frame.hidden=false;
  const notice=document.createElement("p");notice.className="setup-notice";notice.textContent="Sesi privat berakhir. Masukkan kata sandi kembali untuk melanjutkan.";
  privateResult.hidden=false;privateResult.appendChild(notice);
 },20*60*1000);
}
function requestPrivateFile(file,card,button){
 const requestId="private-doc-"+Date.now()+"-"+Math.random().toString(36).slice(2);
 button.disabled=true;button.textContent="Loading…";
 const handler=event=>{
  const data=event.data;
  if(!data||data.type!=="BIODATA_PRIVATE_FILE_RESULT"||data.requestId!==requestId)return;
  window.removeEventListener("message",handler);button.disabled=false;button.textContent="Preview";
  if(data.error){const error=document.createElement("p");error.textContent=data.error;card.appendChild(error);return;}
  if(!data.result||!data.result.base64)return;
  const result=data.result,url=makeFileUrl(result.base64,result.mimeType);
  const old=card.querySelector(".private-doc-preview");if(old)old.remove();
  const wrap=document.createElement("div");wrap.className="private-doc-preview";
  const viewer=document.createElement(result.mimeType==="application/pdf"?"iframe":"img");
  if(viewer.tagName==="IFRAME"){viewer.className="private-cv-viewer";viewer.src=url;viewer.title=result.name;}
  else{viewer.className="private-doc-image";viewer.src=url;viewer.alt=result.name;}
  const download=document.createElement("a");download.className="button button-primary";download.href=url;download.download=result.name;download.textContent="Download";
  wrap.append(viewer,download);card.appendChild(wrap);
 };
 window.addEventListener("message",handler);
 frame.contentWindow.postMessage({type:"BIODATA_GET_PRIVATE_FILE",requestId:requestId,fileId:file.id},"*");
}
window.addEventListener("message",event=>{
 const trustedOrigin=event.origin==="https://script.google.com"||event.origin.endsWith(".googleusercontent.com");
 if(!trustedOrigin||!event.data||typeof event.data!=="object")return;
 if(event.data.type==="BIODATA_AUTH_SUCCESS")renderPrivateData(event.data.payload);
});
