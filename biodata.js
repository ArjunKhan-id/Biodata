/* Private biodata frontend. Private records are requested only after Worker authentication. */
"use strict";
const CONFIG={workerUrl:"https://biodata.arscience3.workers.dev"};
const loginCard=document.getElementById("login-card"),loginForm=document.getElementById("private-login-form"),passwordInput=document.getElementById("private-password"),passwordToggle=document.getElementById("private-password-toggle"),loginSubmit=document.getElementById("private-login-submit"),loginStatus=document.getElementById("private-login-status"),setupNotice=document.getElementById("setup-notice"),result=document.getElementById("private-result");
const configured=/^https:\/\/[^/]+\.workers\.dev$/.test(CONFIG.workerUrl);
let sessionEndsAt=0,sessionInterval=null,cvObjectUrl=null,activeToken=null,currentLanguage="id";
if(!configured){setupNotice.hidden=false;loginCard.hidden=true;}
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function addRow(container,label,value){
 if(value===undefined||value===null||value==="")return;
 if(Array.isArray(value))value=value.join(", ");
 else if(typeof value==="object")value=JSON.stringify(value);
 const row=el("div","private-row"),heading=el("div","private-label",label),content=el("p","private-value",String(value));
 row.append(heading,content);container.append(row);
}
function revokeCv(){if(cvObjectUrl){URL.revokeObjectURL(cvObjectUrl);cvObjectUrl=null;}}
function stopTimer(){if(sessionInterval)clearInterval(sessionInterval);sessionInterval=null;sessionEndsAt=0;}
function clearSession(){
 stopTimer();activeToken=null;revokeCv();result.replaceChildren();result.hidden=true;
 loginCard.hidden=false;passwordInput.value="";loginStatus.textContent="";
}
function formatTime(ms){const total=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(total/60)).padStart(2,"0")+":"+String(total%60).padStart(2,"0");}
function startTimer(){
 stopTimer();sessionEndsAt=Date.now()+20*60*1000;
 const bar=result.querySelector(".private-session-bar"),time=result.querySelector(".private-session-time");
 const tick=()=>{
  const remaining=sessionEndsAt-Date.now();
  if(time)time.textContent=formatTime(remaining);
  if(bar)bar.classList.toggle("is-warning",remaining<=5*60*1000);
  if(remaining<=0){stopTimer();activeToken=null;revokeCv();result.replaceChildren();const notice=el("div","setup-notice","Sesi akses telah berakhir. Silakan autentikasi kembali untuk membuka biodata.");result.append(notice);loginCard.hidden=false;passwordInput.value="";loginStatus.textContent="Sesi berakhir. Masukkan password kembali.";}
 };
 tick();sessionInterval=setInterval(tick,1000);
}
function renderCv(cv,section){
 const heading=el("div","private-section-heading");heading.append(el("p","private-eyebrow","CURRICULUM VITAE"),el("h2","","Curriculum Vitae"));section.append(heading);
 if(cv&&cv.base64&&cv.mimeType==="application/pdf"){
  try{
   const binary=atob(cv.base64),bytes=new Uint8Array(binary.length);
   for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
   cvObjectUrl=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));
   const viewer=el("iframe","private-cv-viewer");viewer.src=cvObjectUrl+"#toolbar=1&navpanes=0";viewer.title="Pratinjau CV PDF";section.append(viewer);
   const actions=el("div","private-cv-actions"),download=el("a","button button-primary","Unduh CV");download.href=cvObjectUrl;download.download=cv.name||"CV.pdf";actions.append(download);section.append(actions);
  }catch(e){section.append(el("p","private-empty-state","File CV tidak dapat dibuka."));}
 }else section.append(el("p","private-empty-state",cv&&cv.message||"CV belum tersedia."));
}
function renderDocs(docs,section){
 const heading=el("div","private-section-heading");heading.append(el("p","private-eyebrow","PRIVATE ARCHIVE"),el("h2","","Dokumentasi"));section.append(heading);
 section.append(el("p","private-section-intro","Arsip foto, dokumen, sertifikat, dan catatan kegiatan."));
 const files=docs&&Array.isArray(docs.files)?docs.files:[];
 if(!files.length){section.append(el("p","private-empty-state",docs&&docs.message||"Belum ada dokumentasi privat."));return;}
 const gallery=el("div","private-gallery");
 files.forEach(file=>{
  const card=el("article","private-document-card"),preview=el("div","private-document-preview");
  const kind=String(file.kind||file.type||file.mimeType||"").toLowerCase(),isImage=kind==="image"||kind.startsWith("image/")||/\.(png|jpe?g|webp|gif)$/i.test(file.name||"");
  const imageUrl=file.thumbnailUrl||file.previewUrl||file.url;
  if(isImage&&imageUrl){const img=el("img");img.src=imageUrl;img.alt=file.name||"Dokumentasi";img.loading="lazy";preview.append(img);}
  else preview.append(el("span","private-document-icon",isImage?"▧":"PDF"));
  const body=el("div","private-document-body");body.append(el("h3","",file.name||"Dokumen tanpa judul"),el("p","",file.description||file.category||"Dokumentasi privat"));
  const target=file.previewUrl||file.downloadUrl||file.url;
  if(target){const link=el("a","private-document-link",isImage?"Buka foto":"Buka dokumen");link.href=target;link.target="_blank";link.rel="noopener noreferrer";body.append(link);}
  else body.append(el("p","private-empty-state","Pratinjau belum tersedia untuk berkas ini."));
  card.append(preview,body);gallery.append(card);
 });
 section.append(gallery);
}
function renderPrivateData(payload){
 loginCard.hidden=true;result.hidden=false;result.replaceChildren();revokeCv();
 activeToken=payload.token||null;
 const profile=payload.profile&&typeof payload.profile==="object"?payload.profile:payload;
 const docs=payload.docs||null,cv=payload.cv||null;
 const bar=el("div","private-session-bar");bar.innerHTML='<span class="private-session-status"><i class="fa-solid fa-shield-halved"></i> Akses privat aktif</span><span class="private-session-time" aria-live="off">20:00</span>';result.append(bar);
 const hero=el("header","private-hero"),cover=profile.coverImage||profile.coverUrl||profile.bannerUrl;
 if(cover)hero.style.backgroundImage='linear-gradient(90deg,rgba(8,24,39,.84),rgba(8,24,39,.18)),url("'+String(cover).replace(/["\\]/g,"")+'")';
 const heroContent=el("div","private-hero-content"),avatarUrl=profile.photoUrl||profile.avatarUrl||profile.profileImage;
 if(avatarUrl){const avatar=el("img","private-avatar");avatar.src=avatarUrl;avatar.alt="Foto profil";heroContent.append(avatar);}
 heroContent.append(el("p","private-eyebrow","PRIVATE PROFILE"),el("h1","",profile.name||profile.fullName||"Profil pribadi"),el("p","private-hero-subtitle",profile.tagline||profile.description||profile.headline||"Profil akademik dan informasi pribadi"));
 hero.append(heroContent);result.append(hero);
 const nav=el("nav","private-page-nav");nav.setAttribute("aria-label","Navigasi biodata");
 [["private-profile","Biodata"],["private-about","Tentang saya"],["private-cv","CV"],["private-documentation","Dokumentasi"]].forEach(([id,label])=>{const a=el("a","",label);a.href="#"+id;nav.append(a);});
 result.append(nav);
 const sections=Array.isArray(profile.sections)?profile.sections:[];
 const profileSection=el("section","private-page-section");profileSection.id="private-profile";
 const ph=el("div","private-section-heading");ph.append(el("p","private-eyebrow","01 / PROFILE"),el("h2","","Profil akademik dan pribadi"));profileSection.append(ph);
 if(sections.length)sections.forEach(item=>{const card=el("article","private-section");card.append(el("h3","",item.title||"Informasi"));if(item.fields&&typeof item.fields==="object")Object.entries(item.fields).forEach(([label,value])=>addRow(card,label,value));profileSection.append(card);});
 else profileSection.append(el("p","private-empty-state","Data profil belum tersedia."));
 result.append(profileSection);
 const about=el("section","private-page-section");about.id="private-about";const ah=el("div","private-section-heading");ah.append(el("p","private-eyebrow","02 / ABOUT ME"),el("h2","","Tentang saya"));about.append(ah);
 const aboutText=profile.about||profile.biography||profile.story;
 if(aboutText){(Array.isArray(aboutText)?aboutText:[aboutText]).forEach(p=>about.append(el("p","private-about-paragraph",p)));}
 else ["Ketertarikan saya pada robotika dan STEM berawal sejak kecil, ketika saya senang mengotak-atik mainan seperti mobil, kapal, dinamo, Tamiya, dan mainan RC lainnya.","Ketertarikan itu berkembang melalui pertemuan dengan orang-orang yang menginspirasi saya, termasuk kakak sepupu yang bekerja sebagai teknisi elektronik dan teman SMP yang memiliki hobi serupa di bidang elektronika. Saya menikmati proses mencoba, memahami cara kerja suatu alat, dan mencari solusi ketika menghadapi masalah.","Saya menyadari bahwa kemampuan tidak hanya dibangun dari pengetahuan, tetapi juga melalui kedisiplinan dan kemauan untuk terus berkembang. Melalui kegiatan bersama teman, saya belajar pentingnya kerja sama, berbagi ide, dan saling membantu. Saya juga berusaha menjadi pribadi yang amanah dan dapat dipercaya.","Ke depannya, saya ingin memperdalam ilmu sains dan teknik (STEM) serta mengembangkan kemampuan untuk menyelesaikan masalah nyata. Saya bercita-cita melanjutkan pendidikan ke perguruan tinggi luar negeri yang mendukung perkembangan akademik dan keterampilan saya, lalu menghasilkan karya yang bermanfaat bagi masyarakat."].forEach(p=>about.append(el("p","private-about-paragraph",p)));
 result.append(about);
 const cvSection=el("section","private-page-section");cvSection.id="private-cv";renderCv(cv,cvSection);result.append(cvSection);
 const docsSection=el("section","private-page-section");docsSection.id="private-documentation";renderDocs(docs,docsSection);result.append(docsSection);
 const footer=el("footer","private-page-footer","Private profile · Sesi autentikasi dibatasi 20 menit.");result.append(footer);
 const close=el("button","button button-ghost","Keluar dari biodata privat");close.type="button";close.addEventListener("click",clearSession);result.append(close);
 startTimer();
}
function makeClientId(){const bytes=new Uint8Array(16);crypto.getRandomValues(bytes);return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");}
async function api(action,payload){
 const response=await fetch(CONFIG.workerUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,payload})});
 let data;try{data=await response.json();}catch{throw new Error("Server mengirim respons tidak valid (HTTP "+response.status+").");}
 if(!response.ok||!data||data.ok!==true)throw new Error(data&&data.error||"Permintaan ke server gagal.");
 return data.data;
}
passwordToggle.addEventListener("click",()=>{const show=passwordInput.type==="password";passwordInput.type=show?"text":"password";passwordToggle.textContent=show?"Sembunyikan":"Lihat";});
loginForm.addEventListener("submit",async event=>{
 event.preventDefault();const password=passwordInput.value;if(!password)return;
 loginSubmit.disabled=true;loginStatus.textContent="Memverifikasi akses...";
 try{
  const auth=await api("verifyPassword",{password,clientId:makeClientId()});
  if(!auth||!(auth.success===true||auth.ok===true)||!auth.token)throw new Error((auth&&auth.message)||"Password tidak sesuai atau akses ditolak.");
  loginStatus.textContent="Mengambil biodata privat...";
  const token=auth.token;
  const [profile,cv,docs]=await Promise.all([api("getPrivateData",{token}),api("getPrivateCv",{token}).catch(error=>({error:error.message})),api("getPrivateDocumentation",{token}).catch(error=>({files:[],message:error.message}))]);
  passwordInput.value="";loginStatus.textContent="Akses berhasil.";renderPrivateData({profile,cv,docs,token});
 }catch(error){loginStatus.textContent=error.message||"Terjadi kesalahan.";}
 finally{loginSubmit.disabled=false;}
});
const themeToggle=document.getElementById("theme-toggle"),sky=document.getElementById("sky-scene");
function syncTheme(){
 const dark=document.body.classList.contains("dark-mode");
 themeToggle.innerHTML=dark?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';
 themeToggle.setAttribute("aria-label",dark?"Aktifkan mode terang":"Aktifkan mode gelap");
 if(sky)sky.setAttribute("data-theme",dark?"night":"day");
}
if(localStorage.getItem("portfolio-theme")==="dark")document.body.classList.add("dark-mode");
syncTheme();themeToggle.addEventListener("click",()=>{document.body.classList.toggle("dark-mode");localStorage.setItem("portfolio-theme",document.body.classList.contains("dark-mode")?"dark":"light");syncTheme();});

const pageNav=[...document.querySelectorAll(".private-nav-links a")];
pageNav.forEach(link=>link.addEventListener("click",()=>{pageNav.forEach(item=>item.classList.toggle("active",item===link));}));
