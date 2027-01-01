/* Drawing helpers and the home page drawing. Each figure is 640 x 380. Every step is a set of numbers and the spring moves between them. The figures of the lessons are in art-med.js and art-mind.js. */
"use strict";
const seed=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const n1=v=>Math.round(v*10)/10;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const P=(d,f,x="")=>`<path d="${d}" fill="var(--p-${f})" ${x}/>`;
const E=(x,y,a,b,f,r=0,o="")=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(Math.max(0,a))}" ry="${n1(Math.max(0,b))}" fill="var(--p-${f})" ${r?`transform="rotate(${n1(r)} ${n1(x)} ${n1(y)})"`:""} ${o}/>`;
const L=(d,f,w,o="")=>`<path d="${d}" fill="none" stroke="var(--p-${f})" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const B=(x,y,w,h,f,r=0)=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0,w))}" height="${n1(Math.max(0,h))}" rx="${r}" fill="var(--p-${f})"/>`;
const T=(x,y,s,a="middle")=>`<text class="lb" x="${n1(x)}" y="${n1(y)}" text-anchor="${a}">${s}</text>`;
const LD=d=>`<path class="ld" d="${d}"/>`;
const G=(o,s)=>o<.02?"":`<g opacity="${n1(clamp(o)*100)/100}">${s}</g>`;
const TL=(x,y,s,o=1,a)=>G(o,T(x,y,s,a));
const LL=(d,o=1)=>G(o,LD(d));
const AT=(x,y,r,s,k=1)=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${n1(k*100)/100})">${s}</g>`;
const near=(f,i)=>clamp(1-Math.abs(f-i)*1.6);
const once=f=>{let v;return ()=>v??(v=f())};
const blob=(x,y,a,b,j,R,n=10)=>{const p=[];for(let i=0;i<n;i++){const t=2*Math.PI*i/n,k=1+(R()-.5)*2*j;p.push([x+a*k*Math.cos(t),y+b*k*Math.sin(t)])}
 const m=(u,v)=>n1((u[0]+v[0])/2)+" "+n1((u[1]+v[1])/2);let d="M"+m(p[n-1],p[0]);p.forEach((q,i)=>d+="Q"+n1(q[0])+" "+n1(q[1])+" "+m(q,p[(i+1)%n]));return d+"Z"};
