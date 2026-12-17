const $=id=>document.getElementById(id);
const mem={},store={get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]??null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}}};
const GEN=["Action","Fantasy","Sci-Fi","Romance","Comedy","Drama","Mystery","Slice of Life"];
/* One show per line: title|genre|type|episodes|image
   The last part is the "image" field: pasting an image URL there replaces the generated art. Leave it empty to use generated art. */
const RAW=`Mononoke|Mystery|Show|12|https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR61QaxjT8bcddHhXWgxSqFdCHbNKbrWUVBQ05xOuizrw&s=10
Black Clover|Fantasy|Show|170|https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5yqZV0vGtEhI003iu4znbxYTXuN5rSnNwRuB2oJPB5A&s=10
K-On!|Slice of Life|Show|27|https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2rYDekXVsx5QJr2p7VUdDyrx0XN8jHq9aVITZdbnd2w&s=10
JoJo's Bizarre Adventure: Stardust Crusaders|Action|Show|48|https://static.wikia.nocookie.net/jjba/images/3/3b/StadustAnime-Promo.jpg/revision/latest?cb=20161111024204
Naruto Shippuden|Action|Show|500|
One Piece|Fantasy|Show|1100|
Fullmetal Alchemist: Brotherhood|Fantasy|Show|64|
Death Note|Mystery|Show|37|
Attack on Titan|Action|Show|87|
Your Name|Romance|Movie|1|
Spirited Away|Fantasy|Movie|1|
Cowboy Bebop|Sci-Fi|Show|26|
Steins;Gate|Sci-Fi|Show|24|
Demon Slayer|Action|Show|44|
Jujutsu Kaisen|Action|Show|47|
Bleach|Action|Show|366|
Hunter x Hunter|Action|Show|148|
My Hero Academia|Action|Show|138|
Fruits Basket|Romance|Show|63|
Spy x Family|Comedy|Show|37|
Haikyu!!|Drama|Show|85|
Violet Evergarden|Drama|Show|13|
Clannad|Drama|Show|49|
Toradora!|Romance|Show|25|
Gintama|Comedy|Show|367|
Mob Psycho 100|Comedy|Show|37|
One-Punch Man|Comedy|Show|24|
Vinland Saga|Drama|Show|48|
Monster|Mystery|Show|74|
Erased|Mystery|Show|12|
Psycho-Pass|Sci-Fi|Show|22|
Ghost in the Shell|Sci-Fi|Movie|1|
Akira|Sci-Fi|Movie|1|
Neon Genesis Evangelion|Sci-Fi|Show|26|
Serial Experiments Lain|Sci-Fi|Show|13|
Frieren: Beyond Journey's End|Fantasy|Show|28|
Mushishi|Mystery|Show|46|
Barakamon|Slice of Life|Show|12|
Non Non Biyori|Slice of Life|Show|24|
Lucky Star|Slice of Life|Show|24|
Nichijou|Comedy|Show|26|
Azumanga Daioh|Comedy|Show|26|
Konosuba|Comedy|Show|20|
Kaguya-sama: Love Is War|Romance|Show|37|
Horimiya|Romance|Show|13|
A Silent Voice|Drama|Movie|1|
Weathering With You|Romance|Movie|1|
Princess Mononoke|Fantasy|Movie|1|
Howl's Moving Castle|Fantasy|Movie|1|
Made in Abyss|Fantasy|Show|25|
Re:Zero|Fantasy|Show|66|
Sword Art Online|Action|Show|96|
Fairy Tail|Fantasy|Show|328|
Dragon Ball Z|Action|Show|291|
Chainsaw Man|Action|Show|12|
Dr. Stone|Sci-Fi|Show|57|
Code Geass|Sci-Fi|Show|50|
Trigun|Action|Show|26|
Samurai Champloo|Action|Show|26|
Bocchi the Rock!|Comedy|Show|12|
Lycoris Recoil|Action|Show|13|
Cyberpunk: Edgerunners|Sci-Fi|Show|10|
Odd Taxi|Mystery|Show|13|
Angel Beats!|Drama|Show|13|
Anohana|Drama|Show|11|
Ping Pong the Animation|Drama|Show|11|`;
const SH=RAW.trim().split("\n").map((l,i)=>{const [t,g,ty,ep,image]=l.split("|");return{id:i,t,g,ty,lg:i%3?"Sub":"Dub",ep:+ep,h:(i*47)%360,image:image||""}});
/* shows and episodes added by the viewer (saved in this browser) */
let CU={shows:[],add:{},eps:{}};try{const c=JSON.parse(store.get("sw_custom")||"{}");CU={shows:c.shows||[],add:c.add||{},eps:c.eps||{}}}catch(e){}
const BASE=SH.length;
const mk=(c,i)=>({id:i,t:c.t,g:c.g,ty:c.ty,lg:i%3?"Sub":"Dub",ep:+c.ep,h:(i*47)%360,image:c.image||""});
SH.forEach(s=>{if(CU.add[s.t])s.ep+=CU.add[s.t]});
CU.shows.forEach(c=>SH.push(mk(c,SH.length)));
const epInfo=(s,n)=>(CU.eps[s.t]||{})[n];
/* saved state */
let saved={};try{saved=JSON.parse(store.get("sw_state")||"{}")}catch(e){}
const S=Object.assign({cur:0,e:1,play:false,skip:true,auto:true,dub:false,notify:true,spd:1,cc:"Off",ql:"1080p",srv:0,lang:"Sub",rec:[3,7,11],prog:0,started:false},saved,{play:false,prog:0});
S.rec=(S.rec||[]).filter(i=>SH[i]);if(!SH[S.cur])S.cur=0;if(S.dub&&!saved.lang)S.lang="Dub";
function save(){const{cur,e,skip,auto,dub,notify,spd,cc,ql,srv,lang,rec,started}=S;store.set("sw_state",JSON.stringify({cur,e,skip,auto,dub,notify,spd,cc,ql,srv,lang,rec,started}))}
/* generated art: seeded from the title so it always looks the same */
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rnd=a=>()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const PAL=[["#7A4B3A","#2B1B17","#E9C9A8"],["#5E4A55","#201619","#E8CFC4"],["#8A6A4F","#2D211A","#F3DEC0"],["#6B4F4A","#1F1513","#E7BFAE"],["#4F4A45","#191614","#D9C5B2"],["#8B5E4B","#2A1812","#F1D2B9"],["#715B6A","#1E1519","#E9D3D0"],["#9A7358","#33231B","#F6E6CE"]];
const esc=x=>x.replace(/&/g,"&amp;").replace(/</g,"&lt;"),ea=x=>esc(x).replace(/"/g,"&quot;");
let AID=0;
function art(s,nt){const r=rnd(hash(s.t)),[a,b,c]=PAL[Math.floor(r()*PAL.length)],g=s.g,k="a"+(++AID);let m="";
 if(g==="Action"){for(let i=0;i<7;i++){const x=r()*260-30,w=6+r()*26;m+=`<polygon points="${x},0 ${x+w},0 ${x+w-90},300 ${x-90},300" fill="${c}" opacity="${.12+r()*.28}"/>`}m+=`<circle cx="${60+r()*80}" cy="${90+r()*40}" r="${34+r()*16}" fill="${c}" opacity=".9"/><path d="M0 ${200+r()*30}L200 ${150+r()*30}V300H0Z" fill="${b}" opacity=".85"/>`}
 else if(g==="Fantasy"){m+=`<circle cx="${70+r()*60}" cy="${80+r()*30}" r="${38+r()*14}" fill="${c}" opacity=".92"/>`;for(let q=0;q<3;q++)m+=`<path d="M-10 300L${30+r()*60} ${170+q*28+r()*20}L${80+r()*40} ${220+q*20}L${130+r()*40} ${160+q*30+r()*20}L210 300Z" fill="${b}" opacity="${.35+q*.22}"/>`}
 else if(g==="Sci-Fi"){for(let i=0;i<26;i++)m+=`<circle cx="${r()*200}" cy="${r()*200}" r="${r()*1.6+.4}" fill="${c}" opacity=".8"/>`;const R=44+r()*14;m+=`<circle cx="100" cy="105" r="${R}" fill="${c}"/><ellipse cx="100" cy="105" rx="${R*1.7}" ry="${R*.36}" fill="none" stroke="${b}" stroke-width="5" transform="rotate(${-20+r()*40} 100 105)"/>`;for(let i=0;i<6;i++)m+=`<path d="M0 ${210+i*14}H200" stroke="${c}" opacity="${.4-i*.05}"/>`}
 else if(g==="Romance"){for(let i=0;i<14;i++){const x=r()*200,y=r()*230,z=8+r()*16;m+=`<ellipse cx="${x}" cy="${y}" rx="${z}" ry="${z*.55}" fill="${c}" opacity="${.35+r()*.5}" transform="rotate(${r()*180} ${x} ${y})"/>`}m+=`<circle cx="100" cy="95" r="${30+r()*10}" fill="${c}" opacity=".9"/>`}
 else if(g==="Comedy"){for(let i=0;i<16;i+=2){const n=i*Math.PI/8;m+=`<path d="M100 105L${100+Math.cos(n)*300} ${105+Math.sin(n)*300}L${100+Math.cos(n+.2)*300} ${105+Math.sin(n+.2)*300}Z" fill="${c}" opacity=".2"/>`}m+=`<circle cx="100" cy="105" r="${36+r()*10}" fill="${c}"/><circle cx="88" cy="98" r="4" fill="${b}"/><circle cx="112" cy="98" r="4" fill="${b}"/><path d="M86 116Q100 130 114 116" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>`}
 else if(g==="Drama"){for(let i=0;i<22;i++){const x=r()*200,y=r()*200;m+=`<path d="M${x} ${y}l-6 22" stroke="${c}" stroke-width="1.6" opacity="${.25+r()*.4}"/>`}for(let i=0;i<4;i++)m+=`<ellipse cx="100" cy="225" rx="${20+i*22}" ry="${5+i*5}" fill="none" stroke="${c}" opacity="${.7-i*.16}" stroke-width="2"/>`}
 else if(g==="Mystery"){m+=`<circle cx="${110+r()*40}" cy="75" r="40" fill="${c}"/><circle cx="${126+r()*40}" cy="68" r="36" fill="${a}"/>`;for(let q=0;q<3;q++)m+=`<ellipse cx="${r()*200}" cy="${170+q*26}" rx="140" ry="16" fill="${c}" opacity=".16"/>`;m+=`<path d="M82 300V215Q82 190 100 190Q118 190 118 215V300Z" fill="${b}"/><circle cx="100" cy="176" r="12" fill="${b}"/>`}
 else{m+=`<circle cx="${60+r()*80}" cy="${80+r()*30}" r="30" fill="${c}"/>`;for(let q=0;q<3;q++)m+=`<path d="M0 ${190+q*26}Q${50+r()*40} ${150+q*26} 110 ${185+q*24}T200 ${180+q*26}V300H0Z" fill="${b}" opacity="${.3+q*.25}"/>`}
 const L=[];let cu="";for(const w of s.t.split(" ")){if(cu&&(cu+" "+w).length>12){L.push(cu);cu=w}else cu=cu?cu+" "+w:w}L.push(cu);let ln=L.slice(0,3);if(L.length>3)ln[2]+="…";
 const mx=Math.max(...ln.map(x=>x.length)),fs=Math.min(28,172/(mx*.56)),y0=264-(ln.length-1)*fs*1.05;
 const tx=ln.map((x,i)=>`<text x="14" y="${(y0+i*fs*1.05).toFixed(1)}" font-family="Spectral,Georgia,serif" font-weight="800" font-size="${fs.toFixed(1)}" fill="#F6EEE8">${esc(x)}</text>`).join("");
 return `<svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(s.t)} cover"><defs><linearGradient id="${k}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><pattern id="${k}d" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r=".9" fill="#F6EEE8" opacity=".16"/></pattern><linearGradient id="${k}s" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${b}" stop-opacity="0"/><stop offset="1" stop-color="${b}" stop-opacity=".92"/></linearGradient></defs><rect width="200" height="300" fill="url(#${k})"/>${m}<rect width="200" height="300" fill="url(#${k}d)"/><rect width="200" height="300" fill="url(#${k}s)"/>${nt?"":`<text x="14" y="${(y0-fs-4).toFixed(1)}" font-family="Figtree,system-ui,sans-serif" font-size="10" font-weight="600" fill="${c}">${s.g}</text>${tx}`}</svg>`}
const pic=(s,nt)=>s.image?`<img src="${s.image}" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=art(SH[${s.id}])">`:art(s,nt);
const cov=s=>`<span class="cover">${pic(s)}<small>${s.ty}</small></span>`;
const card=s=>`<button type="button" class="card" onclick="watch(${s.id})" aria-label="Watch ${esc(s.t)}">${cov(s)}<span class="ct">${esc(s.t)}</span></button>`;
function avatar(n){const r=rnd(hash(n)),p=PAL[Math.floor(r()*8)],sk=["#F1D3BC","#D9A98A","#B9805F","#8C5A41"][Math.floor(r()*4)],hr=["#2B1B17","#4A2E22","#6B3F2A","#1F1C1B"][Math.floor(r()*4)];return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${p[0]}"/><circle cx="52" cy="10" r="14" fill="${p[2]}" opacity=".5"/><path d="M8 64C10 46 22 42 32 42S54 46 56 64Z" fill="${p[1]}"/><rect x="28" y="34" width="8" height="10" fill="${sk}"/><ellipse cx="32" cy="28" rx="11" ry="13" fill="${sk}"/><path d="M20 28Q18 12 32 12Q47 12 44 28Q40 20 32 20Q26 20 20 28Z" fill="${hr}"/><circle cx="27.5" cy="29" r="1.4" fill="${hr}"/><circle cx="36.5" cy="29" r="1.4" fill="${hr}"/></svg>`}
$("av").innerHTML=avatar("Guest viewer");
/* navigation: bottom bar only, no swiping */
const I=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const PG=["Home","Search","Watch","Profile"],H=["home","search","watch","profile"];
const NI=['<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>','<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>','<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>','<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'];
$("nav").innerHTML=PG.map((p,i)=>`<button onclick="go(${i})"><i></i>${I(NI[i])}${p}</button>`).join("");
$("toc").firstElementChild.insertAdjacentHTML("beforeend",PG.map((p,i)=>`<button onclick="go(${i})">${p}</button>`).join(""));
const pager=$("pager"),rm=matchMedia("(prefers-reduced-motion: reduce)");let cp=0;
const scr=[0,0,0,0];
function go(i){toc(0);const old=document.querySelectorAll(".pane")[cp];if(old)scr[cp]=old.scrollTop;cp=i;mark();document.querySelectorAll(".pane")[i].scrollTop=scr[i]||0;const h="#"+H[i];if(location.hash!==h)location.hash=h}
function toc(o){$("toc").classList.toggle("on",!!o)}
function mark(){const i=cp;document.querySelectorAll(".pane").forEach((p,j)=>{p.inert=j!==i;p.classList.toggle("on",j===i)});if(i===0)document.querySelectorAll("#newGrid .row").forEach(r=>{const p=(r.children[1].offsetLeft-r.children[0].offsetLeft)*12;if(r.scrollLeft<p*.5)r.scrollLeft+=p});[...$("nav").children].forEach((b,j)=>{b.classList.toggle("on",i===j);i===j?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current")});document.body.classList.toggle("has-mini",S.started&&i!==2)}
addEventListener("hashchange",()=>{const i=H.indexOf(location.hash.slice(1));if(i>=0&&i!==cp)go(i)});
mark();{const i=H.indexOf(location.hash.slice(1));if(i>0)go(i)}
/* home */
const top5=SH.slice(0,BASE).sort((a,b)=>(b.id*37%53)-(a.id*37%53)).slice(0,5);let fi=0;
$("feat").innerHTML='<div id="dots">'+top5.map(()=>"<i></i>").join("")+"</div>"+top5.map((s,i)=>`<div class="sl"><div class="hbg">${pic(s,1)}</div><div class="rk">#${i+1}</div><div class="tt">${esc(s.t)}</div><div class="mt">${s.ty} · ${s.g} · Top this week</div></div>`).join("");
$("feat").onclick=()=>watch(top5[fi].id);
$("feat").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();watch(top5[fi].id)}};
function feat(){[...$("feat").querySelectorAll(".sl")].forEach((e,i)=>e.classList.toggle("on",i===fi));[...$("dots").children].forEach((e,i)=>e.classList.toggle("on",i===fi))}
feat();if(!rm.matches)setInterval(()=>{fi=(fi+1)%5;feat()},3500);
function loopRows(){const g=$("newGrid");g.innerHTML="";for(let r=0;r<3;r++){const ids=Array.from({length:12},(_,k)=>SH[24+r+3*k]);const row=document.createElement("div");row.className="row hs";row.innerHTML=ids.map(card).join("").repeat(3);g.appendChild(row);
 const per=()=>(row.children[1].offsetLeft-row.children[0].offsetLeft)*12;row.scrollLeft=per();
 row.addEventListener("scroll",()=>{const p=per();if(row.scrollLeft<p*.5)row.scrollLeft+=p;else if(row.scrollLeft>=p*1.5)row.scrollLeft-=p},{passive:true})}}
loopRows();
/* results: rows fill left to right, page count follows the number of matches */
const PER=24;
GEN.forEach(g=>$("fg").insertAdjacentHTML("beforeend",`<option>${g}</option>`));
let pgN=0,list=[];
function fl(){pgN=0;renderRes()}
function clearF(){$("q").value="";["fg","fl","ft","fe"].forEach(k=>$(k).value="");pgN=0;renderRes()}
function renderRes(){const q=$("q").value.toLowerCase().trim(),g=$("fg").value,l=$("fl").value,t=$("ft").value,e=$("fe").value.split("-").map(Number);
 list=SH.filter(s=>s.t.toLowerCase().includes(q)&&(!g||s.g===g)&&(!l||s.lg===l||s.id%2===0)&&(!t||s.ty===t)&&(!e[0]||(s.ep>=e[0]&&s.ep<=e[1])));
 const pages=Math.max(1,Math.ceil(list.length/PER));pgN=Math.min(pgN,pages-1);
 $("pn").textContent=list.length?`Page ${pgN+1} of ${pages} · ${list.length} titles`:"0 titles";
 const a=Math.max(0,Math.min(pgN-2,pages-5)),b=Math.min(pages,a+5);let c="";for(let i=a;i<b;i++)c+=`<button class="pgn${i===pgN?" on":""}" onclick="goPg(${i})" aria-label="Page ${i+1}"${i===pgN?' aria-current="page"':""}>${i+1}</button> `;
 $("pgs").innerHTML=pages>1?c:"";
 $("resGrid").innerHTML=list.length?list.slice(pgN*PER,pgN*PER+PER).map(card).join(""):'<div class="empty"><b>No results match your filters</b><br>Try another title or genre.<br><button class="btn" onclick="clearF()">Clear filters</button></div>'}
function pg(d){const pages=Math.max(1,Math.ceil(list.length/PER));pgN=(pgN+d+pages)%pages;renderRes();$("p1").scrollTop=0}
function goPg(n){pgN=n;renderRes();$("p1").scrollTop=0}
renderRes();
/* watch */
let timer;
const PLAY=I('<path d="M6 4l14 8-14 8z"/>'),PAUSE=I('<path d="M7 5v14M17 5v14"/>');
function watch(id){S.cur=id;S.e=1;S.prog=0;S.rec=[id,...S.rec.filter(x=>x!==id)].slice(0,3);S.play=true;S.started=true;renderWatch();go(2);$("p2").scrollTop=0;mark()}
function renderWatch(){const s=SH[S.cur];
 $("pbg").innerHTML=pic(s,1);$("mTh").innerHTML=pic(s);
 $("wt").textContent=s.t;
 {const inf=epInfo(s,S.e),key=s.id+":"+S.e+":"+(inf?(inf.u||inf.f||""):""),box=$("pvid");
  if(box.dataset.key!==key){box.dataset.key=key;const want=S.play;
   const hv=!!(inf&&(inf.u||inf.f));
   box.innerHTML=hv?`<video ${inf.u?`src="${ea(inf.u)}" `:""}controls playsinline ${want?"autoplay":""} onplay="S.play=true;upd()" onpause="S.play=false;upd()" onended="vEnd()" onerror="vErr()"></video>`:"";
   $("player").classList.toggle("vid",hv);if(hv)S.play=false;if(inf&&inf.f)loadFile(inf.f,key)}}
 $("eps").innerHTML=Array.from({length:s.ep},(_,i)=>`<button class="${i+1===S.e?"on":""}${(epInfo(s,i+1)||{}).u||(epInfo(s,i+1)||{}).f?" v":""}" aria-label="Episode ${i+1}${(epInfo(s,i+1)||{}).u||(epInfo(s,i+1)||{}).f?", has video":""}" title="${ea((epInfo(s,i+1)||{}).t||"")}" onclick="S.e=${i+1};S.prog=0;S.play=true;renderWatch()">${i+1}</button>`).join("");
 const srv=["Kumo","Sakura","Nimbus","Hikari"];
 for(const [k,l] of [["subRow","Sub"],["dubRow","Dub"]])$(k).innerHTML=srv.map((n,i)=>`<button class="${S.lang===l&&S.srv===i?"on":""}" onclick="S.lang='${l}';S.srv=${i};renderWatch()">${n}</button>`).join("")+`<button class="lang" onclick="S.lang='${l}';renderWatch()">${l.toUpperCase()}</button>`;
 const none='<div class="empty small">Nothing watched yet.<br><button class="btn" onclick="go(1)">Find a show</button></div>';
 $("recent").innerHTML=S.rec.length?S.rec.map(i=>card(SH[i])).join(""):none;$("recentHome").innerHTML=$("recent").innerHTML;
 const r=SH.filter(x=>x.g===s.g&&x.id!==s.id).slice(0,2);
 $("rec").innerHTML="<h3>Similar shows</h3>"+r.map(card).join("");
 $("spd").value=String(S.spd);$("cc").value=S.cc;$("ql").value=S.ql;
 $("stats").innerHTML=`<div class="stat"><b>${SH.length}</b><span>Titles</span></div><div class="stat"><b>${S.rec.length}</b><span>Watched</span></div><div class="stat"><b>${S.started?"E"+S.e:"–"}</b><span>${S.started?esc(s.t):"Pick a show"}</span></div>`;
 upd()}
function upd(){const s=SH[S.cur],inf=epInfo(s,S.e),ei=(s.ty==="Movie"?"Movie":"Episode "+S.e+" / "+s.ep)+(inf&&inf.t?" · "+inf.t:"");
 $("pinfo").innerHTML=`<span class="pic">${S.play?PAUSE:PLAY}</span><b>${esc(s.t)}</b><br>${ei} · ${S.lang} · ${S.ql} · ${S.spd}x${S.cc!=="Off"?" · CC "+S.cc:""}`;
 $("bPlay").innerHTML=(S.play?PAUSE+"Pause":PLAY+"Play");
 $("mPlay").innerHTML=S.play?PAUSE:PLAY;$("mT").textContent=s.t;$("mE").textContent=ei+(S.play?" · Playing":" · Paused");
 $("bSkip").classList.toggle("off",!S.skip);$("bNext").classList.toggle("off",!S.auto);
 $("bar").style.width=$("mBar").style.width=S.prog+"%";
 try{if(navigator.mediaSession)navigator.mediaSession.metadata=new MediaMetadata({title:s.t,artist:"StopWatch",album:ei})}catch(e){}
 save();
 clearInterval(timer);if(S.play&&!hasVid())timer=setInterval(tick,100)}
function tick(){S.prog+=S.spd*.5+(S.skip&&S.prog<6?3:0);if(S.prog>=100){S.prog=0;const s=SH[S.cur];if(S.auto){S.e=S.e<s.ep?S.e+1:(s.ep===1?1:S.e);renderWatch();return}S.play=false;upd();return}$("bar").style.width=$("mBar").style.width=S.prog+"%"}
const hasVid=()=>{const v=$("pvid").firstElementChild;return !!v&&v.tagName==="VIDEO"};
function togglePlay(){if(hasVid()){const v=$("pvid").firstElementChild;v.paused?v.play().catch(()=>{}):v.pause();return}S.play=!S.play;upd()}
function vEnd(){const s=SH[S.cur];if(S.auto&&S.e<s.ep){S.play=true;ep(1)}}
function vErr(){const v=$("pvid").firstElementChild,u=v?(v.getAttribute("src")||""):"";$("pvid").innerHTML=u.startsWith("blob:")?`<div class="verr"><b>This file couldn’t be played.</b><span>Try an MP4 file (H.264 video) instead.</span></div>`:`<div class="verr"><b>This video couldn’t be played.</b><span>Check that the link points straight to a video file.</span><a class="btn" href="${ea(u)}" target="_blank" rel="noopener">Open the link</a></div>`;S.play=false;upd()}
function tg(k){S[k]=!S[k];upd()}
function ep(d){const s=SH[S.cur];const n=S.e+d;if(n>=1&&n<=s.ep){S.e=n;S.prog=0;renderWatch()}}
function fs(){const p=$("player"),nf=()=>toast("Full screen isn’t available here");try{const r=(p.requestFullscreen||p.webkitRequestFullscreen).call(p);if(r&&r.catch)r.catch(nf)}catch(e){nf()}}
/* profile */
function syncSet(){document.querySelectorAll(".set[data-k]").forEach(b=>{const on=!!S[b.dataset.k];b.setAttribute("aria-checked",on);b.lastElementChild.classList.toggle("on",on)})}
function setT(b){const k=b.dataset.k;S[k]=!S[k];if(k==="dub")S.lang=S[k]?"Dub":"Sub";syncSet();renderWatch();toast(b.firstElementChild.textContent+(S[k]?": on":": off"))}
function clearHist(){if(!confirm("Clear your watch history? This can’t be undone."))return;S.rec=[];S.started=false;S.play=false;S.prog=0;renderWatch();mark();toast("Watch history cleared")}
/* picture in picture: a hidden video fed from a canvas that mirrors the player */
const pv=document.createElement("video"),pc=document.createElement("canvas"),px=pc.getContext("2d");
pc.width=640;pc.height=360;pv.muted=true;pv.playsInline=true;pv.setAttribute("playsinline","");pv.autoPictureInPicture=true;
pv.setAttribute("webkit-playsinline","");pv.controls=false;pv.disableRemotePlayback=true;pv.addEventListener("webkitbeginfullscreen",()=>{try{pv.webkitExitFullscreen()}catch(e){}});pv.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement===pv)document.exitFullscreen().catch(()=>{})});
pv.style.cssText="position:fixed;width:2px;height:2px;opacity:0;pointer-events:none";document.body.appendChild(pv);
function drawPip(){const s=SH[S.cur];const g=px.createLinearGradient(0,0,640,360);g.addColorStop(0,`hsl(${s.h} 30% 38%)`);g.addColorStop(1,`hsl(${(s.h+60)%360} 28% 16%)`);px.fillStyle=g;px.fillRect(0,0,640,360);
 px.fillStyle="#F6EEE8";px.textAlign="center";px.font="700 34px Georgia,serif";px.fillText(s.t,320,150,600);px.font="20px system-ui,sans-serif";px.fillText((s.ty==="Movie"?"Movie":"Episode "+S.e+" / "+s.ep)+" · "+S.lang+" · "+S.ql,320,192);px.font="40px system-ui,sans-serif";px.fillText(S.play?"▶":"❚❚",320,262);
 px.fillStyle="rgba(246,238,232,.25)";px.fillRect(0,350,640,10);px.fillStyle="#EADCD1";px.fillRect(0,350,640*S.prog/100,10)}
