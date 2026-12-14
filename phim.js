'use strict';
/* Làm phim hoạt hình 2D: vẽ bằng canvas, giọng đọc từ bộ đọc V3 của web. */
const $=id=>document.getElementById(id);
const cv=$('cv'),mainC=cv.getContext('2d');let c=mainC;
const W=1280,H=720,SR=48000,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)};
const INK='#4a2c22';
c.lineCap='round';c.lineJoin='round';

/* ---------- nét vẽ cơ bản ---------- */
function fill(f,line=3.2,a=1){c.globalAlpha=a;c.fillStyle=f;c.fill();if(line){c.strokeStyle=INK;c.lineWidth=line;c.stroke()}c.globalAlpha=1}
function ell(x,y,rx,ry,f,line=3.2,a=1,rot=0){c.beginPath();c.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),rot,0,2*PI);fill(f,line,a)}
function rr(x,y,w,h,r,f,line=3.2,a=1){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();fill(f,line,a)}
function path(p){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const q=p[i];if(q.length===2)c.lineTo(q[0],q[1]);else c.bezierCurveTo(...q)}}
function poly(p,f,line=3.2){path(p);c.closePath();fill(f,line)}
function stroke(p,color,w){path(p);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function limb(p,color,w){stroke(p,INK,w+6);stroke(p,color,w)}
function text(s,x,y,size,color){c.font=`bold ${size}px system-ui,sans-serif`;c.textAlign='center';c.fillStyle=color;c.fillText(s,x,y)}

/* ---------- đồ vật ---------- */
function paper(x,y,s=1,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);rr(-32,-42,64,84,5,'#fff');
  for(const yy of [8,20,32])stroke([[-22,yy],[22,yy]],'#9ab0c8',3);text('10',0,-6,34,'#e0262e');stroke([[-20,2],[22,-2]],'#e0262e',3);c.restore()}
function car(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);
  poly([[-130,-30],[-128,-75],[-70,-82],[-40,-122],[45,-122],[78,-80],[128,-72],[132,-30]],'#e23b3b',4);
  poly([[-52,-82],[-33,-112],[0,-112],[0,-82]],'#bfe6f7');poly([[10,-82],[10,-112],[40,-112],[62,-82]],'#bfe6f7');
  ell(122,-58,9,9,'#ffe27a');ell(-122,-58,7,9,'#ff8c42');
  for(const wx of [-78,80]){ell(wx,-28,30,30,'#2b2b30',4);ell(wx,-28,13,13,'#d8d8e0')}c.restore()}

const FACE={},FACES={'':'Tự nhiên'};
for(const row of `vui|Vui vẻ||up|grin|
hip|Cười híp mắt|happy|up|grin|blush
laugh|Cười lớn|happy|up|big|
happytears|Cười ra nước mắt|squeeze|up|big|tears
love|Yêu thích|heart|up|grin|blush,hearts
proud|Tự hào|happy|up|smile|stars
smug|Đắc ý|half|one|smirk|
wink|Nháy mắt|wink|up|grin|
tease|Lè lưỡi|wink|up|tongue|
pout|Chu môi||flat|pout|
kiss|Hôn gió|closed|up|kiss|hearts
shy|Ngượng ngùng|half|sad|smile|blush
ashamed|Xấu hổ|squeeze|sad|wavy|blush,sweat
calm|Bình thản|closed|flat|smile|
serious|Nghiêm túc||flat|flat|
sad|Buồn||sad|frown|
letdown|Thất vọng|half|sad|flat|shadow
cry|Khóc|closed|sad|frown|tears
wail|Khóc oà|squeeze|sad|big|bigtears
moved|Xúc động|happy|sad|smile|tears
sulk|Hờn dỗi|half|angry|pout|blush
annoy|Bực bội|half|angry|flat|
angry|Tức giận||angry|frown|vein
furious|Nổi điên|wide|angry|teeth|vein,red
surprise|Ngạc nhiên|wide|up|o|
shock|Sốc|wide|up|O|shadow
scared|Sợ hãi|wide|sad|wavy|sweat,shadow
panic|Hoảng hốt|wide|up|big|sweat
worry|Lo lắng||sad|wavy|sweat
doubt|Nghi ngờ|half|one|flat|
ponder|Suy tư|up|one|smirk|
confused|Bối rối||one|wavy|question
dizzy|Chóng mặt|spiral|sad|wavy|
pain|Đau đớn|squeeze|sad|teeth|sweat
tired|Mệt mỏi|half|sad|o|sweat
nap|Buồn ngủ|closed|flat|o|zzz
bored|Chán nản|half|flat|flat|
disgust|Ghê tởm|half|angry|wavy|shadow
hungry|Thèm ăn|happy|up|tongue|drool
scorn|Khinh khỉnh|half|one|frown|`.split('\n')){const [k,n,eye,brow,mouth,x]=row.split('|');FACE[k]={eye,brow,mouth,x:x?x.split(','):[]};FACES[k]=n}

/* ---------- người ---------- */
const SPEC={
 b:{kind:'trai',style:'boy',face:'bau',eyes:'to',nose:'nho',mouth:'vua',brow:'cong',top:'scarf',leg:112,torso:88,R:68,hs:.74,neck:20,nw:30,sw:38,hw:19,arm:[39,36],lw:24,aw:20,skin:'#ffd2ac',shirt:'#fbfbf5',pants:'#34508f',shoe:'#e8583f',hair:'#2b1a15'},
 m:{kind:'nu',style:'long',top:'dress',face:'vline',eyes:'tron',nose:'nho',mouth:'nho',brow:'manh',dress:true,leg:180,torso:118,R:70,hs:.72,neck:30,nw:28,sw:42,hw:19,arm:[57,54],lw:26,aw:21,skin:'#ffd2ac',shirt:'#ffc94d',pants:'#ffd2ac',shoe:'#d9455f',hair:'#3a2019'},
 d:{kind:'nam',style:'dad',face:'vuong',eyes:'nho',nose:'cao',mouth:'rong',brow:'dam',top:'collar',leg:196,torso:130,R:72,hs:.73,neck:28,nw:40,sw:56,hw:26,arm:[65,60],lw:40,aw:28,skin:'#f8c89e',shirt:'#4d9fe0',pants:'#34496b',shoe:'#6b3f28',hair:'#2b1a15'}};
