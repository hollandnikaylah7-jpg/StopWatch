const $=id=>document.getElementById(id);
const NAMES=["Crimson Blade Academy","Starlight Drifters","Tides of Ember","Neon Ronin","Moonlit Alchemist","Iron Sparrow","The Last Lantern","Skyward Kitchen","Ghost Circuit","Petal Storm","Voidwalker Kei","Harbor of Echoes","Clockwork Dragon","Summer Orbit","Shadow Courier","Blue Hour Club","Thunder Shrine","Paper Planet","Frostbound Knights","Glitch Idol","Wandering Oni","Rift Hunters","Cherry Static","Salt &amp; Steel"];
const GEN=["Action","Fantasy","Sci-Fi","Romance","Comedy","Drama","Mystery","Slice of Life"];
const SH=[];for(let i=0;i<60;i++){const mv=i%7===3;SH.push({id:i,t:NAMES[i%24]+(i>=24?" "+(Math.floor(i/24)+1):""),g:GEN[(i*3)%8],ty:mv?"Movie":"Show",lg:i%3?"Sub":"Dub",ep:mv?1:[12,24,13,26,52,100,220,12][i%8],h:(i*47)%360})}
const S={cur:0,e:1,play:false,skip:true,auto:true,spd:1,cc:"Off",ql:"1080p",srv:0,lang:"Sub",rec:[3,7,11],prog:0,notify:true};
/* storage with in-memory fallback */
const mem={},KEY="stopwatch-state",SAVE=["cur","e","lang","srv","ql","spd","cc","auto","skip","rec","notify"];
const ST={get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]===undefined?null:mem[k]}},set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}}};
function save(){ST.set(KEY,JSON.stringify(Object.fromEntries(SAVE.map(k=>[k,S[k]]))))}
try{const sv=JSON.parse(ST.get(KEY)||"null");if(sv&&typeof sv==="object"){SAVE.forEach(k=>{if(k in sv)S[k]=sv[k]});
 if(!(S.cur>=0&&S.cur<60))S.cur=0;if(!(S.e>=1&&S.e<=SH[S.cur].ep))S.e=1;S.rec=(Array.isArray(S.rec)?S.rec:[]).filter(i=>SH[i]).slice(0,3);if(!S.rec.length)S.rec=[3,7,11];
 if(!(S.srv>=0&&S.srv<4))S.srv=0;if(S.lang!=="Dub")S.lang="Sub";if(!(S.spd>0))S.spd=1}}catch(e){}
["spd","cc","ql"].forEach(k=>{const el=document.getElementById(k);if(el)el.value=String(S[k])});
const cov=s=>`<div class="cover" style="background:linear-gradient(160deg,hsl(${s.h} 55% 38%),hsl(${(s.h+60)%360} 45% 16%))">${s.t.replace(/&amp;/g,"&")[0]}<small>${s.ty}</small></div>`;
const card=s=>`<button type="button" class="card" aria-label="${s.t.replace(/&amp;/g,"&")}" onclick="watch(${s.id})">${cov(s)}<div class="ct">${s.t}</div></button>`;
const PG=["Home","Search","Watch","Profile"],HS=["home","search","watch","profile"];
const NI=['<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/></svg>','<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>','<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M10 10l5 3-5 3zM9 2h6"/></svg>','<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/></svg>'];
$("nav").innerHTML=PG.map((p,i)=>`<button onclick="go(${i})" aria-label="${p}">${NI[i]}${p}<i></i></button>`).join("");
$("toc").firstElementChild.insertAdjacentHTML("beforeend",PG.map((p,i)=>`<button onclick="go(${i})">${p}</button>`).join(""));
const pager=$("pager");
function hidx(){const i=HS.indexOf(location.hash.slice(1));return i<0?0:i}
function goHash(sm){pager.scrollTo({left:hidx()*pager.clientWidth,behavior:sm?"smooth":"auto"})}
function go(i){toc(0);try{if(location.hash!=="#"+HS[i])history.pushState(null,"","#"+HS[i])}catch(e){}pager.scrollTo({left:i*pager.clientWidth,behavior:"smooth"})}
window.addEventListener("popstate",()=>goHash(true));
let mt;function syncHash(){const i=Math.round(pager.scrollLeft/pager.clientWidth);try{if(HS[i]!==location.hash.slice(1))history.replaceState(null,"","#"+HS[i])}catch(e){}}
function toc(o){$("toc").classList.toggle("on",!!o)}
function mark(){const i=Math.round(pager.scrollLeft/pager.clientWidth);[...$("nav").children].forEach((b,j)=>b.classList.toggle("on",i===j))}
pager.addEventListener("scroll",()=>{mark();clearTimeout(mt);mt=setTimeout(syncHash,150)},{passive:true});mark();
/* home */
const top5=[...SH].sort((a,b)=>(b.id*37%53)-(a.id*37%53)).slice(0,5);let fi=0;
$("feat").innerHTML='<div id="dots">'+top5.map(()=>"<i></i>").join("")+"</div>"+top5.map((s,i)=>`<div class="sl" style="background:linear-gradient(160deg,hsl(${s.h} 55% 36%),hsl(${(s.h+60)%360} 45% 14%))"><svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="tr" cx="22" cy="22" r="19"/><circle class="sw2" cx="22" cy="22" r="19"/></svg><div class="rk">#${i+1}</div><div class="tt">${s.t}</div><div class="mt">${s.ty} · ${s.g} · Top this week</div></div>`).join("");
$("feat").onclick=()=>watch(top5[fi].id);$("feat").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();watch(top5[fi].id)}};
function feat(){[...$("feat").querySelectorAll(".sl")].forEach((e,i)=>e.classList.toggle("on",i===fi));[...$("dots").children].forEach((e,i)=>e.classList.toggle("on",i===fi))}
feat();setInterval(()=>{fi=(fi+1)%5;feat()},3500);
function loopRows(){const g=$("newGrid");g.innerHTML="";for(let r=0;r<3;r++){const ids=Array.from({length:12},(_,k)=>SH[24+r+3*k]);const row=document.createElement("div");row.className="row hs";row.innerHTML=ids.map(card).join("").repeat(3);g.appendChild(row);
 const per=()=>(row.children[1].offsetLeft-row.children[0].offsetLeft)*12;row.scrollLeft=per();
 row.addEventListener("scroll",()=>{const p=per();if(row.scrollLeft<p*.5)row.scrollLeft+=p;else if(row.scrollLeft>=p*1.5)row.scrollLeft-=p},{passive:true})}}
