/* Figures of the psychology lectures. Helpers are in art.js. */
"use strict";
/* slow start and slow end */
const mn_e=t=>{t=clamp(t);return t*t*(3-2*t)};
/* a head, centre at 0,0. m mouth -1 sad to 1 happy, o open mouth, e eyes open, b brows -1 angry to 1 afraid, v: 0 short hair, 2 curly, 5 none */
const mn_face=({m=.4,o=0,e=1,b=0}={})=>E(-9,-3,3.4,.8+3.2*e,"hair")+E(9,-3,3.4,.8+3.2*e,"hair")
 +(Math.abs(b)>.04?L(`M-15 ${n1(-12+3*b)}L-5 ${n1(-12-4*b)}M15 ${n1(-12+3*b)}L5 ${n1(-12-4*b)}`,"hair",2.6,`opacity="${n1(clamp(Math.abs(b)*2))}"`):"")
 +L(`M-8 ${n1(14-m*2.5)}Q0 ${n1(14+m*6)} 8 ${n1(14-m*2.5)}`,"scb",2.8,o>.02?`opacity="${n1(1-clamp(o*3))}"`:"")+(o>.02?E(0,15,3+4*clamp(o),8*clamp(o),"scb"):"");
const mn_head=(o={})=>E(-26,0,5,7,"sk2")+E(26,0,5,7,"sk2")+E(0,0,26,30,"sk")
 +(o.v===5?"":o.v===2?[[-22,-14,10],[-15,-26,11],[0,-31,12],[15,-26,11],[22,-14,10]].map(a=>E(a[0],a[1],a[2],a[2],"hair")).join("")
 :P("M-28 0Q-34 -36 0 -36Q34 -36 28 0Q24 -14 14 -19Q-6 -14 -20 -20Q-25 -12 -28 0Z","hair"))+mn_face(o);
/* a person from the chest up; c the colour of the shirt, x something worn over it */
const mn_bust=(x,y,k,o={})=>AT(x,y,0,P("M-56 92Q-58 50 -20 42Q0 54 20 42Q58 50 56 92Z",o.c||"su")+P("M-10 22H10V43Q0 54 -10 43Z","sk2")+(o.x||"")+mn_head(o),k);
/* arrow from one point to another, drawn as k goes from 0 to 1 */
const mn_arr=(x1,y1,x2,y2,k,f="ax",w=8)=>{k=clamp(k);if(k<.02)return "";const a=Math.atan2(y2-y1,x2-x1),x=lerp(x1,x2,k),y=lerp(y1,y2,k),h=w*1.9;
 return G(k*3,L(`M${n1(x1)} ${n1(y1)}L${n1(x)} ${n1(y)}M${n1(x-h*Math.cos(a-.62))} ${n1(y-h*Math.sin(a-.62))}L${n1(x)} ${n1(y)}L${n1(x-h*Math.cos(a+.62))} ${n1(y-h*Math.sin(a+.62))}`,f,w))};
/* thought bubble, about 120 x 84, centre at 0,0; the small circles go to tx,ty */
const mn_bub=(tx,ty,f="pap")=>[.62,.86].map((k,i)=>E(tx*k,ty*k,9-i*3.4,8-i*3,f)).join("")+[[-36,-8,30,27],[-10,-22,33,26],[24,-20,32,26],[42,2,26,26],[16,20,38,24],[-24,18,36,25]].map(a=>E(a[0],a[1],a[2],a[3],f)).join("");
const mn_bell=P("M-36 30Q-30 22 -28 -6Q-26 -38 0 -40Q26 -38 28 -6Q30 22 36 30Q0 42 -36 30Z","warm")+P("M-26 24Q-20 14 -19 -8Q-17 -32 -4 -34Q-10 -10 -8 29Q-18 28 -26 24Z","gly")+E(0,-42,6,7,"warm")+E(0,38,8,7,"ile2");
const mn_drop=(x,y,r)=>r<.3?"":P(`M${n1(x)} ${n1(y-r*1.7)}Q${n1(x+r*1.25)} ${n1(y-r*.1)} ${n1(x+r*.8)} ${n1(y+r*.55)}Q${n1(x)} ${n1(y+r*1.3)} ${n1(x-r*.8)} ${n1(y+r*.55)}Q${n1(x-r*1.25)} ${n1(y-r*.1)} ${n1(x)} ${n1(y-r*1.7)}Z`,"ox");
/* the 60 dots of the Gestalt figure: where each one stands in the 6 pictures; every dot goes to a near place, so that the eye can follow it */
const mn_gest=once(()=>{const N=60,le=[],gp=[],gr=[],ci=[],li=[],pts=[],l1=t=>[70+t*500,300-40*t-190*t*t],l2=t=>[90+t*470,70+30*t+210*t*t];
 for(let i=0;i<N;i++){const j=i%20,a=([-80,20,112,205][i/15|0]+(i%15)*4.3)*.01745;
  le.push(i<24?[314-i*3.9,62+i*10.6]:i<48?[314+(i-24)*3.9,62+(i-24)*10.6]:[264+(i-48)*9.1,222]);
  gp.push([122+(i/20|0)*198+(j%4-1.5)*34,190+((j/4|0)-2)*38]);gr.push([77+(i%10)*54,62+(i/10|0)*52]);ci.push([320+134*Math.cos(a),190+134*Math.sin(a)]);li.push(i%2?l1((i>>1)/29):l2((i>>1)/29))}
 const go=(a,b)=>{const u=b.slice();return a.map(p=>{let m=0,d=1e9;u.forEach((q,i)=>{const e=(p[0]-q[0])**2+(p[1]-q[1])**2;if(e<d){d=e;m=i}});return u.splice(m,1)[0]})};
 const p=[le];[gp,gr,ci,li,gr].forEach(s=>p.push(go(p[p.length-1],s)));
 const flock=["2,2","3,1","3,2","3,3","4,1","4,2","4,3","5,2","2,3","5,1"];for(let i=0;i<=12;i++)pts.push(i/12);
 return {p,fl:p[5].map(q=>+flock.includes(Math.round((q[0]-77)/54)+","+Math.round((q[1]-62)/52))),row:p[2].map(q=>Math.round((q[1]-62)/52)%2),r:[17,11,13,10,10,11],l1:sm(pts.map(l1)),l2:sm(pts.map(l2))}});
