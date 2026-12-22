const PLAN={
A:{title:"Upper A",items:[
["Chest press presa neutra",3,"8–12","90–120 s","Solo se indolore; escursione controllata."],
["Rematore chest-supported",3,"8–12","90 s","Torace supportato."],
["Lat machine presa neutra",3,"8–12","90 s","Senza slancio."],
["Alzate laterali ai cavi",2,"12–15","60 s","Carico leggero e movimento tollerato."],
["Curl manubri",2,"10–12","60 s","Controlla la discesa."],
["Pushdown ai cavi",2,"10–12","60 s","Gomiti stabili."]]},
B:{title:"Lower",items:[
["Hack squat",3,"8–10","120 s","Range controllato."],
["Romanian deadlift",3,"8–10","120 s","Se la posizione della spalla dà fastidio, sostituisci con hip thrust."],
["Leg curl",3,"10–12","75 s","Controlla entrambe le fasi."],
["Leg extension",2,"10–15","60 s","Senza slancio."],
["Calf raise",3,"12–15","60 s","Pausa in allungamento."],
["Dead bug",2,"10 per lato","45 s","Zona lombare stabile."]]},
C:{title:"Upper B",items:[
["Lat machine neutra",3,"8–12","90 s","Movimento controllato."],
["Chest press inclinata leggera",2,"10–12","90 s","Facoltativa: solo se completamente tollerata; altrimenti sospendi."],
["Rematore al cavo",3,"10–12","90 s","Senza compensi."],
["Reverse pec deck",2,"12–15","60 s","Escursione senza dolore."],
["Alzate laterali ai cavi",2,"12–15","60 s","Leggere e controllate."],
["Hammer curl",2,"10–12","60 s","Polsi neutri."],
["Pushdown",2,"10–12","60 s","Senza dolore."]]}
};
const KEY="gymProgression_v1";let db=load(),current="A",draft={},timerSec=90,timerInt=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{history:[]}}catch{return {history:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function toast(s){let t=document.querySelector("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
function lastFor(name){for(const h of db.history){const x=h.exercises?.find(e=>e.name===name);if(x)return x}return null}
function renderWorkout(){const p=PLAN[current];document.querySelector("#dayTitle").textContent=p.title;let html="";
p.items.forEach((it,i)=>{let [name,n,range,rest,note]=it;let prev=lastFor(name);let vals=draft[name]||Array.from({length:n},(_,k)=>({kg:prev?.sets?.[k]?.kg??"",reps:"",done:false}));draft[name]=vals;
html+=`<article class="exercise"><div class="exhead"><h3>${name}</h3><span class="tag">${n} × ${range}</span></div><div class="hint">${note}</div>${prev?`<div class="last">ULTIMA VOLTA · ${prev.sets.map(s=>`${s.kg||"—"} kg × ${s.reps||"—"}`).join(" / ")}</div>`:""}
${vals.map((s,k)=>`<div class="setrow"><span>Serie ${k+1}</span><input inputmode="decimal" placeholder="kg" aria-label="Peso serie ${k+1}" data-ex="${i}" data-set="${k}" data-field="kg" value="${s.kg}"><input inputmode="numeric" placeholder="rep" aria-label="Ripetizioni serie ${k+1}" data-ex="${i}" data-set="${k}" data-field="reps" value="${s.reps}"><button class="check ${s.done?"done":""}" data-check="${i}" data-set="${k}">${s.done?"✓":"○"}</button></div>`).join("")}
<button class="ghost" data-rest="${rest}">Avvia recupero · ${rest}</button></article>`});
document.querySelector("#exerciseList").innerHTML=html;
document.querySelectorAll("[data-ex]").forEach(el=>el.addEventListener("input",e=>{let ex=+el.dataset.ex,k=+el.dataset.set,f=el.dataset.field,name=p.items[ex][0];draft[name][k][f]=el.value}));
document.querySelectorAll("[data-check]").forEach(el=>el.onclick=()=>{let name=p.items[+el.dataset.check][0],s=draft[name][+el.dataset.set];s.done=!s.done;renderWorkout()});
document.querySelectorAll("[data-rest]").forEach(el=>el.onclick=()=>startTimer(parseRest(el.dataset.rest)));
}
function parseRest(s){return s.includes("120")?120:s.includes("90")?90:s.includes("75")?75:60}
function startTimer(n){timerSec=n;document.querySelector("#timer").classList.remove("hidden");showTimer();if(timerInt)clearInterval(timerInt);timerInt=setInterval(()=>{if(timerSec>0){timerSec--;showTimer()}else{clearInterval(timerInt);timerInt=null;showTimer();toast("Recupero terminato")}},1000);document.querySelector("#timerToggle").textContent="Pausa"}
function showTimer(){document.querySelector("#timerValue").textContent=String(Math.floor(timerSec/60)).padStart(2,"0")+":"+String(timerSec%60).padStart(2,"0")}
document.querySelector("#timerToggle").onclick=()=>{if(timerInt){clearInterval(timerInt);timerInt=null;document.querySelector("#timerToggle").textContent="Riprendi"}else{timerInt=setInterval(()=>{if(timerSec>0){timerSec--;showTimer()}else{clearInterval(timerInt);timerInt=null;toast("Recupero terminato")}},1000);document.querySelector("#timerToggle").textContent="Pausa"}};
document.querySelector("#timerReset").onclick=()=>{if(timerInt)clearInterval(timerInt);timerInt=null;timerSec=90;showTimer();document.querySelector("#timerToggle").textContent="Avvia"};
document.querySelector("#daySelect").onchange=e=>{current=e.target.value;draft={};renderWorkout()};
document.querySelector("#finishBtn").onclick=()=>{let exercises=PLAN[current].items.map(it=>({name:it[0],sets:(draft[it[0]]||[]).map(s=>({...s}))})).filter(e=>e.sets.some(s=>s.kg!==""||s.reps!==""));if(!exercises.length){toast("Registra almeno una serie");return}db.history.unshift({id:Date.now(),date:new Date().toISOString(),day:current,title:PLAN[current].title,exercises});save();draft={};renderWorkout();renderHistory();toast("Allenamento salvato")};
function renderHistory(){let el=document.querySelector("#historyList");if(!db.history.length){el.innerHTML='<div class="empty">Ancora nessun allenamento registrato.</div>';return}el.innerHTML=db.history.map(h=>`<div class="historyItem"><b>${h.title}</b><small>${new Date(h.date).toLocaleString("it-IT")}</small>${h.exercises.map(e=>`<p>${e.name}: ${e.sets.map(s=>`${s.kg||"—"} kg × ${s.reps||"—"}${s.done?" ✓":""}`).join(" · ")}</p>`).join("")}</div>`).join("")}
function renderPlan(){document.querySelector("#planList").innerHTML=Object.values(PLAN).map(p=>`<div class="historyItem"><b>${p.title}</b>${p.items.map(i=>`<p>${i[0]} <small> · ${i[1]}×${i[2]}</small></p>`).join("")}</div>`).join("")}
function exportData(){let blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="gym-progression-backup.json";a.click();URL.revokeObjectURL(a.href)}
document.querySelector("#exportBtn").onclick=exportData;document.querySelector("#backupBtn").onclick=exportData;
document.querySelector("#importFile").onchange=async e=>{try{let x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.history))throw Error();db=x;save();renderHistory();toast("Backup importato")}catch{toast("File backup non valido")}};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelector("#"+b.dataset.tab).classList.add("active")});
renderWorkout();renderHistory();renderPlan();if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
