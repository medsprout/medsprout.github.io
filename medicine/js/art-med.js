/* Figures of the medicine lectures. Helpers are in art.js. */
"use strict";
/* shared parts, all start with md_ */
const md_mir=s=>`<g transform="scale(-1 1)">${s}</g>`;
/* labels: gone half-way between two steps, so two words never lie on each other */
const md_at=(f,i)=>clamp(1.2-Math.abs(f-i)*2.6);
/* pain: a warm halo, and a line that draws itself */
const md_glow=(x,y,r,k,ry)=>k<.02?"":G(k,E(x,y,r*1.5,(ry||r)*1.5,"hot",0,'opacity=".22"')+E(x,y,r,ry||r,"hot",0,'opacity=".5"')+E(x,y,r*.5,(ry||r)*.5,"bl"));
const md_pain=(d,k,w=7)=>DR(d,"glow",w*2.3,k,'opacity=".75"')+DR(d,"hot",w,k);
/* front of the body: 0 is the midline, the head starts at y 0 and the thighs end at y 384 */
const md_arm=P("M60 124Q86 118 92 142Q108 180 122 216Q134 258 139 306Q128 314 116 308Q106 264 92 232Q76 200 64 164Z","sk")+E(130,324,13,20,"sk",-8)+L("M121 318Q115 326 117 336","sk",8);
const md_head=P("M-30 42Q-31 4 0 4Q31 4 30 42Q29 68 15 80Q0 90 -15 80Q-29 68 -30 42Z","sk")+E(-31,46,5,9,"sk")+E(31,46,5,9,"sk")+P("M-32 42Q-38 -3 0 -4Q38 -3 32 42Q29 25 19 19Q0 27 -19 19Q-29 25 -32 42Z","hair")+E(-11,46,2.7,3.6,"hair")+E(11,46,2.7,3.6,"hair")+L("M0 50Q-3 57 1 58","sk2",2.4)+L("M-7 69H7","sk2",2.8);
const md_trunk=P("M-16 66V92C-18 106 -42 107 -60 111C-80 115 -90 126 -88 146Q-76 152 -67 164Q-63 200 -58 226Q-55 246 -60 272Q-67 300 -68 384H68Q67 300 60 272Q55 246 58 226Q63 200 67 164Q76 152 88 146C90 126 80 115 60 111C42 107 18 106 16 92V66Z","sk")
 +L("M-15 86Q0 96 15 86","sk2",5,'opacity=".55"')+L("M-9 118Q-34 112 -60 118M9 118Q34 112 60 118","sk2",3,'opacity=".6"')+L("M-70 150Q-66 160 -66 172M70 150Q66 160 66 172","sk2",3,'opacity=".7"')+L("M0 262V268","sk2",4);