/* BASE0 giữ dáng cũ cho nhân vật tự tạo; gia đình thì vẽ theo mô tả riêng: bố mẹ cao bằng nhau, bé 2 tuổi */
const BASE0={b:{...SPEC.b},m:{...SPEC.m},d:{...SPEC.d}};
Object.assign(SPEC.b,{real:true,style:'chaomao',top:'overall',leg:74,torso:70,R:68,hs:.82,neck:12,nw:28,sw:37,hw:18,arm:[31,28],lw:27,aw:21,shirt:'#ffd45c',pants:'#3f6fc4',hair:'#221613'});
Object.assign(SPEC.m,{real:true,style:'layer',top:'chic',leg:197,torso:122,hair:'#e3b04b',shirt:'#e8657f',bottom:'#2f3550',shoe:'#c8324f'});
Object.assign(SPEC.d,{real:true,face:'tron',style:'sidepart',glasses:true,leg:184,torso:128,sw:52,lw:37,aw:27,hair:'#17100e',shirt:'#5b7fa6',pants:'#2f3b52',shoe:'#f1f1ee',shoeStyle:'sneaker'});
/* mắt người: tròng trắng hình hạnh nhân, tròng đen có chiều sâu, mí trên; bé thì tròn và sáng hơn */
function humanEye(x,y,er,p,s,half){
  const k=s.kind==='trai',rx=er*(k?1.22:1.3),ry=er*(k?1.16:.86)*(half?.55:1),lx=cl(p.look,-1,1)*rx*.3+sin((p.t||0)*.9)**15*rx*.14;
  const shape=()=>{path([[x-rx,y+1],[x-rx*.55,y-ry*1.25,x+rx*.55,y-ry*1.25,x+rx,y-1],[x+rx*.5,y+ry*1.1,x-rx*.5,y+ry*1.15,x-rx,y+1]]);c.closePath()};
  shape();fill('#fffaf4',0);c.save();shape();c.clip();
  const r=k?ry*.9:ry*1.02;ell(x+lx,y,r,r,'#3a2013',0);ell(x+lx,y+r*.3,r*.68,r*.55,k?'#8a4f22':'#6b3c1c',0);ell(x+lx,y,r*.48,r*.5,'#120806',0);
  ell(x+lx-r*.34,y-r*.36,r*.3,r*.3,'#fff',0);ell(x+lx+r*.32,y+r*.34,r*.14,r*.14,'#fff',0,.9);c.restore();
  stroke([[x-rx-1,y+1],[x-rx*.55,y-ry*1.25,x+rx*.55,y-ry*1.25,x+rx+1,y-1]],'#2b1712',s.dress?4.2:3.2);
  stroke([[x+rx*.8,y+ry*.45],[x+rx*.3,y+ry*.95,x-rx*.3,y+ry,x-rx*.8,y+ry*.5]],'#9a6048',1.6);
}
/* bàn tay có ngón: open (xoè), relax (buông), fist (nắm), point (chỉ) */
function hand(E,W,r,type,side,skin){
  const th=Math.atan2(-(W[0]-E[0]),W[1]-E[1]),t=-side*(cos(th)>=0?1:-1),fw=r*.46;
  c.save();c.translate(W[0],W[1]);c.rotate(th);
  const fg=[],add=(x0,y0,ang,len,w=fw)=>fg.push([[[x0,y0],[x0+sin(ang)*len,y0+cos(ang)*len]],w]);
  if(type==='open'){[-.42,-.14,.14,.42].forEach((a,i)=>add((i-1.5)*r*.36,r*.9,a,r*(i===0||i===3?.85:1.05)));add(t*r*.55,r*.35,t*1.15,r*.85,fw*1.1)}
  else if(type==='relax'){[-1.5,-.5,.5,1.5].forEach(i=>add(i*r*.36,r*.9,i*.04,r*(Math.abs(i)>1?.55:.7)));add(t*r*.6,r*.4,t*.55,r*.7,fw*1.1)}
  else if(type==='point'){add(t*r*.3,r*.9,0,r*1.45,fw*1.05)}
  for(const [q,w] of fg)stroke(q,INK,w+5);
  ell(0,r*.65,r*(type==='fist'||type==='point'?.95:.8),r*.88,skin,2.8);
  for(const [q,w] of fg)stroke(q,skin,w);
  if(type==='fist'||type==='point'){for(const i of (type==='point'?[-t*.05,-t*.45]:[-.45,0,.45]))stroke([[i*r,r*1.05],[i*r,r*1.45]],INK,2.2);
    stroke([[t*r*.85,r*.35],[t*r*.2,r*1.0]],INK,fw+4);stroke([[t*r*.85,r*.35],[t*r*.2,r*1.0]],skin,fw)}
  c.restore();
}
function handType(act,side){
  const R=side===1;
  if(['cheer','surprise','jump','dance','clap','gym','hug','laugh'].includes(act))return 'open';
  if(R&&['wave','explain','heart'].includes(act))return 'open';
  if(R&&['point','gift','shush'].includes(act))return 'point';
  if(['angry','run','kick','hip'].includes(act)||(R&&['cook','eat','phone'].includes(act)))return 'fist';
  return 'relax';
}
/* giày, giày thể thao, dép */
function foot(x,y,side,s){
  const w=s.lw*.95,h=s.lw*.62,kind=s.shoeStyle||'leather';
  if(kind==='sandal'){
    rr(x-w,y+h*.15,w*2,h*.8,h*.4,s.shoe);
    ell(x,y-h*.05,w*.78,h*.7,s.skin,2.6);
    for(let k=0;k<5;k++){const q=side*(2-k);ell(x+q*w*.31,y+h*.38-Math.abs(k-2)*.6,w*(k===4?.2:.16),h*.26,s.skin,2)}
    stroke([[x-w*.7,y-h*.2],[x,y+h*.25],[x+w*.7,y-h*.2]],s.shoe,5.5);return;
  }
  path([[x-w,y+h*.55],[x-w*1.05,y-h*.9,x-w*.35,y-h*.85,x,y-h*.85],[x+w*.35,y-h*.85,x+w*1.05,y-h*.9,x+w,y+h*.55],[x+w*.6,y+h*.85,x-w*.6,y+h*.85,x-w,y+h*.55]]);c.closePath();fill(s.shoe);
  if(kind==='sneaker'){rr(x-w*1.02,y+h*.35,w*2.04,h*.55,h*.25,'#fff',2.6);
    for(const k of [-.55,-.15])stroke([[x-w*.32,y+h*k],[x+w*.32,y+h*k]],'#fff',3.2)}
  else{stroke([[x-w*.92,y+h*.52],[x+w*.92,y+h*.52]],'#00000066',4);ell(x-w*.35,y-h*.35,w*.24,h*.14,'#fff',0,.45)}
}
/* đoạn tay, chân thon dần: P = các khớp, D = bề ngang tại từng khớp, o = viền */
function tube(P,D,color,o=0){
  c.fillStyle=color;
  P.forEach((A,i)=>{const ra=D[i]/2+o;c.beginPath();c.arc(A[0],A[1],ra,0,2*PI);c.fill();const B=P[i+1];if(!B)return;
    const rb=D[i+1]/2+o,l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/l,ny=(B[0]-A[0])/l;
    c.beginPath();c.moveTo(A[0]+nx*ra,A[1]+ny*ra);c.lineTo(B[0]+nx*rb,B[1]+ny*rb);c.lineTo(B[0]-nx*rb,B[1]-ny*rb);c.lineTo(A[0]-nx*ra,A[1]-ny*ra);c.fill()});
}
function person(who,x,gy,p,scale){
  const s=SPEC[who];c.save();c.translate(x,gy);ell(0,2,s.sw*1.7*scale,11*scale,'#000',0,.16);
  c.scale(scale,scale);c.translate(0,-p.dy);if(!p.walk)c.scale(1,1+.006*sin((p.t||0)*2.3+s.R));const bob=abs(sin(p.ph))*7*p.walk;c.translate(0,-bob);c.rotate(p.lean);
  const hip=-s.leg,sh=hip-s.torso;
  [-1,1].forEach((side,k)=>{const lift=Math.max(0,sin(p.ph+k*PI))*24*p.walk,hx=side*s.hw,fx=hx+sin(p.ph+k*PI)*10*p.walk+(side===1?p.kick*44:0),fy=-8-lift+bob-(side===1?p.kick*34:0);
    const K=[hx+side*lift*.6+(fx-hx)*.5,(hip+fy)/2-lift*.35],A=[hx,hip],B=[fx,fy];
    const bare=s.pants===s.skin,C=[K[0]+(B[0]-K[0])*.3+side*(bare?2:0),K[1]+(B[1]-K[1])*.3],LG=[A,K,C,B],LD=(bare?[1.04,.72,.84,.5]:[1.04,.86,.86,.7]).map(v=>v*s.lw);
    tube(LG,LD,INK,3);tube(LG,LD,s.pants);
    stroke([[K[0]-s.lw*.22,K[1]],[K[0],K[1]+4],[K[0]+s.lw*.22,K[1]]],'#00000038',2.5);
    foot(fx+side*5,fy+3,side,s)});
  if(s.kind==='trai'&&!['dress','skirt','shorts'].includes(s.top))rr(-36,hip-18,72,34,10,s.pants);
  if(p.bag)rr(-s.sw-10,sh+8,(s.sw+10)*2,s.torso*.82,22,'#2f9e8f');
  const R=s.R,hy=-R*.94,ny=sh-4,sw=s.sw;
  const hny=ny-s.neck,HR=R*s.hs,headT=()=>{c.translate(0,hny);c.rotate(p.tilt);c.scale(s.hs,s.hs)};
  if(s.style==='long'){c.save();headT();path([[-R*1.12,hy-R*.1],[-R*1.2,hy-R*1.45,R*1.2,hy-R*1.45,R*1.12,hy-R*.1],[R*1.05,hy+R*.5,R*1.4,hy+R*1.1,R*.95,hy+R*1.3],[R*.5,hy+R*1.35,R*.55,hy+R*.8,R*.4,hy+R*.6],[-R*.4,hy+R*.6],[-R*.55,hy+R*.8,-R*.5,hy+R*1.35,-R*.95,hy+R*1.3],[-R*1.4,hy+R*1.1,-R*1.05,hy+R*.5,-R*1.12,hy-R*.1]]);c.closePath();fill(s.hair);c.restore()}
  if(s.style==='bob'){c.save();headT();rr(-R*1.2,hy-R*1.1,R*2.4,R*1.9,R*.8,s.hair);c.restore()}
  if(s.style==='layer'){c.save();headT();const w=sin((p.t||0)*2.1)*R*.04+sin(p.ph)*R*.08*p.walk;
    path([[-R*1.08,hy-R*.2],[-R*1.2,hy-R*1.5,R*1.2,hy-R*1.5,R*1.08,hy-R*.2],[R*1.22,hy+R*.3,R*1.02,hy+R*.6,R*1.4+w,hy+R*.82],[R*1.12,hy+R*.86],[R*1.24,hy+R*1.15,R*1.2,hy+R*1.3,R*1.46+w,hy+R*1.5],[R*.95,hy+R*1.52,R*.62,hy+R*1.3,R*.55,hy+R*.8],
      [-R*.55,hy+R*.8],[-R*.62,hy+R*1.3,-R*.95,hy+R*1.52,-R*1.46+w,hy+R*1.5],[-R*1.2,hy+R*1.3,-R*1.24,hy+R*1.15,-R*1.12,hy+R*.86],[-R*1.4+w,hy+R*.82],[-R*1.02,hy+R*.6,-R*1.22,hy+R*.3,-R*1.08,hy-R*.2]]);c.closePath();fill(s.hair);
    for(const side of [-1,1]){stroke([[side*R*1.02,hy+R*.2],[side*R*1.14,hy+R*.5,side*R*1.1,hy+R*.66,side*R*1.26,hy+R*.78]],'#fff0b8',3);stroke([[side*R*.8,hy+R*.82],[side*R*.95,hy+R*1.15,side*R*1.02,hy+R*1.3,side*R*1.24,hy+R*1.42]],'#b9822f',3)}
    c.restore()}
  if(s.style==='pig'){c.save();headT();for(const side of [-1,1]){ell(side*R*1.28,hy+R*.45,R*.3,R*.55,s.hair,3.2,1,-side*.3);ell(side*R*1.08,hy,R*.13,R*.13,'#ff5f7e')}c.restore()}
  if(s.style==='bun'){c.save();headT();ell(0,hy-R*1.28,R*.48,R*.4,s.hair);c.restore()}
  if(s.style==='twobun'){c.save();headT();for(const side of [-1,1])ell(side*R*.85,hy-R*1.02,R*.36,R*.34,s.hair);c.restore()}
  if(s.style==='pony'){c.save();headT();path([[R*.55,hy-R*.95],[R*1.9,hy-R*1.3,R*1.95,hy+R*.2,R*1.42,hy+R*1.05],[R*1.45,hy+R*.2,R*1.15,hy-R*.2,R*.8,hy-R*.3]]);c.closePath();fill(s.hair);ell(R*.93,hy-R*.82,R*.14,R*.14,'#ff5f7e');c.restore()}
  if(s.style==='braid'){c.save();headT();for(const side of [-1,1]){for(let k=0;k<5;k++)ell(side*R*(1.08+k*.03),hy+R*(.3+k*.3),R*(.24-k*.018),R*.2,s.hair,3,1,side*(k%2?.5:-.5));ell(side*R*1.22,hy+R*1.76,R*.11,R*.11,'#ff5f7e')}c.restore()}
  if(s.style==='wavy'){c.save();headT();ell(0,hy-R*.2,R*1.2,R*1.1,s.hair);for(const side of [-1,1])for(let k=0;k<4;k++)ell(side*R*(1.02+(k%2)*.2),hy+R*(.1+k*.38),R*.36,R*.3,s.hair,2.5);c.restore()}
  if(s.style==='afro'){c.save();headT();ell(0,hy-R*.3,R*1.55,R*1.45,s.hair);for(let k=0;k<12;k++){const a=PI*(.85+k*.118);ell(R*1.5*cos(a),hy-R*.3+R*1.4*sin(a),R*.27,R*.27,s.hair,2.5)}c.restore()}
  if(s.style==='curly'){c.save();headT();for(let k=0;k<9;k++){const a=PI*(.9+k*.15);ell(R*1.06*cos(a),hy+R*1.06*sin(a),R*.33,R*.33,s.hair,2.8)}c.restore()}
  rr(-s.nw/2,sh-s.neck-16,s.nw,s.neck+30,8,s.skin);
  const K=s.torso/126,T=s.torso,top=s.top,bottom=s.bottom||s.pants;
  const wa=s.dress?.72:kid(who)||s.kind==='trai'?.9:.8;
  const body=(f,low=hip+4)=>poly([[-sw,sh+8],[-sw*.5,sh-8,sw*.5,sh-8,sw,sh+8],[sw*.98,sh+T*.34,sw*wa,sh+T*.48,sw*wa,sh+T*.66],[sw*wa,sh+T*.8,sw*.93,low-T*.1,sw*.93,low],[sw*.3,low+10,-sw*.3,low+10,-sw*.93,low],[-sw*.93,low-T*.1,-sw*wa,sh+T*.8,-sw*wa,sh+T*.66],[-sw*wa,sh+T*.48,-sw*.98,sh+T*.34,-sw,sh+8]],f);
  const collar=(f='#eaf6ff')=>{poly([[-24,sh-4],[0,sh+22],[-10,sh+30],[-32,sh+6]],f);poly([[24,sh-4],[0,sh+22],[10,sh+30],[32,sh+6]],f)};
  const buttons=(x=0,f='#fff')=>{for(const k of [.36,.58,.8])ell(x,sh+T*k,4.5,4.5,f,2)};
  const belt=(f,buckle)=>{rr(-sw*.92,hip-12,sw*1.84,14,4,f);rr(-10,hip-15,20,20,4,buckle,2.5)};
  if(top==='dress'){
    poly([[-sw+4,sh+6],[-sw*.5,sh-6,sw*.5,sh-6,sw-4,sh+6],[sw*.8,sh+70*K],[sw*1.55,hip+55*K],[sw*.6,hip+72*K,-sw*.6,hip+72*K,-sw*1.55,hip+55*K],[-sw*.8,sh+70*K]],s.shirt);
    stroke([[-sw*.8,sh+72*K],[-20,sh+86*K,20,sh+86*K,sw*.8,sh+72*K]],'#ffffff99',9);
  }else if(top==='chic'){
    body('#fffaf2',sh+T*.8);
    for(const side of [-1,1]){poly([[side*sw,sh+8],[side*sw*.5,sh-7],[side*19,sh-4],[side*8,sh+T*.62],[side*sw*.3,sh+T*.96],[side*sw*.98,sh+T*.94],[side*sw*wa,sh+T*.62],[side*sw*.96,sh+T*.3]],s.shirt);
      poly([[side*19,sh-4],[side*31,sh+T*.22],[side*22,sh+T*.25],[side*11,sh+T*.5]],'#f58ba0',2.5)}
    ell(-9,sh+T*.66,4.5,4.5,'#ffd34d',2);stroke([[-15,sh+2],[-9,sh+26,9,sh+26,15,sh+2]],'#d9a520',2.6);ell(0,sh+21,4,4,'#ffd34d',1.5);
    poly([[-sw*.8,sh+T*.82],[sw*.8,sh+T*.82],[sw*1.12,hip+s.leg*.4],[sw*.4,hip+s.leg*.44,-sw*.4,hip+s.leg*.44,-sw*1.12,hip+s.leg*.4]],bottom);
    rr(-sw*.82,sh+T*.8,sw*1.64,11,4,'#c99a3c',2.5);stroke([[sw*.18,sh+T*.9],[sw*.3,hip+s.leg*.4]],'#ffffff33',3);
  }else if(top==='skirt'){
    body(s.shirt,sh+T*.8);collar('#fff');buttons();
    poly([[-sw*.82,sh+T*.76],[sw*.82,sh+T*.76],[sw*1.4,hip+s.leg*.34],[sw*.5,hip+s.leg*.42,-sw*.5,hip+s.leg*.42,-sw*1.4,hip+s.leg*.34]],bottom);
    for(const d of [-.45,0,.45])stroke([[sw*d*.7,sh+T*.82],[sw*d*1.5,hip+s.leg*.34]],'#00000033',4);
  }else if(top==='aodai'){
    const low=hip+s.leg*.72;
    poly([[-sw*.95,sh+10],[-sw*.5,sh-8,sw*.5,sh-8,sw*.95,sh+10],[sw*.68,sh+T*.6],[sw*1.12,low],[sw*.4,low+12,-sw*.4,low+12,-sw*1.12,low],[-sw*.68,sh+T*.6]],s.shirt);
    for(const side of [-1,1])stroke([[side*sw*.72,sh+T*.68],[side*sw*.86,low]],'#00000033',4);
    rr(-18,sh-16,36,16,6,s.shirt);stroke([[0,sh],[sw*.55,sh+T*.22]],'#ffffffbb',3);
    for(const [dx,dy] of [[-.3,.5],[.2,.72],[-.1,.96],[.34,1.14],[-.35,1.22]])for(let k=0;k<5;k++){const a=k*1.2566;ell(sw*dx+6*cos(a),sh+T*dy+6*sin(a),4,4,'#ffffffdd',0)}
  }else if(top==='suit'){
    body(s.shirt);poly([[-22,sh-6],[22,sh-6],[0,sh+T*.5]],'#fff',2.5);
    poly([[-7,sh+2],[7,sh+2],[11,sh+T*.34],[0,sh+T*.46],[-11,sh+T*.34]],'#d8383f',2.5);
    for(const side of [-1,1])poly([[side*22,sh-6],[side*34,sh+T*.2],[side*22,sh+T*.22],[side*3,sh+T*.52]],s.shirt);
    buttons(0,'#22222a');
  }else if(top==='hoodie'){
    body(s.shirt);path([[-30,sh-2],[-26,sh+30,26,sh+30,30,sh-2]]);c.strokeStyle=INK;c.lineWidth=12;c.stroke();c.strokeStyle=s.shirt;c.lineWidth=7;c.stroke();
    for(const side of [-1,1]){stroke([[side*9,sh+20],[side*11,sh+T*.46]],'#fff',4);ell(side*11,sh+T*.48,4,4,'#fff',2)}
    poly([[-sw*.55,sh+T*.62],[sw*.55,sh+T*.62],[sw*.72,sh+T*.9],[-sw*.72,sh+T*.9]],'#00000022',2.5);
  }else if(top==='overall'){
    body(s.shirt);poly([[-sw*.62,sh+T*.34],[sw*.62,sh+T*.34],[sw*.66,sh+T*.66],[sw*.92,sh+T*.66],[sw*.9,hip+6],[-sw*.9,hip+6],[-sw*.92,sh+T*.66],[-sw*.66,sh+T*.66]],bottom);
    for(const side of [-1,1]){stroke([[side*sw*.55,sh+T*.36],[side*sw*.62,sh+2]],bottom,10);ell(side*sw*.48,sh+T*.4,5,5,'#ffd34d',2)}
    rr(-18,sh+T*.5,36,24,5,'#00000022',2.5);
  }else if(top==='pyjama'){
    body(s.shirt);for(const d of [-.6,-.2,.2,.6])stroke([[sw*d,sh+2],[sw*d,hip+6]],'#ffffffaa',6);collar(s.shirt);buttons();
  }else if(top==='blouse'){
    body('#ffffff',hip+s.leg*.38);stroke([[0,sh+T*.2],[0,hip+s.leg*.36]],'#c8d2dc',3);
    poly([[-18,sh-6],[18,sh-6],[0,sh+T*.22]],'#8fd0e8',2.5);stroke([[-24,sh],[-30,sh+T*.5,6,sh+T*.62,14,sh+T*.42]],'#3d4a5c',4.5);ell(15,sh+T*.4,8,8,'#b9c4d0',2.5);
    rr(sw*.34,sh+T*.34,20,24,4,'#fff',2.5);stroke([[sw*.34+10,sh+T*.34+5],[sw*.34+10,sh+T*.34+19]],'#e0262e',4);stroke([[sw*.34+3,sh+T*.34+12],[sw*.34+17,sh+T*.34+12]],'#e0262e',4);
  }else if(top==='soldier'){
    body(s.shirt);collar(s.shirt);buttons(0,'#e8d27a');for(const side of [-1,1]){rr(side*sw*.52-12,sh+T*.28,24,22,4,'#00000022',2.5);rr(side*sw*.72-11,sh+4,22,11,3,'#d8383f',2)}belt('#5a4327','#e8d27a');
  }else if(top==='baba'){
    body(s.shirt,hip+22);stroke([[-20,sh-4],[0,sh+T*.22,0,sh+T*.22,20,sh-4]],'#00000055',5);stroke([[0,sh+T*.18],[0,hip+24]],'#00000044',3);buttons(0,'#f4ead2');for(const side of [-1,1])rr(side*sw*.5-13,sh+T*.72,26,24,4,'#00000022',2.5);
  }else if(top==='sport'){
    body(s.shirt);for(const side of [-1,1])stroke([[side*sw*.7,sh+10],[side*sw*.62,sh+T*.66],[side*sw*.7,hip+4]],'#fff',8);stroke([[0,sh+6],[0,hip+6]],'#ffffffcc',4);rr(-18,sh-14,36,14,6,s.shirt);
  }else if(top==='chef'){
    body('#ffffff');for(const side of [-1,1])for(const k of [.3,.52,.74])ell(side*16,sh+T*k,4.5,4.5,'#44505c',0);poly([[-18,sh-6],[18,sh-6],[0,sh+T*.2]],'#d8383f',2.5);belt('#d8383f','#fff');
  }else{
    body(s.shirt);
    if(top==='collar'){if(s.kind==='nam')belt('#5a4327','#e8d27a');collar();for(const k of [50,80,110])ell(0,sh+k*K*1.09,4.5,4.5,'#fff',2)}
    else if(top==='tee'||top==='shorts'){stroke([[-20,sh-4],[0,sh+14,0,sh+14,20,sh-4]],'#fff',7);stroke([[-sw*.82,sh+46*K*1.3],[sw*.82,sh+46*K*1.3]],'#ffffffcc',11)}
    else poly([[-22,sh-2],[0,sh+14],[22,sh-2],[8,sh+22],[14,sh+48],[0,sh+36],[-14,sh+48],[-8,sh+22]],'#e0262e',2.5);
    if(top==='shorts')poly([[-sw*.92,hip-8],[sw*.92,hip-8],[s.hw+s.lw*.9,hip+s.leg*.36],[s.hw-s.lw*.8,hip+s.leg*.36],[0,hip+14],[-s.hw+s.lw*.8,hip+s.leg*.36],[-s.hw-s.lw*.9,hip+s.leg*.36]],bottom);
  }
  if(who==='d'){stroke([[-17,sh-1],[-7,sh+T*.34,0,sh+T*.4,0,sh+T*.44]],'#1f8a70',4.5);stroke([[17,sh-1],[7,sh+T*.34,0,sh+T*.4,0,sh+T*.44]],'#1f8a70',4.5);
    rr(-14,sh+T*.43,28,35,4,'#fff',2.5);rr(-14,sh+T*.43,28,10,3,'#1f8a70',0);text('IT',0,sh+T*.43+28,15,'#24324a')}
  if(p.apron){poly([[-24,sh+24],[24,sh+24],[30,sh+76],[52,hip+40],[-52,hip+40],[-30,sh+76]],'#f6f0e4');
    stroke([[-24,sh+24],[-12,sh-2]],'#e8785e',5);stroke([[24,sh+24],[12,sh-2]],'#e8785e',5);for(const [dx,dy] of [[-20,110],[16,86],[8,140],[-8,60]])ell(dx,sh+dy,5,5,'#e8785e',0)}
  if(p.bag)for(const side of [-1,1])stroke([[side*26,sh],[side*30,sh+60]],'#237a6e',8);
  /* đầu */
  c.save();headT();const lk=p.look*R*.13;
  for(const side of [-1,1])ell(side*R*.99+lk*.3,hy+R*.06,R*.16,R*.22,s.skin);
  if(s.face==='vuong'){rr(-R*1.02,hy-R*1.02,R*2.04,R*2.1,R*.6,s.skin)}
  else if(s.face==='vline'){path([[-R,hy],[-R,hy-R*1.38,R,hy-R*1.38,R,hy],[R*.98,hy+R*.62,R*.34,hy+R*1.14,0,hy+R*1.16],[-R*.34,hy+R*1.14,-R*.98,hy+R*.62,-R,hy]]);c.closePath();fill(s.skin)}
  else if(who==='b'){path([[-R,hy-R*.1],[-R,hy-R*1.34,R,hy-R*1.34,R,hy-R*.1],[R*1.02,hy+R*.2,R*1.22,hy+R*.34,R*1.14,hy+R*.6],[R*1.04,hy+R*.92,R*.5,hy+R*1.06,0,hy+R*1.06],[-R*.5,hy+R*1.06,-R*1.04,hy+R*.92,-R*1.14,hy+R*.6],[-R*1.22,hy+R*.34,-R*1.02,hy+R*.2,-R,hy-R*.1]]);c.closePath();fill(s.skin)}
  else{const [fx,fy]={bau:[1.09,1],dai:[.91,1.17]}[s.face]||[1,1.04];ell(0,hy+R*(fy-1.04),R*fx,R*fy,s.skin)}
  const front={chaomao:'chaomao',layer:'layer',sidepart:'sidepart',dad:'dad',boy:'boy',spiky:'spiky',side:'side',slick:'slick',bowl:'bowl',mohawk:'mohawk',curly:'curly',afro:'curly',short:'short'}[s.style]||'mom';
  if(s.style!=='bald'){
  if(front==='chaomao')path([[-R*.98,hy-R*.1],[-R*1.1,hy-R*.95,-R*.62,hy-R*1.14,-R*.3,hy-R*1.14],[-R*.36,hy-R*1.34,-R*.3,hy-R*1.5,-R*.16,hy-R*1.56],[-R*.12,hy-R*1.42],[-R*.04,hy-R*1.72,R*.14,hy-R*1.86,R*.42,hy-R*1.9],[R*.28,hy-R*1.72,R*.3,hy-R*1.6,R*.34,hy-R*1.52],[R*.44,hy-R*1.58],[R*.5,hy-R*1.4,R*.46,hy-R*1.24,R*.34,hy-R*1.14],[R*.7,hy-R*1.1,R*1.08,hy-R*.9,R*.98,hy-R*.1],[R*.86,hy-R*.48],[R*.6,hy-R*.72,R*.3,hy-R*.62,R*.12,hy-R*.56],[R*.06,hy-R*.7],[-R*.2,hy-R*.54,-R*.62,hy-R*.72,-R*.86,hy-R*.48],[-R*.98,hy-R*.1]]);
  else if(front==='sidepart')path([[-R*1.03,hy+R*.04],[-R*1.2,hy-R*.8,-R*.95,hy-R*1.22,-R*.52,hy-R*1.2],[-R*.36,hy-R*1.14],[-R*.1,hy-R*1.56,R*.95,hy-R*1.52,R*1.1,hy-R*.8],[R*1.12,hy-R*.5,R*1.06,hy-R*.2,R*1.01,hy+R*.04],[R*.9,hy-R*.42],[R*.74,hy-R*.6],[R*.3,hy-R*.48,-R*.14,hy-R*.6,-R*.42,hy-R*.98],[-R*.5,hy-R*.7,-R*.72,hy-R*.58,-R*.9,hy-R*.46],[-R*1.03,hy+R*.04]]);
  else if(front==='layer')path([[-R*1.04,hy+R*.62],[-R*1.3,hy-R*.9,-R*.7,hy-R*1.36,-R*.2,hy-R*1.28],[R*.5,hy-R*1.46,R*1.34,hy-R*.95,R*1.04,hy+R*.62],[R*.99,hy+R*.2],[R*.82,hy+R*.02],[R*.93,hy-R*.14],[R*.8,hy-R*.52,R*.3,hy-R*.62,-R*.16,hy-R*1.0],[-R*.28,hy-R*.62,-R*.56,hy-R*.46,-R*.86,hy-R*.36],[-R*.8,hy-R*.16],[-R*.98,hy-R*.02],[-R*.9,hy+R*.24],[-R*1.04,hy+R*.62]]);
  else if(front==='spiky')path([[-R*1.02,hy],[-R*1.3,hy-R*.75],[-R*.98,hy-R*.8],[-R*1.02,hy-R*1.38],[-R*.55,hy-R*1.12],[-R*.3,hy-R*1.66],[0,hy-R*1.2],[R*.36,hy-R*1.68],[R*.55,hy-R*1.14],[R*1.04,hy-R*1.36],[R*.98,hy-R*.8],[R*1.3,hy-R*.72],[R*1.02,hy],[R*.82,hy-R*.56],[R*.4,hy-R*.72],[0,hy-R*.56],[-R*.44,hy-R*.72],[-R*.86,hy-R*.52],[-R*1.02,hy]]);
  else if(front==='side')path([[-R*1.02,hy+R*.08],[-R*1.25,hy-R,-R*.6,hy-R*1.32,-R*.35,hy-R*1.14],[R*.1,hy-R*1.48,R*1.3,hy-R*1.15,R*1.03,hy+R*.08],[R*.92,hy-R*.36],[R*.6,hy-R*.56,0,hy-R*.44,-R*.44,hy-R*.92],[-R*.56,hy-R*.58,-R*.82,hy-R*.44,-R*.93,hy-R*.3],[-R*1.02,hy+R*.08]]);
  else if(front==='slick')path([[-R,hy-R*.1],[-R*1.18,hy-R*1.05,-R*.6,hy-R*1.55,R*.1,hy-R*1.48],[R*.8,hy-R*1.45,R*1.16,hy-R*.95,R,hy-R*.1],[R*.92,hy-R*.5,R*.6,hy-R*.82,0,hy-R*.8],[-R*.6,hy-R*.82,-R*.92,hy-R*.5,-R,hy-R*.1]]);
  else if(front==='bowl')path([[-R*1.14,hy+R*.14],[-R*1.3,hy-R*1.55,R*1.3,hy-R*1.55,R*1.14,hy+R*.14],[R*.9,hy+R*.14],[R*.9,hy-R*.36],[R*.3,hy-R*.5,-R*.3,hy-R*.5,-R*.9,hy-R*.36],[-R*.9,hy+R*.14],[-R*1.14,hy+R*.14]]);
  else if(front==='mohawk')path([[-R*.34,hy-R*.9],[-R*.46,hy-R*1.5],[-R*.14,hy-R*1.38],[-R*.06,hy-R*1.82],[R*.12,hy-R*1.42],[R*.44,hy-R*1.56],[R*.34,hy-R*.9],[R*.1,hy-R*.8,-R*.1,hy-R*.8,-R*.34,hy-R*.9]]);
  else if(front==='curly')path([[-R,hy-R*.2],[-R*1.1,hy-R*1.3,R*1.1,hy-R*1.3,R,hy-R*.2],[R*.75,hy-R*.62],[R*.35,hy-R*.48,R*.3,hy-R*.8,0,hy-R*.66],[-R*.3,hy-R*.8,-R*.35,hy-R*.48,-R*.75,hy-R*.62],[-R,hy-R*.2]]);
  else if(front==='short')path([[-R*1.03,hy+R*.3],[-R*1.25,hy-R*.95,-R*.5,hy-R*1.34,R*.1,hy-R*1.22],[R,hy-R*1.3,R*1.25,hy-R*.5,R*1.04,hy+R*.3],[R*.88,hy-R*.2],[R*.4,hy-R*.72,-R*.3,hy-R*.3,-R*.9,hy-R*.34],[-R*1.03,hy+R*.3]]);
  else if(front==='dad')path([[-R*1.02,hy+R*.02],[-R*1.2,hy-R*.95,-R*.4,hy-R*1.35,R*.25,hy-R*1.22],[R*.9,hy-R*1.25,R*1.18,hy-R*.6,R,hy+R*.02],[R*.92,hy-R*.3,R*.86,hy-R*.5,R*.7,hy-R*.62],[R*.25,hy-R*.44,-R*.3,hy-R*.48,-R*.6,hy-R*.66],[-R*.86,hy-R*.45,-R*.93,hy-R*.25,-R*1.02,hy+R*.02]]);
  else if(front==='mom')path([[-R,hy+R*.05],[-R*1.2,hy-R*.9,-R*.55,hy-R*1.25,R*.1,hy-R*1.2],[R*.9,hy-R*1.25,R*1.2,hy-R*.6,R,hy+R*.05],[R*.93,hy-R*.35,R*.75,hy-R*.6,R*.42,hy-R*.82],[R*.05,hy-R*.45,-R*.55,hy-R*.33,-R*.92,hy-R*.38],[-R*.96,hy-R*.2,-R*.98,hy-R*.1,-R,hy+R*.05]]);
  else path([[-R*1.01,hy-R*.05],[-R*1.2,hy-R,-R*.5,hy-R*1.28,0,hy-R*1.2],[R*.7,hy-R*1.28,R*1.2,hy-R*.8,R,hy-R*.05],[R*.8,hy-R*.55],[R*.55,hy-R*.36],[R*.34,hy-R*.62],[R*.06,hy-R*.4],[-R*.2,hy-R*.62],[-R*.45,hy-R*.38],[-R*.62,hy-R*.6],[-R*.82,hy-R*.4],[-R*1.01,hy-R*.05]]);
  c.closePath();fill(s.hair);}
  if(s.style==='chaomao'){stroke([[-R*.14,hy-R*1.14],[-R*.14,hy-R*1.4,R*.02,hy-R*1.62,R*.24,hy-R*1.74]],'#6a4a3a',3);stroke([[R*.08,hy-R*1.12],[R*.1,hy-R*1.28,R*.2,hy-R*1.4,R*.34,hy-R*1.46]],'#6a4a3a',3)}
  if(s.style==='sidepart'){stroke([[-R*.42,hy-R*1.0],[-R*.46,hy-R*1.08,-R*.44,hy-R*1.14,-R*.38,hy-R*1.18]],s.skin,4);stroke([[-R*.2,hy-R*1.14],[R*.2,hy-R*1.36,R*.7,hy-R*1.22,R*.94,hy-R*.8]],'#5b4a45',3);stroke([[-R*.24,hy-R*.96],[R*.15,hy-R*1.1,R*.55,hy-R*.98,R*.82,hy-R*.72]],'#5b4a45',2.5)}
  if(s.style==='layer'){stroke([[-R*.3,hy-R*1.16],[-R*.7,hy-R*1.05,-R*.96,hy-R*.6,-R*.98,hy-R*.2]],'#fff0b8',3.5);stroke([[R*.02,hy-R*1.14],[R*.45,hy-R*1.12,R*.86,hy-R*.82,R*.98,hy-R*.3]],'#fff0b8',3.5)}
  if(s.style==='curly'||s.style==='afro')for(let k=0;k<6;k++)ell(R*(-.72+k*.29),hy-R*(.88+(k%2)*.1),R*.2,R*.19,s.hair,2.2);
  if(s.style==='boy'){path([[-6,hy-R*1.17],[0,hy-R*1.55,R*.2,hy-R*1.58,R*.38,hy-R*1.52],[R*.16,hy-R*1.45,R*.12,hy-R*1.3,R*.18,hy-R*1.16]]);c.closePath();fill(s.hair)}
  if(who==='m')for(const side of [-1,1]){const x0=side*R*1.0+lk*.3,dd=sin((p.t||0)*3+side)*2;stroke([[x0,hy+R*.24],[x0+dd,hy+R*.4]],'#d9a520',2.5);ell(x0+dd,hy+R*.46,6,6,'#ffd34d',2)}
  const F=FACE[p.face]||{eye:'',brow:'',mouth:'',x:[]},has=k=>F.x.includes(k);
  if(has('red'))ell(0,hy+R*.1,R*.9,R*.9,'#ff3b30',0,.22);
  if(has('shadow'))for(let k=-3;k<=3;k++)stroke([[k*R*.17,hy-R*.62],[k*R*.17,hy-R*(.34+abs(k)*.02)]],'#5f6f9f',4);
  const ey=hy+R*.02,gap=R*.41,er=R*(s.R<70&&s.kind!=='nu'?.18:.15);
  for(const side of [-1,1]){const x_=lk+side*gap;
    const eye=F.eye==='wink'?(side>0?'happy':''):F.eye;
    if(eye==='closed')stroke([[x_-er,ey],[x_-er*.4,ey+er*.6,x_+er*.4,ey+er*.6,x_+er,ey]],'#2b1712',5);
    else if(eye==='happy')stroke([[x_-er,ey+4],[x_-er*.5,ey-er,x_+er*.5,ey-er,x_+er,ey+4]],'#2b1712',5.5);
    else if(eye==='squeeze')stroke([[x_+side*er,ey-er*.8],[x_-side*er*.7,ey],[x_+side*er,ey+er*.8]],'#2b1712',5.5);
    else if(eye==='heart')text('♥',x_,ey+er*1.1,er*3.4,'#ff3b5c');
    else if(eye==='wide'){ell(x_,ey,er*1.3,er*1.45,'#fff',3);ell(x_+p.look*2,ey,er*.45,er*.45,'#2b1712',0)}
    else if(eye==='up'){ell(x_,ey,er*1.15,er*1.25,'#fff',3);ell(x_+er*.35,ey-er*.55,er*.55,er*.55,'#2b1712',0)}
    else if(eye==='half'&&!s.real){c.beginPath();c.ellipse(x_,ey,er*1.05,er*1.15,0,0,PI);c.fillStyle='#2b1712';c.fill();stroke([[x_-er*1.35,ey],[x_+er*1.35,ey]],'#2b1712',4.5)}
    else if(eye==='spiral'){c.beginPath();for(let k=0;k<44;k++){const a=k*.38+p.t*5,r=er*1.45*k/44;c[k?'lineTo':'moveTo'](x_+r*cos(a),ey+r*sin(a))}c.strokeStyle='#2b1712';c.lineWidth=3;c.stroke()}
    else if(p.happy&&!F.eye)stroke([[x_-er,ey+4],[x_-er*.5,ey-er,x_+er*.5,ey-er,x_+er,ey+4]],'#2b1712',5.5);
    else if(p.blink)stroke([[x_-er,ey],[x_-er*.4,ey+er*.6,x_+er*.4,ey+er*.6,x_+er,ey]],'#2b1712',5);
    else if(s.real)humanEye(x_,ey,er,p,s,eye==='half');
    else{const [ex,ez]={to:[1.3,1.42],nho:[.74,.82],mimot:[1.05,.55],xech:[1.12,.74]}[s.eyes]||[1,1.18],tilt=s.eyes==='xech'?-side*.38:0;
      ell(x_,ey,er*ex,er*ez,'#2b1712',0,1,tilt);const g=Math.min(ex,ez);ell(x_-er*.3+p.look*2,ey-er*ez*.38,er*.36*g,er*.36*g,'#fff',0);ell(x_+er*.35,ey+er*ez*.38,er*.17*g,er*.17*g,'#fff',0);
      if(s.eyes==='mimot')stroke([[x_-er*1.25,ey-er*.55],[x_-er*.4,ey-er*.95,x_+er*.4,ey-er*.95,x_+er*1.25,ey-er*.55]],'#2b1712',3.5)}
    if(s.dress&&!p.happy&&(!F.eye||F.eye==='half'))stroke([[x_+side*er*.8,ey-er*.8],[x_+side*er*1.6,ey-er*1.4]],'#2b1712',4);
    const by=ey-er*(F.brow==='up'?2.3:F.brow==='one'&&side>0?2.6:1.85),slant=(F.brow==='angry'?1:F.brow==='sad'?-1:0)*er*.7;
    if(slant)stroke([[x_-side*er,by+slant],[x_+side*er,by-slant]],s.hair,s.brow==='dam'?9:5);else if(F.brow==='flat')stroke([[x_-er*1.1,by],[x_+er*1.1,by]],s.hair,s.brow==='dam'?9:5);else{const [arc,thick]={dam:[.55,9],ngang:[0,6],manh:[.75,3]}[s.brow]||[.6,4.5];stroke([[x_-er*1.1,by],[x_-er*.4,by-er*arc,x_+er*.4,by-er*arc,x_+er*1.1,by]],s.hair,thick)}}
  const nx=lk*1.4;
  if(s.nose==='cao')stroke([[nx+2,hy+R*.04],[nx+4,hy+R*.18,nx+13,hy+R*.3,nx+9,hy+R*.36],[nx+5,hy+R*.4,nx,hy+R*.38,nx-5,hy+R*.36]],'#b96f4f',3.5);
  else if(s.nose==='to'){ell(nx,hy+R*.3,R*.16,R*.11,'#eea57f',0);stroke([[nx-R*.16,hy+R*.3],[nx-R*.14,hy+R*.44,nx+R*.14,hy+R*.44,nx+R*.16,hy+R*.3]],'#b96f4f',3.5)}
  else if(s.nose==='hech'){stroke([[nx-8,hy+R*.33],[nx-3,hy+R*.24,nx+3,hy+R*.24,nx+8,hy+R*.33]],'#c97f5c',3.5);for(const d of [-1,1])ell(nx+d*4,hy+R*.35,2.4,2,'#b96f4f',0)}
  else stroke([[nx-6,hy+R*.28],[nx-2,hy+R*.36,nx+2,hy+R*.36,nx+6,hy+R*.28]],'#c97f5c',3.5);
  if(s.old){for(const side of [-1,1]){stroke([[lk+side*(gap+er*1.9),ey-2],[lk+side*(gap+er*2.8),ey-8]],'#c08a6a',2.5);stroke([[lk+side*(gap+er*1.9),ey+7],[lk+side*(gap+er*2.7),ey+10]],'#c08a6a',2.5);stroke([[nx+side*R*.22,hy+R*.34],[nx+side*R*.36,hy+R*.48,nx+side*R*.4,hy+R*.56,nx+side*R*.38,hy+R*.66]],'#c08a6a',2.5)}
    for(const d of [0,1])stroke([[lk-R*.3,hy-R*(.46+d*.13)],[lk-R*.1,hy-R*(.5+d*.13),lk+R*.1,hy-R*(.5+d*.13),lk+R*.3,hy-R*(.46+d*.13)]],'#d29a78',2.5)}
  for(const side of [-1,1])ell(lk+side*R*.63,hy+R*.36,R*.18,R*.11,'#ff8f86',0,.55);
  const mx=lk*1.2,my=hy+R*.52,lv=p.mouth,mw=R*({rong:.42,nho:.2}[s.mouth]||.3);
  const open=(h,w_)=>{path([[mx-w_,my],[mx-w_*.3,my+h*.2,mx+w_*.3,my+h*.2,mx+w_,my],[mx+w_*.75,my+h*1.25,mx-w_*.75,my+h*1.25,mx-w_,my]]);c.closePath();fill('#8e2f2a',2.8);if(h>9){stroke([[mx-w_*.6,my+4],[mx,my+6],[mx+w_*.6,my+4]],'#fff',4.5);ell(mx,my+h*.72,w_*.45,h*.17,'#f2837a',0)}};
  const curve=(w_,up,down)=>stroke([[mx-w_,my+up],[mx-w_*.4,my+down,mx+w_*.4,my+down,mx+w_,my+up]],who==='m'?'#c4304a':'#8e2f2a',who==='m'?6:4.5);
  const m=lv===null?F.mouth:'';
  if(m==='smile')curve(mw*.8,0,mw*.55);
  else if(m==='grin')open(R*.22,mw);
  else if(m==='big')open(R*.42,mw*1.2);
  else if(m==='frown')curve(mw*.7,mw*.5,-mw*.1);
  else if(m==='o')ell(mx,my+mw*.3,mw*.3,mw*.38,'#8e2f2a',2.8);
  else if(m==='O')ell(mx,my+mw*.55,mw*.6,mw*.85,'#8e2f2a',2.8);
  else if(m==='wavy')stroke([[mx-mw,my+5],[mx-mw*.66,my-8,mx-mw*.33,my+14,mx,my+3],[mx+mw*.33,my-8,mx+mw*.66,my+14,mx+mw,my+2]],'#8e2f2a',4.5);
  else if(m==='flat')stroke([[mx-mw*.7,my+4],[mx+mw*.7,my+4]],'#8e2f2a',4.5);
  else if(m==='tongue'){ell(mx+mw*.15,my+mw*.75,mw*.38,mw*.55,'#f2837a',2.8);curve(mw*.9,0,mw*.7)}
  else if(m==='kiss'){ell(mx,my+4,mw*.22,mw*.26,'#e0525a',3)}
  else if(m==='pout'){ell(mx,my+6,mw*.38,mw*.2,'#e0525a',3)}
  else if(m==='smirk')stroke([[mx-mw*.7,my+6],[mx,my+10,mx+mw*.5,my+6,mx+mw*.9,my-8]],'#8e2f2a',4.5);
  else if(m==='teeth'){rr(mx-mw,my-3,mw*2,R*.2,7,'#fff',3.5);stroke([[mx-mw,my-3+R*.1],[mx+mw,my-3+R*.1]],'#8e2f2a',2.5);for(const k of [-.45,0,.45])stroke([[mx+mw*k,my-3],[mx+mw*k,my-3+R*.2]],'#8e2f2a',2)}
  else if(lv===null&&!p.happy)stroke([[mx-mw*.8,my],[mx-mw*.3,my+mw*.55,mx+mw*.3,my+mw*.55,mx+mw*.8,my]],'#8e2f2a',4.5);
  else{const h=R*.34*(lv===null?1:.16+.95*lv),w_=mw*(lv===null?1:.8+.15*lv);
    path([[mx-w_,my],[mx-w_*.3,my+h*.2,mx+w_*.3,my+h*.2,mx+w_,my],[mx+w_*.75,my+h*1.25,mx-w_*.75,my+h*1.25,mx-w_,my]]);c.closePath();fill('#8e2f2a',2.8);
    if(h>9){stroke([[mx-w_*.6,my+4],[mx,my+6],[mx+w_*.6,my+4]],'#fff',4.5);ell(mx,my+h*.72,w_*.45,h*.17,'#f2837a',0)}}
  if(s.beard){const by=hy+R*.45;path([[-R*.86,by-R*.12],[-R*.8,by+R*.95,R*.8,by+R*.95,R*.86,by-R*.12],[R*.4,by+R*.42,-R*.4,by+R*.42,-R*.86,by-R*.12]]);c.closePath();fill(s.hair,2.5);stroke([[mx-mw,my-9],[mx,my-16,mx,my-16,mx+mw,my-9]],s.hair,7)}
  if(s.glasses){for(const side of [-1,1]){c.beginPath();c.ellipse(lk+side*gap,ey,er*1.75,er*1.6,0,0,2*PI);c.strokeStyle='#33333a';c.lineWidth=4.5;c.stroke()}stroke([[lk-gap+er*1.75,ey],[lk+gap-er*1.75,ey]],'#33333a',4.5)}
  if(s.hat==='cap'){path([[-R*1.05,hy-R*.55],[-R*1.05,hy-R*1.65,R*1.05,hy-R*1.65,R*1.05,hy-R*.55]]);c.closePath();fill('#d9453c');rr(-R*.2,hy-R*.72,R*1.6,R*.22,R*.1,'#b8362f')}
  if(s.hat==='helmet'){path([[-R*1.2,hy-R*.42],[-R*1.3,hy-R*1.85,R*1.3,hy-R*1.85,R*1.2,hy-R*.42]]);c.closePath();fill('#f2b632');rr(-R*1.26,hy-R*.56,R*2.52,R*.2,R*.1,'#d99a17');for(const side of [-1,1])stroke([[side*R*1.08,hy-R*.36],[side*R*.6,hy+R*1.02]],'#33333a',4)}
  if(s.hat==='wool'){path([[-R*1.08,hy-R*.55],[-R*1.1,hy-R*1.7,R*1.1,hy-R*1.7,R*1.08,hy-R*.55]]);c.closePath();fill('#2f9e8f');rr(-R*1.12,hy-R*.74,R*2.24,R*.28,R*.12,'#247d72');ell(0,hy-R*1.45,R*.2,R*.2,'#fff')}
  if(s.hat==='crown'){poly([[-R*.62,hy-R*.98],[-R*.72,hy-R*1.68],[-R*.34,hy-R*1.34],[0,hy-R*1.86],[R*.34,hy-R*1.34],[R*.72,hy-R*1.68],[R*.62,hy-R*.98]],'#ffd34d');for(const d of [-.34,0,.34])ell(R*d,hy-R*1.14,R*.08,R*.08,'#e0262e',2)}
  if(s.hat==='khan'){path([[-R*1.05,hy-R*.6],[-R*1.3,hy-R*1.75,R*1.3,hy-R*1.75,R*1.05,hy-R*.6],[R*.55,hy-R*1.1,-R*.55,hy-R*1.1,-R*1.05,hy-R*.6]]);c.closePath();fill('#c0272d');for(const d of [1.08,1.3])stroke([[-R*.85,hy-R*(d-.1)],[-R*.3,hy-R*(d+.14),R*.3,hy-R*(d+.14),R*.85,hy-R*(d-.1)]],'#ffd34d',3.5)}
  if(s.hat==='bow'){for(const side of [-1,1])poly([[0,hy-R*1.12],[side*R*.55,hy-R*1.45],[side*R*.55,hy-R*.82]],'#ff5f7e');ell(0,hy-R*1.12,R*.14,R*.14,'#e0445f')}
  if(s.hat==='non'){poly([[-R*1.65,hy-R*.55],[0,hy-R*1.85],[R*1.65,hy-R*.55]],'#f2dfa6');stroke([[-R*1.1,hy-R*.98],[R*1.1,hy-R*.98]],'#c9ac66',3)}
  if(has('blush'))for(const side of [-1,1]){const bx=lk+side*R*.63;ell(bx,hy+R*.36,R*.24,R*.15,'#ff5f6d',0,.55);for(const d of [-7,3])stroke([[bx+d,hy+R*.42],[bx+d+7,hy+R*.3]],'#e0444f',2.5)}
  if(has('sweat')){const q=(p.t*.9)%1,x0=R*.78,y0=hy-R*.55+q*R*.4;path([[x0,y0-14],[x0+14,y0+6,x0+8,y0+14,x0,y0+14],[x0-8,y0+14,x0-14,y0+6,x0,y0-14]]);c.closePath();fill('#9bd8ff',2.5)}
  if(has('drool'))ell(mx+mw*.7,my+mw*.9+((p.t*.8)%1)*8,5,11,'#9bd8ff',2);
  if(has('bigtears'))for(const side of [-1,1]){const x0=lk+side*gap;stroke([[x0,ey+er],[x0+side*14,ey+R*.3,x0+side*8,ey+R*.6,x0+side*16,ey+R*.95]],'#7cc8ff',12+sin(p.t*14)*2)}
  if(has('tears')||has('bigtears'))for(const side of [-1,1])for(let k=0;k<3;k++){const q=(p.t*1.4+k/3+side*.2)%1;ell(lk+side*(gap+q*14),ey+er+q*R*.75,5,8,'#7cc8ff',1.5,1-q*.6)}
  c.restore();
  /* tay */
  for(const [side,a] of [[-1,p.armL],[1,p.armR]]){
    const a1=a[0]*PI/180,a2=a[1]*PI/180,S=[side*(sw-8),sh+18],[L1,L2]=s.arm;
    const E=[S[0]+side*sin(a1)*L1,S[1]+cos(a1)*L1],Hn=[E[0]+side*sin(a2)*L2,E[1]+cos(a2)*L2];
    const F=[E[0]+(Hn[0]-E[0])*.3,E[1]+(Hn[1]-E[1])*.3],AP=[E,F,Hn],AD=[.84,.9,.58].map(v=>v*s.aw),SD=[1.12,.92].map(v=>v*s.aw);
    tube(AP,AD,INK,3);
    /* viền tay áo: mép trong bắt đầu từ dưới nách để không lấn vào thân áo */
    {const l=Math.hypot(E[0]-S[0],E[1]-S[1])||1,nx=side*(E[1]-S[1])/l,ny=-side*(E[0]-S[0])/l,ra=SD[0]/2+3,rb=SD[1]/2+3,M=[S[0]+(E[0]-S[0])*.34,S[1]+(E[1]-S[1])*.34],rm=ra+(rb-ra)*.34;
      poly([[S[0]+nx*ra,S[1]+ny*ra],[E[0]+nx*rb,E[1]+ny*rb],[E[0]-nx*rb,E[1]-ny*rb],[M[0]-nx*rm,M[1]-ny*rm],[S[0],S[1]]],INK,0);ell(E[0],E[1],rb,rb,INK,0)}
    /* khớp vai: phần vai tròn nối liền tay áo với thân */
    const r=s.aw*.56+1.5,top0=[side*sw*.62,sh-5],curve=[side*sw*.86,sh-5,side*(sw-8+r),sh+2,side*(sw-8+r),sh+22];
    path([top0,curve,[side*(sw-9),sh+35],[side*(sw-8-s.aw*.8),sh+22],[side*(sw-8-s.aw*.6),sh+8]]);c.closePath();fill(s.shirt,0);stroke([top0,curve],INK,3.2);
    tube(AP,AD,s.skin);tube([S,E],SD,s.shirt);hand(E,Hn,s.aw*.68,handType(p.act,side),side,s.skin);
    if(p.paper&&side===1)paper(Hn[0]+4,Hn[1]-30);
    if(p.act==='eat'){if(side===-1){path([[Hn[0]-24,Hn[1]-12],[Hn[0]-20,Hn[1]+18,Hn[0]+20,Hn[1]+18,Hn[0]+24,Hn[1]-12]]);c.closePath();fill('#fff');ell(Hn[0],Hn[1]-13,23,8,'#fffbe8',2.5)}
      else for(const d of [0,7])stroke([[Hn[0]+d,Hn[1]+4],[Hn[0]-24+d*.4,Hn[1]-18]],'#8a5232',3.5)}
    if(p.act==='phone'&&side===1)rr(Hn[0]-11,Hn[1]-26,22,42,6,'#33333a');
  }
  if(p.act==='read'){const by=sh+s.torso*.55;poly([[-50,by-30],[0,by-20],[0,by+34],[-50,by+24]],'#4f8fd6');poly([[50,by-30],[0,by-20],[0,by+34],[50,by+24]],'#4f8fd6');for(const d of [-1,1])for(const k of [-8,4,16])stroke([[d*10,by+k],[d*40,by+k-7]],'#fff',3)}
  if(p.act==='kick'){const q=(p.u%1.6)/1.6,away=q<.25?0:sin((q-.25)/.75*PI),bx=s.hw+52+away*190,by=-22-abs(sin(away*PI))*70;
    ell(bx,by,21,21,'#fff');for(let k=0;k<5;k++){const a=k*1.2566+away*6;ell(bx+11*cos(a),by+11*sin(a),4,4,'#2b2b30',0)}ell(bx,by,5,5,'#2b2b30',0)}
  if(FACE[p.face]?.x.includes('question'))text('?',HR*1.1,hny-HR*1.55+sin(p.t*4)*6,54,'#3f73a8');
  if(FACE[p.face]?.x.includes('stars'))for(let k=0;k<4;k++){const q=abs(sin(p.t*3+k*1.7));text('✦',(k%2?1:-1)*(HR*1.15+k*5),hny-HR*(.7+k*.33),18+q*22,'#ffb300')}
  if(p.face==='nap')for(let k=0;k<3;k++){const q=(p.t*.6+k/3)%1;text('z',HR+10+q*46,hny-HR*1.5-q*70,24+q*22,'#3f73a8')}
  if(p.act==='heart'||FACE[p.face]?.x.includes('hearts'))for(let k=0;k<4;k++){const q=(p.t*.55+k/4)%1;c.globalAlpha=1-q;text('♥',(k%2?1:-1)*(20+q*50),hny-HR*1.9-q*90,34+k*4,'#ff4d6d');c.globalAlpha=1}
  if(FACE[p.face]?.x.includes('vein')){const x0=HR*.85,y0=hny-HR*1.85;for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])stroke([[x0+a*5,y0+b*16],[x0+a*7,y0+b*7,x0+a*7,y0+b*7,x0+a*16,y0+b*5]],'#e0262e',5)}
  c.restore();
}