setInterval(drawPip,250);
function toast(m){let t=document.querySelector(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=m;t.style.display="block";clearTimeout(t._h);t._h=setTimeout(()=>t.style.display="none",2600)}
async function pip(quiet){
 try{
  if(document.pictureInPictureElement){await document.exitPictureInPicture();return}
  if(pv.webkitPresentationMode==="picture-in-picture"){pv.webkitSetPresentationMode("inline");return}
  drawPip();if(!pv.srcObject)pv.srcObject=pc.captureStream(10);await pv.play();
  if(pv.requestPictureInPicture&&document.pictureInPictureEnabled!==false)await pv.requestPictureInPicture();
  else if(pv.webkitSetPresentationMode)pv.webkitSetPresentationMode("picture-in-picture");
  else throw 0;
 }catch(e){if(!quiet)toast("Picture in picture isn’t available here")}}
/* tapping the return button on the floating window comes back to the app's watch page */
const back=()=>{if(S.started){try{window.focus()}catch(e){}go(2)}};
pv.addEventListener("enterpictureinpicture",()=>$("bPip").classList.add("act"));
pv.addEventListener("leavepictureinpicture",()=>{$("bPip").classList.remove("act");back()});
pv.addEventListener("webkitpresentationmodechanged",()=>{const on=pv.webkitPresentationMode==="picture-in-picture";$("bPip").classList.toggle("act",on);if(!on&&pv.webkitPresentationMode==="inline")back()});
/* leaving the app while a show plays floats it automatically */
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.play&&S.started&&!document.pictureInPictureElement)pip(true)});
try{const ms=navigator.mediaSession;if(ms){ms.setActionHandler("enterpictureinpicture",()=>pip(true));ms.setActionHandler("play",()=>{S.play=true;upd()});ms.setActionHandler("pause",()=>{S.play=false;upd()});ms.setActionHandler("nexttrack",()=>ep(1));ms.setActionHandler("previoustrack",()=>ep(-1))}}catch(e){}
/* add episodes or a new show */
let addBusy=false;
GEN.forEach(g=>$("aG").insertAdjacentHTML("beforeend",`<option>${g}</option>`));
function addOpen(id){
 $("aS").innerHTML='<option value="new">New show…</option>'+SH.filter(x=>x.ty!=="Movie").sort((a,b)=>a.t.localeCompare(b.t)).map(x=>`<option value="${x.id}">${esc(x.t)} (${x.ep} episodes)</option>`).join("");
 $("aS").value=(id!=null&&SH[id]&&SH[id].ty!=="Movie")?String(id):"new";
 ["aT","aI","aET","aV","aF"].forEach(k=>$(k).value="");$("aC").value="1";$("aErr").textContent="";aSync();
 $("add").classList.add("on");$("pager").inert=true;$("nav").inert=true;$("aS").focus()}
