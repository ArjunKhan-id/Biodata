/* Private biodata page. Public configuration only; never store passwords here. */
const PRIVATE_ACCESS_CONFIG={appsScriptUrl:"https://script.google.com/macros/s/AKfycby0IbUs_wRjpyOvWtIvt8s_vHrGgd-ctlA134YoDQK75mg0JcUDzcion0-fVgHCDRQNow/exec"};
const frame=document.getElementById("login-frame");
const setupNotice=document.getElementById("setup-notice");
const privateResult=document.getElementById("private-result");
const isConfigured=/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(?:\?.*)?$/.test(PRIVATE_ACCESS_CONFIG.appsScriptUrl);
let privateExpiryTimer=null,privateCvObjectUrl=null;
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
}
function renderPrivateData(payload){
 frame.hidden=true;privateResult.hidden=false;privateResult.replaceChildren();
 const profile=payload&&payload.profile?payload.profile:payload;
 const cv=payload&&payload.cv?payload.cv:null;
 const tabs=document.createElement("div");tabs.className="private-tabs";tabs.setAttribute("role","tablist");
 const academicTab=document.createElement("button");academicTab.type="button";academicTab.className="private-tab is-active";academicTab.textContent="Akademisi";academicTab.setAttribute("role","tab");academicTab.setAttribute("aria-selected","true");
 const cvTab=document.createElement("button");cvTab.type="button";cvTab.className="private-tab";cvTab.textContent="File CV";cvTab.setAttribute("role","tab");cvTab.setAttribute("aria-selected","false");
 const academicPanel=document.createElement("section");academicPanel.className="private-panel";
 const cvPanel=document.createElement("section");cvPanel.className="private-panel";cvPanel.hidden=true;
 const intro=document.createElement("p");intro.className="private-intro";intro.textContent="Academic profile";academicPanel.appendChild(intro);
 const sections=profile&&Array.isArray(profile.sections)?profile.sections:[];
 sections.forEach(section=>{
  const card=document.createElement("div");card.className="private-section";
  const h=document.createElement("h3");h.textContent=section.title||"Academic information";card.appendChild(h);
  if(section.fields&&typeof section.fields==="object")Object.entries(section.fields).forEach(([label,value])=>addPrivateRow(card,label,value));
  academicPanel.appendChild(card);
 });
 if(!sections.length){const p=document.createElement("p");p.textContent="Academic profile has not been configured in Google Drive yet.";academicPanel.appendChild(p);}
 const cvHeading=document.createElement("h3");cvHeading.textContent="Curriculum Vitae";cvPanel.appendChild(cvHeading);
 if(cv&&cv.base64&&cv.mimeType==="application/pdf"){
  const binary=atob(cv.base64),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const blob=new Blob([bytes],{type:"application/pdf"});const url=URL.createObjectURL(blob);privateCvObjectUrl=url;
  const viewer=document.createElement("iframe");viewer.className="private-cv-viewer";viewer.src=url+"#toolbar=1&navpanes=0";viewer.title="CV PDF preview";cvPanel.appendChild(viewer);
  const actions=document.createElement("div");actions.className="private-cv-actions";
  const download=document.createElement("a");download.className="button button-primary";download.href=url;download.download=cv.name||"CV.pdf";download.textContent="Download CV";
  actions.appendChild(download);cvPanel.appendChild(actions);
 }else{const p=document.createElement("p");p.textContent=(cv&&cv.message)||"CV PDF has not been configured in Google Drive.";cvPanel.appendChild(p);}
 function activate(which){
  const showAcademic=which==="academic";academicPanel.hidden=!showAcademic;cvPanel.hidden=showAcademic;
  academicTab.classList.toggle("is-active",showAcademic);cvTab.classList.toggle("is-active",!showAcademic);
  academicTab.setAttribute("aria-selected",String(showAcademic));cvTab.setAttribute("aria-selected",String(!showAcademic));
 }
 academicTab.addEventListener("click",()=>activate("academic"));cvTab.addEventListener("click",()=>activate("cv"));
 tabs.append(academicTab,cvTab);privateResult.append(tabs,academicPanel,cvPanel);
 privateExpiryTimer=setTimeout(()=>{
  clearPrivateData();privateResult.replaceChildren();privateResult.hidden=true;frame.hidden=false;
  const notice=document.createElement("p");notice.className="setup-notice";notice.textContent="Sesi privat berakhir. Masukkan kata sandi kembali untuk melanjutkan.";
  privateResult.hidden=false;privateResult.appendChild(notice);
 },20*60*1000);
}
window.addEventListener("message",event=>{
 const trustedOrigin=event.origin==="https://script.google.com"||event.origin.endsWith(".googleusercontent.com");
 if(!trustedOrigin||!event.data||typeof event.data!=="object")return;
 if(event.data.type==="BIODATA_AUTH_SUCCESS")renderPrivateData(event.data.payload);
});