/* ---------- chó Vện ---------- */
const TAN='#e8b06a',DARK='#b9774a',CREAM='#fff3df';
/* chó Vện: nhìn nghiêng, chân có khớp (tính bằng hai đốt), đuôi mềm */
const dSm=u=>u*u*(3-2*u),mixP=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
function joint(A,B,l1,l2,dir){ /* khớp giữa A và B; dir>0: gập ra trước */
  const dx=B[0]-A[0],dy=B[1]-A[1],d=cl(Math.hypot(dx,dy),Math.abs(l1-l2)+.1,l1+l2-.1),a=Math.atan2(dy,dx),
    k=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  return [A[0]+l1*cos(a-dir*k),A[1]+l1*sin(a-dir*k)];
}
const oval=(x,y,rx,ry,col,o=0,rot=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx+o,ry+o,rot,0,2*PI);c.fill()};
/* nhịp phi của chó: 40% chu kỳ chạm đất đẩy ra sau, 60% co chân rồi vươn ra trước */
function gait(u,run){u=mod(u,1);const A=30*run;
  if(u<.4){const k=u/.4;return {x:A*(1-2*k),y:0,fold:0,rot:k>.75?(k-.75)*1.6*run:0}}
  const k=(u-.4)/.6,up=sin(PI*k);
  return {x:-A+2*A*(k*k*(3-2*k))+7*run*sin(PI*k)*(k-.35),y:-30*run*Math.pow(up,.8),fold:run*up*(1-k*.45),rot:run*(.4*(1-k)+up*.55*(1-k)-.25*k*up)}}
