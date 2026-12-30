/* Public configuration only. Never put passwords or private biodata here. */
const PRIVATE_ACCESS_CONFIG = { workerUrl: "https://biodata.arscience3.workers.dev", appsScriptUrl: "https://script.google.com/macros/s/AKfycby0IbUs_wRjpyOvWtIvt8s_vHrGgd-ctlA134YoDQK75mg0JcUDzcion0-fVgHCDRQNow/exec" };
const modal=document.getElementById("private-modal"),frame=document.getElementById("login-frame"),setupNotice=document.getElementById("setup-notice"),privateResult=document.getElementById("private-result");
const isConfigured=/^https:\/\/[^/]+\.workers\.dev$/.test(PRIVATE_ACCESS_CONFIG.workerUrl);
let privateExpiryTimer=null,privateCvObjectUrl=null;
function openPrivateModal(){
  modal.classList.add("is-open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  privateResult.hidden=true;privateResult.replaceChildren();
  if(!isConfigured){setupNotice.hidden=false;frame.hidden=true;return;}
  setupNotice.hidden=true;frame.hidden=false;if(!frame.src)frame.src="login.html";
}
function clearPrivateData(){
  if(privateExpiryTimer)clearTimeout(privateExpiryTimer);
  privateExpiryTimer=null;if(privateCvObjectUrl){URL.revokeObjectURL(privateCvObjectUrl);privateCvObjectUrl=null;}privateResult.replaceChildren();privateResult.hidden=true;frame.hidden=false;
}
function closePrivateModal(){clearPrivateData();modal.classList.remove("is-open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}
["open-private-hero"].forEach(id=>{const b=document.getElementById(id);if(b)b.addEventListener("click",openPrivateModal);});
document.getElementById("close-private").addEventListener("click",closePrivateModal);modal.querySelector("[data-close-modal]").addEventListener("click",closePrivateModal);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("is-open"))closePrivateModal();});
function addPrivateRow(container,label,value){if(value===undefined||value===null||value==="")return;const row=document.createElement("div");row.className="private-row";const heading=document.createElement("div");heading.className="private-label";heading.textContent=label;const content=document.createElement("p");content.className="private-value";content.textContent=String(value);row.append(heading,content);container.appendChild(row);}
function renderPrivateData(payload){
  frame.hidden=true;privateResult.hidden=false;privateResult.replaceChildren();
  const profile=payload&&payload.profile?payload.profile:payload;
  const cv=payload&&payload.cv?payload.cv:null;
  const docs=payload&&payload.docs?payload.docs:null;
  const sections=profile&&Array.isArray(profile.sections)?profile.sections:[];
  const files=docs&&Array.isArray(docs.files)?docs.files:[];
  const page=document.createElement("div");page.className="private-page";

  const hero=document.createElement("header");hero.className="private-hero";
  const cover=profile&&(profile.coverImage||profile.coverUrl||profile.bannerUrl);
  if(cover){hero.style.backgroundImage='linear-gradient(90deg,rgba(8,24,39,.82),rgba(8,24,39,.18)),url("'+String(cover).replace(/["\\\\]/g,"")+'")';}
  const heroContent=document.createElement("div");heroContent.className="private-hero-content";
  const avatar=profile&&(profile.photoUrl||profile.avatarUrl||profile.profileImage);
  if(avatar){const image=document.createElement("img");image.className="private-avatar";image.src=avatar;image.alt="Profile photo";image.loading="lazy";heroContent.appendChild(image);}
  const eyebrow=document.createElement("p");eyebrow.className="private-eyebrow";eyebrow.textContent="PRIVATE PROFILE";
  const name=document.createElement("h1");name.textContent=profile&&(profile.name||profile.fullName)||"Personal profile";
  const subtitle=document.createElement("p");subtitle.className="private-hero-subtitle";subtitle.textContent=profile&&(profile.tagline||profile.description||profile.headline)||"Personal information and documentation";
  heroContent.append(eyebrow,name,subtitle);hero.appendChild(heroContent);page.appendChild(hero);

  const nav=document.createElement("nav");nav.className="private-page-nav";nav.setAttribute("aria-label","Private page sections");
  [["profile","Profile"],["about-me","About Me"],["documentation","Documentation"]].forEach(([id,label])=>{
    const link=document.createElement("a");link.href="#private-"+id;link.textContent=label;nav.appendChild(link);
  });
  page.appendChild(nav);

  const profileSection=document.createElement("section");profileSection.className="private-page-section";profileSection.id="private-profile";
  const profileHeading=document.createElement("div");profileHeading.className="private-section-heading";
  const profileEyebrow=document.createElement("p");profileEyebrow.className="private-eyebrow";profileEyebrow.textContent="01 / PROFILE";
  const profileTitle=document.createElement("h2");profileTitle.textContent="Personal and academic profile";
  profileHeading.append(profileEyebrow,profileTitle);profileSection.appendChild(profileHeading);
  if(sections.length){
    sections.forEach(section=>{
      const card=document.createElement("article");card.className="private-section";
      const heading=document.createElement("h3");heading.textContent=section.title||"Information";card.appendChild(heading);
      if(section.fields&&typeof section.fields==="object"){
        Object.entries(section.fields).forEach(([label,value])=>{
          if(Array.isArray(value))value=value.join(", ");
          else if(value&&typeof value==="object")value=JSON.stringify(value);
          addPrivateRow(card,label,value);
        });
      }
      profileSection.appendChild(card);
    });
  }else{
    const empty=document.createElement("p");empty.className="private-empty";empty.textContent="Profile information has not been configured yet.";profileSection.appendChild(empty);
  }
  page.appendChild(profileSection);

  const aboutSection=document.createElement("section");aboutSection.className="private-page-section";aboutSection.id="private-about-me";
  const aboutHeading=document.createElement("div");aboutHeading.className="private-section-heading";
  const aboutEyebrow=document.createElement("p");aboutEyebrow.className="private-eyebrow";aboutEyebrow.textContent="02 / ABOUT ME";
  const aboutTitle=document.createElement("h2");aboutTitle.textContent="My story and motivation";
  aboutHeading.append(aboutEyebrow,aboutTitle);aboutSection.appendChild(aboutHeading);
  const aboutCard=document.createElement("article");aboutCard.className="private-section private-about-card";
  [
    "Ketertarikan saya pada robotika dan STEM berawal sejak kecil, ketika saya senang mengotak-atik mainan seperti mobil, kapal, dinamo, Tamiya, dan mainan RC lainnya.",
    "Ketertarikan itu berkembang melalui pertemuan dengan orang-orang yang menginspirasi saya, termasuk kakak sepupu yang bekerja sebagai teknisi elektronik dan teman SMP yang memiliki hobi serupa di bidang elektronika. Saya menikmati proses mencoba, memahami cara kerja suatu alat, dan mencari solusi ketika menghadapi masalah.",
    "Saya menyadari bahwa kemampuan tidak hanya dibangun dari pengetahuan, tetapi juga melalui kedisiplinan dan kemauan untuk terus berkembang. Melalui kegiatan bersama teman, saya belajar pentingnya kerja sama, berbagi ide, dan saling membantu. Saya juga berusaha menjadi pribadi yang amanah dan dapat dipercaya.",
    "Ke depannya, saya ingin memperdalam ilmu sains dan teknik (STEM) serta mengembangkan kemampuan untuk menyelesaikan masalah nyata. Saya bercita-cita melanjutkan pendidikan ke perguruan tinggi luar negeri yang mendukung perkembangan akademik dan keterampilan saya, lalu menghasilkan karya yang bermanfaat bagi masyarakat. Bagi saya, keberhasilan bukan hanya tentang pencapaian pribadi, tetapi juga tentang bagaimana ilmu dapat memberi manfaat bagi orang lain."
  ].forEach(text=>{const paragraph=document.createElement("p");paragraph.className="private-about-paragraph";paragraph.textContent=text;aboutCard.appendChild(paragraph);});
  aboutSection.appendChild(aboutCard);page.appendChild(aboutSection);

  const docsSection=document.createElement("section");docsSection.className="private-page-section";docsSection.id="private-documentation";
  const docsHeading=document.createElement("div");docsHeading.className="private-section-heading";
  const docsEyebrow=document.createElement("p");docsEyebrow.className="private-eyebrow";docsEyebrow.textContent="03 / DOCUMENTATION";
  const docsTitle=document.createElement("h2");docsTitle.textContent="Photos and documents";
  docsHeading.append(docsEyebrow,docsTitle);docsSection.appendChild(docsHeading);
  const docsIntro=document.createElement("p");docsIntro.className="private-section-intro";docsIntro.textContent="A visual archive of activities, projects, certificates, and learning records.";docsSection.appendChild(docsIntro);
  if(files.length){
    const gallery=document.createElement("div");gallery.className="private-gallery";
    files.forEach(file=>{
      const card=document.createElement("article");card.className="private-document-card";
      const kind=String(file.kind||file.type||file.mimeType||"").toLowerCase();
      const isImage=kind==="image"||kind.startsWith("image/")||/\\.(png|jpe?g|webp|gif)$/i.test(file.name||"");
      const preview=document.createElement("div");preview.className="private-document-preview";
      if(isImage&&(file.thumbnailUrl||file.previewUrl||file.url)){
        const img=document.createElement("img");img.src=file.thumbnailUrl||file.previewUrl||file.url;img.alt=file.name||"Documentation image";img.loading="lazy";preview.appendChild(img);
      }else{
        const icon=document.createElement("span");icon.className="private-document-icon";icon.innerHTML=isImage?'<i class="fa-solid fa-image"></i>':'<i class="fa-solid fa-file-pdf"></i>';preview.appendChild(icon);
      }
      const body=document.createElement("div");body.className="private-document-body";
      const title=document.createElement("h3");title.textContent=file.name||"Untitled document";
      const description=document.createElement("p");description.textContent=file.description||file.category||"Private documentation";
      body.append(title,description);
      const target=file.previewUrl||file.downloadUrl||file.url;
      if(target){
        const action=document.createElement("a");action.className="private-document-link";action.href=target;action.target="_blank";action.rel="noopener noreferrer";action.textContent=isImage?"Open image":"Open document";body.appendChild(action);
      }
      card.append(preview,body);gallery.appendChild(card);
    });
    docsSection.appendChild(gallery);
  }else{
    const empty=document.createElement("p");empty.className="private-empty";empty.textContent=(docs&&docs.message)||"No private documentation has been added yet.";docsSection.appendChild(empty);
  }
  page.appendChild(docsSection);


  const footer=document.createElement("footer");footer.className="private-page-footer";footer.textContent="Private profile · Access is limited to the authenticated session.";page.appendChild(footer);
  privateResult.appendChild(page);
  const close=document.createElement("button");close.type="button";close.className="button button-ghost private-close-button";close.textContent="Close private page";close.addEventListener("click",closePrivateModal);privateResult.appendChild(close);
  privateExpiryTimer=setTimeout(()=>{clearPrivateData();const notice=document.createElement("p");notice.className="private-session-expired";notice.textContent="Your private session expired. Enter the password again to continue.";privateResult.appendChild(notice);privateResult.hidden=false;},20*60*1000);
}
window.addEventListener("message",event=>{
  if(event.origin!==location.origin||event.source!==frame.contentWindow)return;
  if(!event.data||typeof event.data!=="object")return;
  if(event.data.type==="BIODATA_AUTH_SUCCESS")renderPrivateData(event.data.payload);
  if(event.data.type==="BIODATA_AUTH_ERROR"){
    frame.hidden=false;
    if(event.data.message)console.warn("Private login:",event.data.message);
  }
});
const menuToggle=document.getElementById("menu-toggle"),navLinks=document.querySelector(".nav-links");
menuToggle.addEventListener("click",()=>{const open=navLinks.classList.toggle("is-open");menuToggle.setAttribute("aria-expanded",String(open));});
navLinks.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{navLinks.classList.remove("is-open");menuToggle.setAttribute("aria-expanded","false");}));
/* Keep the selected navigation item synchronized with the visible section. */
const sectionLinks=[...navLinks.querySelectorAll('a[href^="#"]')];
const observedSections=sectionLinks
  .map(link=>document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const navBar=document.querySelector(".nav-bar");

function setActiveNav(sectionId){
  sectionLinks.forEach(link=>{
    const active=link.getAttribute("href")==="#"+sectionId;
    link.classList.toggle("active",active);
    if(active)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  });
}

function updateActiveNav(){
  if(!observedSections.length)return;
  const navHeight=navBar?navBar.getBoundingClientRect().height:0;
  const activationLine=navHeight+20;
  let currentSection=null;

  observedSections.forEach(section=>{
    if(section.getBoundingClientRect().top<=activationLine){
      currentSection=section.id;
    }
  });

  if(currentSection)setActiveNav(currentSection);
  else sectionLinks.forEach(link=>{
    link.classList.remove("active");
    link.removeAttribute("aria-current");
  });
}

let navUpdatePending=false;
function scheduleActiveNavUpdate(){
  if(navUpdatePending)return;
  navUpdatePending=true;
  requestAnimationFrame(()=>{
    updateActiveNav();
    navUpdatePending=false;
  });
}

sectionLinks.forEach(link=>link.addEventListener("click",()=>{
  setActiveNav(link.getAttribute("href").slice(1));
  scheduleActiveNavUpdate();
}));

window.addEventListener("scroll",scheduleActiveNavUpdate,{passive:true});
window.addEventListener("resize",scheduleActiveNavUpdate);
updateActiveNav();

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
  if(documentationFiles.length)renderDocumentation();
}
function renderDocumentation(){
  const id=currentLanguage==="id";
  const query=docsSearch.value.trim().toLowerCase(),filter=docsFilter.value;
  const filtered=documentationFiles.filter(file=>{
    const matchesType=filter==="all"||(filter==="image"&&file.kind==="image")||(filter==="pdf"&&file.kind==="pdf");
    const haystack=[file.name,file.description,file.category].join(" ").toLowerCase();
    return matchesType&&haystack.includes(query);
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
    const category=document.createElement("span");category.className="documentation-category";category.textContent=file.kind==="pdf"?(id?"DOKUMEN PDF":"PDF DOCUMENT"):(id?"FOTO":"PHOTO");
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
docsSearch.addEventListener("input",renderDocumentation);docsFilter.addEventListener("change",renderDocumentation);
document.getElementById("documentation-viewer-close").addEventListener("click",closeDocumentationPreview);
docsViewer.querySelector("[data-close-document]").addEventListener("click",closeDocumentationPreview);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&docsViewer.classList.contains("is-open"))closeDocumentationPreview();});
loadDocumentation();