/* a smooth line through points */
const sm=(p,z="")=>{let d=`M${n1(p[0][0])} ${n1(p[0][1])}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${n1(b[0]+(c[0]-a[0])/6)} ${n1(b[1]+(c[1]-a[1])/6)} ${n1(c[0]-(e[0]-b[0])/6)} ${n1(c[1]-(e[1]-b[1])/6)} ${n1(c[0])} ${n1(c[1])}`}return d+z};
/* a line that is drawn as k goes from 0 to 1 */
const DR=(d,f,w,k,o="")=>k<.01?"":L(d,f,w,`pathLength="1" stroke-dasharray="${n1(clamp(k)*1000)/1000} 1.2" ${o}`);
const cell=(x,y,r,f="pl")=>E(x,y,r,r*.92,f)+E(x+r*.1,y,r*.48,r*.44,"nu");
const arrow=(x,y,r,f="ink",k=1)=>AT(x,y,r,L("M-26 0H22M10 -12L24 0L10 12",f,6),k);
let clipN=0;
/* a colour between two drawing colours, for fill and stroke */
const C=(a,b,t)=>`color-mix(in srgb,var(--p-${b}) ${n1(100*clamp(t))}%,var(--p-${a}))`;
const PC=(d,c,x="")=>`<path d="${d}" fill="${c}" ${x}/>`;
const LC=(d,c,w,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const EC=(x,y,a,b,c,r=0)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(Math.max(0,a))}" ry="${n1(Math.max(0,b))}" fill="${c}" ${r?`transform="rotate(${n1(r)} ${n1(x)} ${n1(y)})"`:""}/>`;
const FIG={};
/* the home page: a patient lies in bed, and the stethoscope is a window into the body. Head on the left, so the patient's left side is the upper side */
FIG.scope={t:"اسحب السماعة على الجسم",
 st:[["Brain","",{x:96,y:206}],["Lungs","",{x:232,y:222}],["Heart","",{x:288,y:182}],["Gut","",{x:424,y:206}]],
 bg:once(()=>{let h=B(-1400,-200,3000,800,"nv");const R=seed(12);
  for(let i=0;i<8;i++)h+=L(`M${-60+i*88} -60q${n1(18+R()*20)} 120 ${n1(-8+R()*12)} 250t10 260`,"nv2",6,'opacity=".7"');
  h+=P("M-1400 88H-20Q120 82 300 88T630 86Q656 88 656 114V300Q656 328 630 329Q500 326 320 332T-20 326H-1400Z","ice")+L("M-1400 106H-20Q160 98 330 106T630 102M-1400 310H-20Q150 316 330 312T630 313","pl",4,'opacity=".55"');
  h+=P("M14 142Q20 126 60 130Q104 120 132 132Q146 160 140 206Q146 254 132 280Q100 292 60 282Q20 286 14 270Q26 206 14 142Z","pl");
  /* arms, trunk, gown, neck, head, and the sheet over the legs */
  h+=L("M186 138Q250 112 356 118Q410 120 452 112","sk",33)+L("M186 274Q250 300 356 294Q410 292 452 300","sk",33)+E(468,110,21,14,"sk",-6)+E(468,302,21,14,"sk",6);
  h+=P("M160 168Q166 130 204 126Q300 136 420 138Q500 132 560 130V282Q500 280 420 274Q300 276 204 286Q166 282 160 244Z","gry")+P("M160 168Q166 130 204 126Q300 136 420 138Q500 132 560 130V264Q500 264 420 260Q300 262 204 272Q166 268 160 240Z","cold",'opacity=".55"');
  for(let i=0;i<60;i++){const x=196+R()*350,y=146+R()*120;h+=E(x,y,2.4,2.4,"pl",0,'opacity=".7"')}
  h+=P("M520 112Q580 118 634 112V302Q580 294 520 300Q534 206 520 112Z","pl")+P("M520 112Q580 118 634 112V302Q580 294 520 300Q534 206 520 112Z","cy",'opacity=".22"')+L("M540 124Q552 206 540 288M560 206H634","cy",4,'opacity=".4"');
  h+=P("M130 180Q150 182 166 166Q202 180 204 206Q202 232 166 246Q150 230 130 232Z","sk")+L("M158 176Q186 190 188 206Q186 222 158 236","sk2",2.6,'opacity=".6"');
  h+=E(92,206,52,45,"sk")+P("M44 190Q34 206 44 222Q50 258 88 254Q64 240 62 206Q64 172 88 158Q50 154 44 190Z","hair")+E(100,160,11,6,"sk")+E(100,252,11,6,"sk");
  h+=L("M84 186q-5 6 0 12M84 214q-5 6 0 12","hair",3.4)+L("M112 199q5 7 0 14","sk2",3)+L("M124 196q5 10 0 20","gt",3.4);
  return h}),
 dy(v,f,cid){const x=v.x,y=v.y,r=82;
  /* what the window shows */
  let s=B(-20,80,700,260,"pl2")+P("M30 206Q30 160 92 158Q146 160 148 206Q146 252 92 254Q30 252 30 206Z","pl");
  s+=P("M46 200Q42 174 66 170Q78 158 96 164Q118 160 128 178Q140 186 136 203Q92 208 46 200ZM46 212Q42 238 66 242Q78 254 96 248Q118 252 128 234Q140 226 136 209Q92 204 46 212Z","br")+L("M58 188q12 -12 24 0t24 -4t20 6M70 176q8 8 18 2t22 2M58 224q12 12 24 0t24 4t20 -6M70 236q8 -8 18 -2t22 -2","br2",4)+L("M136 206H172","br2",9);
  for(let i=0;i<6;i++)s+=L(`M${188+i*25} 130Q${202+i*25} 206 ${188+i*25} 282`,"bo",9,'opacity=".85"');
  s+=L("M150 206H196M196 206L214 184M196 206L214 228","lu2",11);
  s+=`<g class="lung">${P("M190 146Q226 130 300 140Q322 150 316 172Q296 176 276 192Q240 200 204 192Q182 176 190 146Z","lu")+P("M190 266Q226 284 306 274Q324 262 318 236Q300 222 262 218Q226 214 204 220Q182 236 190 266Z","lu")+L("M214 184Q240 170 268 162M232 174L246 152M214 228Q244 240 284 246M238 239L256 262","lu2",5)}</g>`;
  s+=P("M326 216Q322 268 342 276Q384 272 388 236Q384 214 360 212Q338 208 326 216Z","lv")+P("M330 152Q352 130 380 144Q396 162 384 186Q366 204 350 192Q362 176 354 166Q338 168 330 152Z","gut")+L("M344 156Q366 150 372 172","gut2",4);
  s+=L("M404 262V150H492V254","col",23)+L("M404 262V150H492V254","col2",3,'stroke-dasharray="2 17"')+`<g class="gutm">${L("M424 176q14 -12 26 0t24 0M474 176q10 16 -6 22t-38 -2q-14 8 -2 22t38 2q16 4 6 20t-40 2","ile",13)+L("M424 176q14 -12 26 0t24 0M474 176q10 16 -6 22t-38 -2q-14 8 -2 22t38 2q16 4 6 20t-40 2","ile2",2.4)}</g>`;
  s+=`<g class="beat">${P("M246 196Q240 168 266 166Q280 158 292 170Q318 166 326 152Q330 180 308 202Q284 222 262 214Q248 210 246 196Z","bl")+L("M250 184Q232 178 226 190M252 200Q236 202 230 212","ve",8)+L("M268 168Q262 150 244 152","bl2",9)+L("M290 176Q296 190 288 206","bl2",4)}</g>`;
  /* the sound of the organ, as a trace at the bottom of the window */
  const W=["M-80 0q5 -9 10 0t10 0q4 -14 8 0t8 0q5 -7 10 0t10 0q3 -16 7 0t7 0q5 -9 10 0t10 0q4 -12 8 0t8 0q5 -8 10 0t10 0q4 -10 8 0t8 0q5 -6 10 0","M-80 8C-66 8 -60 -14 -44 -14S-20 10 -6 10S18 -14 34 -14S56 8 80 8","M-80 2H-52q5 -8 10 0h6l4 5l6 -28l7 34l5 -11h8q7 -11 14 0h14q5 -8 10 0h6l4 5l6 -28l7 34l5 -11h20","M-80 4h20q4 -10 8 0h4q3 -6 6 0h26q5 -16 10 0t8 0h32q4 -8 8 0t7 0h30"];
  const w=W.map((d,i)=>G(near(f,i),L(d,"glow",4,'class="trace" pathLength="1"'))).join("");
  let h=`<clipPath id="${cid}"><circle cx="${n1(x)}" cy="${n1(y)}" r="${r}"/></clipPath>`;
  const tx=x+r*.62,ty=y-r*.78;
  h+=L(`M${n1(tx)} ${n1(ty)}C${n1(tx+34)} ${n1(ty-50)} ${n1(lerp(tx,420,.35)+60)} 60 ${n1(lerp(tx,420,.4)+96)} -30`,"nc",15,'opacity=".35" transform="translate(5 9)"')+L(`M${n1(tx)} ${n1(ty)}C${n1(tx+34)} ${n1(ty-50)} ${n1(lerp(tx,420,.35)+60)} 60 ${n1(lerp(tx,420,.4)+96)} -30`,"te",15)+AT(tx,ty,38,B(-9,-16,18,30,"me2",5)+B(-5,-16,6,30,"me",3));
  h+=E(x+4,y+9,r+9,r+9,"nc",0,'opacity=".28"')+E(x,y,r+10,r+10,"me2")+E(x,y,r+6,r+6,"me")+`<g clip-path="url(#${cid})">${s}${P(`M${n1(x-90)} ${n1(y+50)}H${n1(x+90)}V${n1(y+90)}H${n1(x-90)}Z`,"nv2",'opacity=".92"')}${`<g transform="translate(${n1(x)} ${n1(y+66)}) scale(.62)">${w}</g>`}</g>`;
  h+=`<path d="M${n1(x-r*.72)} ${n1(y-r*.5)}A${r} ${r} 0 0 1 ${n1(x-r*.1)} ${n1(y-r*.9)}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`;
  return h}};
