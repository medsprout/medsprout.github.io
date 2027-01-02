/* Medicine and psychology study app. No framework: the lessons come from data/*.js, the drawings from js/art*.js. Every question is a single best answer. */
"use strict";
/* ---------- what is on the site ---------- */
/* the two groups of lectures: key, name, short name for the tabs, lectures in the order they are taught */
const SECS=[["psy","Psychology","Psych",LECS.filter(l=>l.id[0]==="y").map(l=>l.id)],["int","Internal medicine","Internal",LECS.filter(l=>l.id[0]==="m").map(l=>l.id)]];
/* the drawing, step and window shown in the round pictures: of a section, and of a lecture that has a drawing of its own */
const LENS={int:["soc",1,"190 20 250 250"],m07:["scope",2,"200 92 176 176"],m08:["stri",0,"190 60 250 250"],env:["sun",0,"150 20 340 340"],psy:["scope",0,"8 116 176 176"],y06:["piag",0,"456 150 200 200"],y12:["hypn",1,"80 10 250 250"],
 m01:["soc",0,"190 20 250 250"],m02:["club",4,"226 110 220 220"],m03:["scope",1,"144 132 176 176"],m04:["scope",3,"338 116 176 176"],m05:["sun",0,"150 20 340 340"],m06:["scope",1,"144 132 176 176"],y01:["cond",0,"362 44 220 220"],y02:["mem",1,"190 60 250 250"],y03:["emo",0,"190 60 250 250"],y04:["yd",1,"190 60 250 250"],y05:["gest",1,"190 60 250 250"]};
/* mock exams: size, minutes, and what they cover */
const SIZES=[[60,120,"امتحان كامل","ساعتان"],[30,60,"نصف امتحان","ساعة واحدة"]],SCOPE=[["a","الكل"],["m",'<bdi dir="ltr" lang="en">Medicine</bdi>'],["y",'<bdi dir="ltr" lang="en">Psych</bdi>']];
const MIN=Object.fromEntries(SIZES.flatMap(([n,m])=>SCOPE.map(x=>[n+x[0],m])));
/* a contact for "report a mistake", for example https://t.me/NAME. While it is empty the student picks the chat */
const REPORT="";
const KEY="medStudy.v1",QKEY="medStudy.quiz.v1",LKEY="medStudy.log.v1",FKEY="medStudy.saved.v1",CKEY="medStudy.fsrs.v1",XKEY="medStudy.fix.v1",HKEY="medStudy.facts.v1";
const load=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch(e){return {}}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S=load(KEY),QS=load(QKEY),LOG=load(LKEY),FL=load(FKEY),CD=load(CKEY);
/* questions and cards that were replaced by others: what the student did with the old ones is forgotten once, the rest stays */
const GONE={m06a:{q:["m06/p2/0","m06/p2/1","m06/p3/3","m06/p3/5","m06/p4/0","m06/p4/1"],c:["m06/p2/0","m06/p3/3","m06/p4/0","m06/p4/1"]}};
function fixOld(){const X=load(XKEY);let n=0;for(const k in GONE){if(X[k])continue;X[k]=1;n++;const {q,c}=GONE[k];q.forEach(i=>{delete LOG[i];delete FL[i]});c.forEach(i=>delete CD[i]);
  for(const z in QS){const o=QS[z];if(o&&Array.isArray(o.items)&&o.items.some(i=>Array.isArray(i)&&q.includes((i[3]||o.l)+"/"+i[0]+"/"+i[1])))delete QS[z]}}
 if(n){put(XKEY,X);[[LKEY,LOG],[FKEY,FL],[CKEY,CD],[QKEY,QS]].forEach(([k,v])=>{if(localStorage.getItem(k))put(k,v)})}}
try{fixOld()}catch(e){}
/* review days: a day number, so a date in any time zone stays one whole day */
const dayOf=t=>{const d=new Date(t);return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)},today=()=>dayOf(Date.now());
const app=document.getElementById("app"),live=document.getElementById("live"),root=document.documentElement;
/* a link inside the site has a real address, so it also opens in a new tab */
const lnk=r=>`href="${toHash(r)||"./"}" data-b="${r}"`;
const en=s=>`<bdi dir="ltr" lang="en">${s}</bdi>`;
const svgI=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TICK=svgI('<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10"/>'),HAND=svgI('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>'),FWD=svgI('<path d="M15 5l-7 7 7 7"/>'),BCK=svgI('<path d="M9 5l7 7-7 7"/>'),
 FIND=svgI('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),STAR=svgI('<path d="M7 3.5h10v17l-5-4-5 4z"/>'),HASH=svgI('<path d="M9.5 4l-2 16M16.5 4l-2 16M4.5 9h15.5M4 15h15.5"/>'),LINES=svgI('<path d="M5 7.5h14M5 12h14M5 16.5h14"/>'),SUN=svgI('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
 DOC=svgI('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'),DOWN=svgI('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),UP=svgI('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>'),REDO=svgI('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L20 9.2M20 4.5v4.7h-4.7"/>'),SEND=svgI('<path d="M20.5 4L3.5 10.8l5.7 2.3M20.5 4l-3 15.5-8.3-6.4M20.5 4L9.2 13.1v6l3-3.7"/>'),PAGE=svgI('<path d="M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3.5"/>'),SAFE=svgI('<path d="M12 3.5l7 2.6v5.4c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6.1zM9 12l2.2 2.2L15.2 10"/>'),OKI=svgI('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),NOI=svgI('<path d="M7 7l10 10M17 7L7 17"/>'),HOME=svgI('<path d="M4 11l8-7 8 7v9h-5.5v-5.5h-5V20H4z"/>'),DECK=svgI('<path d="M4 8h12v12H4zM8 8V4h12v12h-4"/>'),UNDO=svgI('<path d="M9 7L4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-2"/>'),NEWF=svgI('<path d="M4 7h3.5c5 0 5 10 9.500 10H20M4 17h3.500c1.700 0 2.800-1.200 3.800-2.700M20 7h-3c-1.700 0-2.800 1.200-3.800 2.700M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>'),CAL=svgI('<path d="M4 6h16v14H4zM4 10h16M8 3.5V7M16 3.5V7"/>');

/* ---------- motion: one spring, retargetable mid-flight, keeps its speed ---------- */
const calmQ=matchMedia("(prefers-reduced-motion:reduce)");const calm=()=>calmQ.matches||document.hidden;
function spring(x0,on,{r=.45,d=1,e,end}={}){
 const k=(2*Math.PI/r)**2,c=4*Math.PI*d/r;e=e||x0.map(()=>.001);let x=x0.slice(),v=x.map(()=>0),t=x.slice(),f=0,last=0;
 const step=now=>{const h=clamp((now-last)/1000,0,1/30)/4;last=now;
  for(let s=0;s<4;s++)for(let i=0;i<x.length;i++){v[i]+=(-k*(x[i]-t[i])-c*v[i])*h;x[i]+=v[i]*h}
  if(x.every((a,i)=>Math.abs(a-t[i])<e[i]&&Math.abs(v[i])<e[i]*12)){x=t.slice();v.fill(0);f=0;on(x);end&&end();return}
  f=requestAnimationFrame(step);on(x)};
 const o={to(n,vel){if(calm()){o.set(n);end&&end();return}t=n.slice();if(vel)v=vel.slice();if(!f){last=performance.now();f=requestAnimationFrame(step)}},
  set(n){cancelAnimationFrame(f);f=0;x=n.slice();t=n.slice();v.fill(0);on(x)},stop(){cancelAnimationFrame(f);f=0},get x(){return x},get v(){return v}};
 return o}
const rubber=(x,d,c=.55)=>x?Math.sign(x)*(1-1/(c*Math.abs(x)/d+1))*d:0;
/* a page or a card that follows the finger. can(dir): is there something on that side; done(dir,speed): let go far or fast enough */
function swipe(el,{on,can,done,mouse}){
 let D=null,eat=0;const sp=spring([0],x=>on(x[0]),{r:.38,e:[.2]});
 el.addEventListener("pointerdown",e=>{if(e.button||!mouse&&e.pointerType==="mouse"||e.target.closest("input,summary,a,.stage"))return;D={x:e.clientX,y:e.clientY,x0:sp.x[0],on:false,h:[[e.clientX,e.timeStamp]],id:e.pointerId}});
 el.addEventListener("pointermove",e=>{if(!D||e.pointerId!==D.id)return;let dx=e.clientX-D.x;const dy=e.clientY-D.y;
  if(!D.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){D=null;return}if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.3)return;D.on=true;D.x=e.clientX;dx=0;el.classList.add("drag");try{el.setPointerCapture(e.pointerId)}catch(_){}}
  D.h.push([e.clientX,e.timeStamp]);while(D.h.length>2&&e.timeStamp-D.h[0][1]>100)D.h.shift();
  const x=D.x0+dx;sp.set([can(Math.sign(x))?x:rubber(x,el.clientWidth*.5)])});
 const up=e=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;if(!d.on)return;el.classList.remove("drag");eat=Date.now();
  const a=d.h[0],b=d.h[d.h.length-1],v=b[1]>a[1]&&e.timeStamp-b[1]<80?(b[0]-a[0])/(b[1]-a[1])*1000:0,x=sp.x[0],dir=Math.sign(x);
  if(e.type==="pointerup"&&dir&&can(dir)&&v*dir>-120&&(Math.abs(x)>el.clientWidth*.26||v*dir>480))done(dir,v,x);else sp.to([0],[v])};
 el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
 el.addEventListener("click",e=>{if(Date.now()-eat<60){e.stopPropagation();e.preventDefault()}},true);
 return {sp,stop(){sp.stop()}}}
/* ---------- interactive figures: each step is a set of numbers and the spring moves between them ---------- */
function figure(id){const F=FIG[id];return `<figure class="fig" data-fig="${id}"><figcaption class="fh"><b>${inlH(F.t)}</b><span class="hint">${HAND}اسحب الرسم أو اختر مرحلة</span></figcaption><div class="stage"><svg viewBox="${FVB}" role="img" aria-label="${esc(F.st.map(s=>s[0]).join(", "))}"><g></g><g></g></svg></div><div class="steps" dir="ltr" lang="en" role="group" aria-label="${esc(F.t)}">${F.st.map((s,i)=>`<button data-s="${i}" aria-pressed="${!i}"><i></i><span>${s[0]}</span></button>`).join("")}</div><div class="caps">${F.st.map((s,i)=>`<p class="${i?"":"on"}">${inl(s[1])}</p>`).join("")}</div></figure>`}
/* mount: pills, captions, and dragging the drawing left or right to scrub through the steps */
function mountFig(el,id,at=0,seen){
 const F=FIG[id],n=F.st.length,V=F.st.map((s,i)=>[...flat(s[2]),i]),svg=el.querySelector(".stage svg"),g=svg.querySelectorAll("g"),bg=g[0],dy=g[1],cid="cf"+(clipN++);
 const rng=V[0].map((_,k)=>Math.max(...V.map(v=>v[k]))-Math.min(...V.map(v=>v[k]))||1);
 const btn=[...el.querySelectorAll("[data-s]")],lit=btn.map(b=>b.firstChild),cap=[...el.querySelectorAll(".caps p")];let cur=at;
 const on=x=>{const f=clamp(x[x.length-1],0,n-1);dy.innerHTML=F.dy(unflat(F.st[0][2],x),f,cid);
  lit.forEach((e,i)=>e.style.opacity=n1(100*clamp(1-Math.abs(f-i)))/100)};
 const mark=i=>{cur=i;btn.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));cap.forEach((c,k)=>c.classList.toggle("on",k===i));seen&&seen(i)};
 const sp=spring(V[at],on,{r:.6,d:.92,e:rng.map(r=>r*.002)});
 const slide=spring([0],x=>svg.style.transform=Math.abs(x[0])<.05?"":`translateX(${n1(x[0])}px)`,{r:.4,e:[.1]});
 const go=(i,vf)=>{mark(i);sp.to(V[i],vf)};
 bg.innerHTML=F.bg();mark(at);on(V[at]);
 btn.forEach((b,i)=>b.addEventListener("click",()=>go(i)));
 const st=el.querySelector(".stage")||el;let D=null;
 st.addEventListener("pointerdown",e=>{if(e.button)return;D={x:e.clientX,y:e.clientY,f:clamp(sp.x[sp.x.length-1],0,n-1),on:false,h:[[e.clientX,e.timeStamp]],id:e.pointerId}});
 const per=()=>Math.max(70,st.clientWidth/(n+.4));
 st.addEventListener("pointermove",e=>{if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.x;
  if(!D.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-D.y))return;D.on=true;D.x=e.clientX;st.classList.add("drag");try{st.setPointerCapture(e.pointerId)}catch(_){}return}
  D.h.push([e.clientX,e.timeStamp]);while(D.h.length>2&&e.timeStamp-D.h[0][1]>100)D.h.shift();
  const f=D.f+dx/per(),c=clamp(f,0,n-1),i=Math.min(n-2,c|0);sp.set(V[i].map((a,k)=>lerp(a,V[i+1][k],c-i)));slide.set([rubber((f-c)*per(),st.clientWidth)]);const m=Math.round(c);if(m!==cur)mark(m)});
 const up=e=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;st.classList.remove("drag");
  if(!d.on){if(e.type==="pointerup")go(cur<n-1?cur+1:0);return}
  const a=d.h[0],b=d.h[d.h.length-1],vx=b[1]>a[1]&&e.timeStamp-b[1]<80?(b[0]-a[0])/(b[1]-a[1])*1000:0,f=sp.x[sp.x.length-1],vf=vx/per(),t=Math.round(clamp(f+clamp(vf*.18,-1.2,1.2),0,n-1)),i=Math.min(n-2,f|0);
  const over=slide.x[0];if(over)slide.to([0],[vx*.3]);go(t,over?null:V[i].map((q,k)=>(V[i+1][k]-q)*clamp(vf,-14,14)))};
 st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
 return {stop(){sp.stop();slide.stop()},go,get cur(){return cur}}}
/* ---------- text ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LU="(?:&[#a-z0-9]+;|[A-Za-z0-9\u00B2\u00B3\u00B5\u00B9\u00C0-\u024F\u0370-\u03FF\u2070-\u209F\uE000\uE001])";
const LP="\\((?:[^()\u0600-\u06FF])*\\)";
const LI="[ /\\-\u2013+.,:%=~\u2248\u00D7\u2192\u2191\u2193\u2265\u2264\u00B7]";
/* a label before ": " stays apart, so it leads the line */
const LJ="(?:"+LI.replace(":","")+"|:(?=[A-Za-z0-9]))";
const LRUN=new RegExp("(?:==)?(?:[~\u2248\u2264\u2265\u2191\u2193]+ ?)?"+LU+"(?:(?:"+LJ+"|"+LU+"|"+LP+")*(?:"+LU+"|"+LP+"))?(?: ?[\u2191\u2193]+)*%?(?:==)?","g");
const mks=s=>s.split("==").length-1,ARL=/[\u0621-\u064A]/;
/* one English run stays one left-to-right piece, even when some words in it are highlighted */
const run=x=>{const [,a,b0,c]=x.match(/^([\s,.:;]*)([^]*?)(\s*)$/),b=b0.replace(/([A-Za-z0-9])-(?=[A-Za-z]{2})/g,"$1-\u2060");return a+(b?`<bdi dir="ltr" lang="en"${b.replace(/==|[\uE000\uE001]|&[a-z#0-9]+;/g,"").length<23?' class="nw"':""}>${b}</bdi>`:"")+c};
const ltr=(h,rtl)=>{let o="",at=0,open=0;const mid=x=>{open^=mks(x)&1;o+=rtl?x.replace(/\u2192/g,"\u2190"):x};
 for(const m of h.matchAll(LRUN)){mid(h.slice(at,m.index));at=m.index+m[0].length;let g=m[0].split("==");
  if(open){o+=run(g.shift());if(!g.length)continue;o+="==";open=0}
  const z=g.length%2?null:g.pop();if(g.length)o+=run(g.join("=="));if(z!=null){o+="=="+run(z);open=1}}
 mid(h.slice(at));return o};