/* one night: [from, to, stage] in hours after sleep onset, 0 wake 1 REM 2 N1 3 N2 4 N3; the waves repeat every 600 units = 5 seconds */
const mn_hyp=once(()=>{const s=[[-.2,0,0],[0,.14,2],[.14,.5,3],[.5,1.2,4],[1.2,1.4,3],[1.4,1.5,1],[1.5,1.9,3],[1.9,2.45,4],[2.45,2.8,3],[2.8,3,1],[3,3.5,3],[3.5,3.75,4],[3.75,4.23,3],[4.23,4.5,1],[4.5,5.6,3],[5.6,6,1],[6,6.65,3],[6.65,7.5,1]],y=[46,84,122,158,192],X=t=>n1(84+(t+.2)*69);
 let d="";s.forEach((a,i)=>d+=(i?`V${y[a[2]]}`:`M${X(a[0])} ${y[a[2]]}`)+`H${X(a[1])}`);
 const S=(x,n,p=0)=>Math.sin(x*n*Math.PI/300+p),bump=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2)),w=(g,st)=>{let r="";for(let x=0;x<=1200;x+=st)r+=(x?"L":"M")+n1(x)+" "+n1(-g(x%600,x));return r};
 const quick=x=>5*S(x,61)+4*S(x,83,1)+3*S(x,37,2)+2*S(x,5);
 return {s,y,d,n3:s.filter(a=>a[2]===4),rem:s.filter(a=>a[2]===1),w:[w(x=>6*S(x,52)+4*S(x,71,1)+2*S(x,7),1.5),w(quick,1.5),w(x=>(8+4*S(x,4))*S(x,25)+4*S(x,31,1)+2*S(x,9),2.5),
  w(x=>5*S(x,23)+4*S(x,31,2)+2*S(x,6)+19*bump(x,345,52)*S(x,65)+42*bump(x,56,9)-36*bump(x,84,17),1.5),w(x=>27*S(x,6)+10*S(x,9,1)+6*S(x,4,2)+2*S(x,28),3)]}});
