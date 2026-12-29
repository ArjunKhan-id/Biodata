/* Public configuration only. Never put passwords or private biodata here. */
const PRIVATE_ACCESS_CONFIG = { appsScriptUrl: "https://script.google.com/macros/s/AKfycby0IbUs_wRjpyOvWtIvt8s_vHrGgd-ctlA134YoDQK75mg0JcUDzcion0-fVgHCDRQNow/exec" };
const modal=document.getElementById("private-modal"),frame=document.getElementById("login-frame"),setupNotice=document.getElementById("setup-notice"),privateResult=document.getElementById("private-result");
const isConfigured=/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(?:\?.*)?$/.test(PRIVATE_ACCESS_CONFIG.appsScriptUrl);
let privateExpiryTimer=null,privateCvObjectUrl=null,privateDocumentObjectUrls=[];
function openPrivateModal(){
  modal.classList.add("is-open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  privateResult.hidden=true;privateResult.replaceChildren();
  if(!isConfigured){setupNotice.hidden=false;frame.hidden=true;return;}
  setupNotice.hidden=true;frame.hidden=false;if(!frame.src)frame.src=PRIVATE_ACCESS_CONFIG.appsScriptUrl;
}
function clearPrivateData(){
  if(privateExpiryTimer)clearTimeout(privateExpiryTimer);
  privateExpiryTimer=null;if(privateCvObjectUrl){URL.revokeObjectURL(privateCvObjectUrl);privateCvObjectUrl=null;}privateDocumentObjectUrls.forEach(url=>URL.revokeObjectURL(url));privateDocumentObjectUrls=[];privateResult.replaceChildren();privateResult.hidden=true;frame.hidden=false;
}
function closePrivateModal(){clearPrivateData();modal.classList.remove("is-open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}
["open-private-hero"].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener("click",openPrivateModal);});
document.getElementById("close-private").addEventListener("click",closePrivateModal);modal.querySelector("[data-close-modal]").addEventListener("click",closePrivateModal);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("is-open"))closePrivateModal();});
function addPrivateRow(container,label,value){if(value===undefined||value===null||value==="")return;const row=document.createElement("div");row.className="private-row";const heading=document.createElement("div");heading.className="private-label";heading.textContent=label;const content=document.createElement("p");content.className="private-value";content.textContent=String(value);row.append(heading,content);container.appendChild(row);}
function renderPrivateData(payload){
  frame.hidden=true;privateResult.hidden=false;privateResult.replaceChildren();
  const profile=payload&&payload.profile?payload.profile:payload,cv=payload&&payload.cv?payload.cv:null;
  const docs=payload&&payload.docs&&Array.isArray(payload.docs.files)?payload.docs.files:[];
  const tabs=document.createElement("div");tabs.className="private-tabs";tabs.setAttribute("role","tablist");
  const panels={};
  const tabDefs=[["academic","Akademisi"],["cv","File CV"],["docs","Dokumentasi"]];
  tabDefs.forEach(([key,label],i)=>{
    const tab=document.createElement("button");tab.type="button";tab.className="private-tab"+(i===0?" is-active":"");tab.textContent=label;tab.setAttribute("role","tab");tab.setAttribute("aria-selected",String(i===0));
    const panel=document.createElement("section");panel.className="private-panel";panel.hidden=i!==0;panels[key]=panel;
    tab.addEventListener("click",()=>{Object.keys(panels).forEach(k=>panels[k].hidden=k!==key);tabs.querySelectorAll(".private-tab").forEach((t,j)=>{t.classList.toggle("is-active",j===i);t.setAttribute("aria-selected",String(j===i));});});
    tabs.appendChild(tab);
  });
  const intro=document.createElement("p");intro.className="private-intro";intro.textContent="Academic profile";panels.academic.appendChild(intro);
  const sections=profile&&Array.isArray(profile.sections)?profile.sections:[];
  sections.forEach(section=>{const card=document.createElement("div");card.className="private-section";const h=document.createElement("h3");h.textContent=section.title||"Academic information";card.appendChild(h);if(section.fields&&typeof section.fields==="object")Object.entries(section.fields).forEach(([label,value])=>addPrivateRow(card,label,value));panels.academic.appendChild(card);});
  if(!sections.length){const p=document.createElement("p");p.textContent="Academic profile has not been configured in Google Drive yet.";panels.academic.appendChild(p);}
  const cvHeading=document.createElement("h3");cvHeading.textContent="Curriculum Vitae";panels.cv.appendChild(cvHeading);
  if(cv&&cv.base64&&cv.mimeType==="application/pdf"){
    const binary=atob(cv.base64),bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const url=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));privateCvObjectUrl=url;
    const viewer=document.createElement("iframe");viewer.className="private-cv-viewer";viewer.src=url+"#toolbar=1&navpanes=0";viewer.title="CV PDF preview";panels.cv.appendChild(viewer);
    const actions=document.createElement("div");actions.className="private-cv-actions";const download=document.createElement("a");download.className="button button-primary";download.href=url;download.download=cv.name||"CV.pdf";download.textContent="Download CV";actions.appendChild(download);panels.cv.appendChild(actions);
  }else{const p=document.createElement("p");p.textContent=(cv&&cv.message)||"CV PDF has not been configured in Google Drive.";panels.cv.appendChild(p);}
  const docsHeading=document.createElement("p");docsHeading.className="private-intro";docsHeading.textContent="Dokumentasi privat dari Google Drive.";panels.docs.appendChild(docsHeading);
  const docsList=document.createElement("div");docsList.className="private-doc-list";panels.docs.appendChild(docsList);
  if(!docs.length){const p=document.createElement("p");p.textContent=payload&&payload.docs&&payload.docs.message?payload.docs.message:"Belum ada dokumentasi privat yang dapat ditampilkan.";docsList.appendChild(p);}
  docs.forEach(file=>{
    const item=document.createElement("div");item.className="private-section";item.style.marginBottom="10px";
    const heading=document.createElement("h3");heading.textContent=file.name;const detail=document.createElement("p");detail.className="private-intro";detail.textContent=(file.kind==="pdf"?"PDF":"Gambar")+" · "+Math.max(1,Math.round((file.size||0)/1024))+" KB";
    const actions=document.createElement("div");actions.className="private-cv-actions";
    const open=document.createElement("button");open.type="button";open.className="button button-ghost";open.textContent="Preview";open.addEventListener("click",()=>loadPrivateDocument(file,item));
    actions.appendChild(open);item.append(heading,detail,actions);docsList.appendChild(item);
  });
  tabs.querySelectorAll(".private-tab").forEach((tab,i)=>{tab.setAttribute("aria-controls","private-panel-"+i);});
  [panels.academic,panels.cv,panels.docs].forEach((panel,i)=>{panel.id="private-panel-"+i;});
  privateResult.append(tabs,panels.academic,panels.cv,panels.docs);
  const close=document.createElement("button");close.type="button";close.className="button button-ghost private-close-button";close.textContent="Close";close.addEventListener("click",closePrivateModal);privateResult.appendChild(close);
  privateExpiryTimer=setTimeout(()=>{clearPrivateData();const notice=document.createElement("p");notice.textContent="Your private session expired. Enter the password again to continue.";privateResult.appendChild(notice);privateResult.hidden=false;},20*60*1000);
}
function loadPrivateDocument(file,container){
  const requestId="private-doc-"+Date.now()+"-"+Math.random().toString(36).slice(2);
  const button=container.querySelector("button");if(button){button.disabled=true;button.textContent="Loading…";}
  const handler=event=>{
    if(!event.data||event.data.type!=="BIODATA_PRIVATE_FILE_RESULT"||event.data.requestId!==requestId)return;
    window.removeEventListener("message",handler);
    if(button){button.disabled=false;button.textContent="Preview";}
    if(event.data.error){const p=document.createElement("p");p.textContent=event.data.error;container.appendChild(p);return;}
    const result=event.data.result;if(!result||!result.base64)return;
    const binary=atob(result.base64),bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const url=URL.createObjectURL(new Blob([bytes],{type:result.mimeType}));privateDocumentObjectUrls.push(url);
    const preview=document.createElement(result.mimeType==="application/pdf"?"iframe":"img");preview.className=result.mimeType==="application/pdf"?"private-cv-viewer":"private-doc-image";
    if(preview.tagName==="IFRAME")preview.src=url;else{preview.src=url;preview.alt=result.name;}
    const download=document.createElement("a");download.className="button button-primary";download.href=url;download.download=result.name;download.textContent="Download";
    const existing=container.querySelector(".private-doc-preview");if(existing)existing.remove();
    const wrap=document.createElement("div");wrap.className="private-doc-preview";wrap.append(preview,download);container.appendChild(wrap);
  };
  window.addEventListener("message",handler);
  frame.contentWindow.postMessage({type:"BIODATA_GET_PRIVATE_FILE",requestId:requestId,fileId:file.id},"*");
}
window.addEventListener("message",event=>{
  const trustedOrigin=event.origin==="https://script.google.com"||event.origin.endsWith(".googleusercontent.com");
  if(!trustedOrigin||!event.data||typeof event.data!=="object")return;
  if(event.data.type==="BIODATA_AUTH_SUCCESS")renderPrivateData(event.data.payload);
});
const menuToggle=document.getElementById("menu-toggle"),navLinks=document.querySelector(".nav-links");
menuToggle.addEventListener("click",()=>{const open=navLinks.classList.toggle("is-open");menuToggle.setAttribute("aria-expanded",String(open));});
navLinks.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{navLinks.classList.remove("is-open");menuToggle.setAttribute("aria-expanded","false");}));
/* Keep the selected navigation item synchronized with the visible section. */
const sectionLinks=[...navLinks.querySelectorAll('a[href^="#"]')];
const observedSections=sectionLinks.map(link=>document.querySelector(link.getAttribute("href"))).filter(Boolean);
function setActiveNav(sectionId){
  sectionLinks.forEach(link=>{
    const active=link.getAttribute("href")==="#"+sectionId;
    link.classList.toggle("active",active);
    if(active)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  });
}
sectionLinks.forEach(link=>link.addEventListener("click",()=>{
  const target=link.getAttribute("href").slice(1);
  setActiveNav(target);
}));
if("IntersectionObserver" in window&&observedSections.length){
  const navObserver=new IntersectionObserver(entries=>{
    const visible=entries.filter(entry=>entry.isIntersecting)
      .sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
    if(visible)setActiveNav(visible.target.id);
  },{rootMargin:"-105px 0px -58% 0px",threshold:[0,.1,.25,.5]});
  observedSections.forEach(section=>navObserver.observe(section));
}