/* a still picture for the lecture on the environment: sun, heat, smoke */
FIG.sun={t:"",st:[["","",{}]],bg:once(()=>B(-320,-200,1280,800,"ice")),
 dy(){let h="";for(let i=0;i<14;i++){const a=i*Math.PI/7;h+=L(`M${n1(320+Math.cos(a)*118)} ${n1(170+Math.sin(a)*118)}L${n1(320+Math.cos(a)*(i%2?150:164))} ${n1(170+Math.sin(a)*(i%2?150:164))}`,"warm",15)}
  h+=E(320,170,96,96,"warm")+E(320,170,76,76,"fa",0,'opacity=".7"');
  h+=P("M150 300Q190 262 236 286Q262 240 316 262Q372 232 404 280Q450 262 492 306V420H150Z","pl");
  return h+AT(372,262,-24,B(-92,-15,140,30,"pl",5)+B(-92,-15,44,30,"fa2",5)+B(42,-15,16,30,"hot",4))+L("M436 220q-16 -26 4 -46t0 -46","gry",11,'opacity=".8"')}};
const flat=o=>Object.values(o).flat();
const unflat=(o,a)=>{let i=0;const r={};for(const k in o)r[k]=Array.isArray(o[k])?o[k].map(()=>a[i++]):a[i++];return r};
const FVB="0 0 640 380";
function still(id,i,vb,cls=""){const F=FIG[id];return `<svg class="art ${cls}" viewBox="${vb||FVB}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${F.bg()}${F.dy(F.st[i][2],i,"cs"+(clipN++))}</svg>`}