const md_shorts=P("M-65 302Q0 312 65 302Q69 340 68 384H4L0 350L-4 384H-68Q-69 340 -65 302Z","nv")+L("M-65 304Q0 314 65 304","nv2",6);
const md_heart=P("M-14 150Q-22 128 -4 126Q8 126 12 134Q24 130 32 144Q42 168 30 182Q20 184 6 176Q-10 166 -14 150Z","mu")+L("M-2 130Q-2 116 8 114Q18 114 18 128","bl",7)+L("M-9 132V116","ve",6)+L("M14 142Q18 158 28 174","mu2",3,'opacity=".7"');
Object.assign(FIG,{

soc:{t:"العضو هنا، والألم هناك",
 st:[["Heart","ألم الـ heart يظهر في وسط الصدر، وينتقل إلى ==left arm and jaw==.",{h:1,d:0,g:0,u:0}],["Diaphragm","ألم الـ diaphragm يظهر في الـ ==shoulder tip==. السبب: الـ ==phrenic nerve (C3, C4)== مشترك بين المكانين.",{h:0,d:1,g:0,u:0}],["Gallbladder","ألم الـ gallbladder ينتقل إلى الـ ==back== أو الـ ==shoulder tip== اليمنى.",{h:0,d:0,g:1,u:0}],["Ureter","الـ stone في الـ ureter يعطي ألمًا من الـ ==loin== إلى الـ ==flank==، وقد ينزل إلى الـ groin.",{h:0,d:0,g:0,u:1}]],
 bg:once(()=>AT(310,10,0,md_arm+md_mir(md_arm)+md_trunk+md_shorts+md_head)),
 dy(v,f){const o=k=>lerp(.36,1,clamp(k));let h="";
  h+=G(o(v.u),P("M-46 236Q-50 214 -36 214Q-24 216 -26 230Q-30 238 -26 246Q-26 258 -36 258Q-46 256 -46 236Z","mu2")+P("M46 230Q50 208 36 208Q24 210 26 224Q30 232 26 240Q26 252 36 252Q46 250 46 230Z","mu2")+L("M-28 238Q-20 244 -20 262Q-20 296 -10 318M28 232Q20 238 20 258Q20 292 10 318","pu",5)+E(0,322,15,11,"pu"));
  h+=G(o(Math.max(v.g,v.d*.45)),P("M-56 204Q-54 182 -26 182Q12 182 26 194Q20 206 -6 212Q-34 224 -54 226Q-58 216 -56 204Z","lv")+P("M-32 210Q-40 218 -37 230Q-30 238 -25 228Q-22 216 -24 210Z","gb"));
  h+=G(o(v.h),md_heart);
  h+=G(o(v.d),L("M-63 206Q-52 176 -28 176Q-10 178 0 186Q12 180 30 180Q54 182 63 206","mu",lerp(4,9,clamp(v.d))));
  /* heart: to the arm and the jaw */
  h+=md_glow(8,154,30,v.h)+md_pain("M20 146Q50 122 76 136Q94 174 106 222Q116 262 123 304",v.h)+md_pain("M4 138Q-4 110 8 92Q16 84 15 76",v.h,6)+md_glow(14,74,10,clamp(v.h*3-2))+md_glow(124,306,11,clamp(v.h*3-2));
  /* diaphragm: phrenic nerve up to C3, C4, then the shoulder tip */
  const c=clamp(v.d*2),e=clamp(v.d*2-1);
  h+=G(c,[74,83,92,101].map((y,i)=>B(-9,y,18,7.5,i==1||i==2?"hot":"bo",3)).join(""))+md_glow(38,180,13,v.d,9)+DR("M38 180Q46 150 36 126Q28 104 10 92","ne",6,c)+md_pain("M10 91Q44 98 80 122",e)+md_glow(82,124,13,e);
  /* gallbladder: round the side to the back, then the right shoulder tip */
  h+=md_glow(-31,222,13,v.g)+md_pain("M-38 218Q-60 204 -56 176Q-54 142 -78 126",v.g)+md_glow(-82,124,13,clamp(v.g*3-2));
  /* ureter */
  h+=md_glow(36,232,13,v.u)+G(v.u,E(20,272,5.5,6.5,"bo")+E(20,272,3,3.5,"bo2"))+md_pain("M40 236Q64 250 54 284Q46 312 28 338",v.u)+md_glow(28,338,10,clamp(v.u*3-2));
  h=AT(310,10,0,h);
  const a=md_at(f,0),b=md_at(f,1),g=md_at(f,2),u=md_at(f,3);
  return h+TL(238,62,"Jaw",a,"end")+LL("M244 58L316 82",a)+TL(468,250,"Left arm",a,"start")+LL("M460 244L428 250",a)
   +TL(474,104,"Shoulder tip",b,"start")+LL("M466 102L406 128",b)+TL(238,106,"C3, C4",b,"end")+LL("M244 100H296",b)+TL(474,204,"Phrenic nerve",b,"start")+LL("M466 198L356 154",b)
   +TL(160,104,"Shoulder tip",g,"end")+LL("M166 100L214 128",g)+TL(160,252,"Gallbladder",g,"end")+LL("M166 246L268 232",g)
   +TL(474,222,"Loin",u,"start")+LL("M466 218L360 238",u)+TL(474,300,"Flank",u,"start")+LL("M466 294L376 286",u)}},

club:{t:"زاوية الـ nail تكشف الـ clubbing",
 st:[["Normal","الزاوية بين الـ nail والـ nail bed هي ==160°==. الـ ==Schamroth window== مفتوحة.",{a:160,s:0,c:0,b:0}],["Stage 1","الشكل والزاوية طبيعيان، لكن الـ nail bed لين: ==increased fluctuancy==.",{a:160,s:1,c:0,b:0}],["Stage 2","==تختفي الزاوية== بين الـ nail والـ nail bed، فتختفي الـ window.",{a:180,s:.8,c:.12,b:.15}],["Stage 3","يزيد ==curvature== الـ nail. الزاوية ==أكثر من 180°==.",{a:192,s:.8,c:1,b:.35}],["Stage 4","يتضخم الـ terminal phalanx: ==drumstick==.",{a:200,s:.9,c:1,b:1}]],
 bg:once(()=>""),
 dy(v,f,id){const rad=Math.PI/180,q=180-v.a,ap=q*.35*rad,an=q*.65*rad,b=clamp(v.b),c=clamp(v.c),s=clamp(v.s),V=[284,lerp(150,118,b)];
  const on=(x)=>V[1]-Math.tan(an)*x,N=[V[0]+lerp(128,124,c),on(126)+c*lerp(30,40,b)],M=[V[0]+lerp(64,76,c),on(lerp(64,76,c))],D=[V[0]-112,V[1]-Math.tan(ap)*112+b*8];
  const nail=`M${V[0]-20} ${n1(V[1]+9)}Q${n1(V[0]-7)} ${n1(V[1]+2)} ${V[0]} ${n1(V[1])}Q${n1(M[0])} ${n1(M[1])} ${n1(N[0])} ${n1(N[1])}`;
  const mid=(a,c2,t)=>[lerp(a[0],c2[0],t),lerp(a[1],c2[1],t)];
  const low=sm([[N[0]+3,N[1]+5],mid([438,172],[430,216],c*.6+b*.4),mid([436,220],[414,262],b),mid([394,250],[364,288],b),mid([320,253],[296,284],b),mid([245,247],[228,256],b),[150,251],[-30,252]]);
  const out=`M-30 ${n1(D[1]+2)}L${n1(D[0]-70)} ${n1(D[1]-3)}Q${n1(D[0])} ${n1(D[1]-5)} ${V[0]} ${n1(V[1]-2)}Q${n1(M[0])} ${n1(M[1]-2)} ${n1(N[0])} ${n1(N[1])}`+low.replace("M","L")+"Z";
  let h=P(out,"sk")+`<clipPath id="${id}"><path d="${out}"/></clipPath><g clip-path="url(#${id})">`;
  h+=L(out,"ep",13)+L("M150 250Q166 240 168 226","sk2",4,'opacity=".7"');
  /* nail bed: soft and thick in clubbing */
  const w=lerp(20,38,Math.max(s*.45,b));h+=`<g transform="translate(0 ${n1(w*.5)})">`+LC(nail,C("br","bl2",.35+s*.65),w,`pathLength="1" stroke-dasharray="${n1(lerp(.93,.84,c)*100)/100} 2"`)+"</g>";
  h+=G(s,[28,53,78,102].map((x,i)=>{const t=x/124,y=(1-t)*(1-t)*V[1]+2*t*(1-t)*M[1]+t*t*N[1]+w*.6;return E(V[0]+x-8,y,6.5,4.6,"pl",0,'opacity=".75"')}).join(""));
  /* bones */
  const by=lerp(202,212,b)+c*5;h+=P(`M-20 ${by-24}H118Q140 ${by-34} 150 ${by-18}Q156 ${by} 150 ${by+18}Q140 ${by+32} 118 ${by+20}H-20Z`,"bo")+P(`M166 ${by-20}Q176 ${by-32} 196 ${by-24}Q270 ${by-10} 344 ${by-14}Q384 ${by-16} 386 ${by}Q384 ${by+14} 344 ${by+12}Q270 ${by+8} 196 ${by+22}Q176 ${by+30} 166 ${by+18}Q160 ${by} 166 ${by-20}Z`,"bo")+L(`M196 ${by+12}Q270 ${by} 350 ${by+4}M-20 ${by+10}H112`,"bo2",4);
  h+="</g>"+L(nail,"me2",11)+L(nail,"prl",7)+P(`M${V[0]-46} ${n1(V[1]-7-Math.tan(ap)*46)}Q${V[0]-10} ${n1(V[1]-9)} ${V[0]+9} ${n1(V[1]+1)}Q${V[0]-8} ${n1(V[1]+9)} ${V[0]-40} ${n1(V[1]+8)}Z`,"ep");
  /* pressing the nail: it rocks */
  const p1=near(f,1);h+=G(p1,L(`M${V[0]+92} ${n1(V[1]-106)}V${n1(V[1]-44)}M${V[0]+77} ${n1(V[1]-60)}L${V[0]+92} ${n1(V[1]-43)}L${V[0]+107} ${n1(V[1]-60)}`,"su",8));
  /* the angle */
  const A=[V[0]-Math.cos(ap)*132,V[1]-Math.sin(ap)*132-3],Z=[V[0]+Math.cos(an)*132,V[1]-Math.sin(an)*132-3],r=46,a1=[V[0]-Math.cos(ap)*r,V[1]-3-Math.sin(ap)*r],a2=[V[0]+Math.cos(an)*r,V[1]-3-Math.sin(an)*r];
  h+=P(`M${V[0]} ${n1(V[1]-3)}L${n1(a1[0])} ${n1(a1[1])}A${r} ${r} 0 ${v.a>180?1:0} 1 ${n1(a2[0])} ${n1(a2[1])}Z`,"ln",'opacity=".28"')+L(`M${n1(A[0])} ${n1(A[1])}L${V[0]} ${n1(V[1]-3)}L${n1(Z[0])} ${n1(Z[1])}`,"ln",5)+L(`M${n1(a1[0])} ${n1(a1[1])}A${r} ${r} 0 ${v.a>180?1:0} 1 ${n1(a2[0])} ${n1(a2[1])}`,"ln",4);
  /* Schamroth window: two fingers back to back */
  const g=clamp(q/20)*17,u=clamp(-q/20)*13+c*5,sw=b*7,half=`M-60 90V-14Q${n1(-58-sw)} -56 ${n1(-30-u)} -60Q${n1(-16-u)} -62 ${n1(-3-u)} -48Q${n1(-g*.4)} -24 ${n1(-g)} 0Q${n1(-g*.4)} 14 0 30V90Z`,fin=P(half,"sk")+L(`M${n1(-3-u)} -46Q${n1(-g*.4)} -24 ${n1(-g-2)} -1`,"prl",7);
  h+=AT(546,288,0,E(0,0,80,80,"me2")+`<clipPath id="${id}w"><circle r="74"/></clipPath><g clip-path="url(#${id}w)">`+E(0,0,76,76,"ice")+P(`M0 -50L-22 0L0 32L22 0Z`,"gly",`opacity="${n1(clamp(q/20)*10)/10}"`)+fin+md_mir(fin)+L(`M0 ${n1(clamp(q/20)*30)}V84`,"sk2",3)+"</g>");
  const num=v.a>181?"&gt; 180°":Math.round(v.a)+"°";
  return h+T(V[0]-4,V[1]-64,num)+["","Soft nail bed","Angle lost","Curved nail","Drumstick"].map((t,i)=>t?TL(150,330,t,md_at(f,i)):"").join("")+TL(546,190,"Window",clamp(3.1-f*2))+TL(546,190,"No window",clamp(f*2-3.1))}},

stri:{t:"مكان التضيق يحدد وقت الـ stridor",
 st:[["Extrathoracic","التضيق ==خارج الصدر==. في الشهيق ينخفض الضغط داخل الـ airway فتضيق أكثر: ==inspiratory stridor==.",{y:112,i:1,o:0,g:0}],["Thoracic inlet","التضيق ==عند مدخل الصدر==، مثل large goitre. الصوت في الشهيق والزفير: ==biphasic==.",{y:166,i:1,o:1,g:1}],["Intrathoracic","التضيق ==داخل الصدر==. في الزفير يضغط الصدر على الـ airway فتضيق أكثر: ==expiratory==.",{y:232,i:0,o:1,g:0}]],
 bg:once(()=>{const rib=i=>{const y=196+i*44;return L(`M${62} ${y-4}Q${112+i*3} ${y-22} ${140+i*4} ${y+12}Q${158+i*2} ${y+40} ${160+i*2} ${y+62}`,"bo2",15)+L(`M${62} ${y-4}Q${112+i*3} ${y-22} ${140+i*4} ${y+12}Q${158+i*2} ${y+40} ${160+i*2} ${y+62}`,"bo",10)};
  const lung="M36 192Q62 160 96 176Q150 210 156 384H26Q40 290 36 192Z";
  return AT(206,0,0,P("M-58 -10V92Q-66 128 -120 140Q-186 152 -196 220V390H196V220Q186 152 120 140Q66 128 58 92V-10Z","sk")+P("M0 158Q-96 150 -140 212Q-166 290 -166 390H166Q166 290 140 212Q96 150 0 158Z","dm2")+P(lung,"lu")+md_mir(P(lung,"lu"))+[0,1,2,3,4].map(i=>rib(i)+md_mir(rib(i))).join("")+L("M24 172Q80 142 150 150","bo2",17)+L("M24 172Q80 142 150 150","bo",12)+md_mir(L("M24 172Q80 142 150 150","bo2",17)+L("M24 172Q80 142 150 150","bo",12)))+B(416,50,212,214,"zb",18)+L("M434 157H610","me2",3)}),
 dy(v,f){const X=206,yn=v.y,I=clamp(v.i),O=clamp(v.o),g=clamp(v.g),w=y=>17-11.5*Math.exp(-Math.pow((y-yn)/17,2)),ys=[];for(let y=78;y<=262;y+=8)ys.push(y);
  const side=(d,z)=>ys.map(y=>[X+d*(w(y)+z(y)),y]),tube=(z,f)=>P(sm(side(-1,z))+"L"+sm(side(1,z).reverse()).slice(1)+"Z",f);
  let h="";
  /* goitre */
  if(g>.02)h+=AT(X,148,0,P("M-14 -34Q-44 -50 -62 -22Q-76 14 -60 44Q-40 66 -14 48Z","spl")+P("M14 -34Q44 -50 62 -22Q76 14 60 44Q40 66 14 48Z","spl")+L("M-50 -14Q-58 12 -46 34M50 -14Q58 12 46 34","mu2",4,'opacity=".6"'),g);
  /* larynx, trachea and main bronchi */
  const br="M-17 262C-17 292 -36 312 -88 384L-60 402C-36 358 -14 322 0 308C14 322 36 358 60 402L88 384C36 312 17 292 17 262Z";
  h+=AT(X,0,0,L(br,"me2",26))+tube(()=>13,"me2")+AT(X,0,0,L(br,"lu2",20))+tube(()=>10,"lu2")+ys.filter((y,i)=>i%2==1&&y<258).map(y=>L(`M${n1(X-w(y)-6)} ${y}h.1M${n1(X+w(y)+6)} ${y}h.1`,"me2",7)).join("");
  h+=P(`M${X-40} 22Q${X-46} 60 ${X-30} 88H${X+30}Q${X+46} 60 ${X+40} 22Q${X+22} 34 ${X} 34T${X-40} 22Z`,"me2")+P(`M${X-35} 29Q${X-40} 60 ${X-27} 84H${X+27}Q${X+40} 60 ${X+35} 29Q${X+20} 40 ${X} 40T${X-35} 29Z`,"lu2");
  h+=AT(X,0,0,P(br,"lum")+L("M-16 262H16","lum",2))+tube(()=>0,"lum")+P(`M${X-22} 30Q${X-26} 54 ${X-7} 62Q${X-20} 70 ${X-17} 90H${X+17}Q${X+20} 70 ${X+7} 62Q${X+26} 54 ${X+22} 30Q${X} 40 ${X-22} 30Z`,"lum");
  /* the narrow place */
  [-1,1].forEach(d=>h+=P(sm([[X+d*17.5,yn-30],[X+d*w(yn-15),yn-15],[X+d*w(yn),yn],[X+d*w(yn+15),yn+15],[X+d*17.5,yn+30]])+"Z","bl"));
  /* air: down with inspiration, up with expiration */
  h+=G(I,L(`M${X} -6V${n1(yn-34)}`,"ox",9)+L(`M${X-11} ${n1(yn-44)}L${X} ${n1(yn-31)}L${X+11} ${n1(yn-44)}`,"ox",7)+L(`M${X} ${n1(yn-16)}V${n1(yn+22)}`,"ox",3.5,'stroke-dasharray="1 8"'));
  h+=G(O,L(`M${X} ${n1(yn+38)}V276M${X} 272Q${X-6} 300 ${X-46} 348M${X} 272Q${X+6} 300 ${X+46} 348`,"ox",9)+L(`M${X-11} ${n1(yn+45)}L${X} ${n1(yn+32)}L${X+11} ${n1(yn+45)}`,"ox",7)+L(`M${X} ${n1(yn+16)}V${n1(yn-22)}`,"ox",3.5,'stroke-dasharray="1 8"'));
  /* sound */
  [-1,1].forEach(d=>h+=[0,1,2].map(i=>L(`M${X+d*(40+i*14+g*36)} ${n1(yn-9-i*6)}q${d*(8+i*3)} ${9+i*6} 0 ${18+i*12}`,"ln",5)).join(""));
  /* one breath: in above the line, out below it. The noisy phase is a zigzag */
  const hump=(u,s)=>157-s*74*Math.pow(Math.sin(Math.PI*u),.8),wave=(x0,x1,s,z)=>{const p=[];for(let i=0;i<=18;i++){const u=i/18,e=Math.sin(Math.PI*u);p.push(`${n1(lerp(x0,x1,u))} ${n1(hump(u,s)+(i%2?1:-1)*z*13*Math.min(1,e*1.6))}`)}return "M"+p.join("L")};
  h+=P(wave(438,520,1,0)+"Z","ox",`opacity="${n1((.35+.1*I)*10)/10}"`)+P(wave(520,606,-1,0)+"Z","ox",'opacity=".35"');
  h+=LC(wave(438,520,1,I),C("me2","ln",I),5)+LC(wave(520,606,-1,O),C("me2","ln",O),5);
  return h+TL(522,38,"Inspiration",lerp(.3,1,I))+TL(522,292,"Expiration",lerp(.3,1,O))+TL(522,346,"Outside chest",md_at(f,0))+TL(522,346,"Goitre",md_at(f,1))+LL("M474 336L268 186",md_at(f,1))+TL(522,346,"Inside chest",md_at(f,2))}},

rhy:{t:"كيف تبدو الـ palpitations على الـ ECG؟",
 st:[["Sinus","قبل كل QRS يوجد ==P wave==، والمسافات ==متساوية==. الأشرطة في الأعلى تقيس الوقت بين كل ضربتين.",{x:0}],["SVT","يبدأ ==فجأة== وينتهي ==فجأة==. سريع و==منتظم==، مثل مفتاح الكهرباء.",{x:1}],["AF","==غير منتظم تمامًا==: لا P waves، والمسافات كلها مختلفة.",{x:2}],["Ectopic","ضربة ==مبكرة== بنبض ضعيف، ثم ==pause==، ثم ضربة قوية. المريض يشعر بـ ==ضربة ناقصة أو thump==.",{x:3}]],
 /* 30 px = 0.2 s. Every beat: place of its QRS, kind, strength of its pulse */
 beats:once(()=>{const o=[],W=640,put=(s,l)=>l.forEach(a=>o.push([s*W+a[0],a[1],a[2]]));
  put(0,[-50,70,190,310,430,550].map(x=>[x,"n",1]));
  put(1,[[30,"n",1],[150,"n",1],...[222,274,326,378,430,482].map(x=>[x,"s",.45]),[590,"n",1]]);
  put(2,[[64,"a",.75],[120,"a",.5],[226,"a",1],[276,"a",.45],[404,"a",1.1],[470,"a",.6],[520,"a",.45],[614,"a",.9]]);
  put(3,[[78,"n",1],[198,"n",1],[270,"v",.3],[438,"n",1.35],[558,"n",1],[678,"n",1],[798,"n",1]]);return o}),
 ecg:once(()=>{const Y=168,bt=FIG.rhy.beats(),pts=[];let d=`M-700 ${Y}`;
  const fib=(a,b)=>{let q="";for(let x=a;x<b;x+=2)q+=`L${x} ${n1(Y+clamp(Math.min(x-a,b-x)/12)*(3.8*Math.sin(x*.31)+2.4*Math.sin(x*.44+1)+1.8*Math.sin(x*.19)))}`;return q};
  let px=-700;bt.forEach(([x,k])=>{const fibr=x>1280&&x<1930,z=x-(k=="n"?26:k=="v"?12:6);if(fibr||px>1280&&px<1900)d+=fib(Math.max(px,1284),Math.min(z,1916));
   if(k=="n"){d+=`L${x-26} ${Y}Q${x-19} ${Y-17} ${x-12} ${Y}L${x-6} ${Y}L${x-4} ${Y+6}L${x} ${Y-84}L${x+5} ${Y+17}L${x+8} ${Y}H${x+21}C${x+30} ${Y-2} ${x+33} ${Y-24} ${x+40} ${Y-24}S${x+49} ${Y} ${x+55} ${Y}`;px=x+55}
   if(k=="s"){d+=`L${x-6} ${Y}L${x-4} ${Y+5}L${x} ${Y-78}L${x+5} ${Y+15}L${x+8} ${Y}C${x+18} ${Y} ${x+20} ${Y-17} ${x+27} ${Y-17}S${x+34} ${Y} ${x+40} ${Y}`;px=x+40}
   if(k=="a"){d+=`L${x-6} ${Y}L${x-4} ${Y+5}L${x} ${Y-80}L${x+5} ${Y+16}L${x+8} ${Y}C${x+17} ${Y} ${x+19} ${Y-13} ${x+25} ${Y-13}S${x+32} ${Y} ${x+37} ${Y}`;px=x+37}
   if(k=="v"){d+=`L${x-12} ${Y}C${x-8} ${Y-28} ${x-3} ${Y-90} ${x+4} ${Y-90}C${x+12} ${Y-90} ${x+12} ${Y-20} ${x+18} ${Y+6}C${x+24} ${Y+40} ${x+36} ${Y+42} ${x+44} ${Y+20}Q${x+50} ${Y} ${x+58} ${Y}`;px=x+58}});
  return d+"H3300"}),
 pulse:once(()=>{const Y=320;let d=`M-700 ${Y}`;const bt=FIG.rhy.beats();bt.forEach(([x,k,a],i)=>{const s=x+18,n=bt[i+1]?bt[i+1][0]+18:s+120,w=Math.min(104,n-s),h=56*a,q=(u,z)=>`${n1(s+w*u)} ${n1(Y-h*z)}`;d+=`L${q(0,0)}C${q(.08,0)} ${q(.13,1)} ${q(.24,1)}C${q(.34,1)} ${q(.37,.5)} ${q(.46,.46)}C${q(.52,.44)} ${q(.55,.5)} ${q(.62,.43)}C${q(.74,.3)} ${q(.84,.03)} ${q(1,0)}`});return d+"H3300"}),
 strip:once(()=>{const F=FIG.rhy,bt=F.beats();let h="";
  /* the time between two beats as a bar */
  bt.forEach((b,i)=>{const n=bt[i+1];if(!n)return;const s=n[0]-b[0],hot=b[1]=="v"||n[1]=="v"||b[0]>1300&&n[0]<1920,sv=b[1]=="s"&&n[1]=="s";h+=L(`M${b[0]+6} 60H${n[0]-6}`,hot?"hot":sv?"vi":"te",9)});
  return h+L(F.ecg(),"ink",4.6)+L(F.pulse(),"bl",5.5)}),
 bg:once(()=>PC("M-320 40H960V340H-320Z",C("zr","bg",.5))),
 dy(v,f){const F=FIG.rhy,x=clamp(v.x,-.1,3.1)*640,g0=-(x%30);let g="";for(let i=-1;i<23;i++)g+=`M${n1(g0+i*30)} 40V340`;for(let y=40;y<341;y+=30)g+=`M0 ${y}H640`;
  let h=`<path d="${g}" stroke="var(--p-bl2)" stroke-width="1.6" opacity=".5"/><g transform="translate(${n1(-x)} 0)">${F.strip()}</g>`;
  const a=md_at(f,0),b=md_at(f,1),c=md_at(f,2),d=md_at(f,3);
  return h+T(14,367,"Pulse","start")+TL(370,27,"Equal gaps",a)+TL(148,222,"P wave",a)+LL("M152 202L170 160",a)
   +TL(222,27,"Sudden start",b)+LL("M222 34V76",b)+TL(486,27,"Sudden stop",b)+LL("M486 34V76",b)
   +TL(320,27,"Unequal gaps",c)+TL(340,222,"No P waves",c)+LL("M340 202V180",c)
   +TL(226,27,"Early beat",d)+TL(354,27,"Pause",d)}},

swal:{t:"أين تتوقف اللقمة؟",
 st:[["Normal","الـ tongue يدفع اللقمة، والـ ==epiglottis يغلق الـ airway==، والـ oesophagus ينقلها إلى الـ stomach.",{t:3.55,e:1,a:0,n:0,d:0,m:0}],["Oropharyngeal","صعوبة في ==بدء== البلع. اللقمة تبقى في الأعلى، وجزء منها يدخل الـ airway: ==choking, aspiration==. السبب neuromuscular.",{t:1.35,e:0,a:1,n:0,d:0,m:0}],["Oesophageal","البلع يبدأ طبيعيًا، ثم الطعام ==يعلق بعده== فوق الـ ==stricture==.",{t:3.5,e:0,a:0,n:1,d:0,m:0}],["Achalasia","نوع من الـ dysmotility: الـ ==lower sphincter لا ينفتح==، فيتوسع الـ oesophagus ويمتلئ بالطعام.",{t:3.3,e:0,a:0,n:0,d:1,m:1}]],
 bg:once(()=>{let h=P("M168 -20Q166 4 148 14Q118 24 112 32Q112 42 128 44Q122 50 122 56Q124 62 130 64Q122 70 124 80Q132 86 130 92Q126 112 146 124Q186 138 214 148Q222 176 212 214Q176 236 160 292Q152 340 152 400H444Q446 320 430 272Q412 236 410 190Q408 120 426 60L428 -20Z","sk");
  /* neck bones */
  h+=[0,1,2,3,4,5,6,7,8].map(i=>{const y=28+i*41,x=352+Math.sin(i*.55)*7+(i>5?(i-5)*5:0);return B(x,y,42,31,"bo",8)+B(x+4,y+31,34,10,"lu2",4)}).join("");
  /* palate, jaw bone */
  h+=P("M138 46Q140 34 168 32Q212 26 240 34Q272 44 284 66Q288 78 280 82Q270 76 262 62Q240 48 206 46Q170 46 152 56Z","gut2")+L("M150 46Q190 36 232 42","bo",9)+P("M143 76Q150 74 152 84Q150 104 164 112Q156 118 146 112Q138 96 143 76Z","bo")+B(142,48,9,15,"pl",3)+B(142,68,9,14,"pl",3);
  return h}),
 W(y,v,by){const d=clamp(v.d),n=clamp(v.n),top=5*Math.exp(-Math.pow((y-152)/12,2)),sq=(1-d)*(1-n)*clamp(v.t*2-5);let w=8+top+d*34*Math.pow(Math.sin(Math.PI*clamp((y-178)/136)),.75);w+=(1-d)*9*Math.exp(-Math.pow((y-by)/17,2));w-=n*6.5*Math.exp(-Math.pow((y-290)/13,2))+sq*6*Math.exp(-Math.pow((y-by+36)/13,2));w+=n*6*Math.exp(-Math.pow((y-252)/24,2));const z=clamp((y-308)/10);return Math.max(1.3,lerp(w,d>0?lerp(6+9*Math.exp(-Math.pow((y-by)/17,2)),1.6,d):w,z))},
 at(t){const p=[[186,62],[232,56],[281,86],[296,160],[304,330],[330,366]],i=Math.min(4,Math.max(0,Math.floor(t))),u=clamp(t-i);return [lerp(p[i][0],p[i+1][0],u),lerp(p[i][1],p[i+1][1],u)]},
 dy(v,f,id){const F=FIG.swal,[bx,by]=F.at(v.t),e=clamp(v.e),d=clamp(v.d),n=clamp(v.n),X=y=>lerp(296,304,clamp((y-160)/170)),ys=[];for(let y=150;y<=336;y+=6)ys.push(y);
  const tube=(z,f)=>P(sm(ys.map(y=>[X(y)-F.W(y,v,by)-z,y]))+"L"+sm(ys.map(y=>[X(y)+F.W(y,v,by)+z,y]).reverse()).slice(1)+"Z",f);
  let h="";
  /* stomach */
  h+=P("M276 400Q280 354 294 338Q318 322 346 334Q396 326 410 362Q416 384 412 400Z","gut2")+P("M285 400Q288 360 301 344Q320 332 346 344Q388 336 401 366Q406 384 403 400Z","lum");
  /* walls: throat, airway, oesophagus */
  const thr="M262 20Q296 14 306 40Q312 90 310 136Q309 156 305 178H288Q287 152 270 144Q262 132 264 112Q268 92 262 84Q276 84 284 72Q286 50 262 20Z",mouth="M130 64Q160 50 206 48Q244 50 264 70L276 92L262 104Q240 64 196 62Q160 64 130 66Z",lar="M262 134Q280 142 284 154Q270 168 262 182Q262 196 262 216V400H232V216Q232 186 244 166Q254 152 250 140Z";
  h+=L(lar,"lu2",16)+[0,1,2,3,4,5,6,7,8].map(i=>L(`M227 ${203+i*20}v9`,"me2",9)).join("")+L("M238 154Q226 166 227 186","me2",10)+L(thr,"gut2",15)+tube(8,"gut2")+L(thr,"gut",9)+tube(5,"gut");
  h+=P(mouth,"lum")+P(thr,"lum")+PC(lar,C("ice","ox",.38))+tube(0,"lum");
  /* vocal cord */
  h+=L("M239 180L247 183","br2",6)+L("M263 180L256 184","br2",6);
  /* stricture */
  h+=G(n,P("M288 268Q298 280 299.5 290Q298 302 288 312Q282 290 288 268Z","tum2")+P("M316 268Q306 280 304.5 290Q306 302 316 312Q322 290 316 268Z","tum2"));
  /* tight sphincter */
  h+=G(d,L("M293 314V330","ln",10)+L("M314 314V330","ln",10));
  /* tongue: it lifts and pushes back in a normal swallow */
  h+=P(`M152 96Q150 72 176 ${n1(lerp(66,60,e))}Q212 ${n1(lerp(62,50,e))} 244 ${n1(lerp(78,62,e))}Q${n1(lerp(264,278,e))} ${n1(lerp(96,90,e))} ${n1(lerp(262,270,e))} 124Q258 138 250 142Q232 142 210 132Q170 124 152 96Z`,"tum")+L(`M174 ${n1(lerp(78,73,e))}Q210 ${n1(lerp(74,64,e))} 240 ${n1(lerp(92,80,e))}`,"tum2",3.4,'opacity=".6"');
  /* epiglottis: up when breathing, down over the airway when swallowing */
  h+=AT(254,140,lerp(0,84,e),P("M-6 2Q-4 -18 8 -34Q16 -38 17 -28Q14 -10 6 4Z","br2"));
  /* food */
  const food=(x,y,r,k=1)=>k<.02?"":G(k,E(x,y,r,r*.9,"fa2")+E(x-r*.18,y-r*.2,r*.62,r*.5,"gly"));
  h+=`<clipPath id="${id}">${tube(-1,"lum").replace(/fill="[^"]*"/,"")}</clipPath>`+G(d,`<g clip-path="url(#${id})">`+[[290,314,12],[314,312,13],[302,296,15],[278,290,13],[328,288,14],[304,270,16],[280,262,14],[330,262,13],[300,246,13],[322,240,11],[284,238,11],[304,224,11]].map(a=>food(...a)).join("")+"</g>");
  h+=food(bx,by,lerp(14.5,12.5,clamp(v.t-2.6)*(1-n)),1-d);
  h+=G(n,food(300,234,11)+food(309,222,8));
  /* crumbs into the airway */
  h+=G(clamp(v.a),[[268,152,6],[255,170,5],[248,196,6.5],[246,226,5],[250,252,6],[245,282,5],[249,312,5.5]].map((a,i)=>food(a[0],a[1],a[2],clamp(v.a*7-i))).join(""));
  /* the way down in a normal swallow */
  const a=md_at(f,0),b=md_at(f,1),c=md_at(f,2),g=md_at(f,3);
  h+=G(a,L("M186 58Q250 50 284 96Q296 130 296 160L300 222","ok",5,'stroke-dasharray="1 11"')+L("M303 286V322M293 312L303 324L313 312","ok",6));
  return h+TL(14,210,"Airway closed",a,"start")+LL("M176 200L254 150",a)+TL(456,262,"Oesophagus",a,"start")+LL("M448 256L318 262",a)
   +TL(14,186,"Cannot start",b,"start")+LL("M157 174L237 78",b)+TL(14,268,"Aspiration",b,"start")+LL("M138 260L236 252",b)
   +TL(456,222,"Food sticks",c,"start")+LL("M448 216L322 240",c)+TL(456,300,"Stricture",c,"start")+LL("M448 294L324 290",c)
   +TL(456,222,"Dilated",g,"start")+LL("M448 218L342 244",g)+TL(456,320,"Tight sphincter",g,"start")+LL("M448 316L326 322",g)}},
});
