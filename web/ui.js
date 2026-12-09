/* Postav si Říčansko – rozhraní pro hráče (bez admin nástrojů). Admin: ?admin=fofrburg96 */
(function(){
"use strict";
const QS=new URLSearchParams(location.search);const ADMIN=QS.get("admin")==="fofrburg96";
const $=id=>document.getElementById(id);
document.body.classList.add(ADMIN?"admin":"player");
if(ADMIN)return;
const IG="https://www.instagram.com/radar_ricansko/";
/* odkaz přímo pod nejnovější díl (rozhodnuti.json: "dil_url"); dokud není, vede na profil */
let DILURL="";const IGD=()=>DILURL||IG;const relinkIG=()=>{if(DILURL)document.querySelectorAll('a[href="'+IG+'"]').forEach(a=>a.href=DILURL)};
const START=new Date(2026,10,16);// den 1 = po 16. 11. 2026
const dayDate=d=>{const x=new Date(START);x.setDate(x.getDate()+d-1);return x.toLocaleDateString("cs-CZ",{weekday:"short",day:"numeric",month:"numeric"})};
const KP=(window.KALAMITA&&KALAMITA.PRAHY_PLNE)||[5,15,40,100,250],KZ=(window.KALAMITA&&KALAMITA.PRAHY_ZNAME)||5,KLVL=n=>KP.reduce((k,p,i)=>k+(i<KZ&&n>=p?1:0),0);
const TIERN={wood:"Osada",bronze:"Vesnice",silver:"Městys",gold:"Město",plat:"Velkoměsto"};const FORTN=n=>["Bez opevnění","🪵 Plot","🧱 Zeď","🛡️ Tvrz","🏰 Hrad","🏰 Pevnost"][KLVL(n)];
const TIERC={wood:"#8f6a43",bronze:"#cf7d3f",silver:"#8d97a8",gold:"#d99a00",plat:"#3fb4e6"};
/* další stupeň: {to, lab}; to=null = práh ještě není vyhlášený (hrad a pevnost se určí po prvním dni) */
const nextTier=n=>{const k=KLVL(n),L=["do plotu","do zdi","do tvrze","do hradu","do pevnosti"];if(k>=5)return null;return k<KZ?{to:KP[k],lab:L[k]}:{to:null,lab:["","","","hrad","pevnost"][k]}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plural=(n,a,b,c)=>n===1?a:n>=2&&n<=4?b:c;
/* příběh po dnech (scénář), doplněný o automatické hlášení z dat */
const STORY={
 1:{t:"Vánoční ostrov",x:"Říčansko je ostrov a blíží se zima, jakou jsme ještě nezažili. Napiš do komentáře obec, ve které bydlíš, a postaví se ti tam dům. Čím víc vás bude, tím silnější opevnění. Přežije jediná obec."},
 2:{t:"První vánice",x:"Večer přijde první vánice a nejslabší obce vypadnou. Pět obyvatel postaví plot, patnáct zeď a čtyřicet tvrz. Kolik je potřeba na hrad a pevnost, se dozvíš v dílu 2. Kdo už dům má, píše svou obec znovu: každý komentář je bod na doplňky."},
 3:{t:"Bigfoot",x:"První vánice je za námi a z lesa vyšel Bigfoot. Komentářem „bigfoot - obec“ rozhodnete, kterou obec večer odnese."},
 4:{t:"Druhá vánice",x:"Bigfoot si vybral. Večer přijde druhá vánice, silnější než ta první. Napiš svou obec a zavolej sousedy."},
 5:{t:"Zlý sněhulák",x:"Druhá vánice je za námi a na poli ožil Zlý sněhulák. Komentářem „sněhulák - obec“ rozhodnete, kterou obec večer zasype."},
 6:{t:"Třetí vánice",x:"Sněhulák si vybral. Večer přijde třetí vánice. Každý komentář se počítá."},
 7:{t:"Obří kapr",x:"Třetí vánice je za námi a z rybníka se vynořil Obří kapr. Komentářem „kapr - obec“ rozhodnete, kterou obec večer spolkne."},
 8:{t:"Čtvrtá vánice",x:"Kapr si vybral. Večer přijde čtvrtá a poslední vánice. Po ní zůstanou jen čtyři obce."},
 9:{t:"Ledový golem",x:"Z moře vylezl Ledový golem. Komentářem „golem - obec“ rozhodnete, kterou obec rozdrtí. Do finále jdou tři."},
 10:{t:"Finále",x:"Tři obce, jeden vítěz. Napiš do komentáře obec, která má vyhrát. V pět je konec."}
};
const TABN={rank:"Obce",story:"Příběh",build:"Vylepšení",stats:"Čísla",info:"Jak hrát"};
const TABI={rank:"🏆",story:"📅",build:"🛡️",stats:"📈",info:"❓"};
const TABS=["rank","story","build","stats","info"];

const root=document.createElement("div");root.id="pui";root.innerHTML=`
<div id="pTop" class="glass">
 <div class="pTitle"><h1 id="pH1">Vánoční kalamita <span>na Říčansku</span></h1><span id="pSub" class="pDay">Den 1</span><button id="pSearchBtn" class="ico" aria-label="Hledat">🔍</button></div>
 <div class="pStats">
  <span class="chip"><b id="kPop">0</b>obyvatel</span>
  <span class="chip"><b id="kAlive">0<i id="kTot"></i></b>oživených obcí</span>
  <button id="pCrown" class="chip crown" hidden></button><span id="pDemo" class="chip" hidden title="Hra ještě nezačala, na mapě jsou vymyšlení hráči">🧪 ukázková data</span>
  <button id="pCenter" class="chip center" title="Střed ostrova">🎄 Vánoční strom</button>
  <div class="pSearch"><input id="pQ" type="search" placeholder="Tvůj nick z IG nebo obec" autocomplete="off" spellcheck="false"><div id="pRes"></div></div>
 </div>
</div>
<div id="pSide" class="glass">
 <div class="pBrand"><span class="logo">RADAR</span><span class="tag">#postavsiricansko</span><button id="pSideX" class="x" aria-label="Zavřít">×</button></div>
 <div class="pTabs">${TABS.map(t=>`<button data-t="${t}"${t==="rank"?' class="on"':""}><i>${TABI[t]}</i>${TABN[t]}</button>`).join("")}</div>
 ${TABS.map(t=>`<div id="pane-${t}" class="pPane"${t==="rank"?"":" hidden"}></div>`).join("")}
</div>
<div id="pTown" class="glass" hidden></div>
<a id="pCta" href="${IGD()}" target="_blank" rel="noopener"><span class="dot"></span><span class="long"><b>Chceš domek?</b> Sleduj @radar_ricansko a napiš svou obec pod nejnovější díl</span><span class="short"><b>Chceš domek?</b> Napiš obec pod nejnovější díl</span><span class="arr">→</span></a>
<nav id="pNav">${["rank","story","find","build","info"].map(t=>`<button data-s="${t}"><i>${t==="find"?"🔍":TABI[t]}</i><span>${t==="find"?"Můj domek":TABN[t]}</span></button>`).join("")}</nav>`;
document.body.appendChild(root);

/* ---------- záložky ---------- */
let curTab="rank";
root.querySelectorAll(".pTabs button").forEach(b=>b.onclick=()=>tab(b.dataset.t));
function tab(t){curTab=t;root.querySelectorAll(".pTabs button").forEach(x=>x.classList.toggle("on",x.dataset.t===t));TABS.forEach(k=>$("pane-"+k).hidden=k!==t);render(t)}
root.querySelectorAll("#pNav button").forEach(b=>b.onclick=()=>{const s=b.dataset.s;if(s==="find"){const o=!$("pTop").classList.contains("open");closeSheets(true);$("pTop").classList.toggle("open",o);if(o)$("pQ").focus();return}const open=$("pSide").classList.contains("sheet")&&curTab===s;closeSheets();if(open)return;tab(s);$("pSide").classList.add("sheet");root.querySelectorAll("#pNav button").forEach(x=>x.classList.toggle("on",x===b))});
$("pSideX").onclick=()=>closeSheets();
$("pCenter").onclick=()=>{closeSheets();if(GAME.focusCenter)GAME.focusCenter()};
$("pSearchBtn").onclick=()=>{const o=$("pTop").classList.toggle("open");if(o){closeSheets(true);$("pQ").focus()}};
function closeSheets(keepSearch){$("pSide").classList.remove("sheet");if(!keepSearch)$("pTop").classList.remove("open");root.querySelectorAll("#pNav button").forEach(x=>x.classList.remove("on"))}

function erbImg(u,cls){return u?`<img class="${cls||"erb"}" src="${u}" alt="">`:`<span class="${cls||"erb"} ph"></span>`}
function render(t){if(t==="rank")renderRank();else if(t==="story")renderStory();else if(t==="build")renderBuild();else if(t==="stats")renderStats();else renderInfo()}

/* ---------- obce ---------- */
function renderRank(){const r=GAME.ranking();const rv=GAME.revive();$("pane-rank").innerHTML=`<div class="paneHead"><b>Žebříček obcí</b><small>${r.some(t=>t.players>=rv)?"podle počtu obyvatel · zeleně přírůstek za týden":"Obec ožije při "+rv+" obyvatelích. Najdi tu svoji:"}</small></div>`+r.map((t,i)=>{
 const alive=t.players>=rv;const nt=alive?nextTier(t.players):{to:rv,lab:"do oživení"};const pct=nt&&nt.to?Math.min(100,t.players/nt.to*100):100;
 return`<button class="rk${alive?"":" dead"}${t.crown?" crowned":""}" data-n="${esc(t.name)}"><span class="pos">${i+1}</span>${erbImg(t.erbUrl)}<span class="nm"><b>${t.crown?"👑 ":""}${esc(t.name)}</b>
 <span class="bar"><i style="width:${pct}%;background:${alive?TIERC[t.tier]:"#b8a990"}"></i></span><small>${alive?(nt?(nt.to?`${t.players} obyvatel · ještě ${nt.to-t.players} ${nt.lab}`:`${t.players} obyvatel · další je ${nt.lab}, práh oznámíme v dílu 2`):`${t.players} obyvatel · pevnost`):(t.players?`🏚️ chybí ${rv-t.players} do oživení`:`zatím nikdo · buď první`)}</small></span>${t.week?`<span class="wk" title="přírůstek za týden">+${t.week}</span>`:""}</button>`}).join("")+`<button class="rkMore" type="button">Grafy a čísla →</button>`;
 $("pane-rank").querySelectorAll(".rk").forEach(b=>b.onclick=()=>{closeSheets();GAME.focusTown(b.dataset.n)});const rm=$("pane-rank").querySelector(".rkMore");if(rm)rm.onclick=()=>tab("stats")}

/* ---------- příběh po dnech ---------- */
function storyFacts(d,latest){const L=GAME.dayLog(d);const f=[];
 if(latest){let dd=null;try{dd=GAME.dayData&&GAME.dayData()}catch(e){}
  if(dd&&dd.topComment&&dd.topComment.text)f.push(`<li><i>💬</i><span>Lidi si přáli: <b>„${esc(dd.topComment.text)}“</b></span></li>`);
  const cr=GAME.crown();if(cr)f.push(`<li><i>👑</i><span>Korunu má <b>${esc(cr.name)}</b></span></li>`)}
 L.revived.forEach(n=>f.push(`<li><i>🏡</i><span><b>${esc(n)}</b> ožila</span></li>`));
 L.built.forEach(b=>f.push(`<li><i>${b.emoji}</i><span><b>${esc(b.town)}</b> postavila ${esc(b.text)}${b.job?` <small>(${esc(b.job)})</small>`:""}</span></li>`));
 return f}
function storyDay(d,latest){const s=STORY[d];const facts=storyFacts(d,latest);
 return`<div class="day${latest?" today":""}"><div class="dn"><b>Den ${d}</b><small>${dayDate(d)}</small></div><div class="dc">${s&&s.ph?`<span class="ph">${s.ph}</span>`:""}${s?`<h4>${esc(s.t)}</h4><p>${esc(s.x)}</p>`:""}${facts.length?`<ul>${facts.join("")}</ul>`:(s?"":`<p class="q">Klidný den na radaru.</p>`)}</div></div>`}
function renderStory(){const d0=GAME.info().day;let h=`<div class="paneHead"><b>Příběh Říčanska</b><small>co se dnes stalo na mapě</small></div>${decisionsHtml()}<div class="tl">${storyDay(d0,true)}</div>`;
 if(d0>1){h+=`<details class="old"><summary><span>Starší dny</span><em>${d0-1}</em></summary><div class="tl">`;for(let d=d0-1;d>=1;d--)h+=storyDay(d,false);h+=`</div></details>`}
 h+=`<p class="next">Co bude dál? Sleduj reely na <a href="${IGD()}" target="_blank" rel="noopener">@radar_ricansko</a>.</p>`;$("pane-story").innerHTML=h}

/* ---------- vylepšení obce ---------- */
function renderBuild(){const D=(window.KALAMITA&&KALAMITA.DOPLNKY)||[];const P=(window.KALAMITA&&KALAMITA.PRAHY)||[];const el=$("pane-build");
 el.innerHTML=`<div class="paneHead"><b>Vylepšení obce</b><small>Každý komentář s názvem obce je bod. Obec si za body odemyká vylepšení v tomto pořadí a každé dává ochranu proti mrazu.</small></div><div class="cgrid">`+D.map((d,k)=>`<div class="cit"><div class="av" style="font-size:34px;width:54px;text-align:center">${d.emoji||"✨"}</div><div><b>${k+1}. ${esc(d.nazev)}</b><span class="th">+${d.ochrana} ochrany</span><small>${esc(d.popis||"")} Cena: ${d.zaklad} bodů + ${d.naHlavu} za obyvatele.</small></div></div>`).join("")+`</div><p class="next">Obec roste podle počtu obyvatel: osada s plotem (od ${KP[0]}), vesnice se zdí (${KP[1]}), městys s tvrzí (${KP[2]}), ${KZ>3?`město s hradem (${KP[3]})`:"město s hradem"} a ${KZ>4?`velkoměsto s pevností (${KP[4]})`:"velkoměsto s pevností"}.${KZ<5?" Prahy pro hrad a pevnost oznámíme v dílu 2.":""}</p>`}

/* ---------- čísla ---------- */
function renderStats(){const H=GAME.history();const r=GAME.ranking();const i=GAME.info();const rv=GAME.revive();
 const top=r.slice(0,5).map(t=>t.name);const week=r.slice().sort((a,b)=>b.week-a.week)[0];
 $("pane-stats").innerHTML=`<div class="paneHead"><b>Čísla Říčanska</b><small>vývoj od dne 1</small></div>
 <div class="kpi2"><div><b>${i.pop}</b><span>obyvatel</span></div><div><b>${r.filter(t=>t.players>=rv).length}/${i.total}</b><span>ožilých obcí</span></div>
 <div><b>${week&&week.week?esc(week.name):"–"}</b><span>nejrychlejší tento týden${week&&week.week?` (+${week.week})`:""}</span></div><div><b>${r[0]&&r[0].players?esc(r[0].name):"–"}</b><span>největší obec 👑</span></div></div>
 <h5>Obyvatelé celkem</h5><canvas id="chTot" height="150"></canvas><h5>Top 5 obcí</h5><canvas id="chTop" height="170"></canvas><div class="legend" id="chLeg"></div>`;
 const COLS=["#2F4AA8","#e0572b","#2fa35a","#d99a00","#7c3aed"];
 drawChart($("chTot"),H.days,[{v:H.total,c:"#2F4AA8",fill:true}]);
 drawChart($("chTop"),H.days,top.map((n,k)=>({v:H.towns[n]||H.days.map(()=>0),c:COLS[k]})));
 $("chLeg").innerHTML=top.map((n,k)=>`<span><i style="background:${COLS[k]}"></i>${esc(n)}</span>`).join("")}
function drawChart(cv,days,series){const dpr=Math.min(2,devicePixelRatio||1);const w=cv.clientWidth||300,h=+cv.getAttribute("height");cv.width=w*dpr;cv.height=h*dpr;cv.style.height=h+"px";const g=cv.getContext("2d");g.scale(dpr,dpr);
 const max=Math.max(1,...series.flatMap(s=>s.v));const pl=34,pr=8,pt=8,pb=20;const X=i=>pl+(w-pl-pr)*(days.length<2?0:i/(days.length-1)),Y=v=>pt+(h-pt-pb)*(1-v/max);
 g.font="11px Inter,system-ui";g.fillStyle="#6b7595";g.strokeStyle="rgba(10,18,51,.1)";g.lineWidth=1;
 for(let k=0;k<=3;k++){const v=Math.round(max*k/3),y=Y(v);g.beginPath();g.moveTo(pl,y);g.lineTo(w-pr,y);g.stroke();g.textAlign="right";g.fillText(v,pl-6,y+4)}
 g.textAlign="center";const st=Math.max(1,Math.ceil(days.length/6));days.forEach((d,i)=>{if(i%st===0||i===days.length-1)g.fillText("D"+d,X(i),h-5)});
 series.forEach(s=>{g.beginPath();s.v.forEach((v,i)=>i?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v)));g.strokeStyle=s.c;g.lineWidth=2.2;g.lineJoin="round";g.stroke();
  if(s.fill){g.lineTo(X(s.v.length-1),Y(0));g.lineTo(X(0),Y(0));g.closePath();const gr=g.createLinearGradient(0,pt,0,h-pb);gr.addColorStop(0,s.c+"44");gr.addColorStop(1,s.c+"00");g.fillStyle=gr;g.fill()}
  const li=s.v.length-1;g.fillStyle=s.c;g.beginPath();g.arc(X(li),Y(s.v[li]),3.2,0,7);g.fill()})}

/* ---------- jak hrát ---------- */
let infoDone=false;
function renderInfo(){if(infoDone)return;infoDone=true;const rv=GAME.revive();const jn=GAME.jobN();
 const frames=["wood","bronze","silver","gold","plat"].map(t=>{const d=ERB.E.find(e=>e[0]==="Říčany");return`<div class="lg"><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(ERB.erb(d,t))}" alt=""><b>${TIERN[t]}</b><small>${{wood:`${KP[0]}–${KP[1]-1} obyvatel · plot`,bronze:`${KP[1]}–${KP[2]-1} obyvatel · zeď`,silver:KZ>3?`${KP[2]}–${KP[3]-1} obyvatel · tvrz`:`od ${KP[2]} obyvatel · tvrz`,gold:KZ>3?`od ${KP[3]} obyvatel · hrad`:"hrad · práh oznámíme",plat:KZ>4?`od ${KP[4]} obyvatel · pevnost`:"pevnost · práh oznámíme"}[t]}</small></div>`}).join("");
 $("pane-info").innerHTML=`<div class="paneHead"><b>Jak hrát</b></div>
 <p class="lead">Říčansko je vánoční ostrov a každý den ho zasáhne větší vánoční kalamita. <b>Kdo se přidá, dostane domek se svým nickem</b>. Přežije jediná obec.</p>
 <ol class="steps"><li><b>Sleduj @radar_ricansko</b><span>Hra běží na Instagramu Radaru.</span></li>
 <li><b>Připoj se: napiš obec, kde bydlíš</b><span>První komentář s obcí ti postaví domek. Jeden účet = jeden domek.</span></li>
 <li><b>Pak piš jen název obce</b><span>Každý další komentář („Mukařov, Mukařov…“) je bod pro obec: z bodů roste opevnění a doplňky proti mrazu. Čím víc, tím líp.</span></li>
 <li><b>Ráno v 9 najdi svůj domek</b><span>Mapa se mění jednou denně, s novým dílem. Kdo napíše do 17:00, je tam hned další ráno. Hledej podle nicku.</span></li></ol>
 <h5>🏚️ Opuštěné obce</h5><p>Pod ${rv} obyvatel je obec opuštěná: šedé domy, šedý erb. Každý nový obyvatel jeden dům opraví, při ${rv} obec <b>ožije</b>.</p>
 <h5>🛡️ Z osady velkoměsto</h5><p>Obec roste s počtem obyvatel a s ní i rámeček erbu.</p><div class="lgs">${frames}</div>
 <h5>👑 Koruna</h5><p>Vznáší se nad obcí s <b>nejvíc obyvateli</b>. Kdo ji předběhne, ten ji vezme.</p>
 <h5>🏅 Zakladatelé</h5><p>Prvních 5 obyvatel každé obce jsou její zakladatelé.</p>
 <h5>🧊 Mráz a kalamity</h5><p>Každý večer po 17:00 zasáhne ostrov kalamita. Mráz sílí od jinovatky po zasypané Říčansko. Obec s opevněním (plot, zeď, tvrz, hrad, pevnost) a doplňky vydrží víc.</p>
 <h5>🦶 Bigfoot</h5><p>V některé dny se objeví Bigfoot. Napiš „bigfoot - Mukařov“ a hlasuješ, kterou obec napadne. Slabě opevněná obec zmizí.</p>
 <a class="cta" href="${IGD()}" target="_blank" rel="noopener">Hrát na Instagramu</a>
 <p class="fine">Nechceš být ve hře? Napiš nám DM a domek odstraníme. Hra je fikce a zábava: bez cen. Mapa © OpenStreetMap.</p>`}

/* ---------- karta obce ---------- */
let curTown=null;
GAME.onTownFocus=n=>{curTown=n;GAME.closeInfo();renderTown()};
function renderTown(){document.body.classList.toggle("card-open",!!curTown||info.classList.contains("on"));if(!curTown)return;const t=GAME.townInfo(curTown);const rv=t.revive;const alive=t.players>=rv;const nt=nextTier(t.players);const el=$("pTown");el.hidden=false;
 const H=GAME.history();const ser=H.towns[t.name]||[];
 el.innerHTML=`<button class="x" id="pTownX" aria-label="Zavřít">×</button><div class="tHead">${erbImg(t.erbUrl,"erbL")}<div><h3>${esc(t.name)}</h3><span class="tier" style="--c:${alive?TIERC[t.tier]:"#9b8b6e"}">${alive?FORTN(t.players):"🏚️ Opuštěná obec"}</span></div></div>
 <div class="tStats"><div><b>${t.players}</b><span>obyvatel</span></div><div><b>${t.kal?t.kal.doplnky.length:0}</b><span>vylepšení</span></div><div><b>${alive?(nt?(nt.to?nt.to-t.players:"?"):"✓"):rv-t.players}</b><span>${alive?(nt?(nt.to?nt.lab:"další je "+nt.lab):"má pevnost"):"do oživení"}</span></div></div>
 ${t.crown?`<p class="note gold">👑 <b>Koruna!</b> Největší obec Říčanska. Kdo ji předběhne?</p>`:""}
 ${alive?"":`<p class="note">🏚️ V obci stojí ${t.abandoned} ${plural(t.abandoned,"opuštěný dům","opuštěné domy","opuštěných domů")}. Každý nový obyvatel jeden opraví. Při ${rv} obyvatelích obec ožije!</p>`}
 ${t.linked&&t.linked.length?`<p class="note">🤝 Spojeno s: <b>${t.linked.map(esc).join(", ")}</b></p>`:""}
 ${ser.length>1&&t.players?`<canvas id="tSpark" height="54"></canvas>`:""}
 <p class="lm">📍 ${esc(t.landmark)}</p>
 ${t.kal&&t.kal.doplnky.length&&window.KALAMITA?`<div class="sp">${t.kal.doplnky.map(id=>{const d=KALAMITA.DOPLNKY.find(x=>x.id===id);return d?`<span>${d.emoji} ${esc(d.nazev)}</span>`:""}).join("")}</div>`:""}
 
 ${t.founders.length?`<p class="fd"><small>Zakladatelé</small>${t.founders.map(esc).join(" · ")}</p>`:""}
 <a class="cta" id="pTownGo" href="${IGD()}" target="_blank" rel="noopener">Bydlím tady · zkopírovat „${esc(t.name)}“</a>`;
 {const go=$("pTownGo");if(go)go.addEventListener("click",()=>{try{navigator.clipboard&&navigator.clipboard.writeText(t.name)}catch(e){}go.textContent="Zkopírováno ✓ vlož do komentáře pod díl"})}
 $("pTownX").onclick=()=>{el.hidden=true;curTown=null;renderTown()};
 const sp=$("tSpark");if(sp)drawChart(sp,H.days,[{v:ser,c:alive?TIERC[t.tier]:"#9b8b6e",fill:true}])}
const info=$("info");new MutationObserver(()=>{if(info.classList.contains("on")){$("pTown").hidden=true;curTown=null}document.body.classList.toggle("card-open",!!curTown||info.classList.contains("on"))}).observe(info,{attributes:true,attributeFilter:["class"]});

/* ---------- hledání ---------- */
/* mapa se mění jednou denně v 9:00; kdo napsal obec do 17:00, je tam další ráno, po 17:00 o den později */
const pragueHour=()=>{try{return +new Intl.DateTimeFormat("cs-CZ",{timeZone:"Europe/Prague",hour:"numeric",hourCycle:"h23"}).format(new Date())}catch(e){return new Date().getHours()}};
const waitMsg=()=>{const h=pragueHour(),go=` Ještě nemáš napsáno? <a href="${IGD()}" target="_blank" rel="noopener">Napiš obec pod nejnovější díl.</a>`;
 if(h<9)return`<b>Zatím tě tu nevidíme.</b> Dnešní mapa vyjde po 9:00. Kdo napsal obec včera do 17:00, bude tu ráno.`+go;
 if(h<10)return`<b>Mapa se právě mění.</b> Nové domky naskakují mezi 9:00 a 9:30, zkus to za chvíli znovu.`+go;
 if(h<17)return`<b>Zatím tě tu nevidíme.</b> Obec napsaná včera do 17:00 už tu má být: zkus nick přesně jako na Instagramu. Obec napsaná dnes do 17:00 tu bude <b>zítra ráno</b>.`+go;
 return`<b>Zatím tě tu nevidíme.</b> Obec napsaná dnes po 17:00 se staví až <b>pozítří ráno</b>. Dřívější komentáře už tu být mají: zkus nick přesně jako na Instagramu.`+go};
const rememberNick=v=>{try{if(v&&v.length>=3)localStorage.setItem("psr_nick",v.replace(/^@/,""))}catch(e){}};
const q=$("pQ"),res=$("pRes");
const fold=x=>x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
q.addEventListener("input",()=>{const v=q.value.trim();if(!v){res.innerHTML="";return}
 const towns=GAME.ranking().filter(t=>fold(t.name).includes(fold(v))).slice(0,4);const ppl=GAME.find(v);
 res.innerHTML=(towns.map(t=>`<button data-k="t" data-n="${esc(t.name)}">${erbImg(t.erbUrl,"erbS")}<span><b>${esc(t.name)}</b><small>${t.players} obyvatel</small></span></button>`).join("")+
  ppl.map(p=>`<button data-k="h" data-n="${esc(p.town)}" data-i="${p.idx}"><span class="hs">🏠</span><span><b>${esc(p.nick)}</b><small>${esc(p.town)} · obyvatel č. ${String(p.no).padStart(4,"0")}</small></span></button>`).join(""))||`<div class="empty">${waitMsg()}<br><small>Nick si pamatujeme, příště ti domek ukážeme hned.</small></div>`;if(!towns.length&&!ppl.length)rememberNick(v);
 res.querySelectorAll("button").forEach(b=>b.onclick=()=>{q.value="";res.innerHTML="";closeSheets();q.blur();if(b.dataset.k==="t")GAME.focusTown(b.dataset.n);else{$("pTown").hidden=true;curTown=null;GAME.select(b.dataset.n,+b.dataset.i)}})});
q.addEventListener("keydown",e=>{if(e.key==="Enter"){const b=res.querySelector("button");if(b)b.click()}if(e.key==="Escape"){q.value="";res.innerHTML="";q.blur()}});
document.addEventListener("pointerdown",e=>{if(res.innerHTML&&!e.target.closest(".pSearch"))res.innerHTML=""});

/* ---------- název státu a vlajka v hlavičce (po dílu 1; game.js volá GAME.onStat) ---------- */
(function(){const h=$("pH1");if(!h)return;const set=st=>{if(!st||!st.nazev){h.innerHTML="Vánoční kalamita <span>na Říčansku</span>";return}
 h.innerHTML=(st.svg?`<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(st.svg)}" style="height:.8em;border-radius:3px;margin-right:.35em;vertical-align:-.06em;box-shadow:0 0 0 1px rgba(10,18,51,.15)">`:"")+`<span>${esc(st.nazev)}</span>`};
 GAME.onStat=set;if(GAME.stat)set(GAME.stat())})();
/* ---------- kompas: popisky na dial zůstávají vzpřímené (game.js otáčí #compass .n) ---------- */
(function(){const n=document.querySelector("#compass .n");const c=$("compass");if(!n||!c||!GAME.onFrame)return;let last="";
 GAME.onFrame(()=>{const tr=n.style.transform;if(tr===last)return;last=tr;const m=/rotate\((-?[\d.e+-]+)rad\)/.exec(tr);c.style.setProperty("--r",m?(-m[1])+"rad":"0rad")})})();

/* ---------- rozhodnutí: co se dnes rozhoduje a co už rozhodnuto bylo (rozhodnuti.json, plní se večer s dílem) ---------- */
let DEC=null;
/* otázka patří ke dni hry: když je v souboru včerejší, neukazuje se jako dnešní */
const decToday=()=>{const d=DEC&&DEC.dnes;if(!d||!d.otazka)return null;try{const day=GAME.info().day;if(d.den&&day&&+d.den!==+day)return null}catch(e){}return d};
function decisionsHtml(){if(!DEC)return"";let h="";const d=decToday();
 if(d&&d.otazka)h+=`<div class="decNow"><small>Dnes se rozhoduje${d.den?" · den "+esc(d.den):""}</small><b>${esc(d.otazka)}</b>${d.detail?`<span>${esc(d.detail)}</span>`:""}<a href="${IGD()}" target="_blank" rel="noopener">Napsat pod díl</a><em>Hlasuje se do ${esc(d.do||"17:00")}</em></div>`;
 const H=(DEC.historie||[]).slice().reverse();
 if(H.length)h+=`<details class="old" open><summary><span>Síň rozhodnutí</span><em>${H.length}</em></summary><div class="decList">${H.map(x=>`<div><small>Den ${esc(x.den)}</small><b>${esc(x.otazka)}</b><span>Vyhrálo: <b>${esc(x.vitez)}</b>${x.autor?` · navrhl(a) ${esc(x.autor)}`:""}${x.hlasy?` · ${esc(x.hlasy)} lajků`:""}</span></div>`).join("")}</div></details>`;
 return h}
fetch("rozhodnuti.json?t="+Math.floor(Date.now()/60000),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(j&&typeof j==="object"){DEC=j;if(typeof j.dil_url==="string"&&/^https:\/\/(www\.)?instagram\.com\//.test(j.dil_url)){DILURL=j.dil_url;relinkIG()}if(curTab==="story")render("story");showDecChip()}}).catch(()=>{});
function showDecChip(){const d=decToday();if(!d||$("pDec"))return;document.body.classList.add("has-dec");const b=document.createElement("button");b.id="pDec";b.type="button";b.innerHTML=`<i>🗳️</i><span><small>Dnes se rozhoduje</small><b>${esc(d.otazka)}</b></span>`;b.onclick=()=>{closeSheets();tab("story");$("pSide").classList.add("sheet")};root.appendChild(b)}

/* ---------- uvítání pro nové lidi (jednou; ?uvod=1 ho vynutí, ?uvod=0 vypne) ---------- */
(function(){const f=QS.get("uvod");let seen=false;try{seen=!!localStorage.getItem("psr_uvod")}catch(e){}
 if(f==="0"||(seen&&f!=="1"))return;
 const w=setInterval(()=>{if(!window.done)return;clearInterval(w);setTimeout(()=>{
  const el=document.createElement("div");el.id="pWelcome";el.setAttribute("role","dialog");el.setAttribute("aria-label","Jak to funguje");
  const late=pragueHour()>=17;
  el.innerHTML=`<div class="wCard"><small>#postavsiricansko</small><h2>Vánoční kalamita na Říčansku</h2>
   <ol><li><b>Napiš obec, kde bydlíš</b><span>do komentáře pod nejnovější díl na Instagramu @radar_ricansko. Postavíme ti tam domek.</span></li>
   <li><b>${late?"Pozítří":"Zítra"} ráno tu stojí tvůj domek</b><span>${late?"dnešní uzávěrka v 17:00 už byla":"stačí napsat dnes do 17:00"}, mapa se mění jednou denně po 9:00</span></li>
   <li><b>Pak piš jen název obce</b><span>každý komentář je bod: obec se opevní a přežije vánoční kalamitu</span></li></ol>
   <a class="wGo" href="${IGD()}" target="_blank" rel="noopener">Napsat obec pod díl</a><button class="wFind" type="button">Už mám napsáno · najít můj domek</button><button class="wSkip" type="button">Jen se rozhlédnu</button></div>`;
  const close=()=>{el.classList.add("out");try{localStorage.setItem("psr_uvod","1")}catch(e){}setTimeout(()=>el.remove(),300)};
  el.querySelector(".wSkip").onclick=close;el.querySelector(".wGo").addEventListener("click",()=>{try{localStorage.setItem("psr_uvod","1")}catch(e){}});
  el.querySelector(".wFind").onclick=()=>{close();$("pTop").classList.add("open");setTimeout(()=>$("pQ").focus(),320)};
  el.addEventListener("keydown",e=>{if(e.key==="Escape")close()});document.body.appendChild(el);el.querySelector(".wSkip").focus({preventScroll:true})},700)},250)})();

/* ---------- můj domek: odkaz ?nick=… nebo nick zapamatovaný z hledání ---------- */
(function(){const w=setInterval(()=>{if(!window.done)return;clearInterval(w);let n=QS.get("nick")||"",fromLink=!!n;if(!n){try{n=localStorage.getItem("psr_nick")||""}catch(e){}}n=n.replace(/^@/,"").trim();if(!n)return;
 let hit=null;try{hit=(GAME.find(n)||[]).find(p=>fold(String(p.nick).replace(/^@/,""))===fold(n))}catch(e){}if(!hit)return;
 if(fromLink){setTimeout(()=>{$("pTown").hidden=true;curTown=null;GAME.select(hit.town,hit.idx)},900);return}
 const b=document.createElement("button");b.id="pMine";b.type="button";b.innerHTML=`<i>🏠</i><span><small>Tvůj domek stojí</small><b>${esc(hit.nick)} · ${esc(hit.town)}</b></span>`;b.onclick=()=>{b.remove();closeSheets();$("pTown").hidden=true;curTown=null;GAME.select(hit.town,hit.idx)};root.appendChild(b)},300)})();

/* ---------- sdílení domku: odkaz ?nick=… (telefon nabídne sdílení, jinde se zkopíruje) ---------- */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".shareMine");if(!b)return;const n=(b.dataset.nick||"").replace(/^@/,"");if(!n)return;
 const url=location.origin+location.pathname+"?nick="+encodeURIComponent(n);const done=t=>{b.textContent=t};
 if(navigator.share){navigator.share({title:"Vánoční kalamita na Říčansku",text:"Můj domek na vánočním Říčansku",url}).catch(()=>{})}
 else{try{navigator.clipboard.writeText(url).then(()=>done("Odkaz zkopírován ✓"),()=>done(url))}catch(err){done(url)}}});

/* ---------- aktualizace ---------- */
function upd(){const i=GAME.info();const r=GAME.ranking();const rv=GAME.revive();$("pSub").textContent=`Den ${i.day} · ${dayDate(i.day)}`;
 $("kPop").textContent=i.pop.toLocaleString("cs-CZ");$("kAlive").firstChild.textContent=r.filter(t=>t.players>=rv).length;$("kTot").textContent="/"+i.total;
 {const dt=$("demoTag"),pd=$("pDemo");if(dt&&pd)pd.hidden=dt.style.display==="none"}const cr=GAME.crown();const cb=$("pCrown");cb.hidden=!cr;if(cr){cb.innerHTML=`<i>👑</i><b>${esc(cr.name)}</b><span>největší obec</span>`;cb.title="Korunu má "+cr.name;cb.onclick=()=>{closeSheets();GAME.focusTown(cr.name)}}
 if(curTab==="rank"||curTab==="story"||curTab==="stats")render(curTab);renderTown();fitTop()}
function fitTop(){document.documentElement.style.setProperty("--topB",($("pTop").offsetTop+$("pTop").offsetHeight+12)+"px")}
new ResizeObserver(fitTop).observe($("pTop"));addEventListener("resize",fitTop);fitTop();
GAME.onUpdate=()=>{clearTimeout(upd.t);upd.t=setTimeout(upd,150)};
const wait=setInterval(()=>{if(window.done){clearInterval(wait);upd();setTimeout(upd,1500)}},200);
})();