function paw(x,y,far,rot=0,fur){const col=fur||(far?'#e6d3b4':CREAM),shape=()=>path([[-8,0],[-9,-8,6,-10,13,-5],[21,0,19,8,10,8],[-1,9,-9,7,-8,0]]);
  c.save();c.translate(x,y);c.rotate(rot);shape();c.closePath();fill(col,2.8);
  for(const d of [6,11])stroke([[d+1,2],[d+3,5,d+2,6,d+1,8]],INK,1.5);c.restore()}
/* vẻ mặt chó theo tình huống: mí = độ sụp mí, may = nhướng mày, xeo = đầu trong mày cao (nũng) hay thấp (hằm hè), ngươi = cỡ con ngươi */
const DMOOD={vui:{mi:0,may:2,xeo:.1,nguoi:1},hao:{mi:0,may:5,xeo:.15,nguoi:1.12,sao:true},nung:{mi:0,may:5,xeo:.55,nguoi:1.18,ly:-1.8,sao:true},
  sua:{mi:.3,may:-4.5,xeo:-.75,nguoi:.82},cuoi:{mi:0,may:6,xeo:.15,nguoi:1,hip:true},ngu:{mi:1,may:0,xeo:0,nguoi:1},
  hoi:{mi:0,may:4,xeo:.45,nguoi:1.18,mot:7,sao:true},lem:{mi:.22,may:3,xeo:-.3,nguoi:1,mot:6,nhay:true}};
function dogEye(x,y,rx,ry,p,near){
  const q=p.q;
  if(p.shut||q.mi>=1){stroke([[x-rx,y],[x-rx*.4,y+ry*.55,x+rx*.4,y+ry*.55,x+rx,y-1]],'#2b1712',near?3.6:3);return}
  if(q.hip||(q.nhay&&near)){stroke([[x-rx,y+3],[x-rx*.5,y-ry*.95,x+rx*.5,y-ry*.95,x+rx,y+3]],'#2b1712',near?4.4:3.4);return}
  if(p.blink){stroke([[x-rx,y],[x-rx*.4,y+ry*.4,x+rx*.4,y+ry*.4,x+rx,y]],'#2b1712',near?3.6:3);return}
  realEye(x,y,rx,ry,p,near,p.slit);
}
/* mắt như thật: nhỏ, dẹt, tròng đen gần kín khe mắt, mí mỏng ôm lấy, không lồi ra ngoài mặt */
function realEye(x,y,rx,ry,p,near,slit){
  const q=p.q,mi=q.mi,top=ry*(1.3-1.3*mi),tilt=ry*.18,xeo=(q.xeo||0)*ry*.28;
  const L=[x-rx,y+tilt],R=[x+rx,y-tilt];
  const up=[x-rx*.5,y-top-xeo,x+rx*.45,y-top+xeo*.5-tilt,R[0],R[1]];
  const shape=()=>{path([L,up,[x+rx*.45,y+ry*1.05,x-rx*.5,y+ry*1.15,L[0],L[1]]]);c.closePath()};
  if(slit)ell(x,y,rx*1.4,ry*1.5,'#3a1c0c',0,.1);
  shape();fill(slit?'#8c8a45':'#d9c7ae',0);
  c.save();shape();c.clip();
  const ix=x+rx*.06+(q.lx||0)*.5,iy=y+(q.ly||0)*.5,r=rx*(slit?.82:.8);
  if(slit){oval(ix,iy,r,r,'#77742f');oval(ix,iy+ry*.25,r*.8,ry*.8,'#b08e34');oval(ix,iy,rx*.13*q.nguoi,ry*.95*q.nguoi,'#120807')}
  else{oval(ix,iy,r*1.06,r*1.08,'#3a1b0b');oval(ix,iy+ry*.34,r*.82,ry*.58,'#a8641f');oval(ix,iy+ry*.56,r*.52,ry*.28,'#e3a548');
    const n=r*.6*Math.min(q.nguoi,1.2);oval(ix,iy-ry*.04,n,n,'#0e0605')}
  if(slit)oval(ix-rx*.3,iy-ry*.12,rx*.11,rx*.11,'#ffffffb8');
  else{oval(ix-rx*.3,iy-ry*.34,rx*.27,rx*.27,'#fff');oval(ix+rx*.3,iy+ry*.3,rx*.13,rx*.13,'#ffffffee')}
  stroke([[L[0],L[1]],[up[0],up[1]+ry*.45,up[2],up[3]+ry*.45,R[0],R[1]]],slit?'#1c0c0688':'#1c0c0633',ry*(slit?.6:.3));
  c.restore();
  stroke([L,up],'#2b1712',slit?(near?3:2.3):(near?2.2:1.7));
  if(slit)stroke([[L[0]-1,y-ry*.35],[x-rx*.45,y-ry*1.45-xeo,x+rx*.45,y-ry*1.55-tilt,R[0]+1,R[1]-ry*.5]],MS,near?1.5:1.2);
  stroke([R,[x+rx*.45,y+ry*1.05,x-rx*.5,y+ry*1.15,L[0],L[1]]],'#4a2a1899',near?1.2:1);
}
function dogHead(p){
  p.q=p.q||{...DMOOD.vui};
  const far='#c4894f',ear=(x,y,a,f,inner,bend)=>{c.save();c.translate(x,y);c.rotate(a);
    const tx=-3-bend*20,ty=-37+abs(bend)*11,
      edge=[[-15,6],[-17,-12,tx-9,ty+12,tx-3,ty+2],[tx,ty-3,tx+4,ty-2,tx+7,ty+3],[tx+17,ty+16,18,-13,15,6]];
    path(edge);c.fillStyle=f;c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
    if(inner){path([[-6,2],[-8,-10,tx-2,ty+17,tx+2,ty+10],[tx+11,ty+17,10,-11,8,2],[3,-4,-2,-3,-6,2]]);c.closePath();fill('#efab9b',0);
      for(const d of [-4,2])stroke([[d,1],[d-2,-6,d-4,-9,d-5,-13]],'#f8cdbb',2)}
    c.restore()};
  const flap=p.ear||0,m=p.mouth;
  ear(13,-22,.3,far,false,flap*.8);
  /* miệng há: hàm dưới tròn, lưỡi rủ qua môi và đung đưa theo hơi thở */
  if(m>.05){const jx=43-m*3,jy=17+m*15;
    path([[14,8],[52,10],[50,14,jx+4,jy-4,jx,jy],[30,jy+4,14,jy,10,16]]);c.closePath();fill('#7c2b28',0);
    const jaw=()=>path([[6,17],[14,jy+1,30,jy+5,jx,jy],[jx+5,jy+3,jx+2,jy+10,jx-7,jy+11],[26,jy+14,8,31,2,22]]);
    jaw();c.fillStyle=CREAM;c.fill();c.strokeStyle=INK;c.lineWidth=2.8;c.stroke();
    if(m>.3){const q=sin((p.t||0)*9),L=(m-.3)*22+8,
        T=[[22,jy-6],[31,jy-4],[37,jy+1],[39+q,jy+L*.55+1],[39+q*2.2,jy+L+1]],W=[8,11,12,12.5,11];
      tube(T,W,'#a23f45',2);tube(T,W,'#f4868c');
      path([[29,jy-4],[37,jy-2,38+q,jy+3,39+q*1.8,jy+L-2]]);c.strokeStyle='#d8636b';c.lineWidth=1.8;c.stroke();
      oval(36+q,jy+3,2,3.5,'#ffffff66',0,.5)}
    poly([[41,12],[46,12],[43.5,17.5]],'#fff',1.1)}
  const head=(col,o)=>{oval(2,-6,29,27,col,o);tube([[8,0],[30,3],[50,4]],[36,27,20],col,o);oval(4,7,23,19,col,o)};
  head(INK,3);head(TAN,0);
  c.save();c.beginPath();c.ellipse(2,-6,29,27,0,0,2*PI);c.clip();
  for(const [x,y] of [[-18,-24],[-6,-30],[-24,-10]])stroke([[x,y],[x+7,y+8,x+6,y+13,x+2,y+18]],DARK,5);c.restore();
  /* mõm màu kem, mũi, ria */
  tube([[24,9],[36,9],[50,7]],[18,17,13],CREAM);
  if(m<=.05)stroke([[52,12],[45,19,32,19,22,13]],INK,2.6);
  oval(55,0,9,7.5,'#2b1712');oval(53,-2.5,3,2,'#ffffff99');stroke([[55,6],[53,12]],INK,2);
  for(const [x,y] of [[32,8],[38,10],[34,13]])oval(x,y,1.3,1.3,'#8a5a3a');
  /* mắt, lông mày, khoé miệng cười */
  const q=p.q;
  dogEye(32,-12.5,4.2,5.4,p,false);
  dogEye(13,-11,7.2,6.8,p,true);
  for(const [bx,by,w,side] of [[11,-22,6.5,1],[33,-22,3.8,-1]]){const y=by-q.may-(side>0?(q.mot||0):0),d=q.xeo*w*.7*side;
    stroke([[bx-w,y+d],[bx-w*.4,y-3,bx+w*.4,y-3,bx+w,y-d]],'#7a452899',side>0?2.8:2.2)}
  if(q!==DMOOD.sua)stroke([[25,13],[20,13,18,10,17,7]],INK,2.6);
  oval(8,8,7,4.5,'#ff8f7a55');
  ear(-12,-19,-.3-flap*.25,TAN,true,flap);
  if(p.paper){c.save();c.translate(44,34);c.scale(p.dir,1);paper(0,0,.7,.18);c.restore()}
}
function dog(x,gy,p,scale){
  c.save();c.translate(x,gy);ell(0,2,90*scale,11*scale,'#000',0,.14);c.scale(scale*p.dir,scale);c.translate(0,-p.dy);c.rotate(p.rot);
  const t=p.t||0;
  const tail=(pts,w)=>{tube(pts,w,INK,3);tube(pts,w,TAN);tube(pts.slice(-3),w.slice(-3),CREAM)};
  const stripes=(shape,list)=>{c.save();c.beginPath();shape.forEach(([x,y,rx,ry])=>{c.moveTo(x+rx,y);c.ellipse(x,y,rx,ry,0,0,2*PI)});c.clip();
    for(const [x,y,h] of list)stroke([[x,y],[x+9,y+h*.4,x+6,y+h*.75,x-3,y+h]],DARK,6.5);c.restore()};
  if(p.sleep){const br=sin(p.ph)*2.5;
    const body=(col,o)=>{oval(-12,-38,66,34+br,col,o);oval(-52,-34,38,32+br*.6,col,o);tube([[10,-40],[56,-30]],[52,34],col,o)};
    body(INK,3);body(TAN,0);stripes([[-12,-38,66,34+br],[-52,-34,38,32]],[[-58,-66,34],[-32,-74,36],[-4,-74,34],[22,-68,26]]);
    stroke([[-74,-30],[-70,-62,-30,-52,-32,-18]],INK,2.6);
    for(const [x,far] of [[62,true],[80,false]]){tube([[x-46,-13],[x,-8]],[18,13],INK,3);tube([[x-46,-13],[x,-8]],[18,13],TAN);paw(x,-8,far)}
    tube([[-34,-9],[-10,-8]],[20,15],INK,3);tube([[-34,-9],[-10,-8]],[20,15],TAN);paw(-10,-8,false);
    c.save();c.translate(58,-33+br*.3);c.rotate(.22);dogHead({q:{...DMOOD.ngu},mouth:0,shut:true,ear:.12,dir:p.dir});c.restore();
    tail([[-80,-28],[-92,-10],[-74,-3],[-50,-3],[-26,-4+br*.3]],[20,18,15,12,8]);c.restore();return}
  const st=p.sit,run=p.run,air=cl(p.dy/70),U=p.ph/(2*PI),wave=a=>cos(2*PI*(U-a));
  /* lưng co duỗi, thân nhún và lắc trước sau theo nhịp phi */
  const bob=-run*6*(1+cos(4*PI*(U-.45)))+(run?0:sin(t*3)*.8),str=run*9*wave(.45),rock=run*6*sin(2*PI*(U-.2));
  const bow=p.bow||0,C=[32+str,-89-st*10+bob+rock+bow*40],H=[-48+st*8-str,-87+st*49+bob*.8-rock];
  const leg=(front,near)=>{
    const col=near?TAN:'#c4894f',g=gait(U-(front?(near?.5:.62):(near?0:.12)),run),f=g.fold,k=1-st;
    if(front){const S=[C[0]+(near?8:-8),C[1]+8],
        P=[(near?44:28)+g.x+air*16+bow*30,-8+g.y-air*16],W=[P[0]-2-f*11,P[1]-14+f*3],
        E=joint(S,W,(34+st*7),(33+st*5),-1),a=[E[0]+(W[0]-E[0])*.5,E[1]+(W[1]-E[1])*.5];
      tube([mixP(S,E,.75),E,a,W,P],[21,17,13,10,12],INK,3);tube([S,E,a,W,P],[30,17,13,10,12],col);paw(P[0],P[1],!near,g.rot*k)}
    else{const Q=[H[0]+(near?5:-5),H[1]+2],
        P=mixP([(near?-48:-66)+g.x-air*18,-8+g.y-air*6],[near?-4:-18,-8],st),
        A=mixP([P[0]-13-f*3,P[1]-23+f*7],[P[0]-30,-10],st),
        K=joint(Q,A,33,33,1);
      /* đùi: một khối cơ thuôn, chỉ viền mép dưới nên liền với mông */
      const ux=K[0]-Q[0],uy=K[1]-Q[1],l=Math.hypot(ux,uy)||1,X=ux/l,Y=uy/l,nx=Y,ny=-X,
        at=(u,v)=>[Q[0]+X*l*u+nx*v,Q[1]+Y*l*u+ny*v];
      const front_=[at(-.15,19),[...at(.3,26),...at(.72,17),...at(.98,9)]],
        knee=[...at(1.07,6),...at(1.07,-6),...at(.96,-9)],back=[...at(.7,-15),...at(.42,-28),...at(-.05,-24)];
      tube([K,A,P],[18,10,12],INK,3);
      const shape=()=>path([front_[0],front_[1],knee,back,[...at(-.34,-14),...at(-.34,12),...at(-.15,19)]]);
      shape();c.closePath();c.fillStyle=col;c.fill();
      tube([K,A,P],[18,10,12],col);paw(P[0],P[1],!near,g.rot*k);
      if(near){c.save();shape();c.clip();
        for(const [u,v] of [[0,2],[.34,4]])stroke([at(u-.3,v+12),[...at(u,v+8),...at(u+.16,v-2),...at(u+.14,v-16)]],DARK,6);c.restore()}
      path([front_[0],front_[1]]);c.strokeStyle=INK;c.lineWidth=3;c.stroke();
      path([at(.96,-9),back]);c.stroke()}};
  leg(false,false);leg(true,false);
  /* đuôi cong vểnh, vẫy có độ trễ */
  {const pts=[[H[0]-26,H[1]-12]];let a=-2.5+st*.5-run*.4;
    for(let k=1;k<8;k++){a+=.2-st*.12-run*.1;const w=a+p.tail*.07*k*(1-run*.6)+sin(2*PI*U-k*.7)*.035*k*run+sin(t*9-k*.8)*.02*k,q=pts[k-1];pts.push([q[0]+13*cos(w),q[1]+13*sin(w)])}
    if(st>.5)for(const q of pts)q[1]=Math.min(q[1],-10);
    tail(pts,[19,18,17,16,15,13,11,7])}
  const N=[68-st*2+str*.7+bow*6,-138-st*10+bob*.55+rock*.7+bow*40];
  const body=(col,o)=>{oval(C[0],C[1],42,39,col,o,-.15);oval(H[0],H[1],36,32,col,o);tube([H,mixP(H,C,.5),C],[58,54,72],col,o);tube([[C[0]+12,C[1]-10],[N[0]-2,N[1]+10]],[54,36],col,o)};
  body(INK,3);body(TAN,0);
  stripes([[C[0],C[1],42,39],[H[0],H[1],36,32],[(C[0]+H[0])/2,(C[1]+H[1])/2,34,28]],
    [0,1,2,3,4].map(k=>{const m=mixP(H,C,k/4.6);return [m[0]-6,m[1]-42,34-(k%2)*8]}));
  c.save();c.beginPath();c.ellipse(C[0],C[1],42,39,-.15,0,2*PI);c.clip();oval(C[0]+34,C[1]+14,24,34,CREAM,0,.35);c.restore();
  stroke([[C[0]+40,C[1]-4],[C[0]+34,C[1]+4],[C[0]+42,C[1]+9]],'#d9b98a',2.5);
  leg(false,true);leg(true,true);
  /* tình huống nào, vẻ mặt nấy; lúc đứng chơi thì liếc quanh, thỉnh thoảng nghiêng đầu nhướng một bên mày */
  const m=p.mood,name=m==='ask'?'hoi':m==='wink'?'lem':m==='play'?'hao':st>.5?'nung':m==='bark'?'sua':m==='cheer'?'cuoi':['paper','spin','around','stand'].includes(m)||run>0?'hao':'vui';
  const q={...DMOOD[name]},to=(a,b)=>ease((mod(t,6)-a)/.25)*(1-ease((mod(t,6)-b)/.25)),nghi=name==='vui'?to(2.2,4.1):0;
  if(name==='vui'){q.lx=1.6*ease(sin(t*1.3)*3+.5)-.8;q.mot=nghi*6;q.may+=nghi*2}
  const lac=(m==='ask'?.3+.04*sin(t*3):m==='wink'?-.12:0)+nghi*.24+st*(.16+.05*sin(t*2.2))-(m==='cheer'?.1:0)-(m==='bark'?.14*abs(sin(t*9)):0);

  c.save();c.translate(N[0],N[1]);c.rotate(p.tilt+lac-run*.07*sin(2*PI*(U-.2)));
  dogHead({q:name==='sua'?DMOOD.sua:q,mouth:p.mouth,happy:p.happy,blink:p.blink,paper:p.paper,dir:p.dir,t,ear:run*(.45+.4*sin(2*PI*(U-.7)))+p.dy*.004+sin(t*2.3)**20*.25});
  c.restore();
  /* vòng cổ và thẻ tên */
  stroke([[N[0]-33,N[1]+7],[N[0]-24,N[1]+27,N[0]-5,N[1]+33,N[0]+9,N[1]+26]],INK,12);
  stroke([[N[0]-33,N[1]+7],[N[0]-24,N[1]+27,N[0]-5,N[1]+33,N[0]+9,N[1]+26]],'#d8383f',7);
  oval(N[0]-6,N[1]+37,7,7,INK,2.5);oval(N[0]-6,N[1]+37,7,7,'#ffd34d');
  c.restore();
}