loopRows();
/* results */
GEN.forEach(g=>$("fg").insertAdjacentHTML("beforeend",`<option>${g}</option>`));
let pgN=0,list=[];
function fl(){pgN=0;renderRes()}
function renderRes(){const q=$("q").value.toLowerCase(),g=$("fg").value,l=$("fl").value,t=$("ft").value,e=$("fe").value.split("-").map(Number);
 list=SH.filter(s=>s.t.toLowerCase().includes(q)&&(!g||s.g===g)&&(!l||s.lg===l||s.id%2===0)&&(!t||s.ty===t)&&(!e[0]||(s.ep>=e[0]&&s.ep<=e[1])));
 const pages=Math.max(1,Math.ceil(list.length/30));pgN=Math.min(pgN,pages-1);
 $("pn").textContent=`Page ${pgN+1} of ${pages}`;
 $("resGrid").innerHTML=list.length?list.slice(pgN*30,pgN*30+30).map(card).join(""):'<div class="empty">No results match your filters<button class="clr" onclick="clr()">Clear filters</button></div>'}
function clr(){$("q").value="";["fg","fl","ft","fe"].forEach(k=>$(k).value="");fl()}
function pg(d){const pages=Math.max(1,Math.ceil(list.length/30));pgN=(pgN+d+pages)%pages;renderRes()}
renderRes();
/* watch */
const I=(p)=>`<svg viewBox="0 0 24 24">${p}</svg>`;
let timer;
function watch(id){S.cur=id;S.e=1;S.prog=0;S.rec=[id,...S.rec.filter(x=>x!==id)].slice(0,3);S.play=true;renderWatch();go(2);$("p2").scrollTop=0}
function renderWatch(){const s=SH[S.cur];
 $("pbg").style.background=`linear-gradient(135deg,hsl(${s.h} 55% 34%),hsl(${(s.h+60)%360} 45% 12%))`;
 $("wt").innerHTML=s.t;
 $("eps").innerHTML=Array.from({length:s.ep},(_,i)=>`<button class="${i+1===S.e?"on":""}" onclick="S.e=${i+1};S.prog=0;S.play=true;renderWatch()">${i+1}</button>`).join("");
 const srv=["Kumo","Sakura","Nimbus","Hikari"];
 for(const [k,l] of [["subRow","Sub"],["dubRow","Dub"]])$(k).innerHTML=srv.map((n,i)=>`<button class="${S.lang===l&&S.srv===i?"on":""}" onclick="S.lang='${l}';S.srv=${i};renderWatch()">${n}</button>`).join("")+`<button class="lang" onclick="S.lang='${l}';renderWatch()">${l.toUpperCase()}</button>`;
 $("recent").innerHTML=S.rec.map(i=>card(SH[i])).join("");$("recentHome").innerHTML=$("recent").innerHTML;
 const r=SH.filter(x=>x.g===s.g&&x.id!==s.id).slice(0,2);
 $("rec").innerHTML="<h3>Similar shows</h3>"+r.map(card).join("");
 upd()}
function upd(){const s=SH[S.cur];syncSw();save();
 $("pinfo").innerHTML=`<b>${s.t}</b><br>${s.ty==="Movie"?"Movie":"Episode "+S.e+" / "+s.ep} · ${S.lang} · ${S.ql} · ${S.spd}x${S.cc!=="Off"?" · CC "+S.cc:""}`;
 $("bPlay").innerHTML=(S.play?I('<path d="M7 5v14M17 5v14"/>')+"Pause":I('<path d="M6 4l14 8-14 8z"/>')+"Play");
 $("bSkip").classList.toggle("off",!S.skip);$("bNext").classList.toggle("off",!S.auto);
 $("bar").style.width=S.prog+"%";
 clearInterval(timer);if(S.play)timer=setInterval(tick,100)}