Object.assign(FIG,{
cond:{t:"الـ classical conditioning: تجربة Pavlov",
 st:[["Food","قبل التعلم: الطعام وحده يسبب الـ salivation، بلا أي تعلم. الطعام ==UCS== واللعاب ==UCR==.",{b:0,r:0,f:1,s:1,t:0,x:0}],["Bell","قبل التعلم: الجرس ==neutral stimulus==. الكلب يسمعه ولا يسيل لعابه.",{b:1,r:1,f:0,s:0,t:0,x:0}],["Pairing","أثناء التعلم: ==الجرس أولًا ثم الطعام==، ويتكرر ذلك مرات كثيرة.",{b:1,r:1,f:1,s:1,t:0,x:0}],["After","الجرس وحده يكفي. صار الجرس ==CS== وصار اللعاب ==CR==.",{b:1,r:1,f:0,s:.85,t:1,x:0}],["Extinction","الجرس يتكرر ==بلا طعام==، فيضعف الـ CR شيئًا فشيئًا.",{b:1,r:1,f:0,s:.1,t:0,x:1}]],
 bg:once(()=>B(-10,322,660,70,"ice")
  +L("M600 310Q638 296 626 226","ile2",13)+P("M470 168Q446 214 452 322H488Q494 282 510 268Q520 322 560 324H606Q632 300 622 258Q604 196 548 164Q500 140 470 168Z","jel")+E(582,284,40,38,"ile2")+P("M540 306H596Q606 306 606 324H528Q528 308 540 306Z","jel")
  +P("M452 306H474Q482 306 482 324H434Q434 308 452 306Z","jel")+P("M466 196Q454 236 458 288Q478 250 486 206Z","bo")+L("M462 172Q498 196 536 170","bl",12)+E(484,192,8,8,"gly")
  +P("M470 76Q524 70 540 116Q548 160 506 178Q470 188 440 172Q404 172 390 156Q380 138 396 124Q430 112 446 92Q456 78 470 76Z","jel")+P("M396 124Q428 116 446 122Q456 150 440 172Q404 172 390 156Q380 138 396 124Z","bo")+E(394,128,12,10,"nc")+L("M398 156Q420 162 440 152","mel2",4)+E(462,112,6.5,7.5,"nc")+E(464,109.5,2,2.2,"pl")+P("M500 84Q538 72 552 112Q562 160 536 176Q512 168 510 132Q508 104 500 84Z","ile2")),
 dy(v,f){let h="";
  /* food */
  h+=G(v.f,AT(140,lerp(250,286,mn_e(v.f)),0,[[-34,-20,17],[-10,-28,20],[18,-26,18],[38,-18,14],[2,-16,18]].map((a,i)=>E(a[0],a[1],a[2],a[2]*.8,i%2?"mu":"mu2")).join("")+P("M-64 -14H64Q58 34 34 38H-34Q-58 34 -64 -14Z","ve")+B(-64,-18,128,12,"su",6)));
  /* bell and sound */
  const sw=14*Math.sin(f*9.42+1.57)*v.r,by=lerp(-80,104,mn_e(v.b));
  h+=L(`M140 -10V${n1(by-60)}`,"ax",5)+AT(140,by-62,sw,`<g transform="translate(0 64)">${mn_bell}</g>`,1.15)+[0,1,2].map(i=>G(v.r*v.b*(1-i*.24),L(`M${n1(214+i*22)} ${n1(by-20-i*9)}Q${n1(230+i*25)} ${n1(by+8)} ${n1(214+i*22)} ${n1(by+36+i*9)}`,"te",6))).join("");
  /* saliva tube */
  h+=`<rect x="375" y="226" width="42" height="98" rx="12" fill="var(--p-pl)" opacity=".75"/>`;const lv=74*v.s;h+=G(v.s*3,B(380,318-lv,32,lv+1,"ox",Math.min(8,lv/2)))+[246,264,282,300].map(y=>L(`M380 ${y}h11`,"me2",2.6)).join("");
  for(let i=0;i<2;i++){const p=(f*1.5+i/2+.2)%1;h+=G(Math.min(1,p*6,(1-p)*6)*clamp(v.s*2),mn_drop(397,170+p*(146-lv),9*clamp(.35+v.s*.7)))}
  /* learned link */
  h+=G(v.t,AT(330,58,0,mn_bub(106,38)+P("M-32 4H32Q29 26 16 28H-16Q-29 26 -32 4Z","ve")+E(-14,0,10,8,"mu")+E(4,-4,12,9,"mu2")+E(20,1,8,6,"mu"),lerp(.6,1,mn_e(v.t))));
  /* extinction: the same bell again and again, less saliva each time */
  for(let i=0;i<5;i++){const k=clamp(v.x*2.6-i*.4);h+=G(k,AT(48+i*56,lerp(216,232,k),0,mn_bell,.5)+mn_drop(48+i*56,286,13*(1-i*.25)))}
  const a=near(f,0),b=near(f,1),c=near(f,2),d=near(f,3),e=near(f,4);
  return h+TL(140,222,"Food = UCS",a)+TL(282,196,"Saliva = UCR",a)+LL("M358 189L384 194",a)+TL(140,206,"Neutral bell",b)+TL(300,262,"No saliva",b)+TL(140,206,"Bell + food",c)+TL(140,206,"Bell = CS",d)+TL(286,222,"Saliva = CR",d)+LL("M352 214L384 200",d)+TL(160,346,"CR fades",e)}},
oper:{t:"الـ operant conditioning: أضف أو أزل؟",
 st:[["+ Reinforce","==Positive reinforcement==: أنهى الطفل واجبه فمدحناه وكافأناه. ==أضفنا شيئًا محبوبًا==، فيزيد السلوك.",{a:1,b:0,c:0,d:0,z:0}],["− Reinforce","==Negative reinforcement==: ربط الحزام فسكت صوت التنبيه. ==أزلنا شيئًا مزعجًا==، فيزيد السلوك.",{a:1,b:1,c:0,d:0,z:0}],["+ Punish","==Positive punishment==: أساء السلوك فأخذ واجبًا إضافيًا. ==أضفنا شيئًا مزعجًا==، فيقل السلوك.",{a:1,b:1,c:1,d:0,z:0}],["− Punish","==Negative punishment==: خالف القواعد فمُنع من الهاتف. ==أزلنا شيئًا محبوبًا==، فيقل السلوك.",{a:1,b:1,c:1,d:1,z:0}],["Compare","Positive = أضف، وnegative = أزل. Reinforcement ==يزيد== السلوك، وpunishment ==يقلله==.",{a:1,b:1,c:1,d:1,z:1}]],
 bg:once(()=>""),
 dy(v,f){let h="";const big="M-19 50V-4H-36L0 -48L36 -4H19V50Z";
  /* one cell: person and thing, plus or minus, and the behaviour arrow growing up or down */
  const tile=(x,y,z,i,k,plus,up,s)=>{const q=mn_e(k);
   return G(lerp(.34,1,Math.max(near(f,i),v.z)),B(x,y,300,160,z,22)+s(q)+AT(x+264,y+82,up?0:180,P(big,up?"ok":"hot",'opacity=".18"')+AT(0,50-50*q,0,P(big,up?"ok":"hot"),q),.92)
    +E(x+30,y+30,19,19,"ink")+L(plus?`M${x+20} ${y+30}h20M${x+30} ${y+20}v20`:`M${x+20} ${y+30}h20`,"bg",6))};
  const paper=(x,y,r,c="pap")=>AT(x,y,r,B(-24,-31,48,62,c,5)+L("M-14 -16H14M-14 -4H14M-14 8H6","pap2",4));
  h+=tile(10,42,"zg",0,v.a,1,1,q=>mn_bust(92,125,.84,{c:"su",m:lerp(-.2,1,q),v:2})+G(q,AT(182,lerp(30,122,q),lerp(-40,-8,q),P("M-46 -18L-24 0L-46 18ZM46 -18L24 0L46 18Z","ro")+E(0,0,27,23,"ro")+L("M-10 -16Q4 0 -8 17M8 -17Q20 0 9 17","pl",5),.86)));
  h+=tile(10,212,"zg",1,v.b,0,1,q=>mn_bust(92,295,.84,{c:"gry",m:lerp(-.9,.8,q),b:lerp(.8,0,q),x:DR("M-34 51L34 83","nc",11,q)})+AT(180,294,0,G(1-q,[0,1].map(i=>L(`M${30+i*14} ${-18-i*7}Q${42+i*16} 0 ${30+i*14} ${18+i*7}M${-30-i*14} ${-18-i*7}Q${-42-i*16} 0 ${-30-i*14} ${18+i*7}`,"hot",6)).join(""))+G(lerp(1,.4,q),P("M-25 21Q-20 15 -19 -4Q-17 -27 0 -28Q17 -27 19 -4Q20 15 25 21Z","hot")+E(0,27,7,6,"hot"))+DR("M-32 32L32 -34","ink",7,q)));
  h+=tile(330,42,"zr",2,v.c,1,0,q=>mn_bust(412,125,.84,{c:"te",m:lerp(.7,-1,q),b:lerp(0,.5,q)})+paper(504,158,0)+[0,1,2].map(i=>{const k=clamp(q*2.2-i*.5);return G(k,paper(504+[5,-4,3][i],lerp(20,142-i*16,mn_e(k)),[5,-5,4][i],"gly"))}).join(""));
  h+=tile(330,212,"zr",3,v.d,0,0,q=>mn_bust(412,295,.84,{c:"vi",m:lerp(.9,-1,q),b:lerp(0,.6,q),v:2})+G(lerp(1,.5,q),AT(lerp(492,524,q),lerp(316,262,q),lerp(-8,14,q),B(-19,-33,38,66,"nc",8)+B(-14,-25,28,46,"ox",3)+E(0,27,3,3,"me"),.95))+G(q,L("M478 344Q482 326 496 312M482 310L498 309L499 325","hot",6)));
  return h+T(160,30,"Reinforcement")+T(480,30,"Punishment")}},
mem:{t:"رحلة المعلومة بين الـ 3 memory stores",
 st:[["Sensory","كل ما نراه ونسمعه يدخل الـ ==sensory memory==، ويبقى ==ثواني قليلة أو أقل==.",{x:0,s:1,a:0,r:0,t:0,b:0}],["Attention","ما ==ننتبه إليه== فقط ينتقل إلى الـ ==short-term memory==. الباقي يختفي.",{x:1,s:.12,a:1,r:0,t:0,b:0}],["Rehearsal","يتسع لـ ==نحو 7 items== لمدة ==2–30 seconds==. التكرار يبقي المعلومة مدة أطول.",{x:1,s:.12,a:1,r:1,t:0,b:0}],["Storage","بالـ rehearsal والفهم تنتقل إلى الـ ==long-term memory==: سعة ==شبه غير محدودة== ومدة طويلة.",{x:2,s:.12,a:1,r:0,t:1,b:0}],["Retrieval","عند الحاجة ترجع المعلومة إلى الـ short-term memory: هذا هو الـ ==retrieval==.",{x:3,s:.12,a:1,r:0,t:1,b:1}]],
 bg:once(()=>{const R=seed(31),c=["su","ro","te","warm","vi","ok","hot"];let h=P("M76 52H172Q190 52 190 70V250Q190 268 172 268H76Q96 160 76 52Z","zb");
  /* long-term store: shelves full of items */
  h+=B(438,40,188,240,"ile2",14)+B(448,50,168,220,"bo2",8);for(let r=0;r<5;r++){h+=B(448,86+r*44,168,7,"ile2");for(let i=0,x=454;x<604;i++){const w=8+Math.round(R()*7),g=18+Math.round(R()*14);if(!(r===2&&x>512&&x<548))h+=B(x,86+r*44-g,w,g,c[Math.floor(R()*7)],2);x+=w+2}}
  return h}),
 dy(v,f){let h="";const R=seed(5);
  const sh=(i,x,y,r,o)=>G(o,i%3===0?E(x,y,r,r,["su","ro","te"][i%7%3]):i%3===1?B(x-r,y-r,2*r,2*r,["warm","vi","ok"][i%5%3],4):P(`M${n1(x)} ${n1(y-r*1.15)}L${n1(x+r*1.15)} ${n1(y+r*.85)}H${n1(x-r*1.15)}Z`,["hot","te","vi"][i%4%3]));
  /* eye and ear */
  h+=P("M10 108Q34 78 66 92Q74 98 78 108Q58 136 34 132Q20 128 10 108Z","pl")+E(42,108,15,15,"ve")+E(42,108,7,7,"nc")+L("M10 108Q34 78 66 92Q74 98 78 108","sk2",5)
   +P("M30 226Q28 184 54 182Q80 184 76 214Q72 232 60 240Q58 258 44 254Q32 248 30 226Z","sk")+L("M40 218Q40 194 56 194Q68 198 64 214Q60 224 52 226Q54 236 46 242","sk2",5);
  /* sights and sounds: many come in, most fade */
  for(let i=0;i<22;i++){const x=104+R()*70,y=70+R()*180,d=R();h+=sh(i,x,y,6.5+d*3,clamp(v.s*1.25-d*.25)*(x>120&&x<160&&y>140&&y<178?0:1))}
  /* short-term store: 7 places */
  const X=314,Y=160,S=[[0,0]];for(let i=0;i<6;i++)S.push([46*Math.cos(i*1.0472+.52),46*Math.sin(i*1.0472+.52)]);
  h+=E(X,Y,78,78,"zg");S.forEach((p,i)=>{h+=E(X+p[0],Y+p[1],19,19,"bg");if(i)h+=sh(i+2,X+p[0],Y+p[1],8.5,v.a*.9*clamp(1.2-v.t*.16*i))});
  /* rehearsal loop */
  h+=AT(X,Y,f*70,DR("M0 -92A92 92 0 1 1 -80 -46","ok",8,v.r)+G(v.r*2-1,L("M-98 -38L-80 -46L-77 -26","ok",8)));
  /* arrows between the stores */
  h+=G(1-v.r,mn_arr(196,160,226,160,v.a,"ax",7))+mn_arr(402,138,430,138,v.t,"ax",7)+mn_arr(430,184,402,184,v.b,"ro",7);
  /* the item we follow */
  const k=clamp(v.x,0,3),u=k<1?mn_e(k):k<2?mn_e(k-1):mn_e(k-2),x=k<1?lerp(140,X,u):k<2?lerp(X,530,u):lerp(530,X,u),y=Y+(k<1?-26*Math.sin(u*3.14):k<2?lerp(0,4,u)-34*Math.sin(u*3.14):lerp(4,0,u)+44*Math.sin(u*3.14)),st=r=>{let d="";for(let i=0;i<10;i++){const q=i*.6283-1.5708,z=i%2?r*.48:r;d+=(i?"L":"M")+n1(z*Math.cos(q))+" "+n1(z*Math.sin(q))}return d+"Z"};
  h+=E(x,y,21,21,"glow")+AT(x,y,0,P(st(15),"hot")+L(st(15),"hot",4));
  const a=near(f,0),b=near(f,1),c=near(f,2),d=near(f,3),e=near(f,4);
  return h+TL(133,306,"Sensory",a+b)+TL(133,336,"few seconds",a)+TL(210,36,"Attention",b)+LL("M210 48V140",b)+TL(X,306,"Short-term",b+c+e)+TL(X,336,"7 items, 2–30 s",c)+TL(X,40,"Rehearsal",c)+TL(532,306,"Long-term",d+e)+TL(532,336,"almost unlimited",d)+TL(390,30,"Storage",d)+LL("M412 42L416 120",d)+TL(390,362,"Retrieval",e)+LL("M402 340L414 202",e)}},
emo:{t:"ما الذي يأتي قبل الشعور؟",
 st:[["James–Lange","==الجسم أولًا==: مديرك يتصل فجأة، فيسرع قلبك وتتعرق، ثم تشعر بالقلق ==بسبب ذلك==.",{z:0}],["Facial feedback","==الوجه أولًا==: يصل إلى الدماغ feedback من عضلات الوجه فيغيّر الشعور. الابتسام يزيد الفرح.",{z:0}],["Appraisal","==التفسير أولًا==: \"أخطأتُ في شيء\" ← قلق. \"سيهنئني\" ← فرح. الموقف واحد والـ emotion مختلفة.",{z:0}],["Neuroscience","==Neural circuits== تقيّم الـ stimulus. الـ amygdala نشطة والضبط من الـ prefrontal أقل ← قلق.",{z:0}]],
 bg:once(()=>""),
 dy(v,f){let h="";const R=72,X=[96,320,544];
  /* each picture lights up in its turn: first, second, third */
  const on=i=>clamp((.64-Math.abs(f-i))/.28),lit=(i,c)=>mn_e((1-Math.abs(f-i)/.5)*3.6-c*1.2);
  const card=(i,c,y,z,s)=>{const o=on(i),l=lit(i,c);return G(o*lerp(.5,1,l),AT(X[c],y,0,E(0,0,60,60,z)+s,lerp(1.04,1.2,l)))};
  const no=(i,c,y)=>{const x=X[c]-54,d=["M-4 -4L1 -8V8","M-5 -4Q-4 -8 0 -8Q6 -7 5 -2Q3 2 -5 8H6","M-5 -8H5L-1 -1Q6 -1 5 4Q3 9 -5 7"][c];return G(on(i)*lit(i,c),E(x,y-52,17,17,"ink")+AT(x,y-52,0,L(d,"bg",3.8)))};
  const ar=(i,c,y1,y2)=>{const a=Math.atan2(y2-y1,224),q=R+9;return G(on(i),mn_arr(X[c]+q*Math.cos(a),y1+q*Math.sin(a),X[c+1]-q*Math.cos(a),y2-q*Math.sin(a),lit(i,c+.6)))};
  const phone=AT(0,0,-10,B(-20,-36,40,72,"nc",9)+B(-15,-28,30,50,"ox",4)+E(0,-8,7,8,"pl")+P("M-12 14Q-12 2 0 2Q12 2 12 14Z","pl")+E(0,29,3.4,3.4,"me"))+L("M32 -20Q40 0 32 20M-32 -20Q-40 0 -32 20","te",5);
  const heart=P("M-4 32Q-42 6 -36 -14Q-26 -32 -4 -14Q18 -32 28 -14Q34 6 -4 32Z","bl")+L("M-32 1H-15L-9 -13L-1 14L5 1H24","pl",4.5)+L("M-44 -24Q-52 -2 -40 18","bl2",4)+mn_drop(38,-18,6)+mn_drop(44,6,7)+mn_drop(34,28,5);
  const feel=j=>AT(0,-12,0,P("M-46 60Q-44 40 -18 36Q0 46 18 36Q44 40 46 60Q24 72 0 72Q-24 72 -46 60Z",j?"ok":"gry")+P("M-9 22H9V39Q0 47 -9 39Z","sk2")+mn_head(j?{m:1,v:2}:{m:-1,b:1,v:2}),.94)+(j?L("M-50 -22L-40 -18M50 -22L40 -18M-42 -42L-34 -34M42 -42L34 -34","warm",5):L("M30 -44q8 -10 14 0t-12 8t2 -16t16 10","ax",3.5));
  const brain=(amy)=>P("M-6 20Q-4 40 2 50H16Q14 34 20 20Z","br2")+AT(0,-6,0,P("M-52 2Q-56 -32 -20 -38Q2 -52 26 -38Q54 -32 52 -2Q56 22 32 28Q12 38 -8 28Q-38 34 -46 18Q-52 12 -52 2Z","br")+L("M-38 -4q12 -14 24 -3t24 -6M-40 14q14 -9 26 1t26 -4M-10 -32q2 10 11 11","br2",4)
   +(amy?P("M26 -38Q54 -32 52 -2Q52 6 48 12Q34 2 30 -14Q22 -26 26 -38Z","su",'opacity=".4"')+E(8,16,15,11,"glow")+E(8,16,10,7,"hot"):""));
  const mouth=E(0,0,50,50,"sk")+E(-27,-4,11,8,"pl2")+E(27,-4,11,8,"pl2")+P("M-25 8Q0 20 25 8Q18 36 0 36Q-18 36 -25 8Z","scb")+P("M-20 11Q0 20 20 11Q17 20 0 22Q-17 20 -20 11Z","pl")+L("M-4 -14Q0 -9 4 -14","sk2",4)+L("M-31 4L-40 -14M-45 -4L-40 -15L-30 -10M31 4L40 -14M45 -4L40 -15L30 -10","su",5);
  const bub=s=>AT(2,-2,0,mn_bub(-44,48),.84)+s;
  const bad=bub(P("M2 -28L26 14H-22Z","warm")+L("M2 -28L26 14H-22Z","warm",6)+L("M2 -13V1M2 10V10.5","nc",6)),good=bub(P("M-10 2L-16 28L-4 22L2 32L8 22L20 28L14 2Z","su")+E(2,-6,20,20,"warm")+E(2,-6,13,13,"gly"));
  h+=ar(0,0,180,180)+ar(0,1,180,180)+card(0,0,180,"zg",phone)+card(0,1,180,"zr",heart)+card(0,2,180,"zb",feel(0))+no(0,0,180)+no(0,1,180)+no(0,2,180);
  h+=ar(1,0,180,180)+ar(1,1,180,180)+card(1,0,180,"zr",mouth)+card(1,1,180,"ice",brain(0))+card(1,2,180,"zg",feel(1))+no(1,0,180)+no(1,1,180)+no(1,2,180);
  h+=ar(2,0,184,86)+ar(2,0,184,282)+ar(2,1,86,86)+ar(2,1,282,282)+card(2,0,184,"zg",phone)+card(2,1,86,"ice",bad)+card(2,1,282,"ice",good)+card(2,2,86,"zb",feel(0))+card(2,2,282,"zg",feel(1))+no(2,0,184)+no(2,1,86)+no(2,1,282)+no(2,2,86)+no(2,2,282);
  h+=ar(3,0,180,180)+ar(3,1,180,180)+card(3,0,180,"zg",phone)+card(3,1,180,"ice",brain(1))+card(3,2,180,"zb",feel(0))+no(3,0,180)+no(3,1,180)+no(3,2,180);
  [["Stimulus","Body","Feeling"],["Face","Brain","Feeling"],["Stimulus","Meaning","Emotion"],["Stimulus","Brain circuit","Emotion"]].forEach((a,i)=>a.forEach((s,c)=>h+=TL(X[c],i===2?(c?192:288):284,s,near(f,i))));
  return h}},
yd:{t:"الـ Yerkes–Dodson principle: كم arousal تحتاج؟",
 st:[["Low","==Low arousal==: ملل وتعب وانتباه ضعيف، فالأداء ضعيف.",{x:.1,m:.5,h:.5,k:0}],["Moderate","==Moderate arousal==: أفضل أداء. القلق الخفيف قبل الامتحان يدعم الـ concentration.",{x:.5,m:.5,h:.5,k:0}],["Excessive","==Excessive arousal==: القلق الشديد يضعف attention وworking memory وdecision-making.",{x:.9,m:.5,h:.5,k:0}],["Hard or easy","المهمة الصعبة تحتاج إلى ==arousal أقل== من المهمة السهلة. (إضافة من خارج السلايدات)",{x:.68,m:.68,h:.3,k:1}]],
 bg:once(()=>""),
 dy(v,f){let h="";const X=t=>78+t*516,Y=(t,m,a=1)=>310-172*a*Math.exp(-Math.pow((t-m)/.235,2)),cv=(m,a)=>{const p=[];for(let i=0;i<=26;i++)p.push([X(i/26),Y(i/26,m,a)]);return sm(p)};
  h+=G(1-v.k,B(78,66,168,250,"zb",14)+B(250,66,172,250,"zg",14)+B(426,66,168,250,"zr",14));
  const x=X(v.x),y=Y(v.x,v.m),main=cv(v.m,1),hard=cv(v.h,.86),c=C("su","ok",v.k);
  h+=PC(main+"V316H78Z",c,'opacity=".14"')+G(v.k,P(hard+"V316H78Z","vi",'opacity=".14"')+L(hard,"vi",8));
  /* how good the performance is, read on the left axis */
  h+=G(1-v.k*1.6,L(`M${n1(x)} ${n1(y)}H82`,"su",4,'stroke-dasharray="1 11"'));
  h+=L("M74 318V60M74 318H606","ax",5)+L("M64 72L74 58L84 72M594 308L608 318L594 328","ax",5)+G(1-v.k*1.6,L(`M74 314V${n1(y)}`,"su",13));
  /* the best point of each task, down to the axis */
  h+=G(v.k,L(`M${n1(X(v.m))} ${n1(Y(v.m,v.m))}V310`,"ok",4,'stroke-dasharray="1 11"')+L(`M${n1(X(v.h))} ${n1(Y(v.h,v.h,.86))}V310`,"vi",4,'stroke-dasharray="1 11"')+E(X(v.m),318,9,9,"ok")+E(X(v.h),318,9,9,"vi"));
  h+=LC(main,c,8);
  /* the student above the point on the curve */
  const who=(x,y,z,c2)=>{const lo=clamp(-z*1.15),hi=clamp(z*1.15);return EC(x,y,11,11,c2)+AT(x,y-54,0,`<path d="M-12 32L0 46L12 32Z" fill="${c2}"/>`+EC(0,0,38,38,c2)+E(0,0,33,33,"bg")+AT(0,3,0,mn_head({e:1-lo*.95,m:1-1.6*Math.max(lo*.8,hi),b:hi,o:clamp(hi*1.4-.5),v:2}),.8)
   +G(lo*1.6-.5,L("M44 -34H56L44 -20H56M62 -56H78L62 -38H78","ax",4.5))+G(hi*1.6-.5,mn_drop(-46,-16,6)+mn_drop(47,-16,6)+mn_drop(40,-36,5)))};
  h+=G(v.k,who(X(v.h),Y(v.h,v.h,.86),0,"var(--p-vi)"))+who(x,y,(v.x-v.m)/.4,c);
  const b=near(f,3);
  return h+T(20,40,"Performance","start")+T(606,358,"Arousal","end")+TL(336,38,"Optimum",near(f,1))+TL(X(.3),64,"Hard task",b)+TL(X(.68),38,"Easy task",b)}},
gest:{t:"النقاط نفسها، و6 طرق لتجميعها",
 st:[["Figure–ground","نفصل الـ ==figure== عن الـ ==ground==: نرى حرفًا أسود على صفحة بيضاء.",{z:0}],["Proximity","==القريب== من بعضه مجموعة. النقاط كلها متشابهة، لكننا نرى 3 مجموعات.",{z:0}],["Similarity","المسافات متساوية، لكننا نجمع ==المتشابه==: نرى صفوفًا بلونين.",{z:0}],["Closure","الدائرة ==مقطوعة==، لكننا نكمل الناقص ونراها دائرة واحدة.",{z:0}],["Good continuation","نتبع ==المسار الأملس==: نرى خطين يتقاطعان، لا 4 قطع منفصلة.",{z:0}],["Common fate","النقاط التي ==تتحرك معًا== تبدو مجموعة واحدة، مثل سرب طيور.",{z:0}]],
 bg:once(()=>""),
 dy(v,f){const D=mn_gest(),i=Math.min(4,Math.floor(clamp(f,0,5))),t=clamp(f-i),see=j=>mn_e(1-Math.abs(f-j)*2.4);let h="";
  /* the white page */
  h+=G(mn_e(1-f*1.7),B(128,16,384,348,"pap2",12)+B(122,10,384,348,"pap",12));
  /* what the eye makes of the dots */
  h+=G(see(1),[0,1,2].map(j=>B(40+j*198,82,164,216,"zg",40)).join(""))
   +G(see(3),`<circle cx="320" cy="190" r="134" fill="var(--p-zg)" stroke="var(--p-ok)" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>`)+G(see(4),L(D.l1+D.l2,"zg",44));
  const mv=i===4?mn_e((t-.55)/.45):0,tt=mn_e(i===4?t/.6:t);
  for(let n=0;n<60;n++){const a=D.p[i][n],b=D.p[i+1][n],k=D.fl[n]*mv,x=lerp(a[0],b[0],tt)+k*27,y=lerp(a[1],b[1],tt)-k*26,r=lerp(D.r[i],D.r[i+1],tt);
   if(k>.03)h+=L(`M${n1(x-40*k)} ${n1(y+38*k)}L${n1(x)} ${n1(y)}`,"su",8,'opacity=".32"');
   h+=EC(x,y,r,r,i===0?C("nc","su",t):i===1&&D.row[n]?C("su","hot",t):i===2&&D.row[n]?C("hot","su",t):"var(--p-su)")}
  const q=[0,1,2,3,4,5].map(j=>near(f,j));
  return h+TL(548,120,"Ground",q[0])+G(q[0],L("M544 132L470 176","hot",4))+TL(78,120,"Figure",q[0])+G(q[0],L("M92 132L236 206","hot",4))+TL(320,338,"3 groups",q[1])+TL(320,367,"Rows, by color",q[2])+TL(320,198,"One circle",q[3])+TL(320,352,"Two lines",q[4])+TL(320,367,"One flock",q[5])}},
piag:{t:"كيف يفكر الطفل في كل مرحلة؟",
 st:[["0–2 years","==Sensorimotor==: الـ toy تحت الغطاء، والطفل يعرف أنها ==ما زالت موجودة==: object permanence.",{g:0,c:1,w:0,p:0,k:0}],["2–7: before","==Preoperational==: كوبان متساويان. يقول الطفل: الكمية نفسها.",{g:1,c:0,w:1,p:0,k:0}],["2–7: after","نقلنا الماء إلى كوب طويل ضيق. يحكم الطفل ==بالشكل== فيقول: ==أكثر==! لا توجد conservation بعد.",{g:1,c:0,w:1,p:1,k:0}],["7–11 years","==Concrete operational==: ==الكمية نفسها==، لأنه يستطيع أن يعيد الماء في ذهنه (reversibility). هذه الـ conservation.",{g:2,c:0,w:1,p:1,k:0}],["12+ years","==Formal operational==: أي سائلين يعطيان اللون الأزرق؟ يضع ==خطة منظمة==: كل الاحتمالات، ثم يختبرها واحدًا واحدًا.",{g:3,c:0,w:0,p:1,k:1}]],
 bg:once(()=>""),
 dy(v,f){let h="";const TY=306,a0=near(f,0),a1=near(f,1),a2=near(f,2),a3=near(f,3),a4=near(f,4);
  /* the child grows */
  const k=lerp(1.02,1.36,v.g/3),cy=TY-88*k,baby=clamp(1-v.g*1.6);
  h+=mn_bust(556,cy,k,{c:"te",v:5,m:.8})+G(baby,AT(556,cy,0,L("M-6 -29Q0 -42 8 -31","hair",5),k))+G(1-baby,AT(556,cy,0,P("M-28 0Q-34 -36 0 -36Q34 -36 28 0Q24 -14 14 -19Q-6 -14 -20 -20Q-25 -12 -28 0Z","hair"),k));
  h+=B(-10,TY,660,90,"ile2")+B(-10,TY,660,12,"ile");
  /* toy under a cloth */
  const toy=(x,y,s)=>AT(x,y,0,E(0,0,34,34,"hot")+P("M-34 0A34 34 0 0 1 34 0Q0 14 -34 0Z","gly")+E(0,0,8,8,"pl"),s);
  h+=G(v.c,toy(190,TY-36,1)+P("M110 306Q128 296 140 262Q152 222 190 220Q228 222 240 262Q252 296 272 306Q256 314 240 306Q222 314 206 306Q190 314 172 306Q156 314 140 306Q126 314 110 306Z","vi",'opacity=".86"')+L("M164 246Q154 276 158 298M214 244Q226 272 222 298M190 240V296","pl",3.5,'opacity=".4"'));
  /* what the child thinks: a bubble that is filled at the end */
  h+=AT(440,74,0,mn_bub(70,62,"ice"),1.28);
  /* the glasses: the water is 92 x 64 in the wide glass and 46 x 128 in the tall one */
  const q=clamp((v.p-.35)/.3),up=mn_e(v.p/.32)*(1-mn_e((v.p-.7)/.3));
  const glass=(x,y,r,w,H,lv,o=1)=>AT(x,y,r,G(.7,P(`M${-w/2-5} ${-H}H${w/2+5}V-8Q${w/2+5} 0 ${w/2-3} 0H${-w/2+3}Q${-w/2-5} 0 ${-w/2-5} -8Z`,"pl"))+(lv>.5?G(o,B(-w/2,-5-lv,w,lv,"ox",Math.min(6,lv/2))+(lv>6?B(-w/2,-5-lv,w,5,"ice",2.5):"")):"")+L(`M${-w/2-5} ${-H}V-8Q${-w/2-5} 0 ${-w/2+3} 0H${w/2-3}Q${w/2+5} 0 ${w/2+5} -8V${-H}`,"me2",4));
  let s=glass(74,TY,0,92,112,64)+glass(332,TY,0,46,176,128*q);
  if(up>.5&&q>0&&q<1)s+=L(`M328 ${n1(TY-190)}V${n1(TY-8-128*q)}`,"ox",8);
  s+=glass(lerp(206,262,up),lerp(TY,TY-150,up),74*up,92,112,64*(1-q));
  h+=G(v.w,s);
  /* the child of 2 to 7 looks at the height; the older child pours back in the mind */
  h+=G(a2,L(`M34 ${TY-69}H276`,"hot",4,'stroke-dasharray="1 11"')+mn_arr(282,TY-69,282,TY-130,1,"hot",7));
  h+=G(a3,`<rect x="160" y="${TY-69}" width="92" height="64" rx="6" fill="var(--p-ox)" opacity=".4"/>`)+G(a3,L("M324 116Q236 100 214 166M200 150L213 168L231 156","ok",7));
  /* four clear liquids and the plan to test every pair */
  const fl=(x,c)=>AT(x,TY,0,P("M-11 -96H11V-58L34 -10Q36 0 26 0H-26Q-36 0 -34 -10L-11 -58Z","pl",'opacity=".75"')+P("M-22 -34H22L33 -11Q35 -3 26 -3H-26Q-35 -3 -33 -11Z",c)+L("M-11 -96V-58L-34 -10Q-36 0 -26 0H26Q36 0 34 -10L11 -58V-96M-16 -96H16","me2",4));
  h+=G(v.k,[0,1,2,3].map(i=>fl(66+i*86,"ice")).join(""));
  h+=G(a0,toy(440,74,.9));
  const pr=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],cl=["gry","warm","ro","ok"];
  h+=G(a4,pr.map((p,i)=>{const x=398+(i%3)*42,y=54+(i/3|0)*40,hit=i===4;return (hit?E(x,y,22,18,"su"):"")+E(x-8,y,7.5,7.5,cl[p[0]])+E(x+8,y,7.5,7.5,cl[p[1]])}).join("")+[0,1,2,3].map(i=>E(66+i*86,TY-18,8,8,cl[i])).join(""));
  return h+TL(440,82,"Same",Math.max(a1,a3))+TL(440,82,"More!",a2)+TL(190,200,"Hidden toy",a0)+TL(186,92,"Pour it back",a3)+TL(194,180,"Test every pair",a4)}},
hypn:{t:"ليلة كاملة من النوم",
 st:[["N1","بداية النوم: 5–10 min فقط. الموجة ==theta== صغيرة.",{t:.1}],["N2","نحو ==50%== من النوم. العلامتان: ==sleep spindles== وموجة كبيرة واحدة اسمها ==K-complex==.",{t:.35}],["N3","النوم العميق: ==delta== كبيرة وبطيئة. أكثره في ==أول الليل==.",{t:.85}],["First REM","بعد نحو ==90 min==، ونمر بـ N2 أولًا. الموجات سريعة وصغيرة كأن الدماغ مستيقظ. أول REM ==قصير==.",{t:1.45}],["Last REM","4–5 دورات في الليلة. الـ N3 يختفي، والـ REM ==يطول نحو الصباح==.",{t:7.1}]],
 bg:once(()=>""),
 dy(v,f,cid){const H=mn_hyp(),X=t=>84+(t+.2)*69,t=clamp(v.t,-.2,7.5);let h="";
  /* five cycles of 90 minutes */
  h+=[0,1,2,3,4].map(i=>B(X(i*1.5),30,69*1.5,190,i%2?"zb":"ice",0).replace("/>",` opacity="${i%2?.9:.6}"/>`)).join("");
  const net=H.n3.map(a=>B(X(a[0]),H.y[4],69*(a[1]-a[0]),26,"su",3)).join("")+L(H.d,"ax",5)+H.rem.map(a=>L(`M${n1(X(a[0]))} ${H.y[1]}H${n1(X(a[1]))}`,"ro",13)).join("").replace(/linecap="round"/g,'linecap="butt"');
  h+=G(.3,net)+`<clipPath id="${cid}"><rect x="0" y="0" width="${n1(X(t))}" height="240"/></clipPath><g clip-path="url(#${cid})">${net}</g>`;
  /* now */
  let c=H.s.findIndex(a=>t<a[1]);if(c<0)c=H.s.length-1;const sg=H.s[c],y=H.y[sg[2]];
  h+=L(`M${n1(X(t))} 30V238`,"hot",3,'stroke-dasharray="1 9"')+E(X(t),y,12,12,"hot")+E(X(t),y,5,5,"pl");
  /* the brain waves of this moment: the stage before fades out near the border */
  h+=B(14,242,612,128,"zb",18)+P(`M${n1(X(t)-11)} 243L${n1(X(t))} 230L${n1(X(t)+11)} 243Z`,"zb");
  const mix=[0,0,0,0,0],e=.025,pv=H.s[c-1],nx=H.s[c+1];mix[sg[2]]=1;
  if(pv&&t-sg[0]<e){const k=.5+.5*(t-sg[0])/e;mix[sg[2]]=k;mix[pv[2]]+=1-k}else if(nx&&sg[1]-t<e){const k=.5+.5*(sg[1]-t)/e;mix[sg[2]]=k;mix[nx[2]]+=1-k}
  const of=((t+1)*1500)%600;
  h+=`<clipPath id="${cid}b"><rect x="26" y="242" width="588" height="128"/></clipPath><g clip-path="url(#${cid}b)">`+mix.map((k,i)=>G(k,`<g transform="translate(${n1(26-of)} 323)">${L(H.w[i],["ax","ro","te","vi","su"][i],3.4)}</g>`)).join("")+"</g>";
  const q=[0,1,2,3,4].map(i=>near(f,i));
  ["Wake","REM","N1","N2","N3"].forEach((s,i)=>h+=G(i===sg[2]?1:.5,T(70,H.y[i]+8,s,"end")));
  return h+TL(320,267,"Small theta waves",q[0])+TL(150,267,"Spindle",q[1])+TL(468,267,"K-complex",q[1])+TL(320,267,"Large slow delta",q[2])+TL(320,267,"Fast and small",q[3]+q[4])+G(q[3],L(`M${X(0)} 24V16H${X(1.5)}V24`,"ink",3))+TL(X(1.5)+12,28,"90 min",q[3],"start")+TL(540,62,"Longest REM",q[4])}},
});