/* ---------- mèo Mướp: mèo đực già dặn, 5 tuổi, nặng 5 cân, dáng đàn anh ---------- */
const MF='#a2988a',MF2='#857c70',MS='#564c45',MP='#eeeae2';
/* mi = độ sụp mí (đàn anh nên mí hơi khép), may = nhướng mày, xeo = đầu trong mày cao hay thấp, nguoi = cỡ con ngươi */
const CMOOD={diem:{mi:.3,may:0,xeo:-.05,nguoi:1},vui:{mi:0,may:4,xeo:.1,nguoi:1,hip:true},nghi:{mi:.46,may:0,xeo:-.2,nguoi:.8,mot:9,lx:1.8},
  day:{mi:.34,may:3,xeo:.1,nguoi:1},nghingoi:{mi:.16,may:4,xeo:.2,nguoi:1,lx:-1.8,ly:-2.6,mot:5},ngac:{mi:0,may:9,xeo:.2,nguoi:1.45},
  cau:{mi:.3,may:-4,xeo:-.9,nguoi:.55},buon:{mi:.42,may:2,xeo:.8,nguoi:1.15,ly:1.8},hoi:{mi:.1,may:4,xeo:.3,nguoi:1.15,mot:7},
  lem:{mi:.3,may:3,xeo:-.3,nguoi:1,mot:6,nhay:true},rinh:{mi:.08,may:-2,xeo:-.45,nguoi:1.5},ngu:{mi:1,may:0,xeo:0,nguoi:1}};
function whisker(p,w){path(p);c.lineCap='round';c.strokeStyle='#4a3b30';c.lineWidth=w+1.6;c.stroke();path(p);c.strokeStyle='#fffaf0';c.lineWidth=w;c.stroke()}
/* mắt hình hạnh nhân, mí trên nặng: ánh nhìn của kẻ từng trải */
function catEye(x,y,rx,ry,p,near){
  const q=p.q;
  if(p.shut||p.blink||q.mi>=1||q.hip||(q.nhay&&near))return dogEye(x,y,rx,ry,p,near);
  realEye(x,y,rx,ry,p,near,true);
}
function catHead(p){
  const t=p.t||0,q=p.q,m=p.mouth||0,back=p.back||0,flick=p.ear||0,sway=sin(t*2.1)*2.2;
  const ear=(x,y,a,f,inner,notch)=>{c.save();c.translate(x,y);c.rotate(a);
    path([[-16,8],[-15,-8,-10,-22,-3,-29],[0,-32,3,-31,5,-27],...(notch?[[8,-20],[3,-17],[11,-14]]:[]),[13,-9,16,-2,16,8]]);c.fillStyle=f;c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
    if(inner){path([[-8,3],[-8,-8,-4,-17,-1,-21],[4,-14,8,-6,9,3]]);c.closePath();fill('#d99a8b',0);for(const d of [-5,0,5])stroke([[d,3],[d-2,-4,d-3,-8,d-2,-12]],MP,1.8)}c.restore()};
  ear(20,-24,.36+flick+back*.9,MF2,false);
  /* đầu bè, hai má xù lông của mèo đực */
  const head=()=>path([[-34,-2],[-34,-22,-18,-33,2,-33],[24,-33,37,-21,37,-2],[41,8,40,13,48,19],[38,20],[42,28],[28,28],[20,36,6,37,-4,33],[-18,32],[-17,26],[-32,27],[-29,18],[-42,17],[-34,9,-36,6,-34,-2]]);
  head();c.closePath();c.fillStyle=MF;c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
  for(const [a,b] of [[[-14,-18],[-10,-31]],[[0,-20],[1,-32]],[[14,-18],[12,-30]]])stroke([a,b],MS,4.2);
  stroke([[-14,-18],[-7,-24,0,-20,0,-20],[4,-24,9,-22,14,-18]],MS,3.4);
  stroke([[-34,0],[-24,1,-18,4,-13,9]],MS,4.5);stroke([[-35,11],[-27,11,-21,14,-17,18]],MS,4.5);
  ear(-18,-23,-.38-flick-back*.9,MF,true,true);
  /* tuổi tác: mảng lông bạc, nếp nhăn trán, bọng mắt, mí trĩu */
  c.save();head();c.clip();
  oval(25,3,7,13,MP,0,.55);oval(-25,13,11,8,MP,0,.2);
  for(const [a,b,x,y] of [[-27,-8,-22,-9],[-24,19,-18,21],[-9,-27,-5,-29],[7,-27,10,-30],[-30,-18,-25,-20],[33,-20,36,-17]])stroke([[a,b],[x,y]],MP,1.6);
  c.restore();
  stroke([[-6,-13],[0,-16,8,-16,14,-13]],MS,1.7);stroke([[-2,-9],[3,-11,8,-11,11,-9]],MS,1.4);
  oval(8,23,17,11,MP);oval(24,13,20,13,MP);
  if(m>.1){path([[11,20],[20,22,30,22,37,18],[36,26+m*20,14,28+m*20,11,20]]);c.closePath();fill('#7c2b28',2.6);
    if(m>.25)oval(24,24+m*11,7,2+m*4,'#ea8389');
    for(const x of [15,32])poly([[x-2.5,21],[x+2.5,21],[x,21+Math.min(9,4+m*7)]],'#fff',1.2)}
  else{const s=p.q===CMOOD.buon?-3:p.q===CMOOD.cau?-2:2;stroke([[11,19+s*.3],[14,23+s*.6,21,22,23,16],[25,22,32,23+s*.6,36,18+s*.3]],INK,2.5)}
  poly([[17,7],[30,7],[23.5,14]],'#c4706d',2.2);stroke([[23.5,14],[23,17]],INK,2);
  /* râu cằm và ria dài */
  path([[0,32],[2,44,6,54,10,62],[11,54,13,50,15,56],[17,48,19,46,21,50],[21,42,23,38,25,31]]);c.fillStyle=MP;c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();
  for(const [x,y] of [[33,13],[36,17],[31,19]])oval(x,y,1.3,1.3,'#8a7560');
  const d=q===CMOOD.ngac?-7:q===CMOOD.buon?9:0;
  whisker([[36,11],[54,5+d,74,10+d+sway,88,28+d+sway]],1.7);whisker([[37,16],[55,16+d,72,27+d+sway,80,47+d+sway]],1.7);whisker([[34,20],[46,26+d,55,40+d+sway,58,58+d+sway]],1.4);
  whisker([[9,14],[-12,9+d,-33,14+d+sway,-52,33+d+sway]],1.7);whisker([[9,19],[-11,21+d,-27,34+d+sway,-38,55+d+sway]],1.4);
  const e={q:{...q,mi:q.mi>=1||q===CMOOD.ngac?q.mi:Math.min(.54,q.mi+.14)},shut:p.shut,blink:p.blink,iris:['#6e6a2c','#c9ad48'],slit:true,lid:MF,old:true};
  const seyes=q===CMOOD.ngac?1.2:1;
  catEye(27.5,-5,5*seyes,3.9*seyes,e,false);catEye(4,-4,7.8*seyes,4.6*seyes,e,true);
  if(!p.shut&&!q.hip){stroke([[-6,-8],[-1,-11,8,-12,14,-8]],MS,1.3);stroke([[-4,-3],[-7,-3,-10,-4,-12,-6]],INK,1.8)}
  if(!p.shut){stroke([[-3,3],[1,6,8,6,12,3]],MS+'aa',1.2);stroke([[-7,-1],[-11,0,-14,2,-16,5]],MS,1.2)}
  if(q===CMOOD.cau){poly([[-11,-19],[16,-8],[16,-17],[-9,-25]],MF,0);stroke([[-11,-18],[16,-7]],INK,4);poly([[21,-9],[37,-17],[35,-22],[22,-18]],MF,0);stroke([[21,-8],[37,-16]],INK,3.4)}
  for(const [bx,by,w,side] of [[2,-20,9,1],[29,-19,6,-1]]){const y=by-q.may*.7-(side>0?(q.mot||0)*.6:0),k=q.xeo*w*.6*side;
    stroke([[bx-w,y+k],[bx-w*.4,y-2.5,bx+w*.4,y-2.5,bx+w,y-k]],MP,side>0?5:4);stroke([[bx-side*w,y],[bx-side*(w+5),y+1,bx-side*(w+8),y+6,bx-side*(w+8),y+11]],MP,side>0?2.6:2.2);
    whisker([[bx-side*w*.6,y],[bx-side*(w+6),y-6,bx-side*(w+14),y-4+sway*.6,bx-side*(w+20),y+3+sway]],1.1)}
}
function cat(x,gy,p,scale){
  c.save();c.translate(x,gy);ell(0,2,80*scale,10*scale,'#000',0,.14);c.scale(scale*p.dir,scale);c.translate(0,-p.dy);c.rotate(p.rot);
  const t=p.t||0,m=p.mood||'idle',u=p.u||0,on=ease(u*3.2);
  const angry=m==='angry'?on:0,sad=m==='sad'?on:0,yawn=m==='yawn'?sin(PI*cl((u%3.2)/2.4)):0,stretch=m==='stretch'?sin(PI*cl((u%3.4)/2.8)):0,lick=m==='lick'?on:0,crouch=m==='play'?on:0,
    teach=m==='teach'?on:0,think=m==='think'?on:0;
  const tail=(pts,fat=1)=>{const w=[18,18,18,17,17,16,15,13].slice(-pts.length).map(v=>v*fat);tube(pts,w,INK,3);tube(pts,w,MF);
    for(const i of [1,3,5])if(pts[i+1])tube([pts[i],mixP(pts[i],pts[i+1],.45)],[w[i],w[i+1]],MS);tube(pts.slice(-2),w.slice(-2),MS)};
  if(p.sleep){const br=sin(p.ph)*2.4;
    const body=(col,o)=>{oval(-8,-38,66,36+br,col,o);oval(-38,-34,38,32+br*.6,col,o)};
    body(INK,3);body(MF,0);
    for(const [a,b] of [[-46,-64],[-24,-74],[0,-72],[20,-64]])stroke([[a,b],[a+8,b+12,a+7,b+21,a,b+29]],MS,7.5);
    for(const px of [42,60])paw(px,-8,false,0,MP);
    c.save();c.translate(46,-47+br*.3);c.rotate(.12);catHead({q:CMOOD.ngu,mouth:0,shut:true,ear:.08,t});c.restore();
    tail([[-66,-28],[-76,-10],[-56,-4],[-30,-4],[-4,-5],[20,-5],[40,-8]]);
    c.restore();return}
  const st=Math.max(p.sit,lick,teach,think,m==='yawn'?on:0),run=p.run,air=cl(p.dy/60),U=p.ph/(2*PI),wave=a=>cos(2*PI*(U-a));
  const bow=Math.max(p.bow&&m!=='play'?p.bow:0,stretch*1.15,crouch*.55),wig=crouch*sin(t*14)*4;
  const bob=-run*5*(1+cos(4*PI*(U-.45)))+(run?0:sin(t*2.2)*1.1),str=run*8*wave(.45)+stretch*14,rock=run*5*sin(2*PI*(U-.2));
  const C=[30+str,-86-st*6+bob+rock+bow*44+crouch*16-angry*6],H=[-40+st*8-str*.4+wig,-86+st*44+bob*.8-rock+crouch*30-stretch*10-angry*6];
  const up=!!(lick||teach||think);
  const N=[62-st*3+str*.6+bow*8,-131-st*9+bob*.5+rock*.6+bow*46+crouch*18+sad*20-yawn*6];
  const leg=(front,near)=>{const col=near?MF:MF2,fur=near?MP:'#d9d0bc',g=gait(U-(front?(near?.5:.62):(near?0:.12)),run),gx=g.x*.75,gy_=g.y*.7;
    if(front){const S=[C[0]+(near?8:-8),C[1]+8];
      let P=[(near?44:24)+gx+air*14+bow*34+stretch*12,-8+gy_-air*14],L=33+st*3,dir=-1,rot=g.rot*(1-st);
      if(near&&up){const lap=sin(t*7)*4*lick,T=lick?[N[0]+50,N[1]+60+lap]:think?[N[0]+24,N[1]+54+sin(t*2)*2]:[C[0]+80,C[1]-4+sin(t*5)*8];
        P=mixP(P,T,Math.max(lick,teach,think));L=34;dir=lick||think?1:-1;rot=lick?-1.2:think?-.5:-.9}
      const W=[P[0]-2-g.fold*9,P[1]-12],E=joint(S,W,L,L,near&&up?1:dir);
      tube([mixP(S,E,.75),E,W,P],[24,19,15,15],INK,3);tube([S,E,W,P],[32,19,15,15],col);
      if(near){stroke([[E[0]-8,E[1]-3],[E[0]+8,E[1]+1]],MS,4)}paw(P[0],P[1],!near,rot,fur)}
    else{const Q=[H[0]+(near?5:-5),H[1]+2],P=mixP([(near?-42:-60)+gx-air*16,-8+gy_-air*6],[near?-6:-22,-8],st),
        A=mixP([P[0]-11-g.fold*2,P[1]-19+g.fold*6],[P[0]-27,-10],st),K=joint(Q,A,35,35,1);
      tube([K,A,P],[24,15,15],INK,3);tube([Q,K],[42,24],col);tube([K,A,P],[24,15,15],col);paw(P[0],P[1],!near,g.rot*(1-st),fur);
      if(near){path([mixP(Q,K,.05),[Q[0]+27,Q[1]+4,K[0]+19,K[1]-10,K[0]+3,K[1]+12]]);c.strokeStyle=INK;c.lineWidth=2.8;c.stroke();
        for(const k of [.2,.55]){const o=mixP(Q,K,k);stroke([[o[0]-14,o[1]-4],[o[0]-2,o[1]+2,o[0]+6,o[1]+3,o[0]+12,o[1]]],MS,5)}}}};
  leg(false,false);leg(true,false);
  {const pts=[[H[0]-24,H[1]-6]];let a=-2.6+st*.6-run*.3+angry*.9-sad*.9+crouch*-.45;
    const slow=m==='think'?1.4:m==='angry'?13:crouch?11:2.6,amp=m==='angry'?.03:crouch?.09:.06;
    for(let k=1;k<8;k++){a+=.17-st*.08-run*.11-angry*.15-sad*.3;const w=a+sin(t*slow-k*.55)*amp*k*(1-run*.7)+sin(2*PI*U-k*.7)*.03*k*run,o=pts[k-1];pts.push([o[0]+15*cos(w),o[1]+15*sin(w)])}
    if(st>.5||sad)for(const o of pts)o[1]=Math.min(o[1],-10);
    tail(pts,1+angry*.8)}
  const M=mixP(H,C,.5);M[1]-=angry*30-stretch*6;
  const body=(col,o)=>{oval(C[0],C[1],37,36,col,o);oval(H[0],H[1],33,31,col,o);tube([H,M,C],[60,56,68],col,o);tube([[C[0]+6,C[1]-12],[N[0]-6,N[1]+14]],[52,42],col,o)};
  if(angry>.3)for(let k=0;k<9;k++){const o=mixP(k<5?H:M,k<5?M:C,k<5?k/5:(k-5)/4);poly([[o[0]-9,o[1]-24],[o[0]-5,o[1]-48*angry],[o[0]+7,o[1]-25]],MF,2.8)}
  const bung=()=>mixP(H,C,.45);oval(bung()[0],bung()[1]+17,31,20,INK,3);
  body(INK,3);body(MF,0);oval(bung()[0],bung()[1]+17,31,20,MF);oval(bung()[0]+3,bung()[1]+29,20,7,MP,0,.3);
  c.save();c.beginPath();for(const [ox,oy,r] of [[C[0],C[1],37],[H[0],H[1],33],[M[0],M[1],29]]){c.moveTo(ox+r,oy);c.arc(ox,oy,r,0,2*PI)}c.clip();
  for(let k=0;k<5;k++){const o=mixP(k<2.5?H:M,k<2.5?M:C,k<2.5?k/2.5:(k-2.5)/2.5);stroke([[o[0]-5,o[1]-40],[o[0]+6,o[1]-24,o[0]+4,o[1]-12,o[0]-4,o[1]-2]],MS,7.5)}c.restore();
  c.save();c.beginPath();c.ellipse(C[0],C[1],37,36,0,0,2*PI);c.clip();oval(C[0]+26,C[1]+10,24,34,MP,0,.35);c.restore();
  /* lông ngực xù */
  path([[C[0]+30,C[1]-20],[C[0]+44,C[1]-6],[C[0]+35,C[1]-4],[C[0]+43,C[1]+10],[C[0]+32,C[1]+10],[C[0]+36,C[1]+24],[C[0]+24,C[1]+20]]);c.fillStyle=MP;c.fill();c.strokeStyle=INK;c.lineWidth=2.6;c.stroke();
  leg(false,true);if(!up)leg(true,true);
  const name=p.sleep?'ngu':{cheer:'vui',hop:'vui',lick:'vui',stretch:'vui',ask:'hoi',wink:'lem',think:'nghingoi',teach:'day',surprise:'ngac',angry:'cau',sad:'buon',doubt:'nghi',play:'rinh'}[m]||'diem';
  const q=name==='diem'?{...CMOOD.diem,lx:1.5*ease(sin(t*.7)*3+.5)-.75}:CMOOD[name];
  const tilt=(m==='ask'?.24+.04*sin(t*3):0)+(m==='wink'?-.1:0)+(m==='doubt'?.12:0)+sad*.22-yawn*.3+lick*(.22+.07*sin(t*7))-think*.12+teach*.05*sin(t*3.4)+(m==='idle'?.035*sin(t*1.1):0);
  const mouth=yawn>.05?yawn*1.1:m==='angry'?.55+.1*sin(t*22):lick?.3:m==='surprise'?Math.max(.35,p.mouth||0):p.mouth||0;
  c.save();c.translate(N[0],N[1]);c.rotate(p.tilt+tilt-run*.05*sin(2*PI*(U-.2)));
  catHead({q,mouth,shut:yawn>.25,blink:p.blink,t,ear:sin(t*2.9)**30*.22+run*.18,back:Math.max(angry,sad*.8,yawn*.5,crouch*.3)});
  c.restore();
  stroke([[N[0]-30,N[1]+22],[N[0]-18,N[1]+40,N[0]+6,N[1]+44,N[0]+20,N[1]+36]],INK,10);
  stroke([[N[0]-30,N[1]+22],[N[0]-18,N[1]+40,N[0]+6,N[1]+44,N[0]+20,N[1]+36]],'#33608f',5.5);
  oval(N[0]-3,N[1]+48,6.5,6.5,INK,2.5);oval(N[0]-3,N[1]+48,6.5,6.5,'#d9a82f');
  if(up)leg(true,true);
  if(lick){c.save();c.translate(N[0],N[1]);c.rotate(p.tilt+tilt);path([[20,21],[33,19,45,30+sin(t*14)*4,44,44+sin(t*14)*4],[36,48,24,34,20,21]]);c.closePath();fill('#ea8389',2.2);c.restore()}
  c.restore();
}

/* ---------- phông cảnh ---------- */
const rect=(x,y,w,h,f,line=0,r=0)=>rr(x,y,w,h,r,f,line);
function vgrad(y0,y1,c0,c1){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.fillRect(0,y0,W,y1-y0)}
function cloud(x,y,s){for(const [dx,dy,r] of [[0,0,38],[42,8,30],[-42,10,28],[12,-18,30]])ell(x+dx*s,y+dy*s,r*s,r*.72*s,'#fff',0)}
function tree(x,y,s,sway=0){rect(x-14*s,y-150*s,28*s,150*s,'#8a5a36',3);
  for(const [dx,dy,r,f] of [[-58,-170,58,'#57a847'],[58,-176,56,'#4c9a42'],[0,-225,76,'#66b852'],[0,-165,60,'#5cae4a']])ell(x+dx*s+sway,y+dy*s,r*s,r*.88*s,f,2.5)}