const mk=s=>s.replace(/==(.+?)==/g,"<mark>$1</mark>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`(.+?)`/g,'<bdi class="en" dir="ltr" lang="en">$1</bdi>').replace(/\uE000/g,"<mark>").replace(/\uE001/g,"</mark>");
const gap=(h,c)=>h.replace(/([\u0621-\u064A])(?=<bdi)/g,"$1"+c);const inl=s=>gap(mk(ltr(esc(s),1)),"\u202F"),inlL=s=>gap(mk(ltr(esc(s),0)),"\u202F"),inlH=s=>/[\u0600-\u06FF]/.test(s)?gap(mk(ltr(esc(s),1)),"\u00A0"):`<bdi dir="ltr" lang="en">${mk(ltr(esc(s),0))}</bdi>`;
/* every sentence starts on its own line */
const sents=s=>{const o=[];let a=0;s=String(s);for(const m of s.matchAll(/\. (?=\S)/g)){const p=s.slice(a,m.index+1),w=p.match(/\S+$/)[0].replace(/==|\./g,"");if(/^[A-Z]$/.test(w)||/^\d{1,2}\.$/.test(p)||mks(p)&1||p.split("(").length!==p.split(")").length)continue;o.push(p);a=m.index+2}o.push(s.slice(a));return o};
const inlS=(s,cell)=>{const p=sents(s);if(p.length<2&&(cell||ARL.test(s)))return inl(s);return p.map(x=>ARL.test(x)?`<span class="sn">${inl(x)}</span>`:`<span class="sn" dir="auto">${inlL(x.replace(/\u2190/g,"\u2192"))}</span>`).join("")};
const plain=s=>String(s).replace(/==|\*\*|`/g,"");
const cnt=(n,[one,two,few,many,base])=>n===1?one:n===2?two:n+" "+(n%100>10?many:n%100>2?few:base);
const PARTS=["جزء واحد","جزآن","أجزاء","جزءًا","جزء"],QN=["سؤال واحد","سؤالان","أسئلة","سؤالًا","سؤال"];
const slides=s=>{const v=String(s).split(/\s*,\s*/);return "Slide"+(v.length>1||/[-–]/.test(v[0])?"s":"")+" "+v.join(", ").replace(/-/g,"–")};
const head=s=>{const m=s.match(/^(.*?)\s*\{([^}]+)\}\s*$/);return m?inlH(m[1])+`<span class="sl">${slides(m[2])}</span>`:inlH(s)};
function table(r){const [h,...b]=r,st=h.length>2||b.some(x=>x.some(c=>/[^\s،]{18,}/.test(plain(c))));return `<div class="tbl"><table${st?' class="stack"':""}><thead><tr>${h.map(c=>`<th>${c?inl(c):""}</th>`).join("")}</tr></thead><tbody>${b.map(x=>`<tr>${x.map((c,i)=>c?`<td${st&&i?` data-l="${esc(plain(h[i]))}"`:""}>${inlS(c.replace(/^(\d+)\. /,"$1.\u00A0"),1)}</td>`:'<td class="no">—</td>').join("")}</tr>`).join("")}</tbody></table></div>`}
/* what the lecturer marked on the slides: name, and what it means for the student */
const DMK={off:["محذوف","حذفه الدكتور، ولا توجد عنه أسئلة أو بطاقات هنا"],see:["اطلاع","للقراءة فقط"],heads:["رؤوس أقلام","احفظ العناوين الرئيسية"],und:["افهم","المطلوب هو الفهم"],past:["مرّ عليه بسرعة","لأن هذه الأمراض شُرحت من قبل"]};
const drPan=l=>l.dr?`<h2 class="gh">تعليمات الدكتور على السلايدات</h2><div class="sheet sm"><ul class="drl">${l.dr.map(([k,s])=>`<li><span class="dr ${k}"><b>${DMK[k][0]}</b></span><span>${en(slides(s))}<small>${DMK[k][1]}</small></span></li>`).join("")}</ul></div>`:"";
function md(lines){let h="",ul=false;const close=()=>{if(ul){h+="</ul>";ul=false}};
 for(const x of lines){
  if(x&&x.fig){close();h+=figure(x.fig);continue}
  if(x&&x.tool){close();h+=TOOL[x.tool].html();continue}
  if(x&&x.dr){close();h+=`<p class="dr ${x.dr}"><b>${DMK[x.dr][0]}</b><span>${DMK[x.dr][1]}</span></p>`;continue}
  if(x&&x.off){close();h+=`<details class="offd"><summary><span class="dr off"><b>${DMK.off[0]}</b></span><span>${inlH(x.t)}<span class="sl">${slides(x.off)}</span></span></summary>${md(x.b)}</details>`;continue}
  if(x&&x.cmp){close();h+='<div class="cmp"><div class="row2">'+x.cmp.map(c=>`<div class="cc ${c[2]||"n"}"><h4><bdi>${inlL(c[0])}</bdi></h4>${c[1]?`<span class="tag"><bdi>${inlL(c[1])}</bdi></span>`:""}<p>${inlS(c[3]||"")}</p></div>`).join("")+"</div></div>";continue}
  if(Array.isArray(x)){close();h+=table(x);continue}
  if(x.startsWith("- ")){if(!ul){h+="<ul>";ul=true}h+=`<li>${inlS(x.slice(2))}</li>`;continue}
  close();
  if(x.startsWith("## "))h+=`<h2>${head(x.slice(3))}</h2>`;
  else if(x.startsWith("! "))h+=`<div class="box hy"><strong>High yield</strong>${inlS(x.slice(2))}</div>`;
  else if(x.startsWith("=> "))h+=`<div class="box take"><strong>الخلاصة</strong>${inlS(x.slice(3))}</div>`;
  else if(x.startsWith("? "))h+=`<div class="box tip"><strong>حيلة للحفظ</strong>${inlS(x.slice(2))}</div>`;
  else if(x.startsWith("* "))h+=`<div class="box rem"><strong>ملاحظة على السلايد</strong>${inlS(x.slice(2))}</div>`;
  else h+=`<p>${inlS(x)}</p>`}
 close();return h}

/* ---------- small calculators inside the lessons ---------- */
const TOOL={
gcs:{R:[["Eye (E)",[["4","Spontaneous"],["3","To speech"],["2","To pain"],["1","None"]]],["Verbal (V)",[["5","Oriented"],["4","Confused"],["3","Inappropriate words"],["2","Incomprehensible sounds"],["1","None"]]],["Motor (M)",[["6","Obeys commands"],["5","Localises to pain"],["4","Withdraws"],["3","Flexion"],["2","Extension"],["1","None"]]]],
 html(){return `<section class="tool" data-tool="gcs"><h3>${inlH("احسب الـ GCS")}</h3><p>اختر أفضل استجابة في كل سطر.</p>${this.R.map((r,i)=>`<div class="gr"><h4>${en(r[0])}</h4><div class="chips" role="group" aria-label="${r[0]}">${r[1].map((x,j)=>`<button data-r="${i}" data-v="${x[0]}" aria-pressed="${!j}">${x[1]}<b>${x[0]}</b></button>`).join("")}</div></div>`).join("")}<div class="tot"><span>المجموع</span><output aria-live="polite"></output></div></section>`},
 mount(el){const v=[4,5,6],o=el.querySelector("output"),on=()=>o.textContent=`E${v[0]} V${v[1]} M${v[2]} = ${v[0]+v[1]+v[2]}`;el.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{v[b.dataset.r]=+b.dataset.v;b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));on()}));on()}}
};

/* ---------- progress ---------- */
const lec=id=>LECS.find(l=>l.id===id);
const secOf=id=>SECS.find(s=>s[3].includes(id))||SECS[0];
/* the number of a lecture inside its own group, as on the files of the lecturers */
const noOf=id=>String(secOf(id)[3].indexOf(id)+1);
const rec=(l,p)=>S[l+"-"+p]||{};
const ALL=LECS.flatMap(l=>l.parts.map(p=>[l,p]));
const isDone=([l,p])=>rec(l.id,p.id).best!=null;
const pct=(l,p)=>{const b=rec(l.id,p.id).best;return b==null?0:Math.min(100,Math.round(100*b/p.quiz.length))};
const examDays=()=>{if(!/^\d{4}-\d\d-\d\d$/.test(S._exam||""))return null;const [y,m,d]=S._exam.split("-").map(Number),t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d)-t)/864e5)};
function nextUp(){const i=ALL.findIndex(([l,p])=>l.id+"/"+p.id===S._last);if(i>=0){if(!isDone(ALL[i]))return ALL[i];const a=ALL.slice(i+1).find(x=>!isDone(x));if(a)return a}return ALL.find(x=>!isDone(x))}
/* how well a lecture is known: each of its questions and cards is mastered, being learned, or new. A question is mastered after two right answers in a row */
const mast=l=>{let k=0,g=0,n=0;for(const p of l.parts){const id=l.id+"/"+p.id+"/";p.quiz.forEach((_,i)=>{const x=LOG[id+i];if(!x)n++;else if(x[2]>1)k++;else g++});p.cards.forEach((_,i)=>{const x=CD[id+i];if(!Array.isArray(x))n++;else if(x[7]===2)k++;else g++})}return [k,g,n]};
const mastLeg=m=>`<ul class="leg"><li class="a"><b>${m[0]}</b>أتقنتها</li><li class="b"><b>${m[1]}</b>تتعلمها</li><li class="c"><b>${m[2]}</b>جديدة</li></ul>`;

/* ---------- views ---------- */
let route="",hideMarks=false,Q=null,figs=[],seek=null;const pos={};
const nav=(back,title,side="",rp="")=>`<div class="nav"><div class="wrap"><a class="back" ${lnk(back)}>${BCK}رجوع</a><div class="t" dir="auto">${title}</div><div class="side">${side}</div></div>${rp?'<div class="rp" aria-hidden="true"><i></i></div>':""}</div>`;
const lens=(id,cls="")=>{const a=[LENS[id],LENS[(secOf(id)||[])[0]]].find(x=>x&&FIG[x[0]])||["sun",0,LENS.env[2]];return `<div class="lens ${cls}" aria-hidden="true">${still(...a)}</div>`};
/* segmented control: one choice of a few. The marker springs from the last choice to the new one, also when the page is drawn again */
const SEGAT={};
const seg=(id,label,opts,cur)=>`<div class="seg" role="group" aria-label="${label}" data-sg="${id}" style="--n:${opts.length}"><i class="th"></i>${opts.map(([v,t,attr,off])=>{const on=v===cur;return attr.startsWith("href")?`<a ${attr} ${on?'aria-current="page"':""}>${t}</a>`:`<button ${attr} aria-pressed="${on}" ${off?"disabled":""}>${t}</button>`}).join("")}</div>`;
function mountSeg(el){const id=el.dataset.sg,th=el.querySelector(".th"),b=[...el.querySelectorAll("a,button")],at=()=>{const i=b.findIndex(x=>x.matches("[aria-pressed=true],[aria-current]"));return [Math.max(0,i)]};
 const sp=spring(at(),x=>{th.style.transform=`translateX(${n1(-100*x[0])}%)`},{r:.34,e:[.002]}),to=at();sp.set([SEGAT[id]??to[0]]);sp.to(to);
 el.addEventListener("click",e=>{const x=e.target.closest("button");if(!x)return;b.forEach(y=>y.setAttribute("aria-pressed",y===x));sp.to(at())});return {stop(){SEGAT[id]=sp.x[0];sp.stop()}}}
const fld=(label,c)=>`<div class="fld"><span class="lab">${label}</span>${c}</div>`;
/* the bar at the bottom: the five places of the app. It leaves while you read, answer or review cards */
const DOCK=[["","الرئيسية",HOME],["cards","البطاقات",DECK],["exam","الامتحان",TICK],["saved","المحفوظة",STAR],["search","البحث",FIND]],dock=document.getElementById("dock");
function paintDock(){const [a,b,c]=route.split("/"),off=!!(c||a==="cards"&&b&&b!=="list"||lec(a)&&b&&b!=="sum"),cur=a==="weak"?"exam":DOCK.some(x=>x[0]===a)?a:"",due=dueC().length;dock.hidden=off;root.classList.toggle("dk1",!off);if(off)return;
 dock.innerHTML=DOCK.map(([r,t,i])=>`<a ${lnk(r)} ${r===cur?'aria-current="page"':""}><span class="di">${i}${r==="cards"&&due?`<b class="bdg">${due>99?"99+":due}</b>`:""}</span><span>${t}</span>${r==="cards"&&due?`<span class="sr">، ${cnt(due,CN)} حان وقتها</span>`:""}</a>`).join("")}
/* a short message with a way back */
let toT=0;const toastE=document.getElementById("toast");
function toast(t,undo){clearTimeout(toT);toastE.innerHTML=`<span>${t}</span>${undo?"<button>تراجع</button>":""}`;toastE.hidden=false;const hide=()=>{toastE.hidden=true};if(undo)toastE.querySelector("button").onclick=()=>{hide();undo()};toT=setTimeout(hide,6e3)}
const numOf=(lab,cls="")=>`<span class="no${lab.length>1&&/\D/.test(lab)?" s":""}${cls}">${lab}</span>`;
function lecRow(id){const l=lec(id),m=mast(l),dn=l.parts.filter(p=>isDone([l,p])).length;
 return `<a class="cell" ${lnk(id)}>${numOf(noOf(id),dn===l.parts.length?" ok":"")}<span><h3>${en(esc(l.title))}</h3><small>${inl(l.ar)}</small>${m[0]+m[1]?`<span class="ms">${mixBar(m)}<small>أتقنت ${en(Math.round(100*m[0]/(m[0]+m[1]+m[2]))+"%")}</small></span>`:""}<span class="sr">أنهيت ${dn} من ${cnt(l.parts.length,PARTS)}</span></span>${FWD}</a>`}
const TOTAL=ALL.reduce((n,[,p])=>n+p.quiz.length,0);
const DAYS=["يوم واحد","يومان","أيام","يومًا","يوم"];
/* one fact on the home page, another one on request */
let FACTS,SHOWN,factAt=-1;const factH=f=>mk(esc(f)).replace(/(\d) (?=[a-z])/g,"$1\u00A0");
/* the device remembers which facts it has shown: every visit goes on with the others, and all of them start again only when none is left. The first fact of each part is the oldest one, so on a new device it waits for the second round. */
const factK=f=>{let h=5381;for(let i=0;i<f.length;i++)h=(h*33^f.charCodeAt(i))>>>0;return h.toString(36)};
function nextFact(){const now=FACTS&&FACTS[factAt];if(!FACTS||++factAt>=FACTS.length){const all=ALL.flatMap(([l,p])=>p.facts.map((f,i)=>[l.id+"/"+p.id,f,i]));SHOWN=SHOWN||load(HKEY);if(!SHOWN._){SHOWN={_:1};all.forEach(x=>{if(!x[2])SHOWN[factK(x[1])]=1})}
  let left=all.filter(x=>!SHOWN[factK(x[1])]);if(!left.length){SHOWN={_:1};left=all}FACTS=shuffle(left);factAt=0;if(now&&FACTS.length>1&&FACTS[0][1]===now[1])FACTS.push(FACTS.shift())}
 const x=FACTS[factAt];SHOWN[factK(x[1])]=1;put(HKEY,SHOWN);return x}
function mountFact(b){const next=()=>{const [id,f]=nextFact();b.innerHTML=`<span class="fresh2">${factH(f)}</span>`;b.dataset.b=id;b.href=toHash(id)};next();return next}
const LN=["محاضرة واحدة","محاضرتان","محاضرات","محاضرة","محاضرة"],CN=["بطاقة واحدة","بطاقتان","بطاقات","بطاقة","بطاقة"];
/* what is due today, in one line */
const dueLine=()=>{const q=dueQ().length,c=dueC().length;return [q?cnt(Math.min(q,RN),QN):"",c?cnt(Math.min(c,RN),CN):""].filter(Boolean).join(" و")};
const nextDue=()=>{const t=today(),a=[...Object.values(LOG).map(r=>r[3]),...Object.values(CD).map(r=>dayOf(r[0]))].filter(x=>x>t);return a.length?Math.min(...a)-t:0};
const whenDue=n=>n===1?"غدًا":n===2?"بعد يومين":"بعد "+cnt(n,DAYS);
function reviewCard(){const d=dueLine();if(!d){const n=nextDue();return n?`<p class="calm">${SAFE}<span>لا مراجعة اليوم. الموعد القادم ${whenDue(n)}.</span></p>`:""}
 return `<a class="next rev" ${lnk(dueQ().length?"exam/review/quiz":"cards/due")}><span class="dot">${REDO}</span><span><h2>مراجعة اليوم</h2><small>${d}. حان وقت إعادتها قبل أن تنساها.</small></span>${FWD}</a>`}
function home(){
 const d=examDays(),done=ALL.filter(isDone).length,left=ALL.length-done,nx=nextUp();
 const day=d===0?`<b>اليوم</b><span>الامتحان</span>`:d>0?`<b>${d===2?"يومان":d}</b><span>${d===2?"":d%100>=3&&d%100<=10?"أيام ":d%100>10?"يومًا ":"يوم "}للامتحان</span>`:`<span>${S._exam?"غيّر الموعد":"موعد الامتحان"}</span>`;
 const pace=left?(d>0&&left/d<=25?`بقي ${cnt(left,PARTS)}، أي ${cnt(Math.ceil(left/d),PARTS)} في اليوم.`:done?`بقي ${cnt(left,PARTS)}.`:`${cnt(LECS.length,LN)}، و${cnt(TOTAL,QN)} مع شرح كل خيار.`):"أنهيت كل الأجزاء. ارجع إلى الأجزاء التي درجتها أقل من 80%.";
 const cur=SECS.some(x=>x[0]===S._sub)?S._sub:secOf(nx?nx[0].id:LECS[0].id)[0];
 app.innerHTML=`<div class="hero"><button class="ib" data-th aria-label="تبديل الوضع الفاتح والداكن">${SUN}</button><div class="in"><div class="tx"><h1>الباطنية وعلم النفس</h1><p>${pace}</p><div class="meta"><label class="dt">${CAL}${day}<input type="date" name="exam-date" autocomplete="off" data-date value="${S._exam||""}" aria-label="موعد الامتحان"></label><div class="pg"><span>أنهيت <b>${done}</b> من ${cnt(ALL.length,PARTS)}</span><div class="bar" aria-hidden="true"><i style="transform:scaleX(${n1(100*done/ALL.length)/100})"></i></div></div></div></div><div class="stage" aria-hidden="true">${still("scope",2).replace('class="art "','')}</div></div></div>
 <main class="wrap wide">${nx?`<a class="next go" ${lnk(nx[0].id+"/"+nx[1].id)}>${lens(nx[0].id)}<span><small class="k">${done||S._last?"تابع من هنا":"ابدأ من هنا"}</small><h2>${inlH(nx[1].title)}</h2><small>${en(esc(nx[0].title))}</small></span><span class="dot">${FWD}</span></a>`:`<p class="all">أنهيت كل الأجزاء، أحسنت.</p>`}
 ${reviewCard()}
 <h2 class="gh">المحاضرات</h2>${seg("sub","مجموعات المحاضرات",SECS.map(x=>[x[0],`${en(x[2])}<small>${x[3].length}</small>`,`data-sub="${x[0]}"`]),cur)}
 ${SECS.map(x=>`<div class="rows g2" data-of="${x[0]}" ${x[0]===cur?"":"hidden"}>${x[3].map(lecRow).join("")}</div>`).join("")}
 <section class="fact"><h2>حقيقة سريعة</h2><a href="./" dir="auto" lang="en" data-fact></a><div><button data-nf>${NEWF}<span>حقيقة أخرى</span></button><a ${lnk("facts")}>كل الحقائق</a></div></section>
 <a class="lk bk" ${lnk("backup")}>${SAFE}<span>احفظ نسخة من تقدمك</span>${FWD}</a>
 <p class="note">${inlS("النص ==المظلل== نقطة مهمة. رقم السلايد بجانب كل عنوان وكل سؤال يعيدك إلى المحاضرة نفسها.")}</p>
 <footer>جامعة العميد، المرحلة الثالثة</footer></main>`;
 livePaint();home.fact=mountFact(app.querySelector("[data-fact]"));renew();
 app.querySelector("[data-date]").addEventListener("change",e=>{S._exam=e.target.value;put(KEY,S);const y=scrollY;show();scrollTo({top:y,behavior:"instant"})});
}
const hasFig=p=>p.body.some(x=>x&&x.fig),hasTool=p=>p.body.some(x=>x&&x.tool);
const partTags=(l,p)=>{const r=rec(l.id,p.id),t=p.quiz.length,sv=saved(l.id,p.id);
 return `<span class="tags">${r.best!=null?`<span class="tg ${pct(l,p)>=80?"ok":"mid"}">أفضل درجة <bdi dir="ltr" lang="en">${Math.min(r.best,t)}/${t}</bdi></span>`:`<span class="tg">${cnt(t,QN)}</span>`}${sv?`<span class="tg mid">وصلت إلى السؤال ${sv.i+1}</span>`:""}${hasFig(p)?`<span class="tg kt">${HAND}رسم تفاعلي</span>`:""}${hasTool(p)?`<span class="tg kt">${HASH}حاسبة</span>`:""}</span>`};
const XN=20;
function lecView(l){
 const all=l.parts.reduce((n,p)=>n+p.quiz.length,0),a=rec(l.id,"all"),sv=saved(l.id,null),x=saved(l.id,"x"),xr=rec(l.id,"x"),nc=l.parts.reduce((n,p)=>n+p.cards.length,0),sh=Math.min(XN,all);
 const way=(r,ic,t,sub,tag="")=>`<a class="cell" ${lnk(r)}><span class="no">${ic}</span><span><h3>${t}</h3><small>${sub}</small>${tag?`<span class="tags">${tag}</span>`:""}</span>${FWD}</a>`;
 const best=(r,n)=>r.best!=null?`<span class="tg ${r.best/n>=.8?"ok":"mid"}">أفضل درجة ${en(r.best+"/"+n)}</span>`:"",at=v=>v?`<span class="tg mid">تابع من السؤال ${v.i+1}</span>`:"",again=(v,r,t)=>v?`<button class="btn sec2" data-new="${l.id}/${r}">${t}</button>`:"";
 app.innerHTML=`${nav("",en(secOf(l.id)[2]+" "+noOf(l.id)))}<main class="wrap two-col"><div class="lh stick">${lens(l.id)}<h1>${en(esc(l.title))}</h1><p class="in">${inl(l.intro||"")}</p><div class="mst">${mixBar(mast(l))}${mastLeg(mast(l))}</div></div>
 <div class="main"><h2 class="gh">الأجزاء</h2><div class="rows">${l.parts.map((p,i)=>`<a class="cell" ${lnk(`${l.id}/${p.id}`)}>${numOf(i+1+"",isDone([l,p])?" ok":"")}<span><h3>${inlH(p.title)}</h3>${partTags(l,p)}</span>${FWD}</a>`).join("")}</div>
 <h2 class="gh">راجع المحاضرة كلها</h2><div class="rows g2">${way(l.id+"/sum",PAGE,"ملخص","أهم النقاط في صفحة واحدة")}${nc?way("cards/"+l.id,DECK,"بطاقات الحفظ",cnt(nc,CN)):""}${way(l.id+"/x/quiz",TICK,"امتحان قصير",`${cnt(sh,QN)}، مختلفة في كل مرة`,at(x)+best(xr,xr.n||sh))}${way(l.id+"/all/quiz",TICK,"كل الأسئلة",cnt(all,QN),at(sv)+best(a,a.n||all))}</div>${x||sv?`<div class="row">${again(x,"x","امتحان قصير جديد")}${again(sv,"all","كل الأسئلة من البداية")}</div>`:""}
 <div class="pan set">${modeSw("ml",0)}</div>${drPan(l)}</div></main>`;
}
/* the whole lecture on one page, for the last hour before the exam: the facts, the high yield boxes and the takeaway of each part */
function sumView(l){
 app.innerHTML=`${nav(l.id,"ملخص المحاضرة")}<main class="wrap"><div class="ph"><span class="tg kt">${cnt(l.parts.length,PARTS)}</span><h1>${en(esc(l.title))}</h1></div>${l.parts.map((p,i)=>`<section class="sheet sm"><a class="smh" ${lnk(`${l.id}/${p.id}`)}>${numOf(i+1+"",isDone([l,p])?" ok":"")}<h2>${inlH(p.title)}</h2>${FWD}</a><ul class="sf" dir="ltr" lang="en">${p.facts.map(f=>`<li>${factH(f)}</li>`).join("")}</ul>${md(p.body.filter(x=>typeof x==="string"&&/^(!|\?|=>) /.test(x)))}</section>`).join("")}
 <div class="acts"><a class="btn" ${lnk(`${l.id}/x/quiz`)}>امتحان قصير على المحاضرة</a></div></main>`}
function setHide(){const m=app.querySelector("main"),b=app.querySelector("[data-h]");m.classList.toggle("hide",hideMarks);b.setAttribute("aria-pressed",hideMarks);b.textContent=hideMarks?"إظهار المهم":"اختبر نفسك";
 m.querySelectorAll("article mark").forEach(x=>{x.classList.remove("on");if(hideMarks){x.tabIndex=0;x.setAttribute("role","button");x.setAttribute("aria-label","نص مخفي، اضغط ليظهر")}else["tabindex","role","aria-label"].forEach(a=>x.removeAttribute(a))})}
function reveal(m){m.classList.add("on");["role","aria-label"].forEach(a=>m.removeAttribute(a));live.textContent=m.textContent}
function readBar(){const i=app.querySelector(".rp i");if(!i)return;const h=root.scrollHeight-innerHeight;i.style.transform=`scaleX(${h>0?clamp(scrollY/h):1})`}
addEventListener("scroll",readBar,{passive:true});addEventListener("resize",readBar);
function partView(l,p){
 const i=l.parts.indexOf(p),sv=saved(l.id,p.id),pr=l.parts[i-1],nx=l.parts[i+1];
 S._last=l.id+"/"+p.id;put(KEY,S);
 app.innerHTML=`${nav(l.id,`الجزء ${i+1} من ${l.parts.length}`,`<button class="pill" data-h></button>`,1)}
 <main class="wrap two-col rd"><aside class="toc" aria-label="أجزاء المحاضرة"><h2>${en(esc(l.title))}</h2>${l.parts.map((x,j)=>`<a class="cell" ${lnk(`${l.id}/${x.id}`)} ${x===p?'aria-current="page"':""}>${numOf(j+1+"",isDone([l,x])?" ok":"")}<h3>${inlH(x.title)}</h3></a>`).join("")}</aside>
 <div class="main"><div class="ph"><a class="up" ${lnk(l.id)}>${en(esc(l.title))}</a><h1>${inlH(p.title)}</h1></div><div class="sheet"><article>${md(p.body)}</article></div>
 <div class="acts"><a class="btn" ${lnk(`${l.id}/${p.id}/quiz`)}>${sv?`تابع الأسئلة، السؤال ${sv.i+1} من ${sv.items.length}`:`ابدأ الأسئلة، ${cnt(p.quiz.length,QN)}`}</a>${sv?`<button class="btn sec2" data-new="${l.id}/${p.id}">ابدأ من جديد</button>`:""}
 <div class="row">${pr?`<a class="btn sec2" ${lnk(`${l.id}/${pr.id}`)}>الجزء السابق</a>`:""}${nx?`<a class="btn sec2" ${lnk(`${l.id}/${nx.id}`)}>الجزء التالي</a>`:""}</div></div></div></main>`;
 setHide();
 app.querySelectorAll("[data-fig]").forEach(f=>figs.push(mountFig(f,f.dataset.fig)));
 app.querySelectorAll("[data-tool]").forEach(t=>TOOL[t.dataset.tool].mount(t));
}

/* ---------- quiz: a quiz stores references to questions, so it survives a reload ---------- */
/* one item is [part, index, option order, lecture] */
const L5="ABCDE";
const KIND={C:"Clinical case",M:"Mechanism",D:"Direct",X:"EXCEPT"},LEVEL=["","مستوى أساسي","مستوى الامتحان","مستوى متقدم"];
const WANT={X:.1,M:.18,D:.2};
const kind=q=>KIND[q.t]?q.t:"D";
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const qkey=(l,p)=>l+"-"+(p||"all");
const list=(l,id)=>(l.parts.find(x=>x.id===id)||{}).quiz;
const ques=(it,l)=>{const L=lec(it[3]||l),s=L&&list(L,it[0]);return s&&s[it[1]]};
const key=(it,l)=>(it[3]||l)+"/"+it[0]+"/"+it[1];
const unkey=k=>{const [l,p,i]=k.split("/");return [p,+i,0,l]};
/* the part of the lecture that explains a question */
const home2=(it,l)=>{const L=lec(it[3]||l);return [L,L.parts.find(p=>p.id===it[0])]};
const valid=q=>{if(!q||!Array.isArray(q.items)||!Array.isArray(q.picks)||!q.items.length||!(q.i>=0&&q.i<q.items.length)||(q.l!=="exam"&&!lec(q.l)))return false;
 return q.items.every(it=>{if(!Array.isArray(it)||!Array.isArray(it[2]))return false;const x=ques(it,q.l);return !!x&&it[2].length===x.o.length})};
const saved=(l,p)=>{const q=QS[qkey(l,p)];return valid(q)&&!q.done&&(q.i||q.used>2e4||q.picks.some(x=>x!=null))?q:null};
const right=(q,i)=>q.picks[i]!=null&&q.picks[i]===ques(q.items[i],q.l).a;
const score=q=>q.items.filter((_,i)=>right(q,i)).length,given=q=>q.items.filter((_,i)=>q.picks[i]!=null).length;
const keep=()=>{if(Q&&!Q.sub){QS[qkey(Q.l,Q.p)]=Q;put(QKEY,QS)}};
/* review days after a right answer. A question missed once comes back tomorrow; one answered right at first sight comes back after a week. Near the exam the steps get shorter */
const STEPS=[1,3,7,14,30],RN=20;
const inDays=n=>{const d=examDays(),k=STEPS[Math.min(n,STEPS.length-1)];return today()+(d>0?Math.min(k,Math.max(1,Math.ceil(d/2))):k)};
/* log per question: [times answered, times wrong, right answers in a row since the last mistake, day of the next review or 0, review step] */
const note=(it,l,ok)=>{const k=key(it,l),o=LOG[k],r=o||[0,0,0,0,0],t=today();let due=r[3]||0,st=r[4]||0;
 if(!ok){st=0;due=t+1}else if(!o){st=2;due=inDays(2)}else if(due&&due<=t){st++;due=st<STEPS.length?inDays(st):0}
 LOG[k]=[r[0]+1,r[1]+(ok?0:1),ok?r[2]+1:0,due,st];put(LKEY,LOG);if(!o)stay()};
/* ask the browser not to clear the progress by itself */
let asked=false;const stay=()=>{if(asked)return;asked=true;try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}};
const dueQ=()=>{const t=today();return Object.entries(LOG).filter(([,r])=>Array.isArray(r)&&r[3]&&r[3]<=t).sort((a,b)=>a[1][4]-b[1][4]||a[1][3]-b[1][3]).map(([k])=>unkey(k)).filter(it=>ques(it))};
const seenN=it=>{const r=LOG[key(it)];return r?r[0]:0};
const weak=()=>Object.entries(LOG).filter(([,r])=>Array.isArray(r)&&r[1]>0&&r[2]<2).sort((a,b)=>b[1][1]-a[1][1]).map(([k])=>unkey(k)).filter(it=>ques(it));
const savedQ=()=>Object.keys(FL).filter(k=>FL[k]).sort((a,b)=>FL[b]-FL[a]).map(unkey).filter(it=>ques(it));
const mix=shuffle;
/* right answers are dealt evenly over A to E */
function deal(items){let deck=[];return items.map(it=>{const q=ques(it);if(!deck.length)deck=shuffle([0,1,2,3,4,0,1,2,3,4]);
  const o=shuffle(q.o.map((_,k)=>k).filter(k=>k!==q.a));o.splice(deck.pop()%q.o.length,0,q.a);return [it[0],it[1],o,it[3]]})}
const every=(l,ps=l.parts)=>ps.flatMap(p=>p.quiz.map((_,k)=>[p.id,k,0,l.id]));
/* draw SBA questions: an equal share per lecture, a fixed share per question type, and the least seen first */
function draw(pool,room,n){const out=[],used=new Set(),sub={},left={...room},c=pool.map(it=>{const [L,p]=home2(it);return {it,g:L.id,k:kind(ques(it)),z:key(it),s:L.id+p.id}});
 const best=f=>{let b=null,v=1/0;for(const x of c)if(!used.has(x.z)&&left[x.g]>0&&f(x)){const y=seenN(x.it)*4+(sub[x.s]||0)*3-left[x.g]+2*Math.random();if(y<v){v=y;b=x}}return b},take=x=>{used.add(x.z);out.push(x.it);left[x.g]--;sub[x.s]=(sub[x.s]||0)+1};
 for(const k of ["X","M","D"])for(let m=Math.round(n*WANT[k]);m>0;m--){const x=best(x=>x.k===k);if(!x)break;take(x)}
 while(out.length<n){const x=best(x=>x.k==="C")||best(()=>true);if(!x)break;take(x)}
 return out}
/* a mock exam: n questions from all lectures, or from Medicine or Psychology only, shared equally between the lectures */
function drawExam(n,sc){const ls=shuffle(LECS.filter(l=>sc==="a"||l.id[0]===sc)),room={},b=Math.floor(n/ls.length);ls.forEach((l,i)=>room[l.id]=b+(i<n-b*ls.length?1:0));return draw(ls.flatMap(l=>every(l)),room,n)}
const drawLec=l=>draw(every(l),{[l.id]:XN},XN);
/* a short exam from mistakes: the missed questions and, beside each, another one on the same part */
function drawMini(miss,seen=[]){const no=new Set(seen.concat(miss).map(it=>key(it))),out=shuffle(miss.slice(0,20)).slice(0,10);
 for(const it of out.slice()){const [L,p]=home2(it),c=every(L,[p]).filter(x=>!no.has(key(x)));if(!c.length)continue;const b=shuffle(c).sort((x,y)=>seenN(x)-seenN(y))[0];no.add(key(b));out.push(b)}
 return out}
/* correction time: ml for a lecture, me for the mock exam; 1 = corrected at the end. _t: use the clock */
const modeOf=l=>l==="exam"?(S._me??1):(S._ml??0);
function make(l,p,items,m,sub){Q={l,p,sub:!!sub,i:0,picks:[],done:false,m:m?1:0,used:0,lim:m&&(S._t??1)?(l==="exam"?MIN[p]||0:items.length*2)*6e4:0,items:deal(items)};keep()}
function newQuiz(l,p){
 if(l==="exam"){const e={mini:()=>drawMini(weak()),saved:savedQ,review:()=>dueQ().slice(0,RN),weak:()=>weak().slice(0,RN)}[p];if(e){const its=e();return its.length&&make(l,p,mix(its),0)}if(!MIN[p])return;return make(l,p,mix(drawExam(parseInt(p),p.slice(-1))),modeOf(l))}
 const L=lec(l);if(p==="x")return make(l,p,mix(drawLec(L)),modeOf(l));
 if(p)return make(l,p,shuffle(every(L,[L.parts.find(x=>x.id===p)])),0);make(l,p,mix(every(L)),modeOf(l))}
const quizName=q=>q.sub?"إعادة الأخطاء":q.l==="exam"?({mini:"امتحان من أخطائك",saved:"الأسئلة المحفوظة",review:"مراجعة اليوم",weak:"أسئلة أضعف السلايدات",one:"سؤال من البحث"}[q.p]||"الامتحان التجريبي"):q.p==="x"?"امتحان قصير":q.p?inlH(lec(q.l).parts.find(x=>x.id===q.p).title):"كل أسئلة المحاضرة";
const UPTO={saved:"saved",weak:"weak",review:"",one:"search"},upTo=q=>q.l==="exam"?(UPTO[q.p]??"exam"):q.p&&q.p!=="x"?q.l+"/"+q.p:q.l;
/* clue words are marked in the question only after the answer */
const clue=q=>{const s=q.q.toLowerCase(),r=(q.k||[]).map(k=>[s.indexOf(k.toLowerCase()),k.length]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]);let o="",at=0;for(const [a,n] of r){if(a<at)continue;o+=esc(q.q.slice(at,a))+"<mark>"+esc(q.q.slice(a,a+n))+"</mark>";at=a+n}return o+esc(q.q.slice(at))};
const cite=(id,s,cls="")=>`<button class="cite ${cls}" data-cite="${id}" data-s="${esc(s)}" aria-haspopup="dialog">${PAGE}<span>الشرح: <bdi dir="ltr" lang="en">${esc(lec(id.split("/")[0]).title)}, ${slides(s).toLowerCase()}</bdi></span></button>`;
const wrongs=(q,ord,pick)=>`<ul class="why">${ord.map((k,j)=>[k,j]).filter(([k])=>k!==q.a&&q.w&&q.w[k]).map(([k,j])=>`<li${k===pick?' class="y"':""}><span class="l">${L5[j]}</span><div><b><bdi lang="en">${esc(q.o[k])}</bdi></b><p>${inlS(q.w[k])}</p></div></li>`).join("")}</ul>`;
const srcOf=(it,l)=>{const q=ques(it,l),[L]=home2(it,l);return cite(L.id+"/"+it[0],q.s)};
/* Telegram with the question written in it: to the contact in REPORT if there is one, otherwise the student picks the chat */
const tele=(L,p,q,it)=>{const t=[q.q,it[2].map((k,j)=>`${L5[j]}) ${q.o[k]}`).join("\n"),`الجواب في الموقع: ${q.o[q.a]}`,`${L.title}, ${slides(q.s)}`].join("\n\n"),u=location.origin+location.pathname+toHash(L.id+"/"+p.id),e=encodeURIComponent;
 return `<a class="rpt" target="_blank" rel="noopener" href="${esc(REPORT?REPORT+(REPORT.includes("?")?"&":"?")+"text="+e(t+"\n\n"+u):`https://t.me/share/url?url=${e(u)}&text=${e(t)}`)}">${SEND}<span>${REPORT?"أبلغ عن خطأ على Telegram":"أرسل السؤال على Telegram"}</span></a>`};
function why(q,it,pick,cls){const ok=pick===q.a,[L,p]=home2(it,Q.l);
 return `<div class="exp ${ok?"ok":"bad"}${cls}"><strong>${ok?"إجابة صحيحة، أحسنت":`خطأ. الصحيح: <bdi class="en" dir="auto" lang="en">${esc(q.o[q.a])}</bdi>`}</strong><div>${inlS(q.e)}</div>
 <h2>لماذا الخيارات الأخرى خاطئة</h2>${wrongs(q,it[2],pick)}
 <div class="tags"><span class="tg">${KIND[kind(q)]}</span>${LEVEL[q.v]?`<span class="tg">${LEVEL[q.v]}</span>`:""}</div>${srcOf(it,Q.l)}${tele(L,p,q,it)}</div>`}
const starB=it=>{const on=!!FL[key(it,Q.l)];return `<button class="star" data-f aria-pressed="${on}">${STAR}<span>${on?"محفوظ":"احفظ"}</span></button>`};
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60,z=x=>String(x).padStart(2,"0");return h?`${h}:${z(m)}:${z(s%60)}`:`${z(m)}:${z(s%60)}`};
/* a screen with room for two columns: a tablet on its side, a computer */
const WIDE=matchMedia("(min-width:1000px)");WIDE.addEventListener("change",()=>{const d=app.querySelector("details.map");if(d)d.open=WIDE.matches});
/* in practice the map is shown on a wide screen only, and opens the questions already answered */
const doneMap=()=>Q.items.length<2?"":`<nav class="pmap" aria-label="الأسئلة"><h2>الأسئلة</h2><div class="mg" dir="ltr">${Q.items.map((it,i)=>{const k=Q.picks[i],ok=k!=null&&right(Q,i);return `<button data-g="${i}" class="${k==null?"":ok?"ok":"bad"}" aria-label="السؤال ${i+1}${k==null?"":ok?"، صحيح":"، خطأ"}" ${k==null&&i!==Q.i?"disabled":""} ${i===Q.i?'aria-current="true"':""}>${i+1}</button>`}).join("")}</div></nav>`;
const mapB=()=>Q.items.map((_,i)=>`<button data-g="${i}" class="${Q.picks[i]!=null?"on":""}${FL[key(Q.items[i],Q.l)]?" fl":""}" ${i===Q.i?'aria-current="true"':""}>${i+1}</button>`).join("");
let barAt=0;
let swX=0,swV=0;
function quizView(anim){
 const it=Q.items[Q.i],q=ques(it,Q.l),pick=Q.picks[Q.i]??null,ans=!Q.m&&pick!=null,n=Q.items.length,gv=given(Q);
 app.innerHTML=`${nav(upTo(Q),quizName(Q),Q.lim?`<span class="clk" role="timer" aria-label="الوقت المتبقي">${clock(Q.lim-Q.used)}</span>`:"")}<div class="qbar" role="progressbar" aria-label="تقدم الأسئلة" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${gv}"><i></i></div>
 <main class="wrap quiz"><div class="qm"><span>السؤال ${Q.i+1} من ${n}</span>${Q.m?`<span>أجبت عن <b data-gv>${gv}</b></span>`:`<span>الصحيح <b>${score(Q)}</b></span>`}${starB(it)}</div><div class="qc" dir="auto" lang="en"><h1 class="qt">${ans?clue(q):esc(q.q)}</h1>
 <div class="opts">${it[2].map((k,j)=>`<button class="opt ${ans?(k===q.a?"ok":k===pick?"bad":""):Q.m&&k===pick?"sel":""}" data-o="${k}" ${ans?"disabled":Q.m?`aria-pressed="${k===pick}"`:""}><span class="l">${ans&&k===q.a?OKI:ans&&k===pick?NOI:L5[j]}</span><span dir="auto">${esc(q.o[k])}</span></button>`).join("")}</div></div>
 ${ans?why(q,it,pick,anim?" fresh":""):Q.m?"":doneMap()}
 ${Q.m?`<div class="qn two"><button class="btn sec2" data-p="-1" ${Q.i?"":"disabled"}>السابق</button>${Q.i+1<n?'<button class="btn" data-p="1">التالي</button>':'<button class="btn" data-end>تسليم الامتحان</button>'}</div>
 <details class="map" ${WIDE.matches?"open":""}><summary>كل الأسئلة والتسليم</summary><div class="mg" dir="ltr">${mapB()}</div><button class="btn sec2" data-end>تسليم الامتحان</button></details>`
 :ans?`<div class="qn two"><button class="btn sec2" data-p="-1" ${Q.i?"":"disabled"}>السابق</button><button class="btn" data-n>${Q.i+1<n?"السؤال التالي":"اعرض النتيجة"}</button></div>`:Q.i?`<button class="pv" data-p="-1">${BCK}السؤال السابق</button>`:""}
 <p class="keys">من لوحة المفاتيح: <bdi dir="ltr" lang="en">A–E</bdi> للإجابة، والأسهم للتنقل</p></main>`;
 const b=app.querySelector(".qbar i"),w=gv/n;if(barAt>w)barAt=0;const s=spring([barAt],x=>b.style.transform=`scaleX(${n1(1000*x[0])/1000})`,{r:.5,d:.9});s.set([barAt]);s.to([w]);barAt=w;figs.push(s);quizView.s=s;
 /* the next question is on the left, as the next page of an Arabic book: pull it in with the finger */
 const m=app.querySelector("main");figs.push(swipe(m,{on:x=>m.style.transform=Math.abs(x)<.3?"":`translateX(${n1(x)}px)`,can:d=>d>0?Q.i+1<n&&(Q.m||Q.picks[Q.i]!=null):Q.i>0,done:(d,v,x)=>{swX=x;swV=v;step(Q.i+d,d<0)}}));
}
/* the exam clock runs only while the exam is open and visible, and is saved every 5 seconds */
let ckAt=0,ckSave=0;
setInterval(()=>{const now=Date.now(),dt=now-ckAt;ckAt=now;if(!Q||Q.done||!route.endsWith("/quiz")||document.hidden||dt>4000)return;
 Q.used=(Q.used||0)+dt;if(now-ckSave>5000){ckSave=now;keep()}if(!Q.lim)return;
 const left=Q.lim-Q.used,c=app.querySelector(".clk");if(c){c.textContent=clock(left);c.classList.toggle("low",left<6e5)}
 if(left<=6e5&&left+dt>6e5)live.textContent="بقيت 10 دقائق";if(left<=0){Q.over=1;finish()}},1000);
function answer(k){
 if(!Q||Q.done)return;const it=Q.items[Q.i],q=ques(it,Q.l);
 if(Q.m){const v=Q.picks[Q.i]===k?null:k;Q.picks[Q.i]=v;keep();app.querySelectorAll(".opt").forEach(b=>{const on=+b.dataset.o===v;b.classList.toggle("sel",on);b.setAttribute("aria-pressed",on)});
  const g=given(Q),c=app.querySelector(`[data-g="${Q.i}"]`);app.querySelector("[data-gv]").textContent=g;c&&c.classList.toggle("on",v!=null);barAt=g/Q.items.length;quizView.s.to([barAt]);return}
 if(Q.picks[Q.i]!=null)return;const ok=k===q.a;Q.picks[Q.i]=k;note(it,Q.l,ok);keep();
 try{navigator.vibrate&&navigator.vibrate(ok?12:[20,40,20])}catch(e){}
 settle();const y0=scrollY;quizView(true);scrollTo({top:y0,behavior:"instant"});live.textContent=(ok?"إجابة صحيحة. ":"خطأ. الصحيح: "+q.o[q.a]+". ")+plain(q.e);
 app.querySelector("[data-n]").focus({preventScroll:true});
 if(WIDE.matches)return;const x=app.querySelector(".exp"),y=x.getBoundingClientRect().top-Math.max(150,innerHeight-Math.min(x.offsetHeight,innerHeight*.5)-100);if(y>0)scrollBy({top:y,behavior:calm()?"auto":"smooth"})}
function star(b){const k=key(Q.items[Q.i],Q.l);if(FL[k])delete FL[k];else FL[k]=Date.now();put(FKEY,FL);const on=!!FL[k];b.setAttribute("aria-pressed",on);b.lastElementChild.textContent=on?"محفوظ":"احفظ";const c=app.querySelector(`[data-g="${Q.i}"]`);c&&c.classList.toggle("fl",on)}
const step=(i,back)=>{if(i<0||i>=Q.items.length)return;Q.i=i;keep();move(route,route+(back?"/<":"/~"),null,()=>paint(0))};
function advance(){if(Q.i+1<Q.items.length)step(Q.i+1);else finish()}
/* the first tap on the hand-in button says what is still unanswered */
function handIn(b){const e=Q.items.length-given(Q);if(e&&!b.dataset.sure){b.dataset.sure=1;b.textContent=`بقي ${cnt(e,QN)} بلا إجابة. اضغط مرة أخرى للتسليم`;live.textContent=b.textContent;return}finish()}
function finish(){Q.done=true;if(Q.m)Q.items.forEach((it,i)=>{if(Q.picks[i]!=null)note(it,Q.l,right(Q,i))});
 if(!Q.sub){const k=qkey(Q.l,Q.p),r=S[k]||{},s=score(Q);r.last=s;r.best=Math.max(r.best??0,s);r.n=Q.items.length;r.at=Date.now();S[k]=r;put(KEY,S)}
 keep();move(route,route+"/~",null,()=>paint(0))}

/* ---------- final report ---------- */
const bars=(rows,to)=>`<ul class="brs">${rows.map(([t,a,b,k])=>{const v=Math.round(100*a/b),x=`<span>${t}</span><b>${en(a+"/"+b)}</b><i class="${v>=80?"g":v>=60?"m":"r"}" style="--p:${v}"></i>`;return to?`<li><a ${lnk(to(k))}>${x}</a></li>`:`<li>${x}</li>`}).join("")}</ul>`;
const group=(f,ok)=>{const m=new Map();Q.items.forEach((it,i)=>{const [k,t]=f(it,i),r=m.get(k)||[t,0,0,k];r[2]++;if(ok(i))r[1]++;m.set(k,r)});return [...m.values()]};
const partBtn=(L,p,n)=>`<a class="cell nb" ${lnk(`${L.id}/${p.id}`)}><span><h3>${inlH(p.title)}</h3><small><bdi dir="ltr" lang="en">${esc(L.title)}</bdi></small><span class="tags"><span class="tg mid">أخطأت في ${cnt(n,[QN[0],"سؤالين",...QN.slice(2)])}</span></span></span>${FWD}</a>`;
const byPart=its=>{const m=new Map();its.forEach(it=>{const [L,p]=home2(it,Q&&Q.l),k=L.id+p.id,r=m.get(k)||[L,p,0];r[2]++;m.set(k,r)});return [...m.values()].sort((a,b)=>b[2]-a[2])};
/* one question in the report, with everything needed to review it */
const revLi=i=>{const it=Q.items[i],q=ques(it,Q.l),k=Q.picks[i],ok=right(Q,i);return `<li><div dir="auto" lang="en"><p class="qx"><b>${i+1}.</b> ${clue(q)}</p>${ok?"":k!=null?`<p class="y">Your answer: ${esc(q.o[k])}</p>`:'<p class="y">No answer</p>'}<p class="r">${ok?"Your answer is correct":"Correct"}: ${esc(q.o[q.a])}</p></div><p>${inlS(q.e)}</p>${srcOf(it,Q.l)}<details><summary>لماذا الخيارات الأخرى خاطئة</summary>${wrongs(q,it[2],k)}</details></li>`};
function result(){
 const n=Q.items.length,s=score(Q),v=Math.round(100*s/n),gv=given(Q),ok=i=>right(Q,i),ex=Q.l==="exam",l=ex?null:lec(Q.l),one=!ex&&Q.p&&Q.p!=="x",pi=one?l.parts.findIndex(x=>x.id===Q.p):-1,nx=pi>=0?l.parts[pi+1]:null;
 const mi=Q.items.map((_,i)=>i).filter(i=>!ok(i)),miss=mi.map(i=>Q.items[i]),mins=Math.max(1,Math.round((Q.used||0)/6e4));
 const msg=v>=80?"ممتاز، فهمك جيد.":v>=60?"جيد. راجع الأسئلة الخاطئة.":"اقرأ الشرح مرة أخرى، ثم أعد الأسئلة.";
 const worst=(a,b)=>a[1]/a[2]-b[1]/b[2]||b[2]-a[2]||(a[3]<b[3]?-1:1),top=one?[]:ex?group(it=>{const L=home2(it,Q.l)[0];return [L.id,`<bdi dir="ltr" lang="en">${esc(L.title)}</bdi>`]},ok).sort(worst):group(it=>{const p=home2(it,Q.l)[1];return [p.id,inlH(p.title)]},ok).sort(worst);
 const ty=group(it=>{const k=kind(ques(it,Q.l));return [k,`<bdi dir="ltr" lang="en">${KIND[k]}</bdi>`]},ok).sort((a,b)=>"CMDX".indexOf(a[3])-"CMDX".indexOf(b[3]));
 const mixUp=mi.filter(i=>Q.picks[i]!=null).map(i=>{const q=ques(Q.items[i],Q.l);return [q.o[Q.picks[i]],q.o[q.a],q]}).filter(x=>x[0].length<46&&x[1].length<46&&x[2].t!=="X").slice(0,6);
 app.innerHTML=`${nav(upTo(Q),"النتيجة")}<main class="wrap" style="--c:var(--${v>=80?"green":v>=60?"amber":"red"})"><div class="res">${Q.over?'<p class="tg no2">انتهى الوقت، وسُلّم الامتحان</p>':""}<h1>${s}<small> / ${n}</small></h1><div class="bar"><i style="transform:scaleX(${v/100})"></i></div><p>${en(v+"%")}. ${msg}${Q.sub?" هذه إعادة للأخطاء فقط، ولا تغيّر درجتك المحفوظة.":""}</p>
 <div class="tags"><span class="tg ok">الصحيح ${s}</span><span class="tg no2">الخاطئ ${gv-s}</span>${gv<n?`<span class="tg mid">بلا إجابة ${n-gv}</span>`:""}${ex||!one?`<span class="tg">الوقت ${cnt(mins,["دقيقة واحدة","دقيقتان","دقائق","دقيقة","دقيقة"])}</span>`:""}</div></div>
 ${nx?`<a class="btn" ${lnk(`${l.id}/${nx.id}`)}><span>الجزء التالي: ${inlH(nx.title)}</span></a>`:miss.length?`<button class="btn" data-mini>امتحان قصير من أخطائك</button>`:`<a class="btn" ${lnk(ex?upTo(Q):l.id)}>${ex?"رجوع":"العودة إلى الأجزاء"}</a>`}
 <div class="row">${miss.length?`<button class="btn sec2" data-w>إعادة الأخطاء، ${miss.length}</button>`:""}${nx&&miss.length?`<button class="btn sec2" data-mini>امتحان قصير من أخطائك</button>`:""}${ex&&Q.p==="one"||Q.p==="mini"&&!weak().length||Q.p==="saved"&&!savedQ().length||Q.p==="review"&&!dueQ().length||Q.p==="weak"&&!weak().length?"":`<button class="btn sec2" data-new="${Q.l}/${Q.p||"all"}">${Q.p==="review"?`تابع المراجعة، ${cnt(Math.min(dueQ().length,RN),QN)}`:(ex&&Q.p!=="saved")||Q.p==="x"?"امتحان جديد":"إعادة الكل"}</button>`}${Q.p==="review"&&dueC().length?`<a class="btn sec2" ${lnk("cards/due")}>بطاقات اليوم، ${cnt(Math.min(dueC().length,RN),CN)}</a>`:""}${one?`<a class="btn sec2" ${lnk(`${l.id}/${Q.p}`)}>العودة إلى الشرح</a>`:""}</div>
 ${top.length>1?`<h2 class="gh">${ex?"المحاضرات، الأضعف أولًا":"الأجزاء، الأضعف أولًا"}</h2>${bars(top,k=>ex?k:l.id+"/"+k)}`:""}${ty.length>1&&n>5?`<h2 class="gh">الأداء حسب نوع السؤال</h2>${bars(ty)}`:""}
 ${mixUp.length?`<h2 class="gh">خلطت بين</h2><ul class="mx">${mixUp.map(([a,b])=>`<li dir="ltr" lang="en"><span class="y">${esc(a)}</span>${BCK}<span class="r">${esc(b)}</span></li>`).join("")}</ul><p class="note mxn">على اليسار ما اخترته، وعلى اليمين الصحيح.</p>`:""}
 ${!one&&miss.length?`<h2 class="gh">أجزاء تحتاج إلى مراجعة</h2><div class="rows">${byPart(miss).slice(0,6).map(r=>partBtn(...r)).join("")}</div>`:""}${miss.length?`<a class="lk" ${lnk("weak")}><span>أضعف السلايدات في كل المحاضرات</span>${FWD}</a>`:""}
 <h2 class="gh">مراجعة الأسئلة</h2>${miss.length&&miss.length<n?`${seg("rv","أي أسئلة تظهر",[[0,`الخاطئة (${miss.length})`,`data-rv="0"`],[1,`كل الأسئلة (${n})`,`data-rv="1"`]],Q.rv?1:0)}`:""}<ul class="miss">${(miss.length&&!(Q.rv&&miss.length<n)?mi:Q.items.map((_,i)=>i)).map(revLi).join("")}</ul></main>`;
}

/* ---------- the mock exam page ---------- */
const sw2=(lab,k,def,a,b,cls="",on=1)=>{const v=S["_"+k]??def;return `<div class="${cls}" ${on?"":"hidden"}>${fld(lab,seg("m"+k,lab,[[0,a,`data-m="${k}:0"`],[1,b,`data-m="${k}:1"`]],v))}</div>`};
/* study mode shows the explanation after each answer; exam mode has a clock and shows everything at the end */
const MODE=["دراسة: يظهر الشرح بعد كل إجابة، بلا وقت.","امتحان: النتيجة والشرح في النهاية. المؤقت دقيقتان لكل سؤال."];
const modeSw=(k,def)=>{const v=S["_"+k]??def;return sw2("الوضع",k,def,"دراسة","امتحان")+sw2("المؤقت","t",1,"بلا مؤقت","مع مؤقت","tm",v)+`<p class="md" data-md>${MODE[v]}</p>`};
const bestTag=r=>r&&r.best!=null&&r.n?`<span class="tg ${r.best/r.n>=.8?"ok":"mid"}">أفضل درجة <bdi dir="ltr" lang="en">${r.best}/${r.n}</bdi></span>`:"";
function examView(){
 const w=weak(),ws=weakS(),wt=new Map();w.forEach(it=>{const L=home2(it)[0];wt.set(L.id,(wt.get(L.id)||0)+1)});const mx=Math.max(1,...wt.values()),sm=saved("exam","mini"),sc=SCOPE.some(x=>x[0]===S._sc)?S._sc:"a",nl=LECS.filter(l=>sc==="a"||l.id[0]===sc).length;
 const row=([n,m,t,d])=>{const id=n+sc,sv=saved("exam",id);return `<a class="cell" ${lnk(`exam/${id}/quiz`)}>${numOf(n+"")}<span><h3>${t}</h3><small>${cnt(n,QN)}، ${d}</small><span class="tags">${sv?`<span class="tg mid">تابع من السؤال ${sv.i+1}${sv.lim?`، بقي <bdi dir="ltr" lang="en">${clock(sv.lim-sv.used)}</bdi>`:""}</span>`:""}${bestTag(S["exam-"+id])}</span></span>${FWD}</a>${sv?`<button class="btn sec2" data-new="exam/${id}">امتحان جديد</button>`:""}`};
 app.innerHTML=`<main class="wrap"><div class="ph"><h1>الامتحان التجريبي</h1><p class="in">${inlS(`أسئلة SBA موزعة بالتساوي على ${cnt(nl,LN)}، وكل امتحان جديد مختلف.`)}</p></div>
 <div class="pan set">${fld("المادة",seg("sc","مادة الامتحان",SCOPE.map(x=>[x[0],x[1],`data-sc="${x[0]}"`]),sc))}
 ${modeSw("me",1)}</div>
 <div class="rows">${SIZES.map(row).join("")}</div>
 <h2 class="gh">نقاط ضعفك</h2>${w.length?`<p class="in">لديك ${cnt(w.length,QN)} في سجل الأخطاء. يخرج السؤال من السجل بعد إجابتين صحيحتين متتاليتين.</p>
 ${sm?`<a class="btn" ${lnk("exam/mini/quiz")}>تابع امتحان أخطائك، السؤال ${sm.i+1}</a>`:`<button class="btn" data-mini>امتحان قصير من أخطائك</button>`}
 <ul class="brs wk">${[...wt].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([t,n])=>`<li><span><bdi dir="ltr" lang="en">${esc(lec(t).title)}</bdi></span><b>${n}</b><i class="r" style="--p:${Math.round(100*n/mx)}"></i></li>`).join("")}</ul>
 `:`<p class="empty">لا توجد أخطاء مسجلة بعد. كل سؤال تخطئ فيه في أي مكان من الموقع يظهر هنا مع السلايد الذي يشرحه.</p>`}
 ${ws.length?`<h2 class="gh">أضعف السلايدات</h2><div class="rows">${ws.slice(0,4).map(weakRow).join("")}</div><a class="lk" ${lnk("weak")}><span>كل السلايدات الضعيفة، ${ws.length}</span>${FWD}</a>`:""}</main>`;
}

/* ---------- the weakest slides: missed questions and forgotten cards, gathered under the heading that explains them ---------- */
const RNG=s=>String(s).split(",").map(x=>x.match(/(\d+)(?:\s*[-–]\s*(\d+))?/)).filter(Boolean).map(m=>[+m[1],+(m[2]||m[1])]);
/* the heading of a part that explains a slide: the shortest range that holds it, or the heading before it */
function sect(p,s){const H=p.body.map((x,i)=>[i,typeof x==="string"&&x.match(/^## (.*?)\s*\{([^}]+)\}\s*$/)]).filter(x=>x[1]).map(([i,m])=>({i,t:m[1],s:m[2],r:RNG(m[2])})),R=RNG(s),size=h=>h.r.reduce((n,[a,b])=>n+b-a+1,0);
 const on=H.filter(h=>h.r.some(([a,b])=>R.some(([u,v])=>u<=b&&v>=a))).sort((a,b)=>size(a)-size(b))[0],h=on||H.filter(h=>h.r[0][0]<=R[0][0]).pop()||H[0],j=H.indexOf(h)+1;return {...h,to:H[j]?H[j].i:p.body.length}}
/* a weak card: forgotten, still being learned, or hard, until it is remembered for two weeks */
const weakC=()=>CARDS.filter(c=>{const r=cs(c);return r&&(r[7]!==2||r[2]>=6&&r[1]<14)}).sort((a,b)=>recall(a)-recall(b));
function weakS(){const m=new Map(),add=(l,p,s,k,n)=>{const h=sect(p,s),id=l.id+"/"+p.id+"/"+h.i,o=m.get(id)||{l,p,h,q:0,c:0,n:0};o[k]++;o.n+=n;m.set(id,o)};
 weak().forEach(it=>{const [L,p]=home2(it);add(L,p,ques(it).s,"q",LOG[key(it)][1])});weakC().forEach(c=>add(c.l,c.p,c.s,"c",1+cs(c)[6]));return [...m.values()].sort((a,b)=>b.n-a.n||b.q-a.q)}
const weakRow=o=>`<button class="cell nb" data-cite="${o.l.id}/${o.p.id}" data-s="${esc(o.h.s)}" aria-haspopup="dialog"><span><h3>${inlH(o.h.t)}</h3><small>${en(`${esc(o.l.title)}, ${slides(o.h.s).toLowerCase()}`)}</small><span class="tags">${o.q?`<span class="tg mid">أخطأت في ${cnt(o.q,[QN[0],"سؤالين",...QN.slice(2)])}</span>`:""}${o.c?`<span class="tg mid">${cnt(o.c,CN)} لم تثبت</span>`:""}</span></span>${FWD}</button>`;
let wkOf="a";
function weakView(){const a=weakS(),n=k=>a.filter(o=>o[k]).length,q=weak().length,c=weakC().length,sv=saved("exam","weak");if(wkOf!=="a"&&!n(wkOf))wkOf="a";const L=wkOf==="a"?a:a.filter(o=>o[wkOf]);
 app.innerHTML=`${nav("exam","أضعف السلايدات")}<main class="wrap"><div class="ph"><h1>أضعف السلايدات</h1><p class="in">اضغط السلايد لترى شرحه. يختفي من هنا بعد أن تتقن أسئلته وبطاقاته.</p></div>
 ${a.length?`${seg("wk","ما الذي أخطأت فيه",[["a",`الكل<small>${a.length}</small>`,'data-wk="a"'],["q",`الأسئلة<small>${n("q")}</small>`,'data-wk="q"',!n("q")],["c",`البطاقات<small>${n("c")}</small>`,'data-wk="c"',!n("c")]],wkOf)}
 <div class="row">${q&&wkOf!=="c"?sv?`<a class="btn" ${lnk("exam/weak/quiz")}>تابع الأسئلة، السؤال ${sv.i+1}</a>`:`<button class="btn" data-new="exam/weak">أجب عن أسئلتها، ${Math.min(q,RN)}</button>`:""}${c&&wkOf!=="q"?`<a class="btn ${q&&wkOf==="a"?"sec2":""}" ${lnk("cards/weak")}>راجع بطاقاتها، ${Math.min(c,DN)}</a>`:""}</div>
 <div class="rows wkl">${L.slice(0,60).map(weakRow).join("")}</div>`:`<p class="empty">لا سلايدات ضعيفة بعد. كل سؤال تخطئ فيه وكل بطاقة تنساها يظهران هنا مع السلايد الذي يشرحهما.</p>`}</main>`}

/* ---------- the explanation of a slide, in a sheet over the card or the question ---------- */
const pk=document.getElementById("peek");let fwd=false,pkF=[],pkS=null,pkOut=false;
function peek(id,s){const [a,b]=id.split("/"),l=lec(a),p=l&&l.parts.find(x=>x.id===b);if(!p)return;const h=sect(p,s);
 pk.innerHTML=`<div class="dim"></div><section class="pks"><header><i class="grip" aria-hidden="true"></i><div><h2 id="pkt">${inlH(p.title)}</h2><small>${en(`${esc(l.title)}, ${slides(s).toLowerCase()}`)}</small></div><button class="ib" data-x aria-label="إغلاق الشرح">${NOI}</button></header><div class="pkb" tabindex="-1"><article>${md(p.body.slice(0,h.i))}<div class="here">${md(p.body.slice(h.i,h.to))}</div>${md(p.body.slice(h.to))}</article></div><footer><a class="btn sec2" ${lnk(id)}>افتح كل الجزء</a></footer></section>`;
 pkOut=false;pk.showModal();pk.querySelectorAll("[data-fig]").forEach(f=>pkF.push(mountFig(f,f.dataset.fig)));pk.querySelectorAll("[data-tool]").forEach(t=>TOOL[t.dataset.tool].mount(t));
 const box=pk.querySelector(".pks"),dim=pk.querySelector(".dim"),body=pk.querySelector(".pkb"),hd=pk.querySelector("header"),H=box.offsetHeight;body.scrollTop=Math.max(0,pk.querySelector(".here").offsetTop-6);
 /* focus while the sheet is still in its place: Safari scrolls the dialog towards a focused part that is off the screen, and the sheet jumped up */
 body.focus({preventScroll:true});pk.scrollTop=0;
 pkS=spring([H],([y])=>{box.style.transform=`translateY(${n1(y)}px)`;dim.style.opacity=n1(100*clamp(1-y/H))/100;if(pkOut&&y>=H-1&&pk.open)pk.close()},{r:.42,e:[.4],end(){if(pkOut)pk.close()}});pkS.set([H]);pkS.to([0]);
 /* pull the head of the sheet down to close it: far enough, or with a flick */
 let D=null;hd.addEventListener("pointerdown",e=>{if(e.button||e.target.closest("button"))return;D={y:e.clientY,y0:pkS.x[0],h:[[e.clientY,e.timeStamp]],id:e.pointerId};try{hd.setPointerCapture(e.pointerId)}catch(_){}});
 hd.addEventListener("pointermove",e=>{if(!D||e.pointerId!==D.id)return;const y=D.y0+e.clientY-D.y;D.h.push([e.clientY,e.timeStamp]);while(D.h.length>2&&e.timeStamp-D.h[0][1]>100)D.h.shift();pkS.set([y<0?rubber(y,H):y])});
 const up=e=>{if(!D||e.pointerId!==D.id)return;const a=D.h[0],b=D.h[D.h.length-1],v=b[1]>a[1]&&e.timeStamp-b[1]<80?(b[0]-a[0])/(b[1]-a[1])*1000:0;D=null;if(e.type==="pointerup"&&v>-120&&(v>500||pkS.x[0]>H*.3))unpeek(v);else pkS.to([0],[v])};hd.addEventListener("pointerup",up);hd.addEventListener("pointercancel",up)}
const unpeek=v=>{if(!pk.open||pkOut)return;pkOut=true;pkS.to([pk.querySelector(".pks").offsetHeight*1.15],v?[v]:undefined)};
pk.addEventListener("scroll",()=>{if(pk.scrollTop)pk.scrollTop=0});
pk.addEventListener("cancel",e=>{e.preventDefault();unpeek()});
pk.addEventListener("close",()=>{pkS&&pkS.stop();pkF.forEach(f=>f.stop());pkF=[];pkS=null;pk.innerHTML=""});
pk.addEventListener("click",e=>{const t=e.target.closest("[data-x],[data-b],.dim");if(!t)return;if(!t.dataset.b)return unpeek();if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const to=t.dataset.b;pk.close();fwd=true;try{go(to,false,null)}finally{fwd=false}});

/* ---------- saved questions ---------- */
function savedView(){
 const its=savedQ(),sv=saved("exam","saved");
 app.innerHTML=`<main class="wrap"><div class="ph"><h1>أسئلة محفوظة</h1><p class="in">اضغط «احفظ» بجانب أي سؤال ليظهر هنا.</p></div>
 ${its.length?`${sv?`<a class="btn" ${lnk("exam/saved/quiz")}>تابع، السؤال ${sv.i+1} من ${sv.items.length}</a>`:`<button class="btn" data-new="exam/saved">اختبر نفسك، ${cnt(its.length,QN)}</button>`}<h2 class="gh">القائمة</h2><ul class="miss">${its.map(it=>{const q=ques(it),[L,p]=home2(it);return `<li><div dir="auto" lang="en"><p class="qx">${esc(q.q)}</p></div><details><summary>أظهر الإجابة</summary><p class="r" dir="auto" lang="en">${esc(q.o[q.a])}</p><p>${inlS(q.e)}</p>${srcOf(it)}</details><div class="row"><a class="btn sec2" ${lnk(`${L.id}/${p.id}`)}>الشرح</a><button class="btn sec2" data-un="${key(it)}">إزالة</button></div></li>`}).join("")}</ul>`:`<p class="empty">لا توجد أسئلة محفوظة بعد.</p>`}</main>`}

/* ---------- cards: spaced repetition with FSRS (js/lib-fsrs.js). Each card keeps its own memory state on this device ---------- */
const CARDS=LECS.flatMap(l=>l.parts.flatMap(p=>p.cards.map((c,i)=>({k:l.id+"/"+p.id+"/"+i,l,p,a:c[0],v:c[1],s:c[2]}))));
const FS=FSRS.fsrs({request_retention:.9,maximum_interval:365,enable_fuzz:true,learning_steps:["10m"],relearning_steps:["10m"]}),DN=20;
/* CD: card -> [due, stability, difficulty, days to the next review, step, times seen, times forgotten, state, last review]; times in ms. State: 1 new and not known yet, 2 in review, 3 forgotten */
const cs=c=>{const r=CD[c.k];return Array.isArray(r)&&r.length===9?r:null};
const unpack=c=>{const r=cs(c);return r?{due:new Date(r[0]),stability:r[1],difficulty:r[2],elapsed_days:0,scheduled_days:r[3],learning_steps:r[4],reps:r[5],lapses:r[6],state:r[7],last_review:new Date(r[8])}:FSRS.createEmptyCard()};
const pack=x=>[+x.due,+x.stability.toFixed(4),+x.difficulty.toFixed(4),x.scheduled_days,x.learning_steps,x.reps,x.lapses,x.state,+x.last_review];
const known=c=>{const r=cs(c);return !!r&&r[7]===2},recall=c=>FS.get_retrievability(unpack(c),new Date(),false);
/* due today: a card being learned at its minute, a card in review on its day. The one most likely forgotten comes first */
const dueC=(a=CARDS)=>{const n=Date.now(),t=today();return a.filter(c=>{const r=cs(c);return r&&(r[7]===2?dayOf(r[0])<=t:r[0]<=n)}).map(c=>[c,recall(c)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0])};
/* every card is seen again before the exam day */
const before=t=>{const d=examDays();if(!(d>0))return t;const m=new Date();m.setHours(4,0,0,0);return Math.min(t,+m+Math.max(1,d-1)*864e5)};
/* one session: what is due, then new cards, first from the parts already studied. With nothing of both, the weakest cards */
function inDeck(id){const a=lec(id)?CARDS.filter(c=>c.l.id===id):CARDS,due=dueC(a).slice(0,DN);if(id==="due")return due;if(id==="weak")return weakC().slice(0,DN);
 const q=due.concat(shuffle(a.filter(c=>!cs(c))).sort((x,y)=>isDone([y.l,y.p])-isDone([x.l,x.p]))).slice(0,DN);return q.length?q:a.map(c=>[c,recall(c)]).sort((x,y)=>x[1]-y[1]).slice(0,DN).map(x=>x[0])}
let deck=null;
const newDeck=id=>{const q=inDeck(id);deck={id,q,t:q.length,ok:new Set(),bad:new Set(),open:false,pv:null,undo:null,was:[0,0],tip:!S._tip}};
const GR=[[1,"نسيت","no3"],[2,"صعبة",""],[3,"جيدة","yes"],[4,"سهلة",""]];
const gapOf=ms=>{const m=Math.round(ms/6e4);if(m<60)return m+" د";const d=Math.max(1,Math.round(ms/864e5));return d===1?"غدًا":d===2?"يومان":d<31?cnt(d,DAYS):d<350?cnt(Math.round(d/30.4),["شهر","شهران","أشهر","شهرًا","شهر"]):"سنة"};
const sideOf=v=>ARL.test(plain(v))?'dir="rtl"':'dir="auto" lang="en"',val=v=>ARL.test(v)?inl(v):esc(v);
/* the review page: what waits today, and a session for each lecture. The table of all cards is the second tab, away from the questions */
const cardTabs=cur=>seg("cards","بطاقات الحفظ",[["cards","المراجعة",lnk("cards")],["cards/list","كل البطاقات",lnk("cards/list")]],cur);
const mix3=a=>{const k=a.filter(known).length,n=a.filter(c=>!cs(c)).length;return [k,a.length-k-n,n]};
const mixBar=([k,l,n])=>{const t=k+l+n||1;return `<span class="mixb" aria-hidden="true"><i class="l" style="transform:scaleX(${(k+l)/t})"></i><i style="transform:scaleX(${k/t})"></i></span>`};
function cardsHome(){const m=mix3(CARDS),due=dueC().length,q=Math.min(DN,due+m[2])||Math.min(DN,CARDS.length);
 const row=l=>{const a=CARDS.filter(c=>c.l===l);if(!a.length)return "";const x=mix3(a),d=dueC(a).length;return `<a class="cell" ${lnk("cards/"+l.id)}>${numOf(noOf(l.id))}<span><h3>${en(esc(l.title))}</h3><small>${x[0]+x[1]?`حفظت ${x[0]} من ${a.length}`:cnt(a.length,CN)}</small>${x[0]+x[1]?mixBar(x):""}</span>${d?`<small class="sd due">${d} اليوم</small>`:""}${FWD}</a>`};
 app.innerHTML=`<main class="wrap"><div class="ph"><h1>بطاقات الحفظ</h1></div>${cardTabs("cards")}
 <section class="pan"><h2>${due?`${cnt(due,CN)} حان وقتها`:m[2]?"لا بطاقات متأخرة":"لا مراجعة اليوم"}</h2><p class="in">${due?"ابدأ بها قبل أي بطاقة جديدة.":m[2]?"تعلّم بطاقات جديدة اليوم.":"يمكنك أن تراجع أضعف بطاقاتك مبكرًا."}</p>${mixBar(m)}<ul class="leg"><li class="a"><b>${m[0]}</b>محفوظة</li><li class="b"><b>${m[1]}</b>قيد التعلّم</li><li class="c"><b>${m[2]}</b>جديدة</li></ul>
 <a class="btn" ${lnk("cards/go")}>${due||m[2]?"ابدأ الجلسة":"راجع أضعف البطاقات"}، ${cnt(q,CN)}</a></section>
 ${SECS.map(x=>`<h2 class="gh">${en(x[1])}</h2><div class="rows g2">${x[3].map(id=>row(lec(id))).join("")}</div>`).join("")}
 <p class="note">كل بطاقة تعود في اليوم الذي توشك أن تنساها فيه. البطاقة التي تنساها تعود في الجلسة نفسها، ثم غدًا.</p></main>`}
const openC=new Set();
function cardsList(){app.innerHTML=`<main class="wrap"><div class="ph"><h1>بطاقات الحفظ</h1></div>${cardTabs("cards/list")}<p class="in lead">الأجوبة ظاهرة هنا. استعمل هذه القائمة للقراءة، لا للاختبار.</p>${LECS.map(l=>{const a=CARDS.filter(c=>c.l===l);return a.length?`<details class="dk" data-l="${l.id}" ${openC.has(l.id)?"open":""}><summary><span>${en(esc(l.title))}</span><span class="n">${a.length}</span></summary><dl class="dl">${a.map(c=>`<div><dt ${sideOf(c.a)}>${inl(c.a)}</dt><dd ${sideOf(c.v)}>${val(c.v)}</dd></div>`).join("")}</dl></details>`:""}).join("")}</main>`;
 app.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>openC[d.open?"add":"delete"](d.dataset.l)))}
/* the front of a card. The next card lies ready under the first one */
const face=c=>{const r=cs(c);return `<small class="sta">${!r?"جديدة":r[7]===2?"مراجعة":"قيد التعلّم"}</small><span class="q" ${sideOf(c.a)}>${inl(c.a)}</span>`},ASK='<span class="ask">فكّر في الجواب، ثم اضغط لتراه</span>';
/* the session: one card on an empty page */
function cardsView(id){
 if(!id)return cardsHome();if(id==="list")return cardsList();
 if(!deck||deck.id!==id)newDeck(id);const c=deck.q[0],l=lec(id),n=deck.ok.size,t=deck.t;
 if(!c){const a=l?CARDS.filter(x=>x.l===l):CARDS,left=id==="weak"?weakC().length:dueC(a).length+(id==="due"?0:a.filter(x=>!cs(x)).length),nd=nextDue();
  app.innerHTML=`${nav("cards","بطاقات الحفظ")}<main class="wrap quiz"><div class="done">${t?`${OKI}<h1>أنهيت الجلسة</h1><p>تذكّرت ${t-deck.bad.size} من ${t} من أول مرة.${deck.bad.size?` البطاقات التي نسيتها (${deck.bad.size}) ستعود قريبًا.`:""}</p>`:`${OKI}<h1>لا بطاقات الآن</h1><p>${nd?`الموعد القادم ${whenDue(nd)}.`:"ابدأ جلسة جديدة من صفحة البطاقات."}</p>`}</div>
  ${left?`<button class="btn" data-deck>جلسة أخرى، ${cnt(Math.min(left,DN),CN)}</button>`:""}<a class="btn ${left?"sec2":""}" ${lnk("cards")}>كل المحاضرات</a><a class="btn sec2" ${lnk("")}>الصفحة الرئيسية</a>${deck.undo?`<button class="btn sec2" data-undo>${UNDO}<span>تراجع عن آخر بطاقة</span></button>`:""}</main>`;return}
 const pv=deck.open?(deck.pv=deck.pv||FS.repeat(unpack(c),new Date())):null,now=Date.now(),p2=Math.round(100*n/t);
 app.innerHTML=`${nav("cards",l?en(esc(l.title)):id==="due"?"بطاقات اليوم":id==="weak"?"بطاقات أضعف السلايدات":"جلسة مراجعة")}
 <main class="wrap quiz ses"><h1 class="sr">بطاقة ${n+1} من ${t}</h1><div class="prg"><div class="qbar" role="progressbar" aria-label="تقدم الجلسة" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}"><i class="b"></i><i></i></div><p><span>بقي <b>${deck.q.length}</b></span><span>أتقنت <b>${n}</b> من ${t}، ${en(p2+"%")}</span></p></div>
 <div class="stk">${deck.q.length>2?'<div class="u"></div>':""}${deck.q.length>1?`<div class="u" aria-hidden="true">${face(deck.q[1])}${ASK}</div>`:""}<div class="fc"><i class="tn g"></i><i class="tn r"></i><button class="tap" data-open aria-expanded="${deck.open}" aria-label="${deck.open?"أخفِ الجواب":"أظهر الجواب"}: ${esc(plain(c.a))}"></button><span class="st y" aria-hidden="true">جيدة</span><span class="st n" aria-hidden="true">نسيت</span>${face(c)}${deck.open?`<span class="v fresh" ${sideOf(c.v)}>${val(c.v)}</span>${cite(c.l.id+"/"+c.p.id,c.s,"from")}`:ASK}</div></div>
 <div class="qn${deck.undo?" un":""}">${deck.undo?`<button class="btn undo" data-undo aria-label="تراجع عن آخر تقييم">${UNDO}<small>تراجع</small></button>`:""}${deck.open?`<div class="grd" role="group" aria-label="كيف كان تذكّرك؟">${GR.map(([g,t2,cl])=>`<button class="btn ${cl}" data-k="${g}"><span>${t2}</span><small>${gapOf((pv[g].card.state===2?before(+pv[g].card.due):+pv[g].card.due)-now)}</small></button>`).join("")}</div>${deck.tip?'<p class="swt">أو اسحب البطاقة: يمينًا إذا تذكّرتها، ويسارًا إذا نسيتها.</p>':""}`:`<button class="btn" data-open>أظهر الجواب</button>`}</div>
 <p class="keys">من لوحة المفاتيح: المسافة لقلب البطاقة، ثم ${en("1–4")} للتقييم، أو السهم الأيمن إذا تذكّرتها والأيسر إذا نسيتها، و${en("Z")} للتراجع</p></main>`;
 const [bb,bg]=app.querySelectorAll(".qbar i"),w=[n/t,(n+deck.q.filter(x=>deck.bad.has(x.k)).length)/t],pb=spring(deck.was,x=>{bg.style.transform=`scaleX(${n1(1000*x[0])/1000})`;bb.style.transform=`scaleX(${n1(1000*x[1])/1000})`},{r:.5,d:.9});pb.set(deck.was);pb.to(w);deck.was=w;figs.push(pb);
 const f=app.querySelector(".fc"),W=f.clientWidth,y=f.querySelector(".y"),no=f.querySelector(".n"),tg=f.querySelector(".tn.g"),tr=f.querySelector(".tn.r"),u=[...app.querySelectorAll(".stk>.u")],b1=app.querySelector('[data-k="1"]'),b3=app.querySelector('[data-k="3"]');let hot=0;
 /* the card follows the finger and turns green or red; past the point of no return its button lights up and the phone ticks once */
 const on=x=>{f.style.transform=Math.abs(x)<.3?"":`translateX(${n1(x)}px) rotate(${n1(x/W*8)}deg)`;const k=deck.open?clamp(Math.abs(x)/(W*.26)):0,h=k===1?Math.sign(x):0;y.style.opacity=tg.style.opacity=x>0?k:0;no.style.opacity=tr.style.opacity=x<0?k:0;
  if(h!==hot){hot=h;b3&&b3.classList.toggle("hot",h>0);b1&&b1.classList.toggle("hot",h<0);if(h&&f.classList.contains("drag"))try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}}
  const q=clamp(Math.abs(x)/W);u.forEach((e,i)=>{const d=u.length-i-q;e.style.transform=`translateY(${n1(d*8)}px) scale(${n1(1000*(1-d*.05))/1000})`})};on(0);
 const fly=cardsView.fly=(g,v=0,x=0)=>{if(f.dataset.gone)return;f.dataset.gone=1;const d=g>1?1:-1;if(calm())return grade(g);const o=spring([x],z=>{on(z[0]);if(Math.abs(z[0])>W*1.15&&f.dataset.gone==="1"){f.dataset.gone=2;o.stop();grade(g)}},{r:.5,e:[4]});o.set([x]);o.to([d*W*1.5],[v||d*300]);figs.push(o)};
 figs.push(swipe(f,{on,mouse:1,can:()=>deck.open,done:(d,v,x)=>fly(d>0?3:1,v,x)}))}
const redraw=()=>{figs.forEach(f=>f.stop());figs=[];cardsView(deck.id);scrollTo({top:0,behavior:"instant"});const n=app.querySelector(".tap,h1");n&&n.focus({preventScroll:true})};
/* 1 forgotten, 2 hard, 3 good, 4 easy. A card that is not in review yet comes back in this session */
function grade(g){const c=deck.q.shift();if(!c)return;const x=deck.pv[g].card,back=x.state!==2;deck.undo={c,cd:CD[c.k],ok:new Set(deck.ok),bad:new Set(deck.bad),q:[c,...deck.q]};
 if(!back)x.due=new Date(before(+x.due));CD[c.k]=pack(x);put(CKEY,CD);stay();
 if(g===1)deck.bad.add(c.k);if(back)deck.q.splice(Math.min(g===1?4:8,deck.q.length),0,c);else deck.ok.add(c.k);
 deck.open=false;deck.pv=null;if(deck.tip){S._tip=1;put(KEY,S);deck.tip=false}redraw();live.textContent=deck.q.length?`بقي ${deck.q.length}`:"أنهيت الجلسة"}
function undoCard(){const u=deck&&deck.undo;if(!u)return;if(u.cd)CD[u.c.k]=u.cd;else delete CD[u.c.k];put(CKEY,CD);deck.q=u.q;deck.ok=u.ok;deck.bad=u.bad;deck.undo=null;deck.open=true;deck.pv=null;redraw();live.textContent="رجعت البطاقة السابقة"}
/* a tap, or the space bar, turns the card over and back */
function flip(){deck.open=!deck.open;figs.forEach(f=>f.stop());figs=[];cardsView(deck.id);app.querySelector(".tap").focus({preventScroll:true});live.textContent=deck.open?plain(deck.q[0].v):""}
/* ---------- every fact of the capsule in one list ---------- */
const openF=new Set([LECS[0].id]);
function factsView(){
 app.innerHTML=`${nav("","قائمة الحقائق")}<main class="wrap"><div class="ph"><h1>قائمة الحقائق</h1><p class="in">${cnt(ALL.reduce((n,[,p])=>n+p.facts.length,0),["حقيقة واحدة","حقيقتان","حقائق","حقيقة","حقيقة"])}. اضغط أي حقيقة لتفتح شرحها.</p></div>${LECS.map(l=>`<details class="dk" data-l="${l.id}" ${openF.has(l.id)?"open":""}><summary><bdi dir="ltr" lang="en">${esc(l.title)}</bdi><span class="n">${l.parts.reduce((n,p)=>n+p.facts.length,0)}</span></summary><ul class="fli" dir="ltr" lang="en">${l.parts.map(p=>p.facts.map(f=>`<li><a ${lnk(`${l.id}/${p.id}`)}>${factH(f)}</a></li>`).join("")).join("")}</ul></details>`).join("")}</main>`;
 app.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>openF[d.open?"add":"delete"](d.dataset.l)))}

/* ---------- search in every lesson, question and card, with Fuse.js (js/lib-fuse.js) ---------- */
/* text and query go through the same rules: one alef, ه for ة, ي for ى, no tashkeel; British and American spelling meet (oedema = edema, tumour = tumor, fibre = fiber, -ise = -ize).
   at[i] is the place of letter i in the original text, so a match is marked on the exact letters */
function norm(s){const low=s.toLowerCase(),at=[];let f="";const L=/[a-z]/,add=(x,i)=>{f+=x;at.push(i)};
 for(let i=0;i<low.length;i++){const c=low[i],n=low[i+1]||"";
  if(/[\u064B-\u065F\u0670\u0640\u2060\u200B-\u200F]/.test(c))continue;
  if(/[أإآٱ]/.test(c))add("ا",i);else if(c==="ة")add("ه",i);else if(c==="ى")add("ي",i);else if(/[\u00A0\u202F]/.test(c))add(" ",i);else if(/[–—]/.test(c))add("-",i);
  else if((c==="a"||c==="o")&&n==="e")add("e",i++);
  else if(c==="o"&&n==="u"&&low[i+2]==="r"&&L.test(low[i-1]||"")&&L.test(low[i-2]||"")){add("o",i);i++}
  else if((c==="t"||c==="b")&&n==="r"&&low[i+2]==="e"&&!/[a-rt-z]/.test(low[i+3]||"")&&L.test(low[i-1]||"")){add(c,i);add("e",i+1);add("r",i+2);i+=2}
  else add(c==="z"?"s":c,i)}
 at.push(s.length);return {f,at}}
const fold=s=>norm(s).f;
/* Arabic words for the English terms of the lessons */
const AREN={"وذمه":"edema","تورم":"edema","تورم الساق":"edema","ضيق التنفس":"dyspn","ضيق تنفس":"dyspn","سعال":"cough","كحه":"cough","قشع":"sputum","بلغم":"sputum","نفث الدم":"hemoptysis","صفير":"wheeze","صرير":"stridor","الم الصدر":"chest pain","حراره":"temperature","حمي":"fever","يرقان":"jaundice","زرقه":"cyanosis","ازرقاق":"cyanosis","تعجر الاصابع":"clubbing","اغماء":"syncope","خفقان":"palpitation","اسهال":"diarrhea","امساك":"constipation","عسر البلع":"dysphagia","صعوبه البلع":"dysphagia","البلع":"dysphagia","حرقه":"heartburn","تقيؤ":"vomiting","قيء":"vomiting","الم البطن":"abdominal pain","نقص الوزن":"weight loss","سوء الامتصاص":"malabsorption","تدخين":"smoking","اشعاع":"radiation","انخفاض الحراره":"hypothermia","ضربه الشمس":"heat stroke","تاريخ مرضي":"history","فحص":"examination","شحوب":"pallor","عقد لمفاويه":"lymph","ذاكره":"memory","نسيان":"amnesia","تعلم":"learning","تعزيز":"reinforcement","عقاب":"punishment","عاطفه":"emotion","انفعال":"emotion","خوف":"fear","غضب":"anger","دافع":"motivation","دوافع":"motivation","ادراك":"perception","نمو":"development","شخصيه":"personality","دفاع":"defense","اليات الدفاع":"defense","انكار":"denial","اسقاط":"projection","كبت":"repression","تفكير":"thinking","تشوهات":"distortion","عدوان":"aggression","عنف":"violence","نوم":"sleep","ارق":"insomnia","قلق":"anxiety","اكتئاب":"depression","هلوسه":"hallucination","مسايره":"conformity","طاعه":"obedience"};
const strip=s=>plain(s).replace(/^(## |- |! |\? |\* |=> )/,"").replace(/\s*\{[^}]*\}\s*$/,"");
const KN=["الشرح","الأسئلة","البطاقات"];
/* three lists: lines of the lessons, questions, cards. Built at the first search */
let IDX=null;
function index(){if(IDX)return IDX;const A=[],Qs=[],Cs=[],put=(a,o)=>{o.f=fold(o.t+(o.ans?" "+o.ans:""));a.push(o)};
 for(const [l,p] of ALL){const line=(t,v=1)=>put(A,{l,p,t,v});line(p.title,3);
  for(const x of p.body){if(typeof x==="string")line(strip(x),x.startsWith("## ")?2:1);else if(Array.isArray(x))x.slice(1).forEach(r=>line(r.map(plain).filter(Boolean).join("، ")));else if(x.cmp)x.cmp.forEach(c=>line(plain([c[0],c[1],c[3]].filter(Boolean).join("، "))));else if(x.fig)FIG[x.fig].st.forEach(g=>line(g[0]+": "+plain(g[1])))}
  p.quiz.forEach((q,i)=>put(Qs,{l,p,t:q.q,ans:q.o[q.a],i,v:1}));p.cards.forEach((c,i)=>put(Cs,{l,p,t:plain(c[0]),b:plain(c[1]),i,v:1,ans:plain(c[1])}))}
 return IDX=[A,Qs,Cs].map(a=>({a,fuse:new Fuse(a,{keys:["f"],useTokenSearch:true,tokenMatch:"all",includeMatches:true,includeScore:true,ignoreLocation:true,threshold:.2,minMatchCharLength:2})}))}
let term="",kindOf=-1;
/* the words of the query, and its English term when it is a known Arabic one */
const words=q=>fold(q).split(/[\s،,؛;:.؟?()]+/).filter(Boolean).map(w=>/^ال..../.test(w)?w.slice(2):w);
const variants=q=>{const f=fold(q.trim()),b=f.replace(/^ال/,""),hit=AREN[f]||AREN[b]||(f.length>3?(Object.entries(AREN).find(([k])=>k.startsWith(f)||k.startsWith(b))||[])[1]:0);return [words(q),...(hit?[Object.assign(words(hit),{dic:true})]:[])].filter(w=>w.some(x=>x.length>1))};
const every1=(f,w)=>w.every(x=>f.includes(x));
/* exact words first. Near spellings are shown only when nothing matches exactly, so "cough" does not bring "through" */
function hits(q){const V=variants(q);if(!V.length)return null;let any=false;
 const R=index().map(({fuse})=>{const m=new Map();for(const w of V)for(const r of fuse.search(w.filter(x=>x.length>1).join(" "))){const x=r.item,ex=every1(x.f,w);if(m.has(x)&&!(ex&&!m.get(x).ex))continue;any=any||ex;
   const a=x.f.indexOf(w[0]),front=ex&&(a<=0||!/[a-z\u0621-\u064a]/.test(x.f[a-1]));m.set(x,{x,ex,w,rg:ex?null:r.matches[0].indices,s:r.score-x.v*.12-(front?.25:0)})}return [...m.values()]}).map(a=>(any?a.filter(r=>r.ex):a).sort((a,b)=>a.s-b.s));
 /* lessons: one result for each part, with its best line */
 const by=new Map();for(const r of R[0]){const k=r.x.l.id+"/"+r.x.p.id,o=by.get(k);if(!o)by.set(k,{...r,n:1,line:r.x.v===3?null:r});else{o.n++;if(!o.line&&r.x.v!==3)o.line=r;if(r.x.v===3)o.title=r}if(r.x.v===3)by.get(k).title=r}
 const les=[...by.values()].map(o=>({...o,s:o.s-Math.min(o.n,6)*.04})).sort((a,b)=>a.s-b.s);return {near:!any,r:[les.slice(0,40),R[1].slice(0,40),R[2].slice(0,40)]}}
/* the found letters of a text, as places in the original */
function places(t,r){const {f,at}=norm(t),o=[];if(r.ex)for(const w of r.w)for(let i=f.indexOf(w);i>=0;i=f.indexOf(w,i+w.length)){let j=i+w.length-1;if(r.w.dic)while(/[a-z]/.test(f[j+1]||""))j++;o.push([i,j])}else for(const [a,b] of r.rg)if(b<f.length)o.push([a,b]);
 const m=[];for(const [a,b] of o.map(([a,b])=>[at[a],at[b+1]]).sort((x,y)=>x[0]-y[0])){const z=m[m.length-1];if(z&&a<=z[1])z[1]=Math.max(z[1],b);else m.push([a,b])}return m}
/* mark the letters; cut a long line around the first match */
function paintHit(t,r,max=150){let pl=places(t,r),a=0,b=t.length;if(b>max){const c=pl.length?pl[0][0]:0;if(c>60)a=t.lastIndexOf(" ",c-45)+1;b=t.indexOf(" ",Math.max(a+max-30,(pl[0]||[0,0])[1]));if(b<0)b=t.length}
 let o="",i=a;for(const [x,y] of pl){if(x<a||y>b)continue;const ar=ARL.test(t.slice(x,y));o+=t.slice(i,x)+(ar?"==":"\uE000")+t.slice(x,y)+(ar?"==":"\uE001");i=y}o+=t.slice(i,b);
 return (a?"… ":"")+(ARL.test(t)?inl(o):mk(esc(o)))+(b<t.length?" …":"")}
/* a question is an English card: its number, text and arrow all follow the English reading direction */
const hitRow=[r=>{const {l,p}=r.x,L=r.line;return `<a class="cell nb" ${lnk(l.id+"/"+p.id)} data-seek="${esc(seekOf(L||r))}"><span><h3>${r.title?paintHit(p.title,r.title):inlH(p.title)}</h3><small>${en(esc(l.title))}</small>${L?`<p ${sideOf(L.x.t)}>${paintHit(L.x.t,L)}</p>`:""}</span>${FWD}</a>`},
 r=>{const {l,p,i,t}=r.x,inQ=places(t,r).length;return `<button class="cell nb" dir="ltr" data-one="${l.id}/${p.id}/${i}"><span><p dir="auto" lang="en">${paintHit(t,r)}</p><small>${esc(l.title)}${inQ?"":`<bdi lang="ar">الكلمة في خيارات السؤال</bdi>`}</small></span>${FWD}</button>`},
 r=>{const {l,p,t,b}=r.x;return `<a class="cell nb" ${lnk(l.id+"/"+p.id)}><span><p ${sideOf(t)}><b>${paintHit(t,r)}</b></p><p ${sideOf(b)} class="cv">${paintHit(b,r)}</p><small>${en(esc(l.title))}</small></span>${FWD}</a>`}];
/* the words to look for on the opened page: for a near spelling, the words the lesson really has */
const seekOf=r=>{if(r.ex)return r.w.join(" ");const f=r.x.f,o=new Set();for(const [a,b] of r.rg){let i=a,j=b+1;while(i&&/\S/.test(f[i-1]))i--;while(j<f.length&&/\S/.test(f[j]))j++;o.add(f.slice(i,j).replace(/[^a-z\u0621-\u064a-]/g,""))}return [...o].filter(Boolean).slice(0,3).join(" ")};
const SUG=["dyspnoea","clubbing","syncope","dysphagia","hypothermia","negative reinforcement","amygdala","projection","REM","ضيق التنفس"];
function searchList(){const h=hits(term),e=app.querySelector("[data-hits]");live.textContent="";
 if(!h){e.innerHTML=`<h2 class="gh">جرّب</h2><div class="chips">${SUG.map(s=>`<button data-q="${s}"><bdi>${s}</bdi></button>`).join("")}</div>`;return}
 const r=h.r,all=r.reduce((n,x)=>n+x.length,0);if(kindOf>=0&&!r[kindOf].length)kindOf=-1;
 if(!all){e.innerHTML=`<div class="empty"><p>لا نتيجة لهذه الكلمة. جرّب كلمة أقصر، بالإنكليزية أو بالعربية.</p></div>`;live.textContent="لا نتيجة";return}
 const rows=(k,a)=>`<div class="rows hits">${a.map(hitRow[k]).join("")}</div>`;
 e.innerHTML=(h.near?`<p class="in near">لا كلمة مطابقة تمامًا. هذه أقرب النتائج:</p>`:"")+seg("kd","نوع النتائج",[[-1,"الكل",`data-kd="-1"`],...KN.map((n,i)=>[i,`${n}<small>${r[i].length}</small>`,`data-kd="${i}"`,!r[i].length])],kindOf)+(kindOf<0?r.map((a,k)=>a.length?`<h2 class="gh">${KN[k]}</h2>${rows(k,a.slice(0,3))}${a.length>3?`<button class="more" data-kd="${k}">كل نتائج ${KN[k]} (${a.length})</button>`:""}`:"").join(""):rows(kindOf,r[kindOf]));
 searchList.sg&&searchList.sg.stop();figs.push(searchList.sg=mountSeg(e.querySelector(".seg")));live.textContent=`${all} نتيجة`}
function searchView(){app.innerHTML=`<main class="wrap"><div class="ph"><h1>البحث</h1></div><div class="sb" role="search">${FIND}<input type="search" name="q" dir="rtl" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="مثل clubbing أو ضيق التنفس…" aria-label="ابحث في الشرح والأسئلة والبطاقات"><button class="ib" data-clr aria-label="امسح البحث" hidden>${NOI}</button></div><div data-hits></div></main>`;
 const i=app.querySelector("input"),x=app.querySelector("[data-clr]");let tm=0,ts=0;const run=()=>{x.hidden=!i.value;i.dir=i.value?"auto":"rtl";if(app.contains(i))searchList()};i.value=term;
 i.addEventListener("input",()=>{term=i.value;kindOf=-1;clearTimeout(tm);tm=setTimeout(run,60);clearTimeout(ts);ts=setTimeout(()=>{if(route==="search")sync()},350)});x.addEventListener("click",()=>{i.value=term="";run();sync();i.focus()});run()}
/* after opening a result, go to the line that has the words */
function goSeek(){const w=seek.split(" ");seek=null;const a=[...app.querySelectorAll("article li,article p,article tr,article h2,.box,.cc")].filter(x=>!x.closest(".caps")).map(x=>[x,fold(x.textContent)]),e=(a.find(x=>every1(x[1],w))||a.find(x=>x[1].includes(w[0]))||[])[0];if(!e)return;e.scrollIntoView({block:"center",behavior:"instant"});e.classList.add("hit")}
/* ---------- a copy of the progress: a file to keep or to open on another device ---------- */
const KEYS=[KEY,QKEY,LKEY,FKEY,CKEY,HKEY,XKEY],IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1;
function backupView(){const n=Object.keys(LOG).length,inst=matchMedia("(display-mode:standalone)").matches||navigator.standalone;
 app.innerHTML=`${nav("","تقدمك")}<main class="wrap"><div class="ph"><h1>احفظ تقدمك</h1><p class="in">${inlS("يبقى تقدمك في هذا المتصفح فقط. إذا مسحت بيانات المتصفح أو غيّرت الهاتف، ضاع. احفظ نسخة كل أسبوع.")}</p></div>
 <div class="bx"><p><b>${ALL.filter(isDone).length}</b><span>من ${cnt(ALL.length,PARTS)}</span></p><p><b>${n}</b><span>سؤال أجبت عنه</span></p><p><b>${CARDS.filter(known).length}</b><span>بطاقة حفظتها</span></p></div>
 <button class="btn" data-exp>${DOWN}<span>احفظ نسخة في ملف</span></button>
 <label class="btn sec2 fl2">${UP}<span>استرجع من ملف</span><input type="file" accept=".json,application/json" aria-label="اختر ملف النسخة"></label><p class="note mxn" data-msg aria-live="polite"></p>
 ${inst?"":`<h2 class="gh">أضف الموقع إلى شاشة الهاتف</h2><div class="sheet sm"><p>${inlS(IOS?"في Safari اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية». يفتح الموقع كتطبيق، ويعمل بلا إنترنت، ويبقى تقدمك محفوظًا مدة أطول. التطبيق يبدأ بتقدم فارغ، لذلك احفظ نسخة هنا ثم استرجعها فيه.":"في Chrome افتح القائمة ⋮ ثم اختر «إضافة إلى الشاشة الرئيسية». يفتح الموقع كتطبيق، ويعمل بلا إنترنت.")}</p></div>`}
 <h2 class="gh">ابدأ من الصفر</h2><button class="btn no3" data-wipe>امسح كل التقدم على هذا الجهاز</button></main>`;
 app.querySelector("input[type=file]").addEventListener("change",e=>{const f=e.target.files[0],m=app.querySelector("[data-msg]");if(!f)return;f.text().then(t=>{const d=JSON.parse(t);if(d.app!=="medicine-study"||!d.data||typeof d.data!=="object")throw 0;
   KEYS.forEach(k=>{const v=d.data[k];if(v&&typeof v==="object"&&!Array.isArray(v))put(k,v)});put(XKEY,d.data[XKEY]&&typeof d.data[XKEY]==="object"?d.data[XKEY]:{});reloadAll();backupView();app.querySelector("[data-msg]").textContent="تم. رجع تقدمك من الملف."}).catch(()=>{m.textContent="هذا الملف ليس نسخة من هذا الموقع."})})}
const reloadAll=()=>{S=load(KEY);QS=load(QKEY);LOG=load(LKEY);FL=load(FKEY);CD=load(CKEY);try{fixOld()}catch(e){}SHOWN=null;FACTS=null;deck=null;Q=null};
function exportAll(){const t=JSON.stringify({app:"medicine-study",v:1,at:new Date().toISOString().slice(0,10),data:Object.fromEntries(KEYS.map(k=>[k,load(k)]))}),name=`medicine-progress-${new Date().toISOString().slice(0,10)}.json`,m=app.querySelector("[data-msg]");
 const file=typeof File==="function"?new File([t],name,{type:"application/json"}):null,down=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);m.textContent="حُفظ الملف في مجلد التنزيلات."};
 if(file&&IOS&&navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file]}).then(()=>{m.textContent="تم."}).catch(e=>{if(e&&e.name!=="AbortError")down()});else down()}

/* ---------- page motion: the page opens out of the tapped row and closes back into it. Only transform and opacity move ---------- */
let M=null;const isIn=(a,b)=>b!==a&&(a===""||b.startsWith(a+"/")||(b.startsWith(a.split("/")[0]+"/all")&&a===b.split("/")[0]));
const esc2=r=>(window.CSS&&CSS.escape?CSS.escape(r):r);
const box=e=>{const r=e.getBoundingClientRect();return {t:r.top,b:r.bottom,l:r.left,r:r.right}};
const seen=r=>r&&r.b>0&&r.t<innerHeight;
/* move the current page into a fixed layer so the next one can be drawn at once */
function lift(){const y=scrollY,u=document.createElement("div"),c=document.createElement("div");u.className="under";u.inert=true;u.setAttribute("aria-hidden","true");c.style.top=-y+"px";
 u.style.width=document.documentElement.clientWidth+"px";while(app.firstChild)c.appendChild(app.firstChild);u.appendChild(c);const n=c.querySelector(".nav");if(n){n.style.position="relative";n.style.top=y+"px"}document.body.appendChild(u);return u}
function settle(){if(!M)return;const m=M;M=null;m.sp&&m.sp.stop();clearTimeout(m.tm);m.u.remove();app.removeAttribute("style");app.querySelectorAll("[data-mv]").forEach(e=>{e.style.opacity=e.style.transform="";e.removeAttribute("data-mv")});root.classList.remove("mv")}
const tabs2=(a,b)=>a!==b&&[a,b].every(x=>DOCK.some(d=>d[0]===x)||x==="cards/list");
const gone=p=>n1(100*clamp(1-p*3))/100,
 /* Safari keeps the last faint frame of a layer whose opacity reaches 0, and the old page stayed behind the new one like a shadow. So it leaves the page for good */
 out=(u,p)=>{const d=gone(p)?"":"none";if(u.style.display!==d)u.style.display=d},come=p=>n1(100*clamp((p-.32)/.45))/100;
function move(from,to,src,draw){
 /* the places of the bottom bar change at once, as in any app. Elsewhere the old page is gone before the new one shows, so two texts never lie over each other */
 if(tabs2(from,to)){settle();draw();return}
 const back=M&&M.from===to&&M.to===from?{p:M.sp?M.sp.x[0]:1,v:M.sp?M.sp.v[0]:0}:null;
 const down=isIn(from,to),upw=isIn(to,from);
 if(calm()||!app.firstChild){settle();draw();return}
 const s0=down&&src&&src.isConnected?box(src):null;settle();
 const u=lift();try{draw()}catch(e){u.remove();throw e}
 const W=root.clientWidth,H=innerHeight,m=M={from,to,u};root.classList.add("mv");
 const end=()=>{if(M===m)settle()},mid=r=>[(r.l+r.r)/2,clamp((r.t+r.b)/2,0,H)];m.tm=setTimeout(end,1500);
 if(down&&s0&&seen(s0)){
  /* open: the new page grows from the row, over the old one */
  app.style.zIndex=2;u.style.zIndex=1;const [x,y]=mid(s0),uc=u.firstChild;app.style.transformOrigin=`${n1(x)}px ${n1(y+scrollY)}px`;
  m.sp=spring([0],([p])=>{app.style.opacity=come(p);app.style.transform=`scale(${n1(1000*lerp(.94,1,p))/1000})`;uc.style.opacity=gone(p);out(u,p)},{r:.42,e:[.0015],end});
  m.sp.set([back?clamp(back.p):0]);m.sp.to([1],back?[back.v]:null);
 }else if(upw&&(()=>{let t=app.querySelector(`[data-b="${esc2(from)}"]:not(.toc *):not(.next)`)||app.querySelector(`[data-b="${esc2(from)}"]:not(.toc *)`);if(!t)return false;let r=box(t);if(r.b<70||r.t>H-20){t.scrollIntoView({block:"center"});r=box(t)}m.r=r;return seen(r)})()){
  /* close: the old page shrinks into its row */
  u.style.zIndex=2;app.style.zIndex=1;const [x,y]=mid(m.r);u.style.transformOrigin=`${n1(x)}px ${n1(y)}px`;
  u.style.background="none";m.sp=spring([1],([p])=>{u.style.opacity=gone(1-p);u.style.transform=`scale(${n1(1000*lerp(.94,1,p))/1000})`;app.style.opacity=come(1-p);out(u,1-p)},{r:.38,e:[.0015],end});
  m.sp.set([back?clamp(back.p):1]);m.sp.to([0],back?[back.v]:null);
 }else{
  /* beside each other: next goes left, previous comes from the right */
  const dir=to.endsWith("<")||backing||order2(to)<order2(from)?1:-1,x0=swX,v0=swV,go0=x0?-dir*W*.7:-30*dir,in0=x0?dir*W*.45:44*dir;swX=swV=0;const F=[...app.children].filter(e=>!e.matches(".nav,.qbar"));F.forEach(e=>e.setAttribute("data-mv",""));u.style.zIndex=2;app.style.zIndex=1;const un=[...u.firstChild.children].filter(e=>!e.matches(".nav,.qbar"));u.style.background="none";u.querySelectorAll(".nav,.qbar").forEach(e=>e.style.visibility="hidden");
  m.sp=spring([0],([p])=>{const q=clamp(p);F.forEach(e=>{e.style.opacity=come(q);e.style.transform=`translateX(${n1(in0*(1-p))}px)`});un.forEach(e=>{e.style.opacity=gone(q);e.style.transform=`translateX(${n1(x0+go0*p)}px)`});out(u,q)},{r:x0?.46:.42,e:[.002],end});
  m.sp.set([0]);m.sp.to([1],x0?[clamp(Math.abs(v0)/(W*.7),0,7)]:null)}
}
const order2=r=>{const [a,b,c]=r.split("/"),i=a==="cards"?95:a==="exam"?96:a==="saved"?97:a==="search"?98:a==="weak"?96.5:a==="facts"||a==="backup"?99:LECS.findIndex(x=>x.id===a);return i*1000+(b?(b==="all"?500:b==="x"?490:b==="sum"?480:(parseInt(b.replace(/\D/g,""))||0)*10):0)+(c?5:0)};

/* ---------- visits: a free counter service gets "one more visit" and "still here", nothing about answers or progress ----------
   Each open, visible page adds 1 to "beat" every 30 s, so what "beat" grew by in the last 30 s is the number of people here now.
   "users" counts each device once, and "users-<date>" once a day; "visits" counts every opening.
   The numbers are drawn only on a device that opened the owner link (#v-code) here or on the surgery or pathology site. Only the hash of the code is kept here. */
const LNS=location.hostname==="medsprout.github.io"?"md-w6t4k9x2p7b3":"",LAPI="https://abacus.jasoncameron.dev",LT=30e3,LO=15e3,LH="682eaf6f89c67ffcacbf94377d8b0dad44e6c98abde6e329dd855d9004a8b3d2",SEEN="medStudy.seen.v1",OWN="medStudy.owner.v1",OWN0="pathoStudy.owner.v1",OWN1="surgStudy.owner.v1",LB="medStudy.beat.v1",USR="medStudy.user.v1";
let own=false,lvT=0,lvAt=0,lvIn=false,lvS=Date.now(),lvBad=false,lvLog=[],lvNow=null,lvDay=null,lvAll=null,usDay=null,usAll=null,usBusy=false,lvOff=false;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null};
const lvCall=(m,k)=>fetch(LAPI+"/"+m+"/"+LNS+"/"+k,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"}).then(r=>r.ok?r.json():r.status===404?{value:0}:Promise.reject(r.status)).then(j=>Number.isFinite(+j.value)?+j.value:Promise.reject());
/* the owner's devices are never counted, also after #v-off, which only hides the numbers */
const mine=()=>own||ls(OWN)!=null||ls(OWN0)!=null||ls(OWN1)!=null;
const dayKey=()=>"day-"+new Date(Date.now()+108e5).toISOString().slice(0,10); /* Baghdad date */
function livePaint(){let e=app.querySelector("[data-live]");const b=app.querySelector(".hero+main .next");if(!(own||lvOff)||!b){e&&e.remove();return}
 if(!e){e=document.createElement("section");e.className="live";e.dataset.live="";b.after(e)}
 if(!own){e.innerHTML="<p>هذا الجهاز لا يُحسب، والأرقام مخفية فيه.</p>";return}
 const n=x=>`<b>${en(x==null?"…":x.toLocaleString("en"))}</b>`;
 const box=(t,a,b)=>`<div><h3>${t}</h3><p><span>اليوم</span>${n(a)}</p><p><span>المجموع</span>${n(b)}</p></div>`;
 e.innerHTML=lvBad?"<p>تعذّر الوصول إلى العدّاد الآن.</p>":`<p class="on">في الموقع الآن: ${lvNow==null&&lvAll!=null?"<b>يُحسب…</b>":n(lvNow)}</p><div class="two">${box("المستخدمون",usDay,usAll)}${box("الزيارات",lvDay,lvAll)}</div><p class="me">يظهر لك فقط، ولا يحسب جهازك.</p>`}
/* owner: read only, never counted */
function watch(){const t=Date.now();
 Promise.all(["beat","visits",dayKey(),"users","users-"+dayKey().slice(4)].map(k=>lvCall("get",k))).then(([b,a,d,ua,ud])=>{lvBad=false;lvAll=a;lvDay=d;usAll=ua;usDay=ud;
  lvLog=lvLog.filter(x=>t-x[0]<LT*1.6);const p=lvLog.find(x=>t-x[0]<LT*1.2);if(p&&t-p[0]>LT*.9)lvNow=Math.max(0,Math.round((b-p[1])*LT/(t-p[0])));else if(!lvLog.length)lvNow=null;
  lvLog.push([t,b]);livePaint()}).catch(()=>{lvBad=true;lvLog=[];lvNow=null;livePaint()})}
/* a user is one browser on one device: counted once in all, and once each day. A browser that keeps nothing is left out, or it would count every time */
function person(){const d=dayKey().slice(4),u=ls(USR);if(usBusy||u===d)return;if(!u){ls(USR,"new");if(ls(USR)!=="new")return}
 usBusy=true;(u&&u!=="new"?Promise.resolve():lvCall("hit","users").then(()=>ls(USR,"in"))).then(()=>lvCall("hit","users-"+d)).then(()=>ls(USR,d)).catch(()=>{}).then(()=>{usBusy=false})}
/* visitor: a visit is a new opening, or coming back after 30 minutes away */
function here(){const t=Date.now();person();if(!lvIn){if(t-(+ls(SEEN)||0)<18e5)lvIn=true;else lvCall("hit","visits").then(()=>{lvIn=true;ls(SEEN,Date.now());return lvCall("hit",dayKey())}).catch(()=>{})}else ls(SEEN,t);
 try{sessionStorage.setItem(LB,t)}catch(e){}lvCall("hit","beat").catch(()=>{})}
function tick(){clearTimeout(lvT);lvT=0;if(!own&&mine())return;const t=Date.now(),T=own?LO:LT;if(document.hidden||t-lvS>(own?18e5:6e5))return;
 const w=T-(t-lvAt);if(w>50&&w<=T){lvT=setTimeout(tick,w);return}
 lvAt=t;lvT=setTimeout(tick,T);own?watch():here()}
const wake=()=>{const t=Date.now();if(t-lvS>18e5)lvIn=false;lvS=t;if(!lvT&&!document.hidden)tick()};
async function ownLink(){const m=location.hash.match(/^#v-([a-z0-9]{3,40})$/);if(!m)return false;try{history.replaceState(history.state,"",location.pathname+location.search)}catch(e){}
 let ok=false;if(m[1]!=="off")try{ok=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(m[1])))].map(x=>x.toString(16).padStart(2,"0")).join("")===LH}catch(e){}
 if(ok||m[1]==="off"){own=ok;lvOff=!ok;ls(OWN,ok?"1":"0");lvLog=[];lvNow=null;lvAt=0}return true}
async function liveOn(){if(!LNS)return;own=ls(OWN)==="1"||(ls(OWN)==null&&(ls(OWN0)==="1"||ls(OWN1)==="1"));try{const b=+sessionStorage.getItem(LB);if(!own&&b&&b<=Date.now())lvAt=b}catch(e){}
 if(ls(SEEN)&&Date.now()-ls(SEEN)<18e5)lvIn=true;
 await ownLink();livePaint();
 for(const k of ["pointerdown","keydown","scroll"])addEventListener(k,wake,{passive:true,capture:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){clearTimeout(lvT);lvT=0}else wake()});
 addEventListener("hashchange",()=>ownLink().then(x=>{if(x){livePaint();tick()}}));
 tick()}
/* ---------- routing: #m04, #m04-p2, #m04-p2-quiz, #m04-all-quiz, #m04-sum, #exam, #exam-60a-quiz, #cards-m04, #cards-due, #saved, #search, #facts, #backup ---------- */
const toHash=r=>r?"#"+r.replace(/\//g,"-"):"";
const parse=h=>{h=h.replace(/^#/,"").split("?")[0];if(/^(saved|search|cards|facts|backup|weak)$/.test(h))return h;let m=h.match(/^cards-(due|go|list|weak|[my]\d\d)$/);if(m)return /^[dglw]/.test(m[1])||lec(m[1])?"cards/"+m[1]:"cards";
 m=h.match(/^exam(?:-([63]0[amy]|mini|review|one|saved|weak)-quiz)?$/);if(m)return m[1]?"exam/"+m[1]+"/quiz":"exam";m=h.match(/^([my]\d\d)(?:-(p\d+|all|x|sum))?(?:-(quiz))?$/);if(!m||!lec(m[1]))return "";
 const l=lec(m[1]);if(!m[2])return m[1];if(m[2]==="sum")return m[1]+"/sum";if(m[2]==="all"||m[2]==="x")return m[3]?m[1]+"/"+m[2]+"/quiz":m[1];return l.parts.some(p=>p.id===m[2])?m[1]+"/"+m[2]+(m[3]?"/quiz":""):m[1]};
/* the address also keeps the view inside a page: the words of the search, the kind of results, the open group of lectures, the subject of the exam */
const look=()=>{const o=new URLSearchParams();if(route==="search"){if(term.trim())o.set("q",term.trim());if(kindOf>=0)o.set("k",kindOf)}else if(route===""&&S._sub)o.set("g",S._sub);else if(route==="exam"&&S._sc)o.set("c",S._sc);else if(route==="weak"&&wkOf!=="a")o.set("k",wkOf);const t=o.toString();return t?"?"+t:""};
const tail=()=>{const h=location.hash,i=h.indexOf("?");return new URLSearchParams(i<0?"":h.slice(i+1))};
const readLook=()=>{const r=parse(location.hash),o=tail(),k=o.get("k"),g=o.get("g"),c=o.get("c");if(r==="search"){term=o.get("q")||"";kindOf=/^[012]$/.test(k||"")?+k:-1}else if(r==="weak")wkOf=/^[qc]$/.test(k||"")?k:"a";else if(r===""&&SECS.some(x=>x[0]===g))S._sub=g;else if(r==="exam"&&SCOPE.some(x=>x[0]===c))S._sc=c};
const addr=()=>{const h=toHash(route),t=look();return h||t?(h||"#")+t:location.pathname+location.search};
const note2=o=>{try{history.replaceState({...history.state,...o},"",pend||/^#v-/.test(location.hash)?undefined:addr())}catch(e){}};
const sync=()=>{if(!pend&&addr()!==(location.hash||location.pathname+location.search))note2({})};
function show(){view();app.querySelectorAll(".seg").forEach(e=>{if(!e.closest("[data-hits]"))figs.push(mountSeg(e))});paintDock()}
function view(){
 figs.forEach(f=>f.stop());figs=[];
 const [a,b,c]=route.split("/"),l=a&&lec(a);live.textContent="";
 if(c){const pid=b==="all"?null:b;
  if(!(valid(Q)&&Q.l===a&&Q.p===pid)){const q=QS[qkey(a,pid)];if(valid(q))Q=q;else{Q=null;newQuiz(a,pid)}}
  if(!Q){route=a==="exam"&&UPTO[b]!=null?UPTO[b]:"exam";try{history.replaceState(history.state,"",toHash(route))}catch(e){}view()}else Q.done?result():quizView();return}
 Q=null;
 if(a==="exam")examView();else if(a==="saved")savedView();else if(a==="weak")weakView();else if(a==="search")searchView();else if(a==="cards")cardsView(b);else if(a==="facts")factsView();else if(a==="backup")backupView();
 else if(!l)home();else if(b==="sum")sumView(l);else{const p=b&&l.parts.find(x=>x.id===b);p?partView(l,p):lecView(l)}}
const title1=()=>{const h=app.querySelector("h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
const paint=y=>{show();scrollTo({top:y||0,behavior:"instant"});if(seek)goSeek();readBar();title1();sync()};
/* "رجوع" steps the browser history back instead of piling up entries. The page changes at once; one step back may be pending, and taps made meanwhile wait for it */
let pend=null;const popped=()=>{const q=pend.q;clearTimeout(pend.t);pend=null;q?q():sync()};
function go(r,fresh,src){
 if(pend){pend.q=()=>go(r,fresh,src);return}
 const [a,b,c]=r.split("/"),old=route;
 if(c&&!fresh){const k=qkey(a,b==="all"?null:b),q=QS[k];Q=null;if(q&&q.done){delete QS[k];put(QKEY,QS)}}
 jump(r,old,src)}
/* the two tabs of the cards page */
const twin=(a,b)=>[a,b].every(x=>x==="cards"||x==="cards/list");
/* "رجوع" goes back to the page the reader came from: the same words, tab and place. Inside one lecture it goes up a level */
let backing=false,at0=0;
function goBack(up,src){const p=(history.state||{}).prev;/* opened from a question about this part: back to that question */const ask=p!=null&&/\/quiz$/.test(p)&&(p.startsWith(route+"/")||p.split("/")[1]==="x");if(pend||p==null||p===route||!ask&&p.split("/")[0]===route.split("/")[0])return go(up,false,src);backing=true;try{jump(p,route,src)}finally{backing=false}}
/* a part opened from the sheet is always a step forward, also when the question was opened from that part */
function jump(r,old,src){
 const ret=backing||!fwd&&isIn(r,old);pos[old]=scrollY;note2({y:scrollY});const y=ret?pos[r]||0:0;
 const hs=history.state;
 if(old!==r&&ret&&hs&&hs.prev===r&&history.length<50){pend={t:setTimeout(()=>{try{history.replaceState(null,"",toHash(route)||location.pathname+location.search)}catch(e){}popped()},500)};history.back();at0--}
 else if(old!==r)try{history.pushState({prev:old,n:++at0},"",toHash(r)||location.pathname+location.search)}catch(e){try{location.hash=toHash(r)}catch(_){}}
 route=r;if(old!==r&&deck&&!deck.q.length)deck=null;old===r||twin(old,r)?(settle(),paint(y)):move(old,r,src,()=>paint(y))}
const arrive=e=>{const r=parse(location.hash);if(pend&&r===route)return popped();if(r===route){if(r==="search"&&tail().toString()!==look().slice(1)){readLook();paint(0)}return}
 if(pk.open)pk.close();const old=route,hs=history.state||{},n=hs.n||0;pos[old]=scrollY;readLook();route=r;const d=()=>paint(pos[r]??hs.y);if(deck&&!deck.q.length)deck=null;backing=n<at0;at0=n;
 try{if(e&&e.hasUAVisualTransition||twin(old,r)){settle();d()}else move(old,r,app.querySelector(`[data-b="${esc2(r)}"]:not(.toc *)`),d)}finally{backing=false}};
addEventListener("popstate",arrive);addEventListener("hashchange",()=>arrive());
try{history.scrollRestoration="manual"}catch(e){}
const again=(r,t)=>r===route?move(route+"/x",r,null,()=>paint(0)):go(r,true,t);
const bare=i=>x=>[x[0],x[1],0,x[3]||i];
app.addEventListener("click",e=>{
 const t=e.target.closest("[data-b],[data-o],[data-n],[data-p],[data-g],[data-end],[data-m],[data-mini],[data-new],[data-w],[data-h],[data-f],[data-un],[data-rv],[data-th],[data-open],[data-undo],[data-cite],[data-wk],[data-nf],[data-sub],[data-k],[data-deck],[data-q],[data-sc],[data-kd],[data-one],[data-exp],[data-wipe],.hide mark:not(.on)");if(!t||!app.contains(t))return;const d=t.dataset;
 if(d.b!=null){if(t.tagName==="A"){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault()}if(d.seek)seek=d.seek;t.classList.contains("back")?goBack(d.b,t):go(d.b,false,t)}
 else if("nf" in d)home.fact();
 else if(d.sub){S._sub=d.sub;put(KEY,S);app.querySelectorAll("[data-of]").forEach(x=>{x.hidden=x.dataset.of!==d.sub});sync()}
 else if(d.o!=null)answer(+d.o);
 else if("n" in d)advance();
 else if(d.new){const [a,b]=d.new.split("/");newQuiz(a,b==="all"?null:b);again(a+"/"+b+"/quiz",t)}
 else if("mini" in d){const f=Q&&Q.done,b=f&&bare(Q.l);make("exam","mini",mix(f?drawMini(Q.items.filter((_,i)=>!right(Q,i)).map(b),Q.items.map(b)):drawMini(weak())),0);again("exam/mini/quiz",t)}
 else if(d.p)step(Q.i+ +d.p,+d.p<0);
 else if(d.g)step(+d.g,+d.g<Q.i);
 else if("end" in d)handIn(t);
 else if(d.m){const [k,v]=d.m.split(":");S["_"+k]=+v;put(KEY,S);if(k!=="t"){app.querySelector(".tm").hidden=!+v;app.querySelector("[data-md]").textContent=MODE[+v]}}
 else if("w" in d){const w=Q.items.filter((_,i)=>!right(Q,i)).map(bare(Q.l));make(Q.l,Q.p,mix(w),0,1);move(route+"/x",route,null,()=>paint(0))}
 else if("h" in d){hideMarks=!hideMarks;setHide()}
 else if("f" in d)star(t);
 else if(d.un){const k=d.un,was=FL[k],again1=()=>{put(FKEY,FL);if(route==="saved"){const y=scrollY;show();scrollTo({top:y,behavior:"instant"})}};delete FL[k];again1();toast("أزيل السؤال من المحفوظة.",()=>{FL[k]=was;again1()})}
 else if(d.rv){Q.rv=+d.rv;keep();app.querySelector(".miss").innerHTML=Q.items.map((_,i)=>i).filter(i=>+d.rv||!right(Q,i)).map(revLi).join("")}
 else if("th" in d){const dark=root.dataset.theme?root.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;S._th=root.dataset.theme=dark?"light":"dark";put(KEY,S);barColor()}
 else if("open" in d)flip();
 else if(d.cite)peek(d.cite,d.s);
 else if(d.wk){wkOf=d.wk;const y=scrollY;show();scrollTo({top:y,behavior:"instant"});sync();app.querySelector(`[data-wk="${d.wk}"]`).focus({preventScroll:true})}
 else if("undo" in d)undoCard();
 else if(d.k!=null)cardsView.fly(+d.k);
 else if(d.sc){S._sc=d.sc;put(KEY,S);const y=scrollY;show();scrollTo({top:y,behavior:"instant"});app.querySelector(`[data-sc="${d.sc}"]`).focus({preventScroll:true});sync()}
 else if(d.kd!=null){kindOf=+d.kd;searchList();sync();if(t.matches(".more"))scrollTo({top:0,behavior:"instant"})}
 else if(d.one){const [a,b,i]=d.one.split("/");make("exam","one",[[b,+i,0,a]],0);go("exam/one/quiz",true,t)}
 else if("exp" in d)exportAll();
 else if("wipe" in d){if(!d.sure){d.sure=1;t.textContent="اضغط مرة أخرى لمسح كل شيء"}else{KEYS.forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});reloadAll();go("",false,t)}}
 else if("deck" in d){newDeck(deck.id==="due"?"go":deck.id);redraw()}
 else if(d.q){term=d.q;const i=app.querySelector("input");i.value=term;i.dispatchEvent(new Event("input"))}
 else if(t.matches("mark"))reveal(t)});
dock.addEventListener("click",e=>{const t=e.target.closest("a");if(!t||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();pos[t.dataset.b]=0;go(t.dataset.b,false,null)});
document.querySelector(".skip").addEventListener("click",()=>{const m=app.querySelector("main");m.tabIndex=-1;m.focus()});
const barColor=()=>{const d=S._th?S._th==="dark":matchMedia("(prefers-color-scheme:dark)").matches;document.querySelectorAll("meta[name=theme-color]").forEach(m=>{m.content=d?"#0f172a":"#f4f6f7";m.removeAttribute("media")})};if(S._th)barColor();
let wasWide=innerWidth>=700;addEventListener("resize",()=>{const w=innerWidth>=700;if(w!==wasWide){wasWide=w;if(route===""){settle();const y=scrollY;show();scrollTo({top:y,behavior:"instant"})}}});
addEventListener("keydown",e=>{
 if(e.target.matches&&e.target.matches(".hide mark:not(.on)")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();return reveal(e.target)}
 if(pk.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches("input"))return;
 if(/^cards\/(?!list)/.test(route)&&deck&&(deck.q[0]||deck.undo)){if(e.repeat)return;if(e.key===" "&&deck.q[0]&&!e.target.closest("a,button")){e.preventDefault();flip()}else if(deck.open&&/^[1-4]$/.test(e.key))cardsView.fly(+e.key);else if(deck.open&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();cardsView.fly(e.key==="ArrowRight"?3:1)}else if(e.code==="KeyZ")undoCard();return}
 if(!Q||Q.done||!route.endsWith("/quiz"))return;
 if(e.key==="ArrowRight")return step(Q.i-1,true);if(e.key==="ArrowLeft")return Q.m?step(Q.i+1):Q.picks[Q.i]!=null&&advance();
 const k=e.key.toLowerCase(),j=k.length===1?"abcde".indexOf(k):-1,o=Q.items[Q.i][2];if(j>=0&&j<o.length)answer(o[j])});
addEventListener("pagehide",()=>{if(Q&&!Q.done)keep();note2({y:scrollY})});
/* the offline worker fetches a new version as a whole. An open page keeps working and loads it at the next visit of the home page */
let newV=false;const renew=()=>{if(newV&&route===""){newV=false;location.reload()}};
/* the bold letters are fetched at once: arriving late, they left some columns too narrow in Safari */
if(document.fonts)for(const w of [600,700])document.fonts.load(w+' 16px "IBM Plex Sans","IBM Plex Sans Arabic"',"aع").catch(()=>{});
readLook();route=parse(location.hash);at0=(history.state||{}).n||0;show();if((history.state||{}).y)scrollTo({top:history.state.y,behavior:"instant"});liveOn();
if("serviceWorker" in navigator&&location.protocol==="https:"&&location.hostname.endsWith("github.io")){const sw=navigator.serviceWorker,had=!!sw.controller;let chk=Date.now();if(had)sw.addEventListener("controllerchange",()=>{newV=true;if(document.hidden)renew()});
 sw.register("sw.js").then(g=>document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-chk>6e4){chk=Date.now();g.update().catch(()=>{})}})).catch(()=>{})}
