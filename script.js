/* Public configuration only. Never put passwords or private biodata here. */
const PRIVATE_ACCESS_CONFIG = { appsScriptUrl: "https://script.google.com/macros/s/AKfycbwvr-OgcrDLsaxaP807hbhEHxk1mS-2Mavg5mn9FU6CnFnC7RuWoHYNSwJaSWJVlqCIYA/exec" };
const modal=document.getElementById("private-modal"),frame=document.getElementById("login-frame"),setupNotice=document.getElementById("setup-notice"),privateResult=document.getElementById("private-result");
const isConfigured=/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(?:\?.*)?$/.test(PRIVATE_ACCESS_CONFIG.appsScriptUrl);
let privateExpiryTimer=null;
function openPrivateModal(){
  modal.classList.add("is-open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  privateResult.hidden=true;privateResult.replaceChildren();
  if(!isConfigured){setupNotice.hidden=false;frame.hidden=true;return;}
  setupNotice.hidden=true;frame.hidden=false;if(!frame.src)frame.src=PRIVATE_ACCESS_CONFIG.appsScriptUrl;
}
function clearPrivateData(){
  if(privateExpiryTimer)clearTimeout(privateExpiryTimer);
  privateExpiryTimer=null;privateResult.replaceChildren();privateResult.hidden=true;frame.hidden=false;
}
function closePrivateModal(){clearPrivateData();modal.classList.remove("is-open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}
["open-private-top","open-private-hero"].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener("click",openPrivateModal);});
document.getElementById("close-private").addEventListener("click",closePrivateModal);modal.querySelector("[data-close-modal]").addEventListener("click",closePrivateModal);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("is-open"))closePrivateModal();});
function addPrivateRow(container,label,value){if(value===undefined||value===null||value==="")return;const row=document.createElement("div");row.className="private-row";const heading=document.createElement("div");heading.className="private-label";heading.textContent=label;const content=document.createElement("p");content.className="private-value";content.textContent=String(value);row.append(heading,content);container.appendChild(row);}
function renderPrivateData(data){
  frame.hidden=true;privateResult.hidden=false;privateResult.replaceChildren();
  const intro=document.createElement("p");intro.textContent="Authenticated private information";privateResult.appendChild(intro);
  const sections=data&&Array.isArray(data.sections)?data.sections:[];
  sections.forEach(section=>{const h=document.createElement("h3");h.textContent=section.title||"Personal information";privateResult.appendChild(h);if(section.fields&&typeof section.fields==="object")Object.entries(section.fields).forEach(([label,value])=>addPrivateRow(privateResult,label,value));});
  if(!sections.length){const p=document.createElement("p");p.textContent="Password accepted, but private biodata has not yet been configured in Google Apps Script.";privateResult.appendChild(p);}
  const close=document.createElement("button");close.type="button";close.className="button button-primary";close.style.marginTop="18px";close.textContent="Close private biodata";close.addEventListener("click",closePrivateModal);privateResult.appendChild(close);
  privateExpiryTimer=setTimeout(()=>{clearPrivateData();const notice=document.createElement("p");notice.textContent="Your private session expired. Enter the password again to continue.";privateResult.appendChild(notice);privateResult.hidden=false;},20*60*1000);
}
window.addEventListener("message",event=>{
  const trustedOrigin=event.origin==="https://script.google.com"||event.origin.endsWith(".googleusercontent.com");
  if(!trustedOrigin||!event.data||typeof event.data!=="object")return;
  if(event.data.type==="BIODATA_AUTH_SUCCESS")renderPrivateData(event.data.payload);
});
const menuToggle=document.getElementById("menu-toggle"),navLinks=document.querySelector(".nav-links");
menuToggle.addEventListener("click",()=>{const open=navLinks.classList.toggle("is-open");menuToggle.setAttribute("aria-expanded",String(open));});
navLinks.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{navLinks.classList.remove("is-open");menuToggle.setAttribute("aria-expanded","false");}));
document.getElementById("year").textContent=new Date().getFullYear();