function house(x,y,w,h,wall,roof){rect(x,y-h,w,h,wall,3);poly([[x-20,y-h],[x+w/2,y-h-70],[x+w+20,y-h]],roof);rect(x+w*.4,y-70,w*.2,70,'#8a5232',3);for(const d of [.12,.68])rect(x+w*d,y-h+30,w*.2,46,'#bfe6f7',3,4)}
const mod=(a,n)=>((a%n)+n)%n;
function road(t,off){
  vgrad(0,480,'#8fd0f5','#dff3fc');ell(1130,110,52,52,'#ffe27a',0);for(let k=0;k<5;k++)cloud(mod(k*330+t*9-off*.1,1700)-200,90+(k%3)*40,1);
  for(let k=-1;k<7;k++)ell(k*380-mod(off*.18,380),500,300,130,'#9fd27a',0);
  for(let k=-1;k<6;k++){const i=mod(k+Math.floor(off*.45/330),3);house(k*330-mod(off*.45,330)+60,500,190,130+i*18,['#ffe9c4','#f7c9b6','#cfe6c0'][i],['#c8553d','#8a5232','#3f73a8'][i])}
  if(off<900){const x=60-off;rect(x,150,520,330,'#fbe3a0',3);rect(x-12,126,544,30,'#c8553d',3,6);for(let i=0;i<5;i++)for(let j=0;j<2;j++)rect(x+30+i*98,190+j*105,62,70,'#9fd0ee',3,5);rect(x+120,155,280,30,'#e0262e',3,6);text('TRƯỜNG TIỂU HỌC',x+260,178,22,'#fff');rect(x+190,385,140,95,'#7a4a2c',3,8)}
  for(let k=-1;k<6;k++)tree(k*420-mod(off*.8,420)+230,540,.8,sin(t*1.6+k)*5);
  rect(0,520,W,200,'#b9b4ac');rect(0,520,W,26,'#8cc56b');rect(0,640,W,80,'#6f6b66');for(let k=-1;k<9;k++)rect(k*180-mod(off,180),676,90,10,'#fff');
}
function yard(t){
  vgrad(0,520,'#9fd6f2','#f6fbea');ell(160,100,50,50,'#ffe27a',0);for(let k=0;k<3;k++)cloud(mod(k*420+t*8,1600)-150,100+k*30,1);
  for(let x=0;x<1280;x+=58)rr(x,330,40,190,14,'#f3e3c3',3);rect(0,370,1280,18,'#e2cda2',3);rect(0,460,1280,18,'#e2cda2',3);
  rect(860,150,460,370,'#ffe9c4',3);poly([[830,160],[1090,40],[1350,160]],'#c8553d',4);rect(990,290,150,230,'#8a5232',4,6);ell(1118,410,8,8,'#ffd34d');rect(895,260,70,90,'#bfe6f7',3,6);rect(1170,260,70,90,'#bfe6f7',3,6);
  tree(110,520,1.15,sin(t*1.4)*5);rect(0,510,1280,210,'#9fcf6e');poly([[900,520],[1100,520],[860,720],[420,720]],'#d9c39a',0);
  for(let i=0;i<46;i++){const x=mod(i*397,1280),y=540+mod(i*113,170);if(x>420&&x<1100)continue;for(let k=0;k<5;k++){const a=k*1.2566;ell(x+6*cos(a),y+4*sin(a),5,4,['#ff6f91','#ffd23f','#fff'][i%3],0)}ell(x,y,3,3,'#ff8c42',0)}
}
function steam(x,y,t,n){for(let k=0;k<n;k++){const p=(t*.5+k/n)%1;ell(x+sin(p*7+k)*14*p,y-p*110,9+p*16,9+p*14,'#fff',0,.5*(1-p)*Math.min(1,p*4))}}
function kitchen(t){
  rect(0,0,1280,720,'#fbeed5');for(let x=0;x<1280;x+=70)stroke([[x,250],[x,480]],'#e8d5ae',2);for(let y=250;y<481;y+=58)stroke([[0,y],[1280,y]],'#e8d5ae',2);
  for(const x of [40,240,860,1060]){rect(x,40,185,170,'#7fb8a8',3,8);ell(x%400<200?x+160:x+25,150,7,7,'#ffd34d')}
  rect(490,60,300,200,'#9fd6f2',3,10);cloud(560+sin(t*.3)*30,120,.7);ell(740,100,24,24,'#ffe27a',0);stroke([[640,60],[640,260]],'#8a5232',10);
  rect(0,590,1280,130,'#c98a5c');for(let x=0;x<1280;x+=120)stroke([[x,590],[x-60,720]],'#b0754a',3);
  rect(30,450,450,170,'#4a8f87',3,8);rect(20,430,470,30,'#e9e2d3',3,6);for(const x of [60,200,340]){rect(x,480,110,110,'#5aa69d',3,8);ell(x+55,500,6,6,'#ffd34d')}
  rect(120,412,150,20,'#3b3b42',3,4);for(let k=0;k<3;k++){const f=sin(t*17+k*2)*4;poly([[165+k*30,432],[175+k*30,416-f],[187+k*30,432]],'#ff8c2b',0)}
  path([[130,356],[135,410],[150,414,240,414,255,410],[260,356]]);c.closePath();fill('#d9534a',3.5);rect(120,348,150,14,'#b83e37',3,6);ell(195,345,14,9,'#3b3b42');steam(195,335,t,7);
  rect(310,412,140,18,'#33333a',3,8);stroke([[440,418],[500,404]],'#33333a',13);for(const x of [352,408]){ell(x,408,28,9,'#fff');ell(x,406,11,5,'#ffc52e',0)}
  rect(1110,250,150,370,'#dfe9ee',3,14);stroke([[1110,370],[1260,370]],INK,3);rect(1128,300,12,50,'#9fb0ba',2,5);rect(1128,395,12,70,'#9fb0ba',2,5);
}
function home(t){
  vgrad(0,540,'#fbe8c8','#f4d3a4');rect(0,540,1280,180,'#b9774a');for(const y of [580,630,690])stroke([[0,y],[1280,y]],'#a4653c',3);stroke([[0,540],[1280,540]],'#8a5232',8);
  rect(70,110,230,200,'#9fd6f2',3,10);ell(250,155,25,25,'#ffe27a',0);cloud(130+sin(t*.25)*25,180,.7);stroke([[185,110],[185,310]],'#8a5232',9);stroke([[70,210],[300,210]],'#8a5232',9);
  for(const [x,s] of [[60,1],[310,-1]])poly([[x,95],[x+50*s,105],[x+20*s,230],[x+45*s,350],[x-15*s,355]],'#e8785e');stroke([[40,95],[330,95]],'#6b3f28',9);
  for(const [x,y,w,h,f] of [[430,120,130,100,'#9ed0c8'],[590,95,100,130,'#f2b3a0'],[720,130,110,85,'#f6d77a']]){rect(x,y,w,h,'#8a5232',3,6);rect(x+10,y+10,w-20,h-20,f);poly([[x+10,y+h-10],[x+w*.4,y+h*.4],[x+w*.6,y+h*.68],[x+w*.72,y+h*.55],[x+w-10,y+h-10]],'#6f9f6a',0)}
  rect(370,345,520,170,'#3f8f87',3,40);rect(350,450,560,115,'#4aa29a',3,26);for(const x of [325,875])rect(x,405,70,165,'#357d76',3,28);
  rect(1050,150,180,392,'#6b3f28',3,4);rect(1062,162,156,378,'#a9713f',3);ell(1080,360,7,7,'#ffd34d');
  ell(640,645,430,62,'#d9584a',3);ell(640,645,370,46,'#f6d77a',0);ell(640,645,350,40,'#d9584a',0);
}

/* ---------- kịch bản ---------- */
const NAMES={b:'Phong',m:'Mẹ',d:'Bố',v:'Chó Vện',c:'Mèo Mướp'};
const BGS={road:'Đường đi học',yard:'Sân nhà',kitchen:'Bếp',home:'Phòng khách'};
const SLOT={b:640,m:380,d:900,v:830,c:250};
const ACTS={idle:'Đứng nói',enterL:'Đi vào từ trái',enterR:'Đi vào từ phải',run:'Chạy vào',exit:'Đi ra ngoài',walk:'Đi bộ trên đường',wave:'Vẫy tay',cheer:'Nhảy mừng',show:'Khoe bài điểm 10',hug:'Ôm',explain:'Giải thích',point:'Chỉ tay',think:'Suy nghĩ',head:'Gãi đầu',shush:'Suỵt',cook:'Nấu ăn',hip:'Chống nạnh',gift:'Tặng ô tô đồ chơi',clap:'Vỗ tay',dance:'Nhảy múa',jump:'Nhảy cao',laugh:'Cười to',cry:'Khóc',sad:'Buồn',angry:'Tức giận',surprise:'Ngạc nhiên',greet:'Khoanh tay chào',shake:'Lắc đầu',nap:'Ngủ gật',eat:'Ăn cơm',phone:'Nghe điện thoại',read:'Đọc sách',kick:'Đá bóng',gym:'Tập thể dục',heart:'Thả tim'};
const DACTS={idle:'Vẫy đuôi',sleep:'Ngủ',enterL:'Vào từ trái',enterR:'Vào từ phải',run:'Chạy vào',exit:'Chạy ra ngoài',cheer:'Nhảy mừng',sit:'Ngồi',bark:'Sủa',paper:'Ngoạm bài kiểm tra',spin:'Xoay vòng',stand:'Đứng hai chân',around:'Chạy quanh',ask:'Hỏi (nghiêng đầu)',wink:'Láu lỉnh (nháy mắt)',play:'Rủ chơi',hop:'Nhảy chân sáo'};
const CACTS={idle:'Đứng vẫy đuôi',sit:'Ngồi',sleep:'Ngủ',enterL:'Vào từ trái',enterR:'Vào từ phải',run:'Chạy vào',exit:'Chạy ra ngoài',around:'Chạy quanh',hop:'Nhảy chân sáo',cheer:'Cười tít',bark:'Kêu meo meo',ask:'Hỏi (nghiêng đầu)',wink:'Nháy mắt',
  teach:'Dạy bảo',think:'Suy nghĩ',doubt:'Nghi ngờ',surprise:'Ngạc nhiên',angry:'Cáu (xù lông)',sad:'Buồn',lick:'Liếm chân',yawn:'Ngáp',stretch:'Vươn vai',play:'Rình vồ',paper:'Ngoạm bài kiểm tra',spin:'Xoay vòng'};
const PET=w=>w==='v'||w==='c',actsOf=w=>w==='v'?DACTS:w==='c'?CACTS:ACTS;
/* Thú nói: chỉ loài vật mới hiểu. Cảnh toàn thú thì nghe được tiếng nói, có người trong cảnh thì chỉ nghe gâu gâu, meo meo. */
const HEAR={'':'Nghe: tự chọn',talk:'Nghe: tiếng nói',cry:'Nghe: gâu / meo'};
const HEARW={talk:['tiếng nói','tiếng người'],cry:['gâu gâu','meo meo','tiếng kêu']};
const heard=(ln,cast)=>ln.hear||(cast.some(k=>!PET(k))?'cry':'talk');
const L=(who,text,act='idle')=>({who,text,act});
/* Nhân vật tự tạo, lưu trên máy này. */
let customs=[];
try{customs=JSON.parse(localStorage.getItem('phim-nhan-vat'))||[]}catch(e){}
const BASE={nam:'d',nu:'m',trai:'b',gai:'b'};
const outfitOf=n=>n.outfit||(n.type==='nu'||n.type==='gai'?'dress':n.type==='nam'?'collar':'tee');
function specOf(n){const fem=n.type==='nu'||n.type==='gai',base=BASE0[BASE[n.type]],top=outfitOf(n),bare=['dress','skirt','shorts'].includes(top);
  return {...base,kind:n.type,style:n.style,dress:fem,top,skin:n.skin,hair:n.hairColor,shirt:{blouse:'#ffffff',chef:'#ffffff',soldier:'#5d7a3a'}[top]||n.shirt,pants:bare?n.skin:top==='soldier'?'#4c6330':n.pants,bottom:n.pants,shoe:n.shoe,shoeStyle:n.shoeStyle,glasses:n.glasses,beard:n.beard,hat:n.hat,face:n.face||base.face,eyes:n.eyes||base.eyes,nose:n.nose||'nho',mouth:n.lips||'vua',brow:n.brow||'cong',old:n.old}}
const addSpec=n=>{SPEC[n.id]=specOf(n);NAMES[n.id]=n.name};
customs.forEach(addSpec);
const people=()=>['b','m','d',...customs.map(n=>n.id),'v','c'];
const kid=w=>SPEC[w]&&(SPEC[w].kind==='trai'||SPEC[w].kind==='gai');
const voiceOf=w=>{const n=customs.find(x=>x.id===w);return n?n.voice||'TE6-01':doc.voices[w]};
/* Chỗ đứng: cảnh chỉ có gia đình thì như cũ, có người mới thì chia đều cho khỏi đè nhau. */
function layout(cast){
  const hs=people().filter(k=>!PET(k)&&cast.includes(k));
  if(!hs.length&&cast.includes('v')&&cast.includes('c'))return {v:830,c:450};
  if(!hs.some(k=>k.startsWith('n')))return {...SLOT,v:cast.includes('d')?1100:SLOT.v,c:cast.includes('m')?150:SLOT.c};
  const out={v:1180,c:80},end=cast.includes('v')?1010:1090;
  hs.forEach((k,i)=>out[k]=hs.length===1?640:190+i*(end-190)/(hs.length-1));
  return out;
}
const SAMPLE=()=>({voices:{b:'TE6-01',m:'Trúc Ly',d:'Minh Đức',v:'TE3-03',c:'Adam bựa'},scenes:[
 {bg:'road',cast:['b'],lines:[L('b','A ha! Điểm mười môn toán! Mình phải chạy về khoe bố mẹ mới được.','show')]},
 {bg:'yard',cast:['b','v'],lines:[L('v','','sleep'),L('b','Vện ơi! Anh về rồi đây!','wave'),L('v','','cheer'),L('b','Từ từ thôi nào, nhột quá!','hug')]},
 {bg:'kitchen',cast:['m','b'],lines:[L('m','Phải nấu nhanh kẻo con trai về lại kêu đói.','cook'),L('b','Mẹ ơi! Con được điểm mười môn toán đấy!','run'),L('m','Trời ơi, con mẹ giỏi quá! Mẹ đang nấu món con thích đây.','cheer')]},
 {bg:'home',cast:['m','d','b','v'],lines:[L('d','Ôi chao, con trai bố quá giỏi!','enterR'),L('d','Bố thưởng cho con một chiếc ô tô Mẹc xe đéc!','gift'),L('b','Con cảm ơn bố ạ!','cheer')]}]});

let doc;
try{doc=JSON.parse(localStorage.getItem('phim-kich-ban'))}catch(e){}
if(!doc||!Array.isArray(doc.scenes))doc=SAMPLE();
doc.voices={b:'TE6-01',m:'Trúc Ly',d:'Minh Đức',v:'TE3-03',c:'Adam bựa',...doc.voices};
if(!doc.vven){if(doc.voices.v==='TE6-02')doc.voices.v='TE3-03';doc.vven=1}
for(const sc of doc.scenes){sc.cast=sc.cast.filter(k=>NAMES[k]);sc.lines=sc.lines.filter(l=>NAMES[l.who])}
const store=()=>{try{localStorage.setItem('phim-kich-ban',JSON.stringify(doc))}catch(e){}};

function el(tag,props,...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e}
function select(map,value,on){const s=el('select');for(const [k,v] of Object.entries(map))s.append(new Option(v,k));s.value=value;s.onchange=()=>on(s.value);return s}
function render(){
  const root=$('scenes');root.textContent='';
  doc.scenes.forEach((sc,i)=>{
    const box=el('div',{className:'box'});
    const head=el('div',{className:'bar'},el('strong',{textContent:'Cảnh '+(i+1)}),select(BGS,sc.bg,v=>{sc.bg=v;store();still(i)}));
    const cast=el('span',{className:'cast'},'Có mặt: ');
    for(const k of people()){const cb=el('input',{type:'checkbox',checked:sc.cast.includes(k)});cb.onchange=()=>{sc.cast=people().filter(x=>x===k?cb.checked:sc.cast.includes(x));store();still(i)};cast.append(el('label',{},cb,' '+NAMES[k]))}
    head.append(cast,el('button',{className:'mini',textContent:'Xoá cảnh',onclick:()=>{doc.scenes.splice(i,1);store();render()}}));
    box.append(head);
    sc.lines.forEach((ln,j)=>{
      const who=select(NAMES,ln.who,v=>{ln.who=v;if(!(ln.act in actsOf(v)))ln.act='idle';if(!sc.cast.includes(v))sc.cast.push(v);store();render()});
      const t=el('textarea',{rows:1,value:ln.text,maxLength:300,placeholder:PET(ln.who)?NAMES[ln.who]+' muốn nói gì? (để trống nếu chỉ làm động tác)':'Lời nói (để trống nếu chỉ làm động tác)'});
      t.oninput=()=>{ln.text=t.value;store()};
      box.append(el('div',{className:'line'},who,t,select(actsOf(ln.who),ln.act,v=>{ln.act=v;store()}),PET(ln.who)?el('span',{className:'petsel'},select(MOODS,ln.mood||'',v=>{ln.mood=v;store()}),select(HEAR,ln.hear||'',v=>{ln.hear=v;store()})):select(FACES,ln.face||'',v=>{ln.face=v;store()}),el('button',{className:'mini',textContent:'✕',title:'Xoá dòng',onclick:()=>{sc.lines.splice(j,1);store();render()}})));
    });
    box.append(el('button',{className:'mini',textContent:'+ Thêm dòng',style:'margin-top:8px',onclick:()=>{const prev=sc.lines[sc.lines.length-1];sc.lines.push(L(prev?prev.who:sc.cast[0]||'b',''));store();render()}}));
    root.append(box);
  });
}

/* ---------- bộ đọc ---------- */
let worker=null,waiting=null,audioCtx=null,voiceMap={},cache=new Map(),run=0;
function engine(){
  if(worker)return worker;
  worker=new Worker('tts/v3worker.js');
  worker.onerror=e=>{const w=waiting;waiting=null;killWorker();if(w)w.no(new Error(e.message||'trình duyệt chặn bộ đọc'))};
  worker.onmessage=e=>{const d=e.data;
    if(d.loading!=null&&waiting)say('Đang tải bộ đọc: '+d.loading+'%…');
    if(d.error){const w=waiting;waiting=null;killWorker();if(w)w.no(new Error(d.error))}
    if(d.blob&&waiting){const w=waiting;waiting=null;w.ok(d.blob)}};
  worker.postMessage({preload:true});
  return worker;
}
function killWorker(){if(worker)worker.terminate();worker=null}
async function speak(voice,line){
  const key=voice+'|'+line;
  if(cache.has(key))return cache.get(key);
  const blob=await new Promise((ok,no)=>{waiting={ok,no};engine().postMessage({text:line,speed:1,voice})});
  const buf=await audioCtx.decodeAudioData(await blob.arrayBuffer());
  const a=buf.getChannelData(0).slice();let peak=1e-6;for(const v of a)peak=Math.max(peak,abs(v));for(let i=0;i<a.length;i++)a[i]*=.82/peak;
  cache.set(key,a);return a;
}

/* ---------- tiếng chó mèo ghi âm thật (tieng/NGUON.txt); máy tạo tiếng chỉ dùng khi không tải được file ---------- */
const MOODS={'':'Tiếng: tự chọn',binh:'Bình thường',vui:'Vui',doi:'Đói',so:'Hoảng sợ',buon:'Buồn',cau:'Cáu'};
const MOODW={binh:['bình thường'],vui:['vui','vui vẻ','mừng'],doi:['đói','đói bụng'],so:['sợ','hoảng sợ','sợ hãi','hoảng'],buon:['buồn','tủi thân'],cau:['cáu','giận','tức']};
const CRYW={v:{binh:'Gâu!',vui:'Gâu gâu!',doi:'Ư ử…',so:'Ẳng ẳng!',buon:'Hu… ư…',cau:'Gừừ!'},c:{binh:'Meo!',vui:'Meo… rừ rừ',doi:'Meo meo!',so:'Méo!',buon:'Meoooo…',cau:'Ngoaoo!'}};
const ACTMOOD={cheer:'vui',hop:'vui',play:'vui',wink:'vui',angry:'cau',sad:'buon',surprise:'so'};
const moodOf=(ln)=>ln.mood||ACTMOOD[ln.act]||'binh';
const sounds={};let soundsReady=null;
function loadSounds(){
  return soundsReady||=(async()=>{const dec=new OfflineAudioContext(1,1,SR);
    await Promise.all(['v','c'].flatMap(w=>Object.keys(MOODW).map(async m=>{try{const r=await fetch('tieng/'+w+'-'+m+'.mp3');if(!r.ok)return;
      sounds[w+m]=(await dec.decodeAudioData(await r.arrayBuffer())).getChannelData(0).slice()}catch(e){}})))})();
}
function synth(who){const n=Math.round((who==='c'?.55:.16)*SR),out=new Float32Array(n);let ph=0;
  for(let i=0;i<n;i++){const k=i/n,f=who==='c'?520+330*sin(PI*Math.min(1,k*1.25))-170*k*k:520*Math.exp(-i/SR*3.5)+170;ph+=2*PI*f/SR;
    let v=0;for(let h=1;h<8;h++)v+=sin(ph*h)/h;out[i]=v*.15*Math.min(1,k*14)*Math.min(1,(1-k)*4)}return out}