function addClose(){$("add").classList.remove("on");$("pager").inert=false;$("nav").inert=false}
function aSync(){const n=$("aS").value==="new";$("aNew").style.display=n?"flex":"none";$("aCw").style.display=(n&&$("aY").value==="Movie")?"none":"flex"}
const memF={};
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open("sw_files",1);r.onupgradeneeded=()=>r.result.createObjectStore("f");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function fput(k,b){const d=await idb();return new Promise((res,rej)=>{const t=d.transaction("f","readwrite");t.objectStore("f").put(b,k);t.oncomplete=res;t.onerror=()=>rej(t.error)})}
async function fget(k){const d=await idb();return new Promise((res,rej)=>{const r=d.transaction("f").objectStore("f").get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function loadFile(k,key){const box=$("pvid");try{const b=memF[k]||await fget(k);if(box.dataset.key!==key)return;const v=box.firstElementChild;if(!b||!v)throw 0;if(box._u)URL.revokeObjectURL(box._u);box._u=URL.createObjectURL(b);v.src=box._u}catch(e){if(box.dataset.key===key)box.innerHTML='<div class="verr"><b>This file isn’t on this device anymore.</b><span>Add the episode again to replay it.</span></div>'}}
async function addSubmit(e){e.preventDefault();if(addBusy)return;const err=m=>{$("aErr").textContent=m;return false};
 const v=$("aS").value,isNew=v==="new",ttl=$("aT").value.trim(),et=$("aET").value.trim(),img=$("aI").value.trim(),files=[...$("aF").files];
 const isMovie=isNew&&$("aY").value==="Movie",url=files.length?"":$("aV").value.trim();
 const cnt=files.length||(isMovie?1:parseInt($("aC").value,10));
 if(isNew&&!ttl)return err("Enter a title for the new show.");
 if(isNew&&SH.some(x=>x.t.toLowerCase()===ttl.toLowerCase()))return err("A show with that title already exists. Choose it from the Show list instead.");
 if(files.some(f=>!/^video\//.test(f.type)&&!/\.(mp4|m4v|mov|webm)$/i.test(f.name)))return err("Choose video files, such as .mp4.");
 if(isMovie&&files.length>1)return err("A movie can have one file. Choose just one.");
 if(!(cnt>=1&&cnt<=200))return err("Enter a number of episodes from 1 to 200.");
 if(url&&!/^https?:\/\/\S+$/i.test(url))return err("The video link must start with http:// or https://");
 if(img&&!/^https?:\/\/\S+$/i.test(img))return err("The cover link must start with http:// or https://");
 addBusy=true;const sb=$("addF").querySelector("[type=submit]");sb.disabled=true;sb.textContent=files.length?"Saving…":"Adding…";$("aErr").textContent="";
 try{
  const title=isNew?ttl:SH[+v].t,first=isNew?1:SH[+v].ep+1;let mem=false;const meta={};
  for(let i=0;i<files.length;i++){const k=title+"#"+(first+i);try{await fput(k,files[i])}catch(x){memF[k]=files[i];mem=true}
   meta[first+i]={t:(files.length===1&&et)?et:files[i].name.replace(/\.[^.]+$/,""),f:k}}
  let s;
  if(isNew){const c={t:ttl,g:$("aG").value,ty:$("aY").value,ep:cnt,image:img};CU.shows.push(c);s=mk(c,SH.length);SH.push(s)}
  else{s=SH[+v];s.ep+=cnt;if(s.id<BASE)CU.add[s.t]=(CU.add[s.t]||0)+cnt;else CU.shows.find(x=>x.t===s.t).ep=s.ep}
  if(files.length)Object.assign(CU.eps[s.t]=CU.eps[s.t]||{},meta);else if(et||url)(CU.eps[s.t]=CU.eps[s.t]||{})[first]={t:et,u:url};
  store.set("sw_custom",JSON.stringify(CU));
  renderRes();S.cur=s.id;S.e=first;S.prog=0;S.play=false;S.started=true;$("pvid").dataset.key="";renderWatch();addClose();go(2);
  toast(mem?"Added, but this browser can’t keep the files after you close the app":isNew?`Added “${s.t}”`:`Added ${cnt} episode${cnt>1?"s":""} to ${s.t}`);
 }catch(x){err("Something went wrong saving that. Try again.")}
 addBusy=false;sb.disabled=false;sb.textContent="Add"}
function resetCustom(){if(!confirm("Remove every show and episode you added? This can’t be undone."))return;store.set("sw_custom","{}");try{indexedDB.deleteDatabase("sw_files")}catch(e){}S.cur=0;S.e=1;S.rec=S.rec.filter(i=>i<BASE);save();location.reload()}
addEventListener("keydown",e=>{if(e.key==="Escape"&&$("add").classList.contains("on"))addClose()});
syncSet();renderWatch();