const yearElement=document.getElementById("year");
if(yearElement)yearElement.textContent=new Date().getFullYear();

/* Theme, language, documentation and background audio */
const themeToggle=document.getElementById("theme-toggle");
const skyScene=document.getElementById("sky-scene");
const savedTheme=localStorage.getItem("portfolio-theme");
if(savedTheme==="dark")document.body.classList.add("dark-mode");
function syncThemeIcon(){
  const isDark=document.body.classList.contains("dark-mode");
  themeToggle.innerHTML=isDark?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';
  themeToggle.setAttribute("aria-label",isDark?"Switch to daytime theme":"Switch to nighttime theme");
  if(skyScene)skyScene.setAttribute("data-theme",isDark?"night":"day");
}
syncThemeIcon();
themeToggle.addEventListener("click",()=>{
  document.body.classList.toggle("dark-mode");
  const isDark=document.body.classList.contains("dark-mode");
  localStorage.setItem("portfolio-theme",isDark?"dark":"light");
  syncThemeIcon();
});
const translations={
"STUDENT PORTFOLIO · EAST KALIMANTAN, INDONESIA":"PORTOFOLIO PELAJAR · KALIMANTAN TIMUR, INDONESIA",
"Curious mind.":"Pikiran yang ingin tahu.","Practical ideas.":"Ide yang bermanfaat.",
"I'm Arjun Khan, a student interested in science, engineering, programming, and research. I enjoy turning questions into experiments and ideas into useful projects.":"Saya Arjun Khan, pelajar yang tertarik pada sains, teknik, pemrograman, dan riset. Saya senang mengubah pertanyaan menjadi eksperimen dan ide menjadi proyek yang berguna.",
"Explore my work":"Lihat dokumentasi","Full biodata":"Biodata lengkap","Science & research":"Sains & riset","Electronics & code":"Elektronika & pemrograman",
"Academic interests":"Minat akademik","Question-driven learning":"Belajar berbasis pertanyaan","Hands-on exploration":"Eksplorasi langsung","Learning in progress":"Dalam proses belajar",
"01 / INTRODUCTION":"01 / PERKENALAN","About me":"Tentang saya","I believe meaningful progress starts with curiosity, consistency, and the willingness to experiment.":"Saya percaya kemajuan bermakna dimulai dari rasa ingin tahu, konsistensi, dan kemauan untuk bereksperimen.",
"My interests sit at the intersection of science and technology. I like exploring how things work, learning new tools, and developing small projects that connect ideas with real-world applications.":"Minat saya berada di persimpangan sains dan teknologi. Saya suka mempelajari cara kerja sesuatu, mencoba alat baru, dan mengembangkan proyek kecil yang menghubungkan ide dengan penerapan nyata.",
"I'm especially interested in biomedical engineering, electronics, and scientific research. This portfolio documents selected interests, learning experiences, and projects as they develop.":"Saya terutama tertarik pada teknik biomedis, elektronika, dan penelitian ilmiah. Portofolio ini mendokumentasikan minat, pengalaman belajar, dan proyek yang terus berkembang.",
"CURRENT DIRECTION":"ARAH MINAT SAAT INI","Biomedical Engineering":"Teknik Biomedis","Exploring the connection between engineering, biology, and technology to understand how innovation can support human health.":"Mengeksplorasi hubungan teknik, biologi, dan teknologi untuk memahami bagaimana inovasi dapat mendukung kesehatan manusia.",
"Aspiration · Learning journey":"Cita-cita · Proses belajar",
"02 / WHAT I EXPLORE":"02 / BIDANG YANG DIEKSPLORASI","Interests & skills":"Minat & keterampilan","A mix of academic curiosity, creative work, and hands-on technical exploration.":"Perpaduan rasa ingin tahu akademik, karya kreatif, dan eksplorasi teknis secara langsung.",
"Science & research":"Sains & penelitian","Biology, chemistry, physics, scientific writing, and experimental methods.":"Biologi, kimia, fisika, penulisan ilmiah, dan metode eksperimen.",
"Electronics & IoT":"Elektronika & IoT","Microcontrollers, ESP32 experiments, sensors, wireless communication, and prototyping.":"Mikrokontroler, eksperimen ESP32, sensor, komunikasi nirkabel, dan prototipe.",
"Programming":"Pemrograman","Web development, JavaScript, Python, Node.js, and learning software fundamentals.":"Pengembangan web, JavaScript, Python, Node.js, dan dasar perangkat lunak.",
"Creative work":"Karya kreatif","Photography, graphic design, visual communication, and documenting ideas.":"Fotografi, desain grafis, komunikasi visual, dan dokumentasi ide.",
"TOOLS & TOPICS I'VE EXPLORED":"ALAT & TOPIK YANG PERNAH DIEKSPLORASI","Skills are presented as areas of practice, not professional certifications.":"Keterampilan ditampilkan sebagai bidang yang sedang dipelajari, bukan sertifikasi profesional.",
"03 / SELECTED WORK":"03 / KARYA PILIHAN","Projects & experiments":"Proyek & eksperimen","A selection of things I've been building, testing, or researching. Status labels distinguish active work from completed activities.":"Pilihan proyek yang sedang saya bangun, uji, atau teliti. Label status membedakan pekerjaan aktif dari kegiatan yang telah selesai.",
"In development":"Dalam pengembangan","Prototype":"Prototipe","Research":"Penelitian","Exploration":"Eksplorasi",
"A science quiz progressive web app concept with learning activities, user accounts, progress history, and a leaderboard.":"Konsep aplikasi web kuis sains dengan aktivitas belajar, akun pengguna, riwayat progres, dan papan peringkat.",
"Exploring a direct text and image messaging system between ESP32 devices using LoRa communication.":"Mengeksplorasi sistem pesan teks dan gambar langsung ant perangkat ESP32 menggunakan komunikasi LoRa.",
"A lightweight photo-sharing concept with a public gallery, private submissions, and a Google Apps Script backend.":"Konsep berbagi foto ringan dengan galeri publik, kiriman privat, dan backend Google Apps Script.",
"A student research project exploring honey quality indicators, including pH and reducing-sugar testing.":"Proyek penelitian pelajar untuk mengeksplorasi indikator kualitas madu, termasuk pengujian pH dan gula reduksi.",
"Learning about microcontrollers, device communication, wireless signals, and practical electronics.":"Mempelajari mikrokontroler, komunikasi perangkat, sinyal nirkabel, dan elektronika praktis.",
"04 / LEARNING PATH":"04 / PERJALANAN BELAJAR","Education & involvement":"Pendidikan & keterlibatan","Education":"Pendidikan","Activities & recognition":"Kegiatan & pencapaian","Senior High School":"Sekolah Menengah Atas","Junior High School":"Sekolah Menengah Pertama","Earlier education":"Pendidikan sebelumnya",
"Science track · Continuing to build foundations in mathematics and natural sciences.":"Peminatan sains · Terus memperkuat dasar matematika dan ilmu alam.",
"Explored science and mathematics activities alongside school learning.":"Mengikuti kegiatan sains dan matematika di samping pembelajaran sekolah.",
"Developed early academic foundations and curiosity.":"Mengembangkan dasar akademik dan rasa ingin tahu.",
"Participant, Jambore Statistika XV (KES UNMUL), East Kalimantan and North Kalimantan.":"Peserta Jambore Statistika XV (KES UNMUL), Kalimantan Timur dan Kalimantan Utara.",
"Finalist in a regional mathematics and science competition.":"Finalis kompetisi matematika dan sains tingkat regional.",
"Participant in a regional student science competition.":"Peserta kompetisi sains pelajar tingkat regional.",
"Committee member supporting a school anniversary event.":"Anggota panitia yang mendukung acara ulang tahun sekolah.",
"05 / LOOKING AHEAD":"05 / LANGKAH SELANJUTNYA","What I'm working toward":"Tujuan yang ingin dicapai","My long-term goal is to pursue a field where science and engineering can solve meaningful problems. Biomedical engineering is a key area I want to explore further, while strengthening my foundations in mathematics, biology, physics, coding, and research.":"Tujuan jangka panjang saya adalah menekuni bidang yang memanfaatkan sains dan teknik untuk menyelesaikan masalah bermakna. Teknik biomedis menjadi bidang yang ingin saya eksplorasi lebih jauh, sembari memperkuat dasar matematika, biologi, fisika, pemrograman, dan penelitian.",
"LET'S CONNECT":"MARI TERHUBUNG","Ideas grow through":"Ide berkembang melalui","collaboration.":"kolaborasi.","Open to learning opportunities, constructive discussions, and student projects.":"Terbuka terhadap kesempatan belajar, diskusi konstruktif, dan proyek pelajar.",
"Find me on GitHub":"Temukan saya di GitHub","Built as a record of learning, curiosity, and ongoing work.":"Dibuat sebagai catatan proses belajar, rasa ingin tahu, dan karya yang terus berkembang.",
"DOCUMENTATION":"DOKUMENTASI","DOCUMENTATION LIBRARY":"PUSTAKA DOKUMENTASI","Project documentation":"Dokumentasi proyek","Browse photos and PDF documents directly on this website.":"Jelajahi foto dan dokumen PDF langsung di situs ini.","All files":"Semua berkas","Photos":"Foto","PDF documents":"Dokumen PDF","Search documentation...":"Cari dokumentasi...","The Google Drive documentation link will be added here.":"Tautan dokumentasi Google Drive akan ditambahkan di sini.","Google Drive":"Google Drive"
};
const languageToggle=document.getElementById("language-toggle");
let currentLanguage="en";
const textNodes=[];
const walker=document.createTreeWalker(document.querySelector(".page-shell"),NodeFilter.SHOW_TEXT);
while(walker.nextNode()){const n=walker.currentNode;if(n.nodeValue.trim())textNodes.push({node:n,en:n.nodeValue.trim()});}
languageToggle.addEventListener("click",()=>{
 currentLanguage=currentLanguage==="en"?"id":"en";document.documentElement.lang=currentLanguage;languageToggle.textContent=currentLanguage==="en"?"ID":"EN";
 textNodes.forEach(({node,en})=>{const current=node.nodeValue;const key=current.trim().replace(/\s+/g," ");let replacement=null;if(currentLanguage==="id")replacement=translations[en.replace(/\s+/g," ")];else replacement=Object.entries(translations).find(([,id])=>id===key)?.[0];if(replacement)node.nodeValue=current.replace(current.trim(),replacement);});
 updateDocumentationLanguage();
});
const audio=document.getElementById("background-audio"),audioToggle=document.getElementById("audio-toggle");
audioToggle.addEventListener("click",async()=>{if(audio.paused){try{await audio.play();audioToggle.innerHTML='<i class="fa-solid fa-volume-high"></i>';audioToggle.setAttribute("aria-label","Pause background music");}catch(e){audioToggle.innerHTML='<i class="fa-solid fa-volume-xmark"></i>';}}else{audio.pause();audioToggle.innerHTML='<i class="fa-solid fa-volume-xmark"></i>';audioToggle.setAttribute("aria-label","Play background music");}});
/* Public documentation library: Drive stores files; this page renders them. */
const DOCS_API_URL=PRIVATE_ACCESS_CONFIG.appsScriptUrl;
const docsGrid=document.getElementById("documentation-grid");
const docsStatus=document.getElementById("documentation-status");
const docsSearch=document.getElementById("documentation-search");
const docsFilter=document.getElementById("documentation-filter");
const docsToolbar=document.querySelector(".documentation-toolbar");
const docsCategoryFilter=document.createElement("select");
docsCategoryFilter.id="documentation-category-filter";
docsCategoryFilter.setAttribute("aria-label","Filter documentation category");
docsCategoryFilter.innerHTML='<option value="all">All categories</option><option value="Projek">Projects</option><option value="Dokumentasi">Documentation</option><option value="Prestasi">Achievements</option>';
if(docsToolbar&&docsFilter)docsToolbar.insertBefore(docsCategoryFilter,docsFilter);
const docsViewer=document.getElementById("documentation-viewer");
const docsViewerTitle=document.getElementById("documentation-viewer-title");
const docsViewerContent=document.getElementById("documentation-viewer-content");
let documentationFiles=[];
function loadDocumentation(){
  if(!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(DOCS_API_URL)){docsStatus.textContent="Documentation service is not configured.";return;}
  const callbackName="__docsCallback"+Date.now();
  const script=document.createElement("script");
  const timeout=setTimeout(()=>{cleanup();docsStatus.textContent="Could not load documentation. Please try again later.";},15000);
  function cleanup(){clearTimeout(timeout);script.remove();try{delete window[callbackName];}catch(e){window[callbackName]=undefined;}}
  window[callbackName]=(response)=>{cleanup();if(!response||response.ok!==true||!Array.isArray(response.files)){docsStatus.textContent=(response&&response.message)||"Could not load documentation.";return;}documentationFiles=response.files;renderDocumentation();};
  script.onerror=()=>{cleanup();docsStatus.textContent="Could not connect to the documentation service.";};
  script.src=DOCS_API_URL+"?action=list&callback="+encodeURIComponent(callbackName)+"&_="+Date.now();
  document.head.appendChild(script);
}
function updateDocumentationLanguage(){
  const id=currentLanguage==="id";
  docsSearch.placeholder=id?"Cari dokumentasi...":"Search documentation...";
  docsFilter.options[0].text=id?"Semua berkas":"All files";
  docsFilter.options[1].text=id?"Foto":"Photos";
  docsFilter.options[2].text=id?"Dokumen PDF":"PDF documents";
  docsCategoryFilter.options[0].text=id?"Semua kategori":"All categories";
  docsCategoryFilter.options[1].text=id?"Projek":"Projects";
  docsCategoryFilter.options[2].text=id?"Dokumentasi":"Documentation";
  docsCategoryFilter.options[3].text=id?"Prestasi":"Achievements";
  if(documentationFiles.length)renderDocumentation();
}
function renderDocumentation(){
  const id=currentLanguage==="id";
  const query=docsSearch.value.trim().toLowerCase(),filter=docsFilter.value,categoryFilter=docsCategoryFilter.value;
  const filtered=documentationFiles.filter(file=>{
    const matchesType=filter==="all"||(filter==="image"&&file.kind==="image")||(filter==="pdf"&&file.kind==="pdf");
    const haystack=[file.name,file.description,file.category].join(" ").toLowerCase();
    return matchesType&&(categoryFilter==="all"||file.category===categoryFilter)&&haystack.includes(query);
  });
  docsGrid.replaceChildren();
  docsStatus.textContent=filtered.length?(id?filtered.length+" berkas ditemukan.":filtered.length+" file(s) found."):(id?"Tidak ada dokumentasi yang cocok.":"No matching documentation found.");
  filtered.forEach(file=>{
    const card=document.createElement("article");card.className="documentation-card";
    const preview=document.createElement("button");preview.type="button";preview.className="documentation-preview";preview.setAttribute("aria-label","Preview "+file.name);
    if(file.kind==="image"){const img=document.createElement("img");img.src=file.thumbnailUrl;img.alt=file.name;img.loading="lazy";preview.appendChild(img);}
    else{const icon=document.createElement("span");icon.className="documentation-pdf-icon";icon.innerHTML='<i class="fa-solid fa-file-pdf"></i>';preview.appendChild(icon);}
    preview.addEventListener("click",()=>openDocumentationPreview(file));
    const body=document.createElement("div");body.className="documentation-card-body";
    const category=document.createElement("span");category.className="documentation-category";category.textContent=(id?file.category:file.category==="Projek"?"PROJECTS":file.category==="Dokumentasi"?"DOCUMENTATION":"ACHIEVEMENTS")+" · "+(file.kind==="pdf"?(id?"PDF":"PDF"):(id?"FOTO":"PHOTO"));
    const title=document.createElement("h3");title.textContent=file.name;
    const description=document.createElement("p");description.textContent=file.description||(id?"Tidak ada deskripsi.":"No description provided.");
    const actions=document.createElement("div");actions.className="documentation-actions";
    const view=document.createElement("button");view.type="button";view.className="documentation-view-button";view.textContent=id?"Pratinjau":"Preview";view.addEventListener("click",()=>openDocumentationPreview(file));
    const download=document.createElement("a");download.className="documentation-download-button";download.href=file.downloadUrl;download.target="_blank";download.rel="noopener noreferrer";download.innerHTML=(id?'Unduh ':'Download ')+'<i class="fa-solid fa-download"></i>';
    actions.append(view,download);body.append(category,title,description,actions);card.append(preview,body);docsGrid.appendChild(card);
  });
}
function openDocumentationPreview(file){
  docsViewerTitle.textContent=file.name;docsViewerContent.replaceChildren();
  if(file.kind==="image"){const img=document.createElement("img");img.src=file.thumbnailUrl||file.previewUrl;img.alt=file.name;img.loading="eager";img.onerror=()=>{const notice=document.createElement("p");notice.className="documentation-preview-error";notice.textContent=currentLanguage==="id"?"Gambar tidak dapat dimuat. Gunakan tombol Unduh pada kartu dokumentasi.":"Image could not be loaded. Use the Download button on the documentation card.";docsViewerContent.replaceChildren(notice);};docsViewerContent.appendChild(img);}
  else{const frame=document.createElement("iframe");frame.src=file.previewUrl;frame.title="PDF preview: "+file.name;frame.loading="lazy";docsViewerContent.appendChild(frame);}
  docsViewer.classList.add("is-open");docsViewer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closeDocumentationPreview(){docsViewer.classList.remove("is-open");docsViewer.setAttribute("aria-hidden","true");docsViewerContent.replaceChildren();document.body.style.overflow="";}
docsSearch.addEventListener("input",renderDocumentation);docsFilter.addEventListener("change",renderDocumentation);docsCategoryFilter.addEventListener("change",renderDocumentation);
document.getElementById("documentation-viewer-close").addEventListener("click",closeDocumentationPreview);
docsViewer.querySelector("[data-close-document]").addEventListener("click",closeDocumentationPreview);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&docsViewer.classList.contains("is-open"))closeDocumentationPreview();});
loadDocumentation();