const sound=(who,mood='binh')=>sounds[who+mood]||synth(who);
/* Câu thú nói khi có người nghe: chỉ còn tiếng kêu, câu dài thì kêu nhiều lần hơn. */
function cryOf(who,line,mood){const one=sound(who,mood),sec=one.length/SR,words=line.split(/\s+/).filter(Boolean).length;
  const count=cl(Math.ceil(words/4),1,sec<.6?3:sec<1.2?2:1),gap=Math.round(.18*SR);
  const out=new Float32Array(count*one.length+(count-1)*gap);for(let k=0;k<count;k++)out.set(one,k*(one.length+gap));return {a:out,text:CRYW[who][mood]}}

/* ---------- dựng thời gian ---------- */
async function build(my){
  await loadSounds();
  const scenes=doc.scenes.filter(s=>s.lines.length);
  if(!scenes.length)throw new Error('Chưa có dòng nào');
  const castOf=s=>[...new Set([...s.cast,...s.lines.map(l=>l.who)])];
  const total=scenes.reduce((n,s)=>n+s.lines.filter(l=>l.text.trim()&&!(PET(l.who)&&heard(l,castOf(s))==='cry')).length,0);let done=0,T=0;
  const out=[];
  for(const sc of scenes){
    const cast=[...new Set([...sc.cast,...sc.lines.map(l=>l.who)])];
    let t=.6;const events=[];
    for(const ln of sc.lines){
      let a=null,fake=false,cry=false,line=ln.text.trim();
      if(PET(ln.who)){const has=/[\p{L}\p{N}]/u.test(line);if(has?heard(ln,cast)==='cry':!!ln.mood){const k=cryOf(ln.who,line,moodOf(ln));a=k.a;cry=true;line=k.text}}
      const ask=PET(ln.who)&&ln.act==='idle'&&/\?\s*$/.test(ln.text);
      if(cry);else if(line&&/[\p{L}\p{N}]/u.test(line)){if($('voice').checked){say('Đang đọc câu '+(++done)+' / '+total+'…');a=await speak(voiceOf(ln.who),line);if(my!==run)return null}
        else{fake=true;a=new Float32Array(Math.round((.5+line.length*.065)*SR));for(let i=0;i<a.length;i++)a[i]=.2*abs(sin(i/SR*14))}}
      else line='';
      const moving=['enterL','enterR','run','exit','walk'].includes(ln.act);
      const dur=a?a.length/SR+.45:(moving?2.4:ln.act==='sleep'?2:2.5);
      events.push({s:t,e:t+dur,who:ln.who,mood:ln.mood||'',act:ask?'ask':ln.act,face:ln.face||'',a,fake,cry,text:line});t+=dur;
    }
    out.push({bg:sc.bg,cast,events,start:T,dur:t+.8});T+=t+.8;
  }
  return {scenes:out,total:T};
}

/* ---------- diễn ---------- */
const arm=(name,side,t)=>{
  const R=side===1;
  switch(name){
    case 'wave':return R?[125,165+28*sin(t*10)]:[18,10];
    case 'show':return R?[70,155]:[18,10];
    case 'cheer':return [112+sin(t*9+side)*9,148+sin(t*9+side)*16];
    case 'hip':return [48,-38];
    case 'hug':return [62+sin(t*3)*4,88+sin(t*3)*6];
    case 'explain':return R?[32+sin(t*2.6)*8,95+sin(t*4.2)*28]:[16,10];
    case 'think':return R?[28,-148+sin(t*7)*3]:[40,-60];
    case 'cook':return R?[30,-25]:[68+sin(t*6)*7,80+sin(t*6+1.4)*22];
    case 'head':return R?[112+sin(t*11)*5,-132+sin(t*11)*12]:[20,12];
    case 'shush':return R?[30,-155]:[16,10];
    case 'point':case 'gift':return R?[88,96+sin(t*5)*5]:[16,10];
    case 'clap':return [40,-72+22*abs(sin(t*9))];
    case 'dance':return R?[100+sin(t*6)*45,135+sin(t*6)*45]:[100-sin(t*6)*45,135-sin(t*6)*45];
    case 'jump':return [138,166];
    case 'laugh':return [38,-64+sin(t*14)*5];
    case 'cry':return [22,-150+sin(t*8+side)*6];
    case 'sad':return [6,2];
    case 'angry':return [50,-42+sin(t*24)*3];
    case 'surprise':return [72,152];
    case 'greet':return [20,-82];
    case 'eat':return R?[26,-128-18*abs(sin(t*3.5))]:[34,-78];
    case 'phone':return R?[38,-162]:[14,10];
    case 'read':return [28,-74];
    case 'kick':return [42+sin(t*5+side)*10,60+sin(t*5+side)*14];
    case 'gym':return [96+sin(t*4)*68,104+sin(t*4)*72];
    case 'heart':return R?[72,150+sin(t*4)*8]:[30,-60];
    case 'run':return [30+sin(t*11+side*1.57)*28,70+sin(t*11+side*1.57)*35];
    case 'walk':case 'enterL':case 'enterR':case 'exit':return [20+sin(t*8+side*1.57)*16,18+sin(t*8+side*1.57)*24];
    default:return [13+sin(t*1.8+side)*2,8+sin(t*1.8+side)*3];
  }
};
const MOVE=['enterL','enterR','run','exit'];
function actorState(sc,who,t){
  const mine=sc.events.filter(e=>e.who===who);
  const first=mine[0];
  const home=layout(sc.cast)[who];
  let x=home,visible=true,walking=0,dir=who==='d'||who==='v'?-1:1,cur=null,prev=null;
  if(first&&['enterL','enterR','run'].includes(first.act)&&t<first.s){visible=false}
  for(const e of mine){if(e.s>t)break;prev=cur;cur=e}
  if(cur&&MOVE.includes(cur.act)){
    const span=Math.min(cur.e-cur.s,cur.act==='run'?1.6:2.4),u=(t-cur.s)/span;
    const from=cur.act==='enterR'?1420:cur.act==='exit'?home:-140,to=cur.act==='exit'?(home<640?-160:1440):home;
    x=from+(to-from)*ease(u);if(u<1){walking=1;dir=to>from?1:-1}else if(cur.act==='exit')visible=false;
  }
  return {x,visible,walking,dir,cur,prev};
}
const blink=(t,o,p)=>(t+o)%p<.14;
function mouthLevel(e,t){
  if(!e||!e.a)return null;const i=Math.floor((t-e.s-.12)*SR);if(i<0||i>=e.a.length)return null;
  let sum=0,n=0;for(let k=Math.max(0,i-500);k<Math.min(e.a.length,i+1500);k+=4){sum+=e.a[k]*e.a[k];n++}
  return cl(Math.sqrt(sum/n)/.2);
}
function camera(sc,t){
  const key=e=>e.a&&!PET(e.who)&&!MOVE.includes(e.act)?[cl(layout(sc.cast)[e.who],460,820),who_y(e.who),1.22]:[640,360,1];
  let cur=[640,360,1],prev=cur,at=0;
  for(const e of sc.events){if(e.s>t)break;prev=cur;cur=key(e);at=e.s}
  const k=ease((t-at)/.9),v=prev.map((p,i)=>p+(cur[i]-p)*k);
  v[0]=cl(v[0],W/2/v[2],W-W/2/v[2]);v[1]=cl(v[1],H/2/v[2],H-H/2/v[2]);return v;
}
const who_y=w=>kid(w)?470:400;
function drawFrame(film,T,subs){
  let sc=film.scenes[0];for(const s of film.scenes)if(T>=s.start)sc=s;
  const t=T-sc.start;
  const speaking=sc.events.find(e=>e.a&&t>=e.s&&t<e.e);
  const walkEv=sc.bg==='road'?sc.events:[];
  let off=0;for(const e of walkEv)if(e.act==='walk')off+=cl(t-e.s,0,e.e-e.s)*260;
  const [cx,cy,z]=camera(sc,t);
  c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-cx,-cy);
  if(sc.bg==='road')road(t,off);else if(sc.bg==='yard')yard(t);else if(sc.bg==='kitchen')kitchen(t);else home(t);
  const gift=sc.events.find(e=>e.act==='gift'&&t>e.s+1);
  for(const who of ['m','d',...customs.map(n=>n.id),'b','v','c']){
    if(!sc.cast.includes(who))continue;
    const st=actorState(sc,who,t);if(!st.visible)continue;
    const active=st.cur&&t<st.cur.e;
    let act=st.cur?st.cur.act:'idle';if(!active&&!['sleep','sit','paper','cook'].includes(act))act='idle';
    if(PET(who)){
      const dg=who==='v',talking=speaking&&speaking.who===who,lv=talking?mouthLevel(speaking,t):null;
      const d={t,mood:act,dir:st.dir,ph:t*14,run:st.walking,dy:0,bow:0,tail:sin(t*(active?17:8)),tilt:sin(t*2)*.06,mouth:dg?.45+.2*sin(t*9):0,sleep:act==='sleep',paper:act==='paper',rot:0,sit:0,blink:blink(t,dg?.4:1.7,dg?3.3:4.1),happy:false};
      let x=st.x;const u=active?t-st.cur.s:0;
      /* quay mặt về phía bạn đang nói chuyện */
      if(!st.walking){const other=speaking&&speaking.who!==who?speaking.who:sc.cast.find(k=>PET(k)&&k!==who);if(other){const o=layout(sc.cast)[other];if(o!==undefined&&Math.abs(o-x)>60)d.dir=o>x?1:-1}}
      if(act==='sleep')d.ph=t*2.2;
      if(act==='cheer'){const j=abs(sin(u*4.2));d.dy=j*(dg?115:85);d.rot=-j*.33;d.run=.35;d.happy=true;d.mouth=dg?.8:.3}
      if(act==='sit')d.sit=ease(u*2);
      if(act==='bark'){d.dy=abs(sin(t*9))*(dg?20:8);d.mouth=u%.6<.3?.9:.1}
      if(act==='paper'){d.run=.8;d.mouth=0;d.happy=true;x+=sin(u*2.4)*220;d.dir=cos(u*2.4)>0?1:-1}
      if(act==='spin'){d.dir=sin(u*9)>0?1:-1;d.run=.7;d.happy=true}
      if(act==='stand'){d.rot=-.62*ease(u*3);d.dy=38*ease(u*3);d.happy=true}
      if(act==='around'){d.run=1;x+=sin(u*2.4)*240;d.dir=cos(u*2.4)>0?1:-1}
      if(act==='play'&&active){d.bow=ease(u*4)*(.85+.15*sin(t*9));d.tail=sin(t*20);d.dy=abs(sin(t*7))*6}
      if(act==='hop'&&active){const j=abs(sin(u*5.2));d.dy=j*60;d.rot=-.1*cos(u*5.2);d.run=.45;x+=sin(u*1.7)*130;d.dir=cos(u*1.7)>0?1:-1}
      if(act==='wink')d.tail=sin(t*12);
      /* Vện hiếu động: đứng yên một lúc là lại nhảy cẫng */
      if(dg&&act==='idle'&&!talking&&!st.walking){const k=mod(t,4.6)-3.9;if(k>0&&k<.5)d.dy=sin(k/.5*PI)*30}
      if(st.walking)d.run=dg||act==='run'?1:.55;
      d.u=u;
      if(talking){d.mouth=lv===null?0:lv*.95;d.tilt+=sin(t*7)*.05;if(!d.dy&&act!=='sit')d.dy=abs(sin(t*6))*4}
      else if(speaking)d.mouth=dg?.12:0;
      (dg?dog:cat)(x,684,d,1.0);
      const top=dg?225:215;
      if(active&&act==='ask'&&!d.sleep)text('?',x+d.dir*112,684-top-d.dy+sin(t*5)*8,64,'#2f6fb0');
      if(talking&&speaking.cry&&t<speaking.e-.2)text(speaking.text,x+d.dir*20,684-top-34-d.dy,40,dg?'#ff6f3c':'#3f73a8');
      else if(active&&!st.cur.a&&(act==='bark'||act==='cheer')&&u%1.1<.45)text(CRYW[who][moodOf(st.cur)],x+10,684-top-19,44,'#ff6f3c');
      continue;
    }
    const e=st.cur,u=e?t-e.s:0;
    const name=a=>MOVE.includes(a)&&!st.walking?'idle':a;
    const k=ease(u/.45),prevAct=st.prev?(MOVE.includes(st.prev.act)||st.prev.act==='idle'?'idle':st.prev.act):'idle';
    const mix=side=>{const a=arm(name(prevAct),side,t),b=arm(name(act),side,t);return a.map((v,i)=>v+(b[i]-v)*k)};
    const talking=speaking&&speaking.who===who,lv=talking?mouthLevel(speaking,t):null;
    const o={b:1.3,m:.2,d:2.2}[who]??(+who.slice(1)*.7)%3;
    const p={armL:mix(-1),armR:mix(1),ph:t*(act==='run'?12:9),walk:st.walking||(act==='walk'&&active?1:0),dy:0,lean:0,tilt:sin(t*1.5+o)*.025,
      look:speaking&&!talking&&speaking.who!==who?cl((layout(sc.cast)[speaking.who]-st.x)/250,-1,1):0,mouth:lv,happy:false,blink:blink(t,o,{b:2.9,m:3.4,d:3.9}[who]||3.2),
      apron:who==='m'&&sc.bg==='kitchen',bag:who==='b'&&(sc.bg==='road'||sc.bg==='yard'),paper:who==='b'&&act==='show'};
    p.t=t;p.u=u;p.kick=0;p.face='';p.act=active?act:'idle';
    if(active){
      if(['cry','sad','angry','surprise','nap'].includes(act))p.face=act;
      if(e.face)p.face=e.face;
      if(act==='dance'){p.lean=sin(t*6)*.11;p.dy=abs(sin(t*6))*16;p.happy=lv===null}
      if(act==='jump'){p.dy=abs(sin(u*4.2))*130;p.happy=lv===null}
      if(act==='laugh'){p.dy=abs(sin(t*13))*8;p.tilt-=.08;p.happy=true}
      if(act==='clap'||act==='heart')p.happy=lv===null;
      if(act==='cry')p.tilt+=.07;
      if(act==='sad')p.tilt+=.17;
      if(act==='greet'){p.tilt+=.2*ease(u/.5)*(1+sin(u*3))/2+.05;p.lean=.05}
      if(act==='shake'){p.look=sin(t*9);p.tilt+=sin(t*9)*.1}
      if(act==='nap')p.tilt=.22+sin(t*1.6)*.07;
      if(act==='gym')p.dy=abs(sin(t*4))*10;
      if(act==='kick'){const q=u%1.6;p.kick=q<.55?sin(q/.55*PI):0;p.look=.7}
      if(act==='angry')p.dy=abs(sin(t*18))*3;
    }
    if(st.walking){p.lean=.05*st.dir;p.look=st.dir*.7;
      if(['idle','walk','enterL','enterR','exit'].includes(p.act)){const w=sin(p.ph)*22;p.armL=[14+w*.5,12+w];p.armR=[14-w*.5,12-w]}}
    if(act==='walk'&&active){p.look=.6;p.lean=.04}
    if(talking){p.tilt+=sin(t*5.5)*.04;p.dy=abs(sin(t*6))*3}
    if(act==='cheer'&&active){p.dy=abs(sin(u*7))*44;p.happy=lv===null}
    if(act==='hug'&&active){p.lean=sin(t*7)*.03;p.happy=lv===null}
    person(who,st.x,kid(who)?676:664,p,1.06);
  }
  if(gift){const u=ease((t-gift.s-1)*2);car(770,716-sin(cl((t-gift.s-1)/.6)*PI)*90,.85*u+.01)}
  c.restore();
  if(subs&&speaking&&!speaking.cry&&t<speaking.e-.25){
    c.font='bold 27px system-ui,sans-serif';const lines=[''];
    for(const w of (PET(speaking.who)?NAMES[speaking.who].split(' ').pop()+': '+speaking.text:speaking.text).split(/\s+/)){const q=(lines[lines.length-1]+' '+w).trim();if(c.measureText(q).width>1100)lines.push(w);else lines[lines.length-1]=q}
    lines.slice(-3).forEach((l,i,a)=>{const y=700-(a.length-1-i)*40,wd=c.measureText(l).width;rr(640-wd/2-14,y-29,wd+28,39,10,'#000',0,.55);text(l,640,y,27,{b:'#ffe27a',m:'#ffd0dc',d:'#cfe8ff',v:'#ffc58a',c:'#d5f5b0'}[speaking.who]||'#fff')});
  }
  const f=Math.min(1,t/.35,(sc.dur-t)/.35);
  if(f<1){c.globalAlpha=1-cl(f);c.fillStyle='#2b1a15';c.fillRect(0,0,W,H);c.globalAlpha=1}
}
function still(i){
  if(player)return;const sc=doc.scenes[i]||doc.scenes[0];if(!sc)return;
  drawFrame({scenes:[{bg:sc.bg,cast:sc.cast,events:[],start:0,dur:10}],total:10},1,false);
}

/* ---------- âm thanh ---------- */
function mixdown(film,music){
  const mix=new Float32Array(Math.ceil(film.total*SR)),duck=new Uint8Array(mix.length);
  const put=(t,x,g=1)=>{const i=Math.round(t*SR);for(let k=0;k<x.length&&i+k<mix.length;k++)mix[i+k]+=x[k]*g};
  for(const sc of film.scenes)for(const e of sc.events){
    if(e.a&&!e.fake){const s=sc.start+e.s+.12;put(s,e.a);duck.fill(1,Math.max(0,Math.round((s-.15)*SR)),Math.min(mix.length,Math.round((s+e.a.length/SR+.2)*SR)))}
    if(PET(e.who)&&!e.a&&(e.act==='bark'||e.act==='cheer'))for(let t=e.s;t<e.e-.3;t+=1.1)put(sc.start+t,sound(e.who,moodOf(e)));
  }
  if(music){
    const scale=[261.6,293.7,329.6,392,440,523.3,587.3,659.3],tune=[0,2,3,4,3,2,3,1,2,4,5,4,3,2,1,0,3,5,6,7,6,5,4,3,2,3,4,2,1,2,0,0];
    const note=(f,d,decay)=>{const x=new Float32Array(Math.round(d*SR));for(let i=0;i<x.length;i++){const s=i/SR;x[i]=(sin(2*PI*f*s)+.28*sin(4*PI*f*s))*Math.exp(-s*decay)*Math.min(1,s*250)}return x};
    const notes=scale.map(f=>note(f,.8,5.5)),bass=[0,3,4,0].map(i=>note(scale[i]/2,1.5,2.5));
    let g=1;const beat=.4;
    const add=(t,x,v)=>{const i=Math.round(t*SR);for(let k=0;k<x.length&&i+k<mix.length;k++){g+=((duck[i+k]?.45:1)-g)*.0002;mix[i+k]+=x[k]*v*g}};
    for(let k=0;k*beat<film.total;k++){add(k*beat,notes[tune[k%32]],.055);if(k%4===0)add(k*beat,bass[(k/8|0)%4],.045)}
  }
  for(let i=0;i<mix.length;i++)mix[i]=Math.tanh(mix[i]);
  return mix;
}