function tick(){S.prog+=S.spd*.5+(S.skip&&S.prog<6?3:0);if(S.prog>=100){S.prog=0;const s=SH[S.cur];if(S.auto){S.e=S.e<s.ep?S.e+1:(s.ep===1?1:S.e);renderWatch();return}S.play=false;upd();return}$("bar").style.width=S.prog+"%"}
function togglePlay(){S.play=!S.play;upd()}
function tg(k){S[k]=!S[k];upd()}
function ep(d){const s=SH[S.cur];const n=S.e+d;if(n>=1&&n<=s.ep){S.e=n;S.prog=0;renderWatch()}}
function fs(){const p=$("player");try{(p.requestFullscreen||p.webkitRequestFullscreen).call(p)}catch(e){}}
renderWatch();

/* picture in picture: a hidden video fed from a canvas that mirrors the player */
const pv=document.createElement("video"),pc=document.createElement("canvas"),px=pc.getContext("2d");
pc.width=640;pc.height=360;pv.muted=true;pv.playsInline=true;pv.setAttribute("playsinline","");pv.autoPictureInPicture=true;
pv.style.cssText="position:fixed;width:2px;height:2px;opacity:0;pointer-events:none";document.body.appendChild(pv);
function drawPip(){const s=SH[S.cur],T=s.t.replace(/&amp;/g,"&");const g=px.createLinearGradient(0,0,640,360);g.addColorStop(0,`hsl(${s.h} 30% 38%)`);g.addColorStop(1,`hsl(${(s.h+60)%360} 28% 16%)`);px.fillStyle=g;px.fillRect(0,0,640,360);
 px.fillStyle="#F6EEE8";px.textAlign="center";px.font="700 34px Georgia,serif";px.fillText(T,320,150);px.font="20px system-ui,sans-serif";px.fillText((s.ty==="Movie"?"Movie":"Episode "+S.e+" / "+s.ep)+" · "+S.lang+" · "+S.ql,320,192);px.font="40px system-ui,sans-serif";px.fillText(S.play?"▶":"❚❚",320,262);
 px.fillStyle="rgba(246,238,232,.25)";px.fillRect(0,350,640,10);px.fillStyle="#EADCD1";px.fillRect(0,350,640*S.prog/100,10)}
setInterval(drawPip,250);
function toast(m){let t=document.querySelector(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=m;t.style.display="block";clearTimeout(t._h);t._h=setTimeout(()=>t.style.display="none",2600)}
async function pip(quiet){
 try{
  if(document.pictureInPictureElement){await document.exitPictureInPicture();return}
  if(pv.webkitPresentationMode==="picture-in-picture"){pv.webkitSetPresentationMode("inline");return}
  drawPip();if(!pv.srcObject)pv.srcObject=pc.captureStream(10);await pv.play();
  if(pv.requestPictureInPicture&&document.pictureInPictureEnabled!==false)await pv.requestPictureInPicture();
  else if(pv.webkitSetPresentationMode)pv.webkitSetPresentationMode("picture-in-picture");
  else throw 0;
 }catch(e){if(!quiet)toast("Picture in picture isn’t available here")}}
pv.addEventListener("enterpictureinpicture",()=>$("bPip").classList.add("act"));
pv.addEventListener("leavepictureinpicture",()=>$("bPip").classList.remove("act"));
pv.addEventListener("webkitpresentationmodechanged",()=>$("bPip").classList.toggle("act",pv.webkitPresentationMode==="picture-in-picture"));
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.play&&Math.round(pager.scrollLeft/pager.clientWidth)===2&&!document.pictureInPictureElement)pip(true)});
try{const ms=navigator.mediaSession;if(ms){ms.setActionHandler("enterpictureinpicture",()=>pip(true));ms.setActionHandler("play",()=>{S.play=true;upd()});ms.setActionHandler("pause",()=>{S.play=false;upd()});ms.setActionHandler("nexttrack",()=>ep(1));ms.setActionHandler("previoustrack",()=>ep(-1))}}catch(e){}

/* settings switches stay in sync with player state */
function syncSw(){document.querySelectorAll(".set[data-k]").forEach(b=>{const k=b.dataset.k,on=k==="dub"?S.lang==="Dub":!!S[k];b.lastElementChild.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})}
function sw(b){const k=b.dataset.k,on=!b.lastElementChild.classList.contains("on");
 if(k==="dub"){S.lang=on?"Dub":"Sub";renderWatch()}else{S[k]=on;upd()}
 toast(b.firstChild.textContent+": "+(on?"on":"off"))}
$("player").addEventListener("keydown",e=>{if(e.target===$("player")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();togglePlay()}});
syncSw();goHash(false);mark();