/* ---------- phát và quay ---------- */
let player=null,videoBlob=null,videoName='',videoUrl=null;
function say(t){$('status').textContent=t}
/* Giữ lại video mới nhất ngay trên máy (IndexedDB) để tải lại trang vẫn còn. */
function db(mode,fn){
  return new Promise((ok,no)=>{const o=indexedDB.open('phim',1);
    o.onupgradeneeded=()=>o.result.createObjectStore('v');o.onerror=()=>no(o.error);
    o.onsuccess=()=>{const t=o.result.transaction('v',mode),r=fn(t.objectStore('v'));t.oncomplete=()=>{ok(r.result);o.result.close()};t.onerror=t.onabort=()=>no(t.error)}});
}
/* Kho video trên web: tệp nằm ở assets, danh sách nằm ở db nên máy nào mở cũng thấy. */
let assets=null,videos=null,current=null;
const mb=n=>(n/1048576).toFixed(1)+' MB';
const when=t=>new Date(t).toLocaleString('vi-VN');
async function openWeb(){
  if(!window.claude)return;
  const [a,d]=await Promise.all([window.claude.use('assets'),window.claude.use('db')]);
  if(!a||!d){$('libBox').hidden=false;$('libInfo').textContent='· ở chế độ này chưa lưu được lên web, ông đăng nhập đúng tài khoản rồi mở lại.';return}
  assets=a;videos=d.collection('videos');$('libBox').hidden=false;$('libInfo').textContent='· đang nạp…';
  videos.orderBy('time','desc').limit(100).onSnapshot(q=>{
    const list=$('lib');list.textContent='';
    $('libInfo').textContent=q.size?'· '+q.size+' video':'· chưa có video nào';
    for(const doc of q.docs){const v=doc.data();
      const open=el('button',{className:'mini',textContent:'▶ Mở',onclick:()=>openVideo(v)});
      const del=el('button',{className:'mini',textContent:'Xoá',onclick:async()=>{
        if(!confirm('Xoá hẳn video này khỏi web?'))return;
        try{for(const id of v.parts||[v.asset])await assets.delete(id);await videos.doc(doc.id).delete()}catch(e){say('Chưa xoá được ('+(e.code||e.message)+').')}}});
      list.append(el('div',{className:'bar',style:'margin-top:8px'},el('span',{textContent:v.title+' · '+when(v.time)+' · '+v.seconds+' giây · '+mb(v.size),style:'flex:1;min-width:160px'}),open,del));
    }
    if(current&&!current.blob)$('up').hidden=true;
  },()=>{$('libInfo').textContent='· chưa nạp được danh sách, ông tải lại trang.'});
  if(current&&current.blob&&!current.onWeb)$('up').hidden=false;
}
async function openVideo(v){
  current={onWeb:true};videoBlob=null;videoName=v.name;$('save').hidden=true;$('up').hidden=true;
  const ids=v.parts||[v.asset];if(ids.length===1)$('lastVideo').src='/_blob/'+ids[0];else{$('lastVideo').removeAttribute('src');$('lastVideo').load();say('Đang ghép '+ids.length+' phần video…')}$('last').hidden=false;$('lastInfo').textContent='· '+v.title+' · '+when(v.time);
  $('last').scrollIntoView({behavior:'smooth'});
  const mine=current;
  try{const got=[];for(const id of ids){const r=await fetch('/_blob/'+id);if(!r.ok)throw 0;got.push(await r.blob())}
    if(mine!==current)return;videoBlob=new Blob(got,{type:v.type});if(videoUrl)URL.revokeObjectURL(videoUrl);videoUrl=URL.createObjectURL(videoBlob);$('save').hidden=false;if(ids.length>1){$('lastVideo').src=videoUrl;say('Đã mở video.')}}
  catch(e){say('Chưa lấy được video về, ông thử bấm Mở lại.')}
}
/* Mỗi tệp trên web tối đa 32 MB: video lớn hơn thì cắt thành nhiều phần, mở ra ghép lại đúng nguyên bản. */
const PART=30*1048576;
async function split(blob){
  const out=[];
  for(let from=0;from<blob.size;){
    let to=Math.min(blob.size,from+PART);
    if(to<blob.size){ // phần sau không được bắt đầu bằng khoảng trắng hay dấu "<" (kho sẽ từ chối)
      const near=new Uint8Array(await blob.slice(to-256,to+1).arrayBuffer());let i=near.length-1;
      while(i>0&&[9,10,12,13,32,60,239].includes(near[i]))i--;to-=near.length-1-i}
    out.push(blob.slice(from,to,blob.type));from=to;
  }
  return out;
}
async function upload(){
  const cur=current;if(!assets||!cur||!cur.blob)return false;
  $('up').hidden=true;const ids=[];
  try{
    const parts=await split(cur.blob);
    for(let i=0;i<parts.length;i++){
      say('Đang đưa video lên web ('+mb(cur.blob.size)+(parts.length>1?', phần '+(i+1)+' / '+parts.length:'')+'), ông đừng đóng trang…');
      ids.push((await assets.upload(parts[i],{type:cur.blob.type})).id);
    }
    await videos.add({asset:ids[0],parts:ids,name:cur.name,type:cur.blob.type,size:cur.blob.size,time:cur.time,seconds:cur.seconds,title:cur.title});
    cur.onWeb=true;say('Đã lưu video lên web. Máy khác mở trang này cũng thấy.');return true;
  }catch(e){
    for(const id of ids)assets.delete(id).catch(()=>{});
    if(cur===current)$('up').hidden=false;
    say(e.code==='quota_or_state'?'Kho video trên web đầy rồi, ông xoá bớt video cũ rồi bấm "Đưa video này lên web".':'Chưa đưa lên web được ('+(e.code||e.message)+'). Ông bấm "Đưa video này lên web" để thử lại.');return false}
}
function showVideo(v){
  current={blob:null,name:v.name,time:v.time,seconds:v.seconds||0,title:v.title||'Phim hoạt hình'};
  $('up').hidden=!assets;
  videoBlob=new Blob([v.data],{type:v.type});videoName=v.name;current.blob=videoBlob;
  if(videoUrl)URL.revokeObjectURL(videoUrl);videoUrl=URL.createObjectURL(videoBlob);
  $('lastVideo').src=videoUrl;$('last').hidden=false;
  $('lastInfo').textContent='· '+new Date(v.time).toLocaleString('vi-VN')+' · '+(videoBlob.size/1048576).toFixed(1)+' MB';
  $('save').hidden=false;$('save').textContent=/iPhone|iPad|Android/i.test(navigator.userAgent)?'Lưu vào máy':'Tải video';
}
async function keepVideo(blob,name,seconds,title){
  const v={data:await blob.arrayBuffer(),type:blob.type,name,seconds,title,time:Date.now()};
  showVideo(v);
  try{await db('readwrite',s=>s.put(v,'last'));return true}catch(e){return false}
}
db('readonly',s=>s.get('last')).then(v=>{if(v&&!videoBlob&&!current)showVideo(v)}).catch(()=>{}).finally(openWeb);
$('up').onclick=upload;
function busy(on){if(!on&&videoBlob)$('save').hidden=false;if(on)$('lastVideo').pause();$('play').disabled=$('make').disabled=$('load').disabled=$('ai').disabled=$('addScene').disabled=$('sample').disabled=$('clear').disabled=on;$('stop').disabled=!on;$('scenes').inert=on}
function stop(msg){
  run++;
  if(waiting){waiting=null;killWorker()}
  if(player){const p=player;player=null;clearTimeout(p.timer);try{p.src.stop()}catch(e){}if(p.rec&&p.rec.state!=='inactive'){p.rec.onstop=null;p.rec.stop()}}
  busy(false);if(msg)say(msg);
}
async function go(record){
  if(record&&(typeof MediaRecorder!=='function'||!cv.captureStream)){say('Trình duyệt này không quay được video, ông mở bằng Chrome hoặc Edge trên máy tính.');return}
  const my=++run;busy(true);$('save').hidden=true;
  try{
    audioCtx=audioCtx||new AudioContext({sampleRate:SR});await audioCtx.resume();
    const film=await build(my);if(!film||my!==run)return;
    say('Đang trộn âm thanh…');await new Promise(r=>setTimeout(r,30));
    const mix=mixdown(film,$('music').checked),buf=audioCtx.createBuffer(1,mix.length,SR);buf.copyToChannel(mix,0);
    if(my!==run)return;
    const src=audioCtx.createBufferSource();src.buffer=buf;src.connect(audioCtx.destination);
    let rec=null;const chunks=[];let type='';
    drawFrame(film,0,$('subs').checked);
    if(record){
      const dest=audioCtx.createMediaStreamDestination();src.connect(dest);
      const stream=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]);
      type=['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x))||'';
      rec=new MediaRecorder(stream,{mimeType:type||undefined,videoBitsPerSecond:6e6,audioBitsPerSecond:128e3});
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      rec.start(1000);
    }
    const t0=audioCtx.currentTime+.1;src.start(t0);
    player={src,rec,timer:0};
    const tick=()=>{
      if(!player||my!==run)return;
      const T=audioCtx.currentTime-t0;
      if(T>=film.total){
        if(rec){rec.onstop=async()=>{
          const mime=rec.mimeType||type||'video/webm';
          const first=film.scenes.flatMap(s=>s.events).find(e=>e.text);
          const kept=await keepVideo(new Blob(chunks,{type:mime.split(';')[0]}),'phim-hoat-hinh.'+(mime.includes('mp4')?'mp4':'webm'),Math.round(film.total),first?first.text.slice(0,40):'Phim hoạt hình');
          stop('Xong video '+Math.round(film.total)+' giây.'+(kept?'':' Máy không giữ được bản tạm, ông lưu về ngay.'));
          upload()};rec.stop()}
        else stop('Hết phim.');
        return;
      }
      drawFrame(film,Math.max(0,T),$('subs').checked);
      say((rec?'Đang quay video ':'Đang chiếu ')+Math.max(0,Math.floor(T))+' / '+Math.ceil(film.total)+' giây…');
      player.timer=setTimeout(tick,1000/30);
    };
    tick();
  }catch(err){if(my===run)stop('Chưa làm được: '+err.message+($('voice').checked?'. Ông bỏ dấu ở ô "Giọng đọc" rồi bấm lại để xem web dựng phim trước.':''))}
}
const norm=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
const find=(map,name)=>Object.keys(map).find(k=>norm(map[k])===norm(name));
function parse(src){
  const scenes=[],bad=[];let sc=null;
  for(const raw of src.split('\n')){
    const line=raw.replace(/[*#`]/g,'').trim();if(!line)continue;
    const head=line.normalize('NFC').match(/^cảnh\s*\d*\s*[:\-–]\s*(.+)$/i);
    if(head){const bg=find(BGS,head[1].replace(/\.$/,''));if(!bg)bad.push(line);sc={bg:bg||'home',cast:[],lines:[]};scenes.push(sc);continue}
    const m=line.match(/^([^:(]+?)\s*(?:\(([^)]*)\))?\s*(?::\s*(.*))?$/),who=m&&find(NAMES,m[1]);
    if(!who){bad.push(line);continue}
    if(!sc){sc={bg:'home',cast:[],lines:[]};scenes.push(sc)}
    const acts=actsOf(who);let act='',face='',hear='',mood='';
    for(const word of (m[2]||'').split(/[,;+]/)){if(!word.trim())continue;const a=find(acts,word)||(PET(who)&&find(DACTS,word)),f=!PET(who)&&find(FACES,word),h=PET(who)&&Object.keys(HEARW).find(k=>HEARW[k].includes(norm(word))),md=PET(who)&&Object.keys(MOODW).find(k=>MOODW[k].includes(norm(word)));
      if(a&&!act)act=a;else if(f)face=f;else if(h)hear=h;else if(md)mood=md;else bad.push(line)}
    if(!sc.cast.includes(who))sc.cast.push(who);
    sc.lines.push({...L(who,(m[3]||'').slice(0,300),act||'idle'),face,hear,mood});
  }
  return {scenes:scenes.filter(s=>s.lines.length),bad};
}
$('load').onclick=()=>{
  if(player){say('Ông bấm Dừng trước đã.');return}
  const r=parse($('paste').value);
  if(!r.scenes.length){say('Chưa thấy dòng nào đúng mẫu, ví dụ: Phong (Vẫy tay): Con chào bố!');return}
  doc.scenes=r.scenes;store();render();still(0);
  say('Đã nạp '+r.scenes.length+' cảnh.'+(r.bad.length?' Chưa hiểu: '+r.bad.slice(0,3).join(' | '):' Ông bấm Xem thử.'));
  cv.scrollIntoView({behavior:'smooth'});
};
/* Lời kể thường -> kịch bản đúng mẫu, nhờ Claude viết (chỉ chạy khi bấm nút). */
if(window.claude)window.claude.use('sample').then(sample=>{
  if(!sample)return;
  $('ai').hidden=$('aiNote').hidden=false;
  $('ai').onclick=async()=>{
    const story=$('paste').value.trim();
    if(!story){say('Ông gõ ý truyện vào ô trước đã, ví dụ: Phong được điểm 10, về khoe mẹ đang nấu cơm.');return}
    if(player){say('Ông bấm Dừng trước đã.');return}
    $('ai').disabled=true;say('AI đang viết kịch bản…');
    const list=o=>Object.values(o).join(', ');
    const ask='Chuyển ý truyện dưới đây thành kịch bản phim hoạt hình tiếng Việt. Chỉ trả về kịch bản, không giải thích, không dùng markdown.\n'+
      'Mỗi cảnh mở đầu bằng "CẢNH: <tên cảnh>". Cảnh chỉ được chọn trong: '+list(BGS)+'.\n'+
      'Mỗi lượt một dòng: "Tên (Động tác): lời thoại". Tên chỉ được chọn trong: '+list(NAMES)+' (Phong là con trai nhỏ của Bố và Mẹ; Chó Vện là chó nhà, ngây thơ, láu lỉnh, hay chạy nhảy và hay hỏi; Mèo Mướp là bạn của Vện).\n'+
      'Động tác của người chỉ được chọn trong: '+list(ACTS)+'.\n'+
      'Người có thể thêm biểu cảm sau động tác, ví dụ: (Vẫy tay, Cười híp mắt). Biểu cảm chỉ được chọn trong: '+Object.values(FACES).slice(1).join(', ')+'.\n'+
      'Động tác của Chó Vện chỉ được chọn trong: '+list(DACTS)+'. Của Mèo Mướp: '+list(CACTS)+'. Chó và mèo nói được với nhau bằng lời thường (người chỉ nghe gâu gâu, meo meo), ví dụ: Chó Vện (Hỏi): Mướp ơi, trăng có ăn được không?\n'+
      'Lời thoại ngắn, tự nhiên. Nếu ý truyện đã có lời thoại thì giữ nguyên lời. Nhân vật hay nơi chốn không có trong danh sách thì thay bằng cái gần nhất.\n\nÝ truyện:\n'+story.slice(0,4000);
    try{
      const r=await sample(ask,{modelTier:'quick',cache:false});
      if(!parse(r.text).scenes.length)say('AI chưa viết được đúng mẫu, ông bấm lại hoặc kể rõ hơn.');
      else{$('paste').value=r.text.trim();$('load').onclick()}
    }catch(e){
      say(e.code==='rate_limited'?'Đang hết lượt tạm thời, ông đợi một lúc rồi bấm lại.':e.code==='not_granted'?'Ông chưa cho phép trang dùng Claude.':'Chưa viết được ('+(e.code||e.message)+'), ông bấm lại.');
    }
    $('ai').disabled=false;
  };
});
$('play').onclick=()=>go(false);
$('make').onclick=()=>go(true);
$('stop').onclick=()=>stop('Đã dừng.');
$('save').onclick=async()=>{
  // Điện thoại: mở bảng chia sẻ của máy để bấm "Lưu video" vào thư viện Ảnh.
  if(/iPhone|iPad|Android/i.test(navigator.userAgent)&&navigator.canShare){
    const file=new File([videoBlob],videoName,{type:videoBlob.type});
    if(navigator.canShare({files:[file]}))try{await navigator.share({files:[file]});say('Ông chọn "Lưu video" thì video nằm trong Ảnh.');return}
    catch(e){if(e.name==='AbortError')return}
  }
  const d=window.claude&&window.claude.use&&await window.claude.use('downloads');
  if(d){try{await d.save({filename:videoName,data:videoBlob})}catch(e){if(e.code!=='declined')say('Chưa tải được ('+(e.code||e.message)+').')}return}
  if(window.claude){say('Chỗ này không cho tải file. Ông mở trang trên trình duyệt máy tính nhé.');return}
  const a=el('a',{href:videoUrl,download:videoName});a.click();
};
$('addScene').onclick=()=>{doc.scenes.push({bg:'home',cast:['b'],lines:[L('b','')]});store();render();still(doc.scenes.length-1)};
$('sample').onclick=()=>{if(confirm('Thay kịch bản đang có bằng truyện mẫu?')){doc=SAMPLE();store();render();fillVoices();still(0)}};
$('clear').onclick=()=>{if(confirm('Xoá hết kịch bản?')){doc.scenes=[{bg:'home',cast:['b'],lines:[L('b','')]}];store();render();still(0)}};
let editing=null,picked=false;
/* Giọng gợi ý theo dáng, đến khi ông tự chọn giọng khác. */
const suggest=()=>{if(!picked&&$('nvVoice').options.length)$('nvVoice').value={nam:'Minh Đức',nu:'Trúc Ly',trai:'TE6-01',gai:'TE6-01'}[$('nvType').value]};
$('nvType').addEventListener('change',suggest);$('nvVoice').addEventListener('change',()=>picked=true);
function formChar(){return {id:editing||'n'+Date.now(),name:$('nvName').value.trim().replace(/\s+/g,' '),type:$('nvType').value,style:$('nvStyle').value,skin:$('nvSkin').value,hairColor:$('nvHair').value,shirt:$('nvShirt').value,pants:$('nvPants').value,shoe:$('nvShoe').value,shoeStyle:$('nvShoeStyle').value,glasses:$('nvGlasses').checked,beard:$('nvBeard').checked,hat:$('nvHat').value,outfit:$('nvOutfit').value,face:$('nvFace').value,eyes:$('nvEyes').value,nose:$('nvNose').value,lips:$('nvMouth').value,brow:$('nvBrow').value,old:$('nvOld').checked,voice:$('nvVoice').value}}
function preview(){
  const n=formChar();$('nvPantsL').hidden=['dress','blouse','soldier'].includes(outfitOf(n));
  SPEC.xem=specOf(n);c=$('pv').getContext('2d');c.lineCap=c.lineJoin='round';c.clearRect(0,0,320,420);
  person('xem',160,405,{armL:[14,10],armR:[125,165],ph:0,walk:0,dy:0,lean:0,tilt:0,look:0,mouth:null,happy:false,blink:false,kick:0,face:'',act:'idle',t:0,u:0},n.type==='nam'||n.type==='nu'?.82:.95);
  c=mainC;delete SPEC.xem;
}
function listChars(){
  const box=$('nvList');box.textContent='';
  for(const n of customs)box.append(el('div',{className:'bar',style:'margin-top:8px'},el('span',{textContent:n.name,style:'flex:1'}),
    el('button',{className:'mini',textContent:'Sửa',onclick:()=>{editing=n.id;$('nvName').value=n.name;$('nvType').value=n.type;$('nvStyle').value=n.style;$('nvOutfit').value=n.outfit||'';$('nvShoeStyle').value=n.shoeStyle||'leather';$('nvSkin').value=n.skin;$('nvHair').value=n.hairColor;$('nvShirt').value=n.shirt;$('nvPants').value=n.pants;$('nvShoe').value=n.shoe;$('nvGlasses').checked=n.glasses;$('nvBeard').checked=n.beard;$('nvHat').value=n.hat;$('nvVoice').value=n.voice;picked=true;const sp=SPEC[n.id];$('nvFace').value=sp.face;$('nvEyes').value=sp.eyes;$('nvNose').value=sp.nose;$('nvMouth').value=sp.mouth;$('nvBrow').value=sp.brow;$('nvOld').checked=!!sp.old;preview()}}),
    el('button',{className:'mini',textContent:'Xoá',onclick:()=>{
      if(player||!confirm('Xoá nhân vật '+n.name+'? Các dòng của nhân vật này trong kịch bản cũng bị xoá.'))return;
      customs=customs.filter(x=>x.id!==n.id);delete SPEC[n.id];delete NAMES[n.id];if(editing===n.id)editing=null;
      for(const sc of doc.scenes){sc.cast=sc.cast.filter(k=>k!==n.id);sc.lines=sc.lines.filter(l=>l.who!==n.id)}
      saveChars();store();render();still(0);listChars()}})));
}
function saveChars(){try{localStorage.setItem('phim-nhan-vat',JSON.stringify(customs));return true}catch(e){return false}}
$('maker').addEventListener('input',preview);$('maker').addEventListener('change',preview);$('maker').addEventListener('toggle',preview);
$('nvSave').onclick=()=>{
  if(player){say('Ông bấm Dừng trước đã.');return}
  const n=formChar();
  if(!n.name||/[:()*#`]/.test(n.name)){say('Ông đặt tên cho nhân vật, không dùng dấu : ( ) * # nhé.');$('nvName').focus();return}
  const same=find(NAMES,n.name);
  if(same&&same!==n.id){say('Tên "'+n.name+'" đã có rồi, ông đặt tên khác.');return}
  const i=customs.findIndex(x=>x.id===n.id);if(i<0)customs.push(n);else customs[i]=n;
  addSpec(n);editing=n.id;const kept=saveChars();render();still(0);listChars();
  say(kept?'Đã lưu nhân vật '+n.name+'. Ông đánh dấu tên ở dòng "Có mặt" rồi thêm lời.':'Đã tạo '+n.name+', nhưng máy không cho lưu, tải lại trang là mất.');
};
$('nvNew').onclick=()=>{editing=null;picked=false;suggest();$('nvName').value='';$('nvName').focus();preview()};
listChars();preview();
function fillVoices(){
  const nv=$('nvVoice');
  if(voiceMap.list&&!nv.options.length)for(const [label,items] of voiceMap.list){const g=el('optgroup',{label});for(const [,,,,key,t] of items)g.append(new Option(t,key));nv.append(g)}suggest();for(const k of ['b','m','d','v','c']){const s=$('v_'+k);if(voiceMap.list&&![...s.options].length)for(const [label,items] of voiceMap.list){const g=el('optgroup',{label});for(const [,,,,key,t] of items)g.append(new Option(t,key));s.append(g)}s.value=doc.voices[k];s.onchange=()=>{doc.voices[k]=s.value;store()}}}
render();still(0);
fetch('tts/giong.json').then(r=>r.json()).then(d=>{voiceMap.list=d.groups;fillVoices()}).catch(()=>say('Chưa nạp được danh sách giọng, ông tải lại trang.'));
