'use strict';
/* Làm phim hoạt hình 2D: vẽ bằng canvas, giọng đọc từ bộ đọc V3 của web. */
const $=id=>document.getElementById(id);
const cv=$('cv'),mainC=cv.getContext('2d');let c=mainC;
const W=1280,H=720,SR=48000,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)};
const INK='#4a2c22';
c.lineCap='round';c.lineJoin='round';

/* ---------- nét vẽ cơ bản ---------- */
let PERS=0,BB=null,JI=0;
/* nét run tay: nhiễu ổn định theo thứ tự vẽ (mỗi nhân vật reset JI nên không nhấp nháy) */
function jn(){JI=(JI*1664525+1013904223)>>>0;return (JI/4294967296-.5)*2}
function jitPts(p,a){return p.map(q=>q.map(v=>v+jn()*a))}
const OLC=new Map();
/* viền theo màu nền: tối hơn và ngả nâu, nét mảnh như vẽ tay */
function olColor(col){let v=OLC.get(col);if(v)return v;const m=/^#([0-9a-f]{6})/i.exec(col)||[],q=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(col);let r,g,b;
  if(m[1]){const n=parseInt(m[1],16);r=n>>16;g=n>>8&255;b=n&255}else if(q){r=+q[1];g=+q[2];b=+q[3]}else{OLC.set(col,INK);return INK}
  v='rgb('+Math.round(r*.46+74*.2)+','+Math.round(g*.4+44*.2)+','+Math.round(b*.38+34*.2)+')';OLC.set(col,v);return v}
function shadeFx(){const B=BB;if(!B)return;const w=B[2]-B[0],h=B[3]-B[1];if(w<16||h<16)return;
  c.save();c.clip();const g=c.createLinearGradient(B[0]+w*.18,B[1]+h*.05,B[2]-w*.05,B[3]);
  g.addColorStop(0,'rgba(60,28,18,0)');g.addColorStop(.72,'rgba(60,28,18,0)');g.addColorStop(.73,'rgba(60,28,18,.14)');g.addColorStop(1,'rgba(60,28,18,.2)');
  c.fillStyle=g;c.fillRect(B[0]-2,B[1]-2,w+4,h+4);c.restore()}
function fill(f,line=3.2,a=1){c.globalAlpha=a;c.fillStyle=f;const fs=c.fillStyle;c.fill();if(PERS&&a===1)shadeFx();
  if(line){c.strokeStyle=PERS&&typeof fs==='string'?olColor(fs):INK;c.lineWidth=PERS?line*.5:line;c.stroke()}c.globalAlpha=1}
function ell(x,y,rx,ry,f,line=3.2,a=1,rot=0){BB=[x-rx,y-ry,x+rx,y+ry];c.beginPath();
  if(PERS&&line>0&&rx>9&&ry>9){const n=22,k=Math.min(rx,ry)*.035+.6,cr=cos(rot),sr=sin(rot);for(let i=0;i<=n;i++){const t=i/n*2*PI,u=rx*cos(t)+jn()*k*(i%n?1:0),v=ry*sin(t)+jn()*k*(i%n?1:0);if(i===n){c.closePath();break}c[i?'lineTo':'moveTo'](x+u*cr-v*sr,y+u*sr+v*cr)}}
  else c.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),rot,0,2*PI);fill(f,line,a)}
function rr(x,y,w,h,r,f,line=3.2,a=1){r=Math.max(0,Math.min(r,w/2,h/2));BB=[x,y,x+w,y+h];c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();fill(f,line,a)}
function path(p){{let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const q of p)for(let i=0;i<q.length;i+=2){if(q[i]<a)a=q[i];if(q[i]>d)d=q[i];if(q[i+1]<b)b=q[i+1];if(q[i+1]>e)e=q[i+1]}BB=[a,b,d,e]}c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const q=p[i];if(q.length===2)c.lineTo(q[0],q[1]);else c.bezierCurveTo(...q)}}
function poly(p,f,line=3.2){if(PERS&&line>0)p=jitPts(p,1.5);path(p);c.closePath();fill(f,line)}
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
Object.assign(SPEC.b,{real:true,style:'chaomao',top:'overall',leg:80,torso:74,R:68,hs:.66,neck:12,nw:26,sw:33,hw:18,arm:[31,28],lw:27,aw:21,shirt:'#e08a45',pants:'#5fa6a2',shoe:'#4a6fa5',hair:'#1c120f',skin:'#e3b087',views:true});
Object.assign(SPEC.m,{real:true,style:'layer',top:'chic',views:true,leg:197,torso:122,hs:.6,sw:37,hair:'#1f1512',shirt:'#c9695a',bottom:'#3d4a55',pants:'#e3b087',shoe:'#8a4a3a',skin:'#e3b087'});
Object.assign(SPEC.d,{real:true,face:'tron',style:'sidepart',glasses:true,views:true,leg:184,torso:128,sw:52,lw:37,aw:25,hs:.62,hair:'#17100e',shirt:'#6f8fa3',pants:'#3a4350',shoe:'#d9d3c3',shoeStyle:'sneaker',skin:'#dba478'});
/* mắt người: tròng trắng hình hạnh nhân, tròng đen có chiều sâu, mí trên; bé thì tròn và sáng hơn */
function humanEye(x,y,er,p,s,half){
  {const lx=cl(p.look,-1,1)*er*.3,w=er*(s.kind==='trai'?.62:.7),h=er*(half?.28:s.kind==='trai'?.62:.5);
   ell(x+lx,y,w,h,'#2a1812',0);ell(x+lx-w*.3,y-h*.3,w*.22,h*.22,'#fff',0,.8);
   stroke([[x-w*1.5,y-h*.35],[x-w*.5,y-h*1.45,x+w*.5,y-h*1.45,x+w*1.5,y-h*.35]],'#2a1812',s.kind==='trai'?2.6:2.2);return}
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
  else if(type==='relax'){[-1.5,-.5,.5,1.5].forEach(i=>add(i*r*.34,r*.85,i*.14-t*.06,r*(Math.abs(i)>1?.85:1.05),fw*.92));add(t*r*.6,r*.4,t*.7,r*.85,fw*1.1)}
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

/* dáng đứng tự nhiên: dồn trọng lượng một chân, vai lệch, thở, tay đung đưa nhẹ */
function idleLife(who,x,p){if(p.walk||p.act&&!['idle','side','turnback'].includes(p.act)&&p.act!==undefined&&p.act!=='')return p;
  const t=(p.t||0),k=who==='b'?1.3:who==='d'?.9:1,ph=(who==='b'?1.7:who==='m'?0:3.1)+x*.01,q={...p};
  q.lean=(p.lean||0)+sin(t*.7+ph)*.014*k+(who==='m'?.012:-.01);q.tilt=(p.tilt||0)+sin(t*.9+ph)*.02;
  const sw=sin(t*1.1+ph)*2.2*k,br=sin(t*2.3+ph)*1.4;
  if(Array.isArray(p.armL)&&p.armL[0]<30&&p.armL[1]<30)q.armL=[p.armL[0]-2+sw+br,(who==='b'?-2:-12)+sin(t*1.3+ph)*3];
  if(Array.isArray(p.armR)&&p.armR[0]<30&&p.armR[1]<30)q.armR=[p.armR[0]+(who==='b'?2:6)-sw+br,(who==='b'?4:-4)+sin(t*1.5+ph+1)*3];
  return q}
function person(who,x,gy,p,sc){PERS++;JI=who.charCodeAt(0)*977+7;try{personDraw(who,x,gy,idleLife(who,x,p),sc)}finally{PERS--}}
function personSide(who,x,gy,p,sc){PERS++;JI=who.charCodeAt(0)*977+11;try{personSideDraw(who,x,gy,p,sc)}finally{PERS--}}
function personBack(who,x,gy,p,sc){PERS++;JI=who.charCodeAt(0)*977+13;try{personBackDraw(who,x,gy,p,sc)}finally{PERS--}}
/* đoạn tay, chân thon dần: P = các khớp, D = bề ngang tại từng khớp, o = viền */
function tube(P,D,color,o=0){
  c.fillStyle=color;
  P.forEach((A,i)=>{const ra=D[i]/2+o;c.beginPath();c.arc(A[0],A[1],ra,0,2*PI);c.fill();const B=P[i+1];if(!B)return;
    const rb=D[i+1]/2+o,l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=-(B[1]-A[1])/l,ny=(B[0]-A[0])/l;
    c.beginPath();c.moveTo(A[0]+nx*ra,A[1]+ny*ra);c.lineTo(B[0]+nx*rb,B[1]+ny*rb);c.lineTo(B[0]-nx*rb,B[1]-ny*rb);c.lineTo(A[0]-nx*ra,A[1]-ny*ra);c.fill()});
}
function personDraw(who,x,gy,p,scale){
  const s=SPEC[who];c.save();c.translate(x,gy);ell(0,2,s.sw*1.7*scale,11*scale,'#000',0,.16);
  c.scale(scale,scale);c.translate(0,-p.dy);if(!p.walk)c.scale(1,1+.006*sin((p.t||0)*2.3+s.R));const tn=p.turn||0;if(tn)c.scale(1-.16*abs(tn),1);const bob=abs(sin(p.ph))*7*p.walk;c.translate(0,-bob);c.rotate(p.lean);
  const hip=-s.leg,sh=hip-s.torso;
  [-1,1].forEach((side,k)=>{const lift=Math.max(0,sin(p.ph+k*PI))*24*p.walk,hx=side*s.hw,fx=hx+sin(p.ph+k*PI)*10*p.walk+(p.walk?0:(side===-1?14:4))+(side===1?p.kick*44:0),fy=-8-lift+bob-(side===1?p.kick*34:0);
    const K=[hx+side*lift*.6+(fx-hx)*.5,(hip+fy)/2-lift*.35],A=[hx,hip],B=[fx,fy];
    const bare=s.pants===s.skin,C=[K[0]+(B[0]-K[0])*.3+side*(bare?2:0),K[1]+(B[1]-K[1])*.3],LG=[A,K,C,B],LD=(bare?[1.04,.72,.84,.5]:[1.04,.86,.86,.7]).map(v=>v*s.lw);
    tube(LG,LD,INK,3);tube(LG,LD,s.pants);
    stroke([[K[0]-s.lw*.22,K[1]],[K[0],K[1]+4],[K[0]+s.lw*.22,K[1]]],'#00000038',2.5);
    foot(fx+side*5+tn*9,fy+3,side,s)});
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
  const wa=s.dress?.72:who==='d'?1.02:kid(who)||s.kind==='trai'?.92:.78;
  const body=(f,low=hip+4)=>poly([[-sw,sh+22],[-sw*.5,sh-6,sw*.5,sh-6,sw,sh+22],[sw*.98,sh+T*.34,sw*wa,sh+T*.48,sw*wa,sh+T*.66],[sw*wa,sh+T*.8,sw*.93,low-T*.1,sw*.93,low],[sw*.3,low+10,-sw*.3,low+10,-sw*.93,low],[-sw*.93,low-T*.1,-sw*wa,sh+T*.8,-sw*wa,sh+T*.66],[-sw*wa,sh+T*.48,-sw*.98,sh+T*.34,-sw,sh+22]],f);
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
  if(p.apron){poly([[-24,sh+24],[24,sh+24],[30,sh+76],[52,hip+40],[-52,hip+40],[-30,sh+76]],'#f6f0e4');
    stroke([[-24,sh+24],[-12,sh-2]],'#e8785e',5);stroke([[24,sh+24],[12,sh-2]],'#e8785e',5);for(const [dx,dy] of [[-20,110],[16,86],[8,140],[-8,60]])ell(dx,sh+dy,5,5,'#e8785e',0)}
  if(p.bag)for(const side of [-1,1])stroke([[side*26,sh],[side*30,sh+60]],'#237a6e',8);
  /* đầu */
  c.save();headT();const lk=p.look*R*.04;
  for(const side of [-1,1])if(!(abs(tn)>.3&&side*tn>0))ell(side*R*.99+lk*.3-tn*R*.1,hy+R*.06,R*.16,R*.22,s.skin);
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
  if(s.style==='chaomao'){}
  if(s.style==='sidepart'){stroke([[-R*.42,hy-R*1.0],[-R*.46,hy-R*1.08,-R*.44,hy-R*1.14,-R*.38,hy-R*1.18]],s.skin,4);}
  if(s.style==='layer'){}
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
  if(abs(tn)>.3)stroke([[nx,hy+R*.06],[nx+tn*R*.1,hy+R*.2,nx+tn*R*.22,hy+R*.32,nx+tn*R*.04,hy+R*.36]],'#b96f4f',3.2);else
  if(s.nose==='cao')stroke([[nx+2,hy+R*.04],[nx+4,hy+R*.18,nx+13,hy+R*.3,nx+9,hy+R*.36],[nx+5,hy+R*.4,nx,hy+R*.38,nx-5,hy+R*.36]],'#b96f4f',3.5);
  else if(s.nose==='to'){ell(nx,hy+R*.3,R*.16,R*.11,'#eea57f',0);stroke([[nx-R*.16,hy+R*.3],[nx-R*.14,hy+R*.44,nx+R*.14,hy+R*.44,nx+R*.16,hy+R*.3]],'#b96f4f',3.5)}
  else if(s.nose==='hech'){stroke([[nx-8,hy+R*.33],[nx-3,hy+R*.24,nx+3,hy+R*.24,nx+8,hy+R*.33]],'#c97f5c',3.5);for(const d of [-1,1])ell(nx+d*4,hy+R*.35,2.4,2,'#b96f4f',0)}
  else stroke([[nx-6,hy+R*.28],[nx-2,hy+R*.36,nx+2,hy+R*.36,nx+6,hy+R*.28]],'#c97f5c',3.5);
  if(s.old){for(const side of [-1,1]){stroke([[lk+side*(gap+er*1.9),ey-2],[lk+side*(gap+er*2.8),ey-8]],'#c08a6a',2.5);stroke([[lk+side*(gap+er*1.9),ey+7],[lk+side*(gap+er*2.7),ey+10]],'#c08a6a',2.5);stroke([[nx+side*R*.22,hy+R*.34],[nx+side*R*.36,hy+R*.48,nx+side*R*.4,hy+R*.56,nx+side*R*.38,hy+R*.66]],'#c08a6a',2.5)}
    for(const d of [0,1])stroke([[lk-R*.3,hy-R*(.46+d*.13)],[lk-R*.1,hy-R*(.5+d*.13),lk+R*.1,hy-R*(.5+d*.13),lk+R*.3,hy-R*(.46+d*.13)]],'#d29a78',2.5)}
  for(const side of [-1,1])ell(lk+side*R*.63,hy+R*.36,R*.18,R*.11,'#ff8f86',0,.0);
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
  else if(lv===null&&!p.happy)stroke([[mx-mw*.6,my+1],[mx-mw*.25,my+mw*.16,mx+mw*.25,my+mw*.16,mx+mw*.6,my+1]],'#8e2f2a',4.5);
  else{const fm=F.mouth,smiley=p.happy||['smile','grin','big','tongue'].includes(fm),sadm=['frown','wavy','pout'].includes(fm),tall=fm==='o'||fm==='O',h=R*(smiley?.34:tall?.4:.26)*(lv===null?1:.16+.95*lv),w_=mw*(lv===null?1:(tall?.55:smiley?.8:.62)+.15*lv),tl=sadm?-h*.22:h*.2;
    path([[mx-w_,my+(sadm?h*.2:0)],[mx-w_*.3,my+tl,mx+w_*.3,my+tl,mx+w_,my+(sadm?h*.2:0)],[mx+w_*.75,my+h*1.25,mx-w_*.75,my+h*1.25,mx-w_,my+(sadm?h*.2:0)]]);c.closePath();fill('#8e2f2a',2.8);
    if(h>9&&(smiley||fm==='teeth')){stroke([[mx-w_*.6,my+4],[mx,my+6],[mx+w_*.6,my+4]],'#fff',4.5);ell(mx,my+h*.72,w_*.45,h*.17,'#f2837a',0)}}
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

/* ---------- các góc nhìn của người: nhìn ngang và sau lưng, dựng từ chính SPEC (tóc, áo, dáng) của từng nhân vật ---------- */
const shade=(hex,k=.82)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
/* khớp gối: chân hướng xuống, gối gập ra phía trước (+x) */
function knee(A,B,l1,l2){
  const d=cl(Math.hypot(B[0]-A[0],B[1]-A[1]),Math.abs(l1-l2)+.1,l1+l2-.01),a=Math.atan2(B[1]-A[1],B[0]-A[0])-Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  return [A[0]+cos(a)*l1,A[1]+sin(a)*l1];
}
function shape(p){path(p);c.closePath()}
/* giày nhìn ngang: gót phía sau, mũi phía trước */
function sideFoot(x,y,rot,s,far){
  const w=s.lw*.84,h=s.lw*.56,col=far?shade(s.shoe):s.shoe,sandal=s.shoeStyle==='sandal';
  c.save();c.translate(x,y);c.rotate(rot);
  if(sandal){shape([[-w*.55,-h*.2],[w*.2,-h*.7,w*1.1,-h*.3,w*1.25,h*.35],[-w*.55,h*.35]]);fill(s.skin,2.6);rr(-w*.65,h*.3,w*1.95,h*.45,h*.2,col,2.6)}
  else{shape([[-w*.62,h*.6],[-w*.8,-h*.75,-w*.3,-h*.9,w*.05,-h*.85],[w*.4,-h*.8,w*.45,-h*.35,w*.85,-h*.25],[w*1.45,-h*.12,w*1.5,h*.5,w*1.25,h*.75],[w*.7,h*.95,-w*.2,h*.9,-w*.62,h*.6]]);fill(col);
    if(s.shoeStyle==='sneaker'){rr(-w*.66,h*.42,w*2.05,h*.5,h*.22,'#fff',2.6)}
    stroke([[0,-h*.55],[w*.35,-h*.3]],'#ffffffaa',3)}
  c.restore();
}
/* một chu kỳ bước (u từ 0 đến 1): chân trụ lăn từ gót sang mũi trên đất, chân kia nhấc lên đưa về trước */
const sm=q=>q*q*(3-2*q),duty=run=>run?.4:.6,reach=(s,run)=>s.leg*(run?.42:.3);
function legGait(u,run,L,A){
  const D=duty(run);u=mod(u,1);
  if(u<D){const q=u/D,heel=Math.max(0,1-q/.18),push=sm(cl((q-.68)/.32));
    return {x:A*(1-2*q),y:-push*L*(run?.09:.055),rot:-.32*heel+.6*push}}
  const q=(u-D)/(1-D),up=sin(PI*q);
  return {x:-A+2*A*sm(q)-(run?L*.14*up*(1-q):0),y:-up*L*(run?.3:.075)-(1-q)*(1-q)*L*(run?.09:.055),rot:.6*(1-q)-.32*q+up*(run?.5:.12)*(1-q)};
}
/* thân nhún: thấp nhất lúc hai chân dang, cao nhất lúc đi qua chân trụ (chạy thì cao lúc bay) */
const sideDrop=(s,p)=>!p.walk?0:s.leg*(p.run?.07:.05)*(1-cos(4*PI*(p.ph/(2*PI)-(p.run?.45:.3))))/2;
function sideLeg(s,p,k,hip,drop,far){
  const w=p.walk,run=p.run||0,L=s.leg,A=[far?4:-2,hip],kick=far?0:(p.kick||0);
  const g=w?legGait(p.ph/(2*PI)+k*.5,run,L,reach(s,run)):{x:0,y:0,rot:0},l=(L-9)/2;
  const toe=g.rot>0?sin(g.rot)*s.lw*1.05:sin(-g.rot)*s.lw*.5; // giày nghiêng không lún xuống đất
  const B=[A[0]+g.x+kick*L*.62,-9+g.y-toe-drop-kick*L*.42],K=w||kick?knee(A,B,l,l):[(A[0]+B[0])/2+2,(A[1]+B[1])/2];
  const bare=s.pants===s.skin,col=far?shade(s.pants):s.pants,a1=mixP(A,K,.8),a2=mixP(K,B,.2),
    Kr=[a1[0]*.25+K[0]*.5+a2[0]*.25,a1[1]*.25+K[1]*.5+a2[1]*.25],
    P=[A,a1,Kr,a2,mixP(K,B,.45),B],D=(bare?[1.02,.76,.68,.72,.74,.46]:[1.08,.9,.86,.84,.8,.64]).map(v=>v*s.lw);
  tube(P,D,INK,3);tube(P,D,col);
  if(s.top==='shorts'){const M=mixP(A,K,.75);tube([A,M],[s.lw*1.25,s.lw*1.12],INK,3);tube([A,M],[s.lw*1.25,s.lw*1.12],far?shade(s.bottom||s.pants):s.bottom||s.pants)}
  sideFoot(B[0],B[1]+4,g.rot-kick*.5,s,far);
}
/* bàn tay buông nhìn từ bên: khum lại, ngón cái phía trước */
function sideHand(E,H,r,skin){
  c.save();c.translate(H[0],H[1]);c.rotate(Math.atan2(-(H[0]-E[0]),H[1]-E[1]));
  shape([[-r*.55,-r*.2],[-r*.85,r*.6,-r*.7,r*1.45,-r*.1,r*1.55],[r*.35,r*1.6,r*.5,r*1.2,r*.4,r*.95],[r*.6,r*1.05,r*.95,r*.95,r*.9,r*.7],[r*.85,r*.35,r*.6,r*.1,r*.55,-r*.2]]);fill(skin,2.8);
  stroke([[r*.4,r*.95],[r*.25,r*.75,r*.2,r*.55,r*.22,r*.4]],INK,1.8);c.restore();
}
function sideArm(s,p,k,sh,far){
  const w=p.walk,run=p.run||0;let th,fo;
  if(w&&!p.hold){const q=cos(2*PI*(p.ph/(2*PI)+k*.5-.04));th=q*(run?.85:.36)+(run?.1:.03);fo=th+(run?1.45:.2+Math.max(0,q)*.32)}
  else{const a=far?p.armL:p.armR;th=a[0]*PI/180*.85;fo=a[1]*PI/180*.9}
  const [L1,L2]=s.arm,S=[far?5:-5,sh+22],E=[S[0]+sin(th)*L1,S[1]+cos(th)*L1],H=[E[0]+sin(fo)*L2,E[1]+cos(fo)*L2];
  const skin=far?shade(s.skin,.9):s.skin,shirt=far?shade(s.shirt):s.shirt,AD=[.82,.76,.5].map(v=>v*s.aw),AP=[E,mixP(E,H,.35),H],SD=[1.08,.86].map(v=>v*s.aw);
  tube(AP,AD,INK,3);tube([S,E],SD,INK,3);tube(AP,AD,skin);tube([S,E],SD,shirt);
  const type=handType(p.act,far?-1:1);
  if(type==='relax'||(w&&type==='fist'&&!run))sideHand(E,H,s.aw*.6,skin);else hand(E,H,s.aw*.62,type,1,skin);
  return H;
}
const HAIRBACK={layer:1.5,long:1.35,wavy:1.5,bob:.72};
/* tóc phía sau gáy khi nhìn ngang (nằm dưới đầu) */
function sideHairBack(s,R,hy,sway){
  const st=s.style,f=s.hair;
  if(HAIRBACK[st]){const n=HAIRBACK[st];shape([[-R*.1,hy-R*.9],[-R*1.35,hy-R*.8,-R*1.25,hy+R*.3,-R*1.22-sway,hy+R*n],[-R*.9,hy+R*(n+.12),-R*.5,hy+R*n,-R*.25-sway*.5,hy+R*(n-.2)],[R*.1,hy+R*.3]]);fill(f)}
  else if(st==='pony'){shape([[-R*.8,hy-R*.7],[-R*1.8-sway,hy-R*.85,-R*1.85-sway,hy+R*.4,-R*1.35-sway*1.6,hy+R*1.15],[-R*1.3,hy+R*.3,-R*1.1,hy,-R*.85,hy-R*.2]]);fill(f)}
  else if(st==='bun'){ell(-R*1.02,hy-R*.62,R*.42,R*.4,f)}
  else if(st==='twobun'){ell(-R*.55,hy-R*1.08,R*.36,R*.34,f)}
  else if(st==='braid'){for(let k=0;k<6;k++)ell(-R*(.92+k*.035)-sway*k/5,hy+R*(.3+k*.28),R*(.24-k*.018),R*.2,f,3,1,k%2?.5:-.5)}
  else if(st==='pig'){ell(-R*.85-sway,hy+R*.55,R*.3,R*.58,f,3.2,1,.3)}
  else if(st==='afro'){ell(-R*.22,hy-R*.34,R*1.42,R*1.4,f)}
}
/* mảng tóc phủ trên đầu, nhìn ngang, mặt quay sang phải */
function sideHairFront(s,R,hy){
  const st=s.style,f=s.hair,P=a=>{shape(a.map(q=>q.map((v,i)=>i%2?hy+R*v:R*v)));fill(f)};
  if(st==='bald')return;
  if(st==='chaomao'){P([[.82,-.62],[.5,-.58,.3,-.72,.04,-.56],[.02,-.2,-.06,-.14,-.2,-.16],[-.5,-.08],[-.5,.3,-.55,.52,-.72,.6],[-1.2,.24],[-1.34,-.7,-.9,-1.16,-.28,-1.16],[-.3,-1.4,-.18,-1.54,.06,-1.6],[.04,-1.46],[.26,-1.78,.6,-1.88,.92,-1.8],[.7,-1.66,.66,-1.54,.72,-1.44],[.86,-1.46],[.92,-1.28,.82,-1.12,.66,-1.08],[.98,-.98,1.04,-.74,.82,-.62]]);
    stroke([[R*.04,hy-R*1.1],[R*.14,hy-R*1.4,R*.4,hy-R*1.62,R*.68,hy-R*1.68]],'#6a4a3a',3)}
  else if(st==='sidepart'){P([[.84,-.52],[.45,-.56,.2,-.66,.12,-.36],[.02,-.02],[-.12,-.2,-.42,-.2,-.46,.14],[-.5,.4,-.66,.52,-.82,.5],[-1.24,.02,-1.24,-.92,-.46,-1.22],[-.1,-1.38],[.45,-1.56,1.14,-1.3,1.06,-.82],[1.02,-.62,.94,-.56,.84,-.52]]);
    stroke([[-R*.28,hy-R*1.08],[R*.16,hy-R*1.3,R*.7,hy-R*1.16,R*.94,hy-R*.82]],'#5b4a45',3)}
  else if(st==='layer'){P([[.8,-.4],[.42,-.62,.2,-.8,.06,-.98],[-.02,-.42,.12,.1,-.04,.6],[.1,1.02,.02,1.28,-.36,1.46],[-.72,1.2,-.8,1,-.78,.86],[-1.02,1.3,-1.2,1.42,-1.46,1.46],[-1.14,1.06,-1.36,.6,-1.26,.2],[-1.38,-.9,-.8,-1.34,-.1,-1.28],[.56,-1.34,1.1,-.92,.8,-.4]]);
    stroke([[R*.02,hy-R*1.1],[-R*.6,hy-R*1.06,-R*1.02,hy-R*.6,-R*1.02,hy-R*.1]],'#fff0b8',3.5);stroke([[-R*.2,hy-R*.6],[-R*.04,hy+R*.1,-R*.24,hy+R*.5,-R*.1,hy+R*.9]],'#b9822f',3)}
  else if(HAIRBACK[st]||st==='pig'||st==='braid'){P([[.86,-.46],[.5,-.6,.3,-.7,.12,-.86],[0,-.3,.02,.06,-.18,.3],[-.5,.5,-.9,.5,-1.1,.3],[-1.34,-.9,-.66,-1.3,0,-1.22],[.62,-1.28,1.12,-.92,.86,-.46]])}
  else if(st==='spiky'){P([[.86,-.56],[.3,-.6],[0,-.2],[-.4,-.16],[-.6,.45],[-1.05,.3],[-1.02,-.2],[-1.4,-.55],[-1.05,-.75],[-1.18,-1.3],[-.6,-1.14],[-.45,-1.62],[0,-1.2],[.36,-1.62],[.56,-1.12],[1.1,-1.26],[.86,-.56]])}
  else if(st==='mohawk'){P([[.5,-.92],[.2,-1.45],[.02,-1.34],[-.12,-1.75],[-.34,-1.32],[-.66,-1.4],[-.62,-.9],[-.2,-.86,.2,-.8,.5,-.92]])}
  else{P([[.84,-.5],[.46,-.56,.24,-.66,.14,-.4],[.04,-.04],[-.1,-.22,-.42,-.2,-.46,.14],[-.52,.42,-.7,.55,-.86,.5],[-1.3,-.1,-1.14,-1.2,-.1,-1.24],[.66,-1.28,1.12,-.86,.84,-.5]]);
    if(st==='curly'||st==='afro')for(let k=0;k<7;k++){const a=PI*(.92+k*.16);ell(R*1.04*cos(a),hy+R*1.04*sin(a),R*.27,R*.27,f,2.6)}}
}
function sideHead(who,s,p,R,hy){
  const sway=sin((p.t||0)*2.2)*R*.04+(p.walk?(sin(p.ph*2)*.07+.12+(p.run||0)*.14)*R:0),F=FACE[p.face]||{eye:'',brow:'',mouth:'',x:[]},baby=who==='b'||s.face==='bau';
  sideHairBack(s,R,hy,sway);
  /* mặt: trán, sống mũi, môi, cằm */
  const nose=s.nose==='cao'?1.24:s.nose==='to'?1.2:1.13,chin=s.face==='vline'?1.1:baby?1.02:1.05;
  shape([[0,hy-R],[R*.6,hy-R,R*.96,hy-R*.62,R*.97,hy-R*.2],[R*.97,hy-R*.04,R*.9,hy+R*.02,R*.93,hy+R*.08],
    [R*.98,hy+R*.18,R*nose,hy+R*.24,R*(nose-.02),hy+R*.33],[R*(nose-.06),hy+R*.4,R*.99,hy+R*.38,R*.97,hy+R*.43],
    [R*1.03,hy+R*(baby?.62:.6),R*.95,hy+R*.66,R*.93,hy+R*.72],[R*.99,hy+R*.92,R*.74,hy+R*chin,R*.46,hy+R*chin],
    [R*.05,hy+R*(chin-.02),-R*.3,hy+R*.86,-R*.56,hy+R*.66],[-R*.9,hy+R*.55,-R,hy+R*.3,-R,hy],[-R,hy-R*.56,-R*.56,hy-R,0,hy-R]]);c.fillStyle=s.skin;c.fill();c.strokeStyle=INK;c.lineWidth=3.2;c.stroke();
  const ex=R*.6,ey=hy+R*.03,er=R*(s.R<70&&s.kind!=='nu'?.18:.15),eye=F.eye==='wink'?'happy':F.eye;
  if(eye==='closed'||p.blink)stroke([[ex-er,ey],[ex-er*.3,ey+er*.6,ex+er*.4,ey+er*.6,ex+er*.8,ey]],'#2b1712',5);
  else if(eye==='happy'||(p.happy&&!F.eye))stroke([[ex-er,ey+4],[ex-er*.3,ey-er*.9,ex+er*.5,ey-er*.9,ex+er*.8,ey+4]],'#2b1712',5.5);
  else{const big=eye==='wide'?1.3:1,rx=er*.95*big,ry=er*(baby?1.12:.9)*big,path_=()=>shape([[ex-rx,ey+1],[ex-rx*.3,ey-ry*1.2,ex+rx*.8,ey-ry*1.15,ex+rx*.85,ey],[ex+rx*.6,ey+ry*1.1,ex-rx*.3,ey+ry*1.05,ex-rx,ey+1]]);
    path_();fill('#fffaf4',0);c.save();path_();c.clip();ell(ex+rx*.28,ey,ry*.72,ry*.95,'#3a2013',0);ell(ex+rx*.34,ey+1,ry*.36,ry*.5,'#120806',0);ell(ex+rx*.1,ey-ry*.34,ry*.24,ry*.24,'#fff',0);c.restore();
    stroke([[ex-rx-3,ey+1],[ex-rx*.3,ey-ry*1.2,ex+rx*.8,ey-ry*1.15,ex+rx*.95,ey]],'#2b1712',s.dress?4.4:3.4);
    if(s.dress)stroke([[ex-rx*.8,ey-ry*.4],[ex-rx*1.5,ey-ry*1.1]],'#2b1712',3.6)}
  const by=ey-er*(F.brow==='up'?2.3:1.85),slant=(F.brow==='angry'?1:F.brow==='sad'?-1:0)*er*.6;
  stroke([[ex-er*1.1,by-slant],[ex-er*.3,by-er*.55-slant*.4,ex+er*.5,by-er*.5+slant*.4,ex+er*.95,by+slant]],s.hair,s.brow==='dam'?8:4.5);
  ell(R*.5,hy+R*.4,R*.17,R*.11,'#ff8f86',0,.55);
  const mx=R*.97,my=hy+R*.58,lv=p.mouth,open=lv===null?({big:1,grin:.6,o:.5,O:.9,wavy:.2}[F.mouth]||0):lv>.08?lv:0;
  if(open){const h=R*.26*(.25+.75*open);shape([[mx,my-3],[mx-R*.14,my,mx-R*.3,my+2,mx-R*.34,my],[mx-R*.26,my+h*1.3,mx-R*.08,my+h*1.3,mx-R*.02,my+h*.7]]);fill('#8e2f2a',2.6)}
  else{const down=['frown','wavy','pout'].includes(F.mouth)?1:['flat','smirk','teeth'].includes(F.mouth)?0:['smile','grin','big','tongue'].includes(F.mouth)?-1:-.3;stroke([[mx-R*.02,my],[mx-R*.12,my+2,mx-R*.22,my,mx-R*.3,my+down*6]],who==='m'?'#c4304a':'#8e2f2a',who==='m'?5.5:4)}
  /* tai, tóc, kính */
  if(!(HAIRBACK[s.style]>1)){ell(-R*.14,hy+R*.16,R*.17,R*.23,s.skin);stroke([[-R*.1,hy+R*.04],[-R*.22,hy+R*.08,-R*.2,hy+R*.24,-R*.1,hy+R*.26]],'#b96f4f',2.5)}
  sideHairFront(s,R,hy);
  if(s.glasses){c.beginPath();c.ellipse(ex+2,ey,er*1.25,er*1.6,0,0,2*PI);c.strokeStyle='#33333a';c.lineWidth=4.5;c.stroke();stroke([[ex-er*1.2,ey-2],[-R*.14,hy+R*.04]],'#33333a',4)}
  if(who==='m'){const d=sin((p.t||0)*3)*2;stroke([[-R*.12,hy+R*.36],[-R*.12+d,hy+R*.52]],'#d9a520',2.5);ell(-R*.12+d,hy+R*.58,6,6,'#ffd34d',2)}
}
function sideBody(s,p,who,sh,hip){
  const sw=s.sw,T=s.torso,b=who==='b'?sw*.78:sw*.62,f=b+(who==='b'?5:s.dress?6:0),bot=s.bottom||s.pants,top=s.top;
  const torso=(col,low)=>{shape([[-b*.55,sh-4],[-b*1.05,sh+T*.18,-b*.95,sh+T*.5,-b*.8,sh+T*.66],[-b*.95,sh+T*.86,-b,low-T*.1,-b*.95,low],[-b*.3,low+9,f*.4,low+9,f*.9,low],[f*1.02,low-T*.2,f*.8,sh+T*.66,f*.86,sh+T*.5],[f*1.12,sh+T*.28,f*.9,sh+4,b*.45,sh-4],[b*.2,sh-9,-b*.3,sh-9,-b*.55,sh-4]]);fill(col)};
  const flare=(col,y0,y1,k)=>{shape([[-b*.9,y0],[f*.9,y0],[f*k,y1],[f*.3,y1+9,-b*.4,y1+9,-b*k,y1]]);fill(col)};
  if(top==='dress'){torso(s.shirt,hip);flare(s.shirt,sh+T*.6,hip+s.leg*.34,1.6)}
  else if(top==='aodai'){torso(s.shirt,hip);flare(s.shirt,sh+T*.6,hip+s.leg*.7,1.2)}
  else if(top==='chic'||top==='skirt'){torso(s.shirt,sh+T*.82);flare(bot,sh+T*.76,hip+s.leg*.4,1.3);rr(-b*.9,sh+T*.76,b*.9+f*.9,11,4,'#c99a3c',2.5);
    if(top==='chic')stroke([[b*.55,sh+2],[f*.72,sh+T*.34,f*.6,sh+T*.5,f*.62,sh+T*.76]],'#fffaf2',9)}
  else{torso(s.shirt,hip+6);
    if(top==='overall'){shape([[-b*.86,sh+T*.66],[-b*.2,sh+T*.64,b*.1,sh+T*.34,f*.9,sh+T*.38],[f*.84,sh+T*.7,f*1.0,hip-4,f*.9,hip+6],[f*.3,hip+15,-b*.4,hip+15,-b*.95,hip+6],[-b*.96,hip-T*.1,-b*.86,sh+T*.8,-b*.86,sh+T*.66]]);fill(bot);
      stroke([[b*.62,sh+T*.4],[b*.12,sh-3]],bot,9);ell(b*.6,sh+T*.44,5,5,'#ffd34d',2)}
    else if(['collar','tee','shorts','scarf'].includes(top)&&who!=='b'){rr(-b*.92,hip-10,b*.92+f*.92,13,4,'#5a4327')}
    if(top==='collar'){poly([[b*.45,sh-6],[f*.82,sh+14],[b*.1,sh+10]],'#eaf6ff')}
    if(top==='collar'&&top!=='shorts'){shape([[-b*.92,hip-4],[f*.9,hip-4],[f*.82,hip+14],[-b*.86,hip+14]]);fill(s.pants,0)}
    if(top==='shorts')flare(bot,hip-8,hip+10,.9)}
  if(p.apron){shape([[b*.2,sh+22],[f*1.02,sh+40],[f*1.1,hip+30],[b*.1,hip+34]]);fill('#f6f0e4')}
  return {b,f};
}
/* người nhìn ngang, mặt quay theo p.dir */
function personSideDraw(who,x,gy,p,scale){
  const s=SPEC[who],run=p.run||0;c.save();c.translate(x,gy);ell(0,2,s.sw*1.7*scale,11*scale,'#000',0,.16);
  c.scale(scale*(p.dir<0?-1:1),scale);c.translate(0,-p.dy);
  const drop=sideDrop(s,p);c.translate(0,drop);c.rotate(p.walk?(run?.15:.035):0);
  const hip=-s.leg,sh=hip-s.torso,R=s.R,hy=-R*.94,hny=sh-4-s.neck;
  sideArm(s,p,0,sh,true);
  sideLeg(s,p,1,hip,drop,true);sideLeg(s,p,0,hip,drop,false);
  if(p.bag){const b=who==='b'?s.sw*.78:s.sw*.62;rr(-b-30,sh+10,42,s.torso*.72,18,'#2f9e8f');rr(-b-24,sh+s.torso*.42,28,s.torso*.24,9,'#268575',2.5)}
  rr(-s.nw*.36,sh-s.neck-14,s.nw*.8,s.neck+28,8,s.skin);
  const {b}=sideBody(s,p,who,sh,hip);
  if(p.bag)stroke([[-b*.7,sh+6],[b*.1,sh-2,b*.45,sh+s.torso*.3,-b*.55,sh+s.torso*.55]],'#237a6e',8);
  c.save();c.translate(3,hny);c.rotate((p.tilt||0)*.6+(p.walk?sin(2*p.ph-.6)*.022:0));c.scale(s.hs,s.hs);sideHead(who,s,p,R,hy);c.restore();
  const H=sideArm(s,p,1,sh,false);
  if(p.paper)paper(H[0]+6,H[1]-28);
  c.restore();
}
/* người nhìn từ sau lưng */
function backHair(s,R,hy,sway){
  const st=s.style,f=s.hair;
  if(st==='bald')return;
  const cap=(low,wd=1.08)=>{shape([[-R*wd,hy],[-R*wd*1.06,hy-R*1.42,R*wd*1.06,hy-R*1.42,R*wd,hy],[R*wd,hy+R*low*.7,R*.5,hy+R*low,0,hy+R*low],[-R*.5,hy+R*low,-R*wd,hy+R*low*.7,-R*wd,hy]]);fill(f)};
  if(st==='layer'){shape([[-R*1.08,hy-R*.2],[-R*1.2,hy-R*1.5,R*1.2,hy-R*1.5,R*1.08,hy-R*.2],[R*1.24,hy+R*.4,R*1.05,hy+R*.7,R*1.42+sway,hy+R*.86],[R*1.1,hy+R*.92],[R*1.22,hy+R*1.2,R*1.2,hy+R*1.34,R*1.42+sway,hy+R*1.52],[R*.8,hy+R*1.5,R*.4,hy+R*1.72,0+sway,hy+R*1.5],[-R*.4,hy+R*1.72,-R*.8,hy+R*1.5,-R*1.42+sway,hy+R*1.52],[-R*1.2,hy+R*1.34,-R*1.22,hy+R*1.2,-R*1.1,hy+R*.92],[-R*1.42+sway,hy+R*.86],[-R*1.05,hy+R*.7,-R*1.24,hy+R*.4,-R*1.08,hy-R*.2]]);fill(f);
    for(const d of [-.55,0,.55])stroke([[R*d*.4,hy-R*1.0],[R*d,hy-R*.2,R*d*1.3,hy+R*.6,R*d*1.2+sway,hy+R*1.3]],d?'#b9822f':'#fff0b8',3.5)}
  else if(HAIRBACK[st]){cap(HAIRBACK[st],1.14)}
  else if(st==='afro'){ell(0,hy-R*.2,R*1.5,R*1.42,f)}
  else{cap(st==='bowl'?.62:.86);
    if(st==='chaomao'){shape([[-R*.3,hy-R*1.04],[-R*.34,hy-R*1.5,-R*.2,hy-R*1.56,-R*.08,hy-R*1.6],[-R*.04,hy-R*1.44],[R*.08,hy-R*1.76,R*.3,hy-R*1.86,R*.46,hy-R*1.86],[R*.3,hy-R*1.6,R*.42,hy-R*1.3,R*.34,hy-R*1.04]]);fill(f)}
    stroke([[-R*.1,hy-R*.86],[R*.3,hy-R*.7,R*.36,hy-R*.3,R*.1,hy-R*.12]],'#ffffff33',4)}
  if(st==='pony'){ell(sway,hy+R*.55,R*.36,R*.85,f);ell(0,hy-R*.3,R*.14,R*.14,'#ff5f7e')}
  if(st==='bun'){ell(0,hy-R*.5,R*.46,R*.42,f)}
  if(st==='twobun')for(const d of [-1,1])ell(d*R*.8,hy-R*1.0,R*.36,R*.34,f);
  if(st==='braid'){for(let k=0;k<6;k++)ell(sway*k/5,hy+R*(.45+k*.3),R*(.3-k*.02),R*.22,f,3,1,k%2?.5:-.5)}
  if(st==='pig')for(const d of [-1,1])ell(d*R*1.2,hy+R*.5,R*.3,R*.55,f,3.2,1,-d*.3);
  if(st==='curly')for(let k=0;k<9;k++){const a=PI*(.9+k*.15);ell(R*1.06*cos(a),hy+R*1.06*sin(a),R*.33,R*.33,f,2.8)}
}
function personBackDraw(who,x,gy,p,scale){
  const s=SPEC[who];c.save();c.translate(x,gy);ell(0,2,s.sw*1.7*scale,11*scale,'#000',0,.16);
  c.scale(scale,scale);c.translate(0,-p.dy);const bob=abs(sin(p.ph))*6*p.walk;c.translate(0,-bob);
  const hip=-s.leg,sh=hip-s.torso,sw=s.sw,T=s.torso,R=s.R,hy=-R*.94,hny=sh-4-s.neck,top=s.top,bot=s.bottom||s.pants;
  [-1,1].forEach((side,k)=>{const up=Math.max(0,sin(p.ph+k*PI))*p.walk,fx=side*s.hw,fy=-8-up*s.leg*.2+bob,A=[side*s.hw,hip],B=[fx,fy],K=[side*(s.hw+1),(hip+fy)/2-up*4],P=[A,K,B],D=[1.06,.88,.68].map(v=>v*s.lw);
    tube(P,D,INK,3);tube(P,D,s.pants);
    const w=s.lw*.82,h=s.lw*.55;rr(fx-w,fy-h*.6,w*2,h*1.55,h*.6,s.shoe);if(s.shoeStyle==='sneaker')rr(fx-w,fy+h*.4,w*2,h*.55,h*.25,'#fff',2.6);
    if(up>.25){rr(fx-w*.7,fy+h*.35,w*1.4,h*.6,h*.3,'#4a3a33',0)}});
  rr(-s.nw/2,sh-s.neck-16,s.nw,s.neck+30,8,s.skin);
  const wa=s.dress?.72:kid(who)||s.kind==='trai'?.9:.8;
  const body=(f,low=hip+4)=>poly([[-sw,sh+8],[-sw*.5,sh-8,sw*.5,sh-8,sw,sh+8],[sw*.98,sh+T*.34,sw*wa,sh+T*.48,sw*wa,sh+T*.66],[sw*wa,sh+T*.8,sw*.93,low-T*.1,sw*.93,low],[sw*.3,low+10,-sw*.3,low+10,-sw*.93,low],[-sw*.93,low-T*.1,-sw*wa,sh+T*.8,-sw*wa,sh+T*.66],[-sw*wa,sh+T*.48,-sw*.98,sh+T*.34,-sw,sh+8]],f);
  const skirt=(f,y0,y1,k)=>poly([[-sw*.82,y0],[sw*.82,y0],[sw*k,y1],[sw*.4,y1+8,-sw*.4,y1+8,-sw*k,y1]],f);
  if(top==='dress'){body(s.shirt);skirt(s.shirt,sh+T*.64,hip+s.leg*.34,1.5)}
  else if(top==='aodai'){body(s.shirt);skirt(s.shirt,sh+T*.64,hip+s.leg*.7,1.1)}
  else if(top==='chic'||top==='skirt'){body(s.shirt,sh+T*.82);skirt(bot,sh+T*.76,hip+s.leg*.42,1.15);rr(-sw*.82,sh+T*.76,sw*1.64,11,4,'#c99a3c',2.5);stroke([[0,sh+T*.86],[0,hip+s.leg*.4]],'#00000055',3)}
  else{body(s.shirt);
    if(top==='overall'){poly([[-sw*.92,sh+T*.66],[sw*.92,sh+T*.66],[sw*.9,hip+6],[-sw*.9,hip+6]],bot);for(const d of [-1,1]){stroke([[d*sw*.6,sh+T*.68],[-d*sw*.45,sh+2]],bot,10);rr(d*sw*.45-11,sh+T*.76,22,18,5,'#00000022',2.5)}}
    else{stroke([[-sw*.7,sh+T*.22],[0,sh+T*.3,0,sh+T*.3,sw*.7,sh+T*.22]],'#00000033',3);
      if(s.kind==='nam'){rr(-sw*.92,hip-12,sw*1.84,14,4,'#5a4327')}
      if(top==='shorts')skirt(bot,hip-8,hip+s.leg*.34,1)}
    stroke([[-18,sh-5],[0,sh+6,0,sh+6,18,sh-5]],'#00000055',4)}
  if(p.apron){stroke([[-sw*.8,sh+T*.62],[sw*.8,sh+T*.62]],'#e8785e',7);for(const d of [-1,1]){ell(d*14,sh+T*.64,12,7,'#e8785e',2.5,1,d*.5);stroke([[d*4,sh+T*.66],[d*10,sh+T*.98]],'#e8785e',5)}}
  if(p.bag){rr(-sw*.72,sh+10,sw*1.44,T*.76,18,'#2f9e8f');rr(-sw*.5,sh+T*.46,sw,T*.26,9,'#268575',2.5);for(const d of [-1,1])stroke([[d*sw*.5,sh+14],[d*sw*.72,sh-2]],'#237a6e',8)}
  /* tay buông hai bên */
  for(const [side,a] of [[-1,p.armL],[1,p.armR]]){const swing=p.walk?sin(p.ph+(side>0?0:PI))*8:0,a1=(a[0]+swing)*PI/180,a2=(a[1]+swing)*PI/180,S=[side*(sw-7),sh+18],[L1,L2]=s.arm,E=[S[0]+side*sin(a1)*L1,S[1]+cos(a1)*L1],Hn=[E[0]+side*sin(a2)*L2,E[1]+cos(a2)*L2];
    const AP=[E,[E[0]+(Hn[0]-E[0])*.3,E[1]+(Hn[1]-E[1])*.3],Hn],AD=[.86,.9,.58].map(v=>v*s.aw),SD=[1.12,.92].map(v=>v*s.aw);
    tube(AP,AD,INK,3);tube([S,E],SD,INK,3);tube(AP,AD,s.skin);tube([S,E],SD,s.shirt);hand(E,Hn,s.aw*.68,'relax',side,s.skin)}
  c.save();c.translate(0,hny);c.rotate((p.tilt||0)*.6);c.scale(s.hs,s.hs);
  for(const d of [-1,1])ell(d*R*.98,hy+R*.14,R*.16,R*.22,s.skin);
  ell(0,hy+R*.02,R*1.01,R*1.03,s.skin);backHair(s,R,hy,sin((p.t||0)*2.1)*R*.04+(p.walk?sin(p.ph)*R*.1:0));
  c.restore();c.restore();
}
/* chọn góc theo hành động: trả về {view, turn, dy, gy, scale} */
function viewOf(who,st,sc,speaking,t,act,active){
  const u=st.cur?t-st.cur.s:0,side=st.dir||1;
  const to=(k,dir)=>k<.34?{view:'front'}:k<.68?{view:'side',dir}:{view:'back'};
  if(st.walking)return {view:'side',dir:side};
  if(active&&act==='walk')return {view:'side',dir:1,walking:1};
  /* trên đường phố trôi: một người đi thì ai đang đứng cũng bước cùng */
  if(sc.bg==='road'&&['idle','explain','laugh','wave','point'].includes(act)&&sc.events.some(e=>e.act==='walk'&&t>=e.s&&t<e.e))return {view:'side',dir:1,walking:1};
  if(active&&act==='side')return {view:'side',dir:side};
  if(active&&act==='turnback')return to(cl(u/.5),side);
  if(st.cur&&act==='away'){const q=ease((u-.4)/2.2);return {...to(cl(u/.45),side),walking:u>.4&&u<2.6?1:0,far:q}}
  return {view:'front'};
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
  hoi:{mi:0,may:4,xeo:.45,nguoi:1.18,mot:7,sao:true},lem:{mi:.22,may:3,xeo:-.3,nguoi:1,mot:6,nhay:true},
  binh:{mi:.03,may:2,xeo:0,nguoi:1.1},so:{mi:0,may:9,xeo:1.5,nguoi:1.55},buon:{mi:.46,may:3,xeo:1.7,nguoi:1.15,ly:2.6},gian:{mi:.42,may:-6,xeo:-1.7,nguoi:.7}};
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
    if(p.talk)oval(jx-10,jy-1,9,3+m*3,'#f4868c');
    else if(m>.3){const q=sin((p.t||0)*9),L=(m-.3)*22+8,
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
  dogEye(32,-12.5,4.7,5.9,p,false);
  dogEye(13,-11,8.1,7.6,p,true);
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
  const m=p.mood,name=m==='ask'?'hoi':m==='wink'?'lem':m==='play'?'hao':st>.5?'nung':m==='bark'?'sua':m==='cheer'?'cuoi':['paper','spin','around','stand'].includes(m)||run>0?'hao':p.feel==='so'?'so':p.feel==='buon'||p.feel==='doi'?'buon':p.feel==='cau'?'gian':p.feel==='vui'?'vui':'binh';
  const q={...DMOOD[name]},to=(a,b)=>ease((mod(t,6)-a)/.25)*(1-ease((mod(t,6)-b)/.25)),nghi=(name==='vui'||name==='binh')&&!p.nolook?to(2.2,4.1):0;
  if((name==='vui'||name==='binh')&&!p.nolook){q.lx=1.6*ease(sin(t*1.3)*3+.5)-.8;q.mot=nghi*6;q.may+=nghi*2}
  const lac=(m==='ask'?.3+.04*sin(t*3):m==='wink'?-.12:0)+nghi*.24+st*(.16+.05*sin(t*2.2))-(m==='cheer'?.1:0)-(m==='bark'?.14*abs(sin(t*9)):0);

  c.save();c.translate(N[0],N[1]);c.rotate(p.tilt+lac-run*.07*sin(2*PI*(U-.2)));
  dogHead({q:name==='sua'?DMOOD.sua:q,talk:p.talk,mouth:p.mouth,happy:p.happy,blink:p.blink,paper:p.paper,dir:p.dir,t,ear:run*(.45+.4*sin(2*PI*(U-.7)))+p.dy*.004+sin(t*2.3)**20*.25+({so:.55,cau:.7,buon:.45,doi:.45}[p.feel]||0)});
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
const CMOOD={diem:{mi:.4,may:0,xeo:-.05,nguoi:1},vui:{mi:0,may:4,xeo:.1,nguoi:1,hip:true},nghi:{mi:.46,may:0,xeo:-.2,nguoi:.8,mot:9,lx:1.8},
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
  const mouth=p.talk?p.mouth:yawn>.05?yawn*1.1:m==='angry'?.55+.1*sin(t*22):lick?.3:m==='surprise'?Math.max(.35,p.mouth||0):p.mouth||0;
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

/* ---------- Vện, Mướp nhìn thẳng và nhìn từ sau ---------- */
function petLegs(d,dg,back,col,colFar,fur){
  const wk=d.walk||0,ph=(d.t||0)*9;
  /* cặp chân phía xa trước, cặp gần sau */
  for(const s of [-1,1]){const up=Math.max(0,sin(ph+(s>0?0:PI)))*14*wk;
    tube([[s*25,-72],[s*31,-42],[s*29,-12-up*.6]],[30,19,15],INK,3);tube([[s*25,-72],[s*31,-42],[s*29,-12-up*.6]],[30,19,15],colFar);paw(s*29-3,-10-up*.6,true,0,back?undefined:fur[1])}
  return ()=>{for(const s of [-1,1]){const up=Math.max(0,sin(ph+(s>0?PI:0)))*16*wk,P=back?[[s*20,-62],[s*27,-34],[s*17,-10-up]]:[[s*15,-70],[s*16,-40],[s*16,-9-up]],W=back?[38,21,16]:[25,18,15];
    tube(P,W,INK,3);tube(P,W,col);const x=P[2][0];oval(x,-7-up,11,8,INK,2.6);oval(x,-7-up,11,8,fur[0]);for(const q of [-3.5,3.5])stroke([[x+q,-5-up],[x+q,0-up]],INK,1.6)}};
}
function dogFaceFront(d){
  const m=d.mouth||0,q={...(d.happy?DMOOD.cuoi:d.mood==='ask'?DMOOD.hoi:d.mood==='bark'?DMOOD.sua:d.feel==='so'?DMOOD.so:d.feel==='buon'||d.feel==='doi'?DMOOD.buon:d.feel==='cau'?DMOOD.gian:d.feel==='vui'?DMOOD.vui:DMOOD.binh)},flap=(d.ear||0)*.3+sin((d.t||0)*2.3)**20*.12+({so:.2,cau:.25,buon:.3,doi:.3}[d.feel]||0);
  for(const s of [-1,1]){c.save();c.translate(s*22,-24);c.rotate(s*(.34+flap));
    path([[-17,8],[-18,-14,-8,-38,0,-40],[8,-38,18,-14,17,8]]);c.closePath();fill(TAN,3);path([[-9,4],[-9,-12,-3,-27,0,-29],[3,-27,9,-12,9,4]]);c.closePath();fill('#efab9b',0);c.restore()}
  const head=()=>path([[-34,-4],[-34,-30,-18,-38,0,-38],[18,-38,34,-30,34,-4],[38,14,30,30,0,34],[-30,30,-38,14,-34,-4]]);
  head();c.closePath();fill(TAN,3);
  for(const [a,b] of [[[-12,-36],[-9,-24]],[[0,-37],[0,-23]],[[12,-36],[9,-24]]])stroke([a,b],DARK,5);
  oval(0,15,20,16,CREAM);
  if(m>.05){path([[-12,21],[-8,21,8,21,12,21],[10,24+m*19,-10,24+m*19,-12,21]]);c.closePath();fill('#7c2b28',2.4);if(m>.25){oval(0,27+m*11,7,4+m*7,'#f4868c');stroke([[0,24+m*8],[0,29+m*16]],'#d8636b',1.6)}}
  else stroke([[-11,21],[-5,27,0,23,0,18],[0,23,5,27,11,21]],INK,2.4);
  oval(0,9,8,6,'#2b1712');oval(-2,7,2.6,1.8,'#ffffff99');
  const e={q,blink:d.blink};
  for(const s of [-1,1]){c.save();c.translate(s*15,-9);c.scale(-s,1);dogEye(0,0,7.8,7.3,e,true);c.restore();
    stroke([[s*21,-21-q.may],[s*15,-25-q.may,s*10,-23-q.may,s*9,-21-q.may-q.xeo*4]],'#7a452899',2.6);oval(s*23,11,6,4,'#ff8f7a55')}
}
function catFaceFront(d){
  const t=d.t||0,m=d.mouth||0,q={...(d.mood==='angry'?CMOOD.cau:d.mood==='sad'?CMOOD.buon:d.mood==='surprise'?CMOOD.ngac:CMOOD.diem)},flick=sin(t*2.9)**30*.18,sway=sin(t*2.1)*2;
  for(const s of [-1,1]){c.save();c.translate(s*23,-23);c.rotate(s*(.4+flick));
    path([[-16,8],[-14,-10,-7,-27,0,-30],...(s<0?[[4,-18],[0,-15],[8,-12]]:[[7,-25,14,-10,16,8]]),[16,8]]);c.fillStyle=MF;c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
    path([[-8,3],[-7,-9,-3,-18,0,-20],[3,-18,7,-9,8,3]]);c.closePath();fill('#d99a8b',0);c.restore()}
  const head=()=>path([[-37,-2],[-37,-24,-20,-33,0,-33],[20,-33,37,-24,37,-2],[40,8,42,12,50,19],[39,21],[43,29],[28,28],[18,36,-18,36,-28,28],[-43,29],[-39,21],[-50,19],[-42,12,-40,8,-37,-2]]);
  head();c.closePath();fill(MF,3);
  stroke([[-13,-19],[-8,-27,-2,-20,0,-20],[2,-20,8,-27,13,-19]],MS,3.6);for(const s of [-1,1]){stroke([[s*5,-32],[s*4,-22]],MS,3.6);stroke([[s*37,0],[s*31,0,s*26,3,s*22,6]],MS,4.2);stroke([[s*37,11],[s*32,11,s*27,13,s*24,16]],MS,4.2);
    for(const [a,b] of [[28,-18],[31,-10],[25,22]])stroke([[s*a,b],[s*(a+4),b+2]],MP,1.6)}
  oval(-10,19,14,11,MP);oval(10,19,14,11,MP);
  if(m>.1){path([[-9,22],[-4,24,4,24,9,22],[8,25+m*17,-8,25+m*17,-9,22]]);c.closePath();fill('#7c2b28',2.4);if(m>.25)oval(0,26+m*9,5,2+m*4,'#ea8389');for(const s of [-1,1])poly([[s*7-2,22],[s*7+2,22],[s*6,29]],'#fff',1.1)}
  else stroke([[-9,24],[-4,27,0,23,0,19],[0,23,4,27,9,24]],INK,2.2);
  poly([[-6,11],[6,11],[0,18]],'#c4706d',2);
  path([[-7,29],[-6,40,-3,48,0,56],[3,48,6,40,7,29]]);c.fillStyle=MP;c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();
  const e={q:{...q,mi:q===CMOOD.ngac?0:Math.min(.54,q.mi+.14)},blink:d.blink};
  for(const s of [-1,1]){c.save();c.translate(s*15,-6);c.scale(-s,1);catEye(0,0,8,4.6,e,true);c.restore();
    stroke([[s*25,-13-q.may*.7+q.xeo*2],[s*17,-20-q.may*.7,s*7,-15-q.may*.7-q.xeo*4,s*7,-15-q.may*.7-q.xeo*4]],MP,4.6);
    for(const [dy,len,drop] of [[14,82,20],[19,76,42],[23,58,56]])whisker([[s*14,dy],[s*36,dy-6,s*(len-18),dy+drop*.35+sway,s*len,dy+drop+sway]],1.5)}
}
function petView(who,x,gy,d,scale,view){
  const dg=who==='v',back=view==='back',t=d.t||0,col=dg?TAN:MF,far=dg?'#c4894f':MF2,stripe=dg?DARK:MS,pale=dg?CREAM:MP,wk=d.walk||0;
  c.save();c.translate(x,gy);ell(0,2,62*scale,11*scale,'#000',0,.14);c.scale(scale,scale);c.translate(0,-d.dy-abs(sin(t*9))*4*wk);c.rotate(d.rot*.4);
  const tail=()=>{const n=8,pts=[[back?4:26,back?-56:-46]];let a=back?-.15:-.55;
    for(let k=1;k<n;k++){a+=(back?-.19:-.17);const w=a+(dg?(d.tail||0)*.09*k:sin(t*2.4-k*.5)*.06*k),o=pts[k-1];pts.push([o[0]+(dg?12:14)*cos(w),o[1]+(dg?12:14)*sin(w)])}
    const W=(dg?[19,18,17,16,15,13,11,8]:[18,18,18,17,17,16,15,13]);tube(pts,W,INK,3);tube(pts,W,col);
    if(dg)tube(pts.slice(-3),W.slice(-3),CREAM);else{for(const i of [2,4])tube([pts[i],mixP(pts[i],pts[i+1],.45)],[W[i],W[i+1]],MS);tube(pts.slice(-2),W.slice(-2),MS)}};
  if(!back)tail();
  const near=petLegs(d,dg,back,col,far,back?[pale,pale]:[pale,pale]);
  const body=()=>path([[0,-122],[30,-122,40,-96,dg?36:40,-68],[dg?34:40,-42,20,-34,0,-34],[-20,-34,dg?-34:-40,-42,dg?-36:-40,-68],[-40,-96,-30,-122,0,-122]]);
  if(back)near();
  body();c.closePath();fill(col,3);
  c.save();body();c.closePath();c.clip();
  if(back){for(let k=0;k<4;k++)for(const s of [-1,1])stroke([[s*42,-108+k*19],[s*24,-105+k*19,s*16,-99+k*19,s*9,-97+k*19]],stripe,7);stroke([[0,-126],[0,-80]],stripe,9);if(dg)oval(0,-34,18,12,CREAM)}
  else{oval(0,-66,dg?23:21,36,pale);for(const s of [-1,1])for(const k of [0,1])stroke([[s*44,-96+k*24],[s*32,-92+k*24,s*29,-86+k*24,s*27,-82+k*24]],stripe,6)}
  c.restore();
  if(!back)near();
  if(back)tail();
  c.save();c.translate(0,dg?-142:-138);c.rotate((d.tilt||0)+(d.mood==='ask'?.2:0));
  if(back){ /* gáy: đầu và tai nhìn từ sau */
    for(const s of [-1,1]){c.save();c.translate(s*22,-24);c.rotate(s*.36);path([[-16,8],[-17,-14,-8,-34,0,-36],[8,-34,17,-14,16,8]]);c.closePath();fill(col,3);c.restore()}
    if(dg)ell(0,0,35,34,col,3);else{path([[-36,-2],[-36,-30,36,-30,36,-2],[40,10,42,14,49,19],[36,22],[40,30],[20,30,-20,30,-40,30],[-36,22],[-49,19],[-42,14,-40,10,-36,-2]]);c.closePath();fill(col,3)}
    for(const x of [-11,0,11])stroke([[x,-30],[x*.8,-6]],stripe,5);
    stroke([[-30,27],[-10,37,10,37,30,27]],INK,11);stroke([[-30,27],[-10,37,10,37,30,27]],dg?'#d8383f':'#33608f',6.5)}
  else{(dg?dogFaceFront:catFaceFront)(d);
    const cy=dg?36:40;stroke([[-24,cy-7],[-10,cy+2,10,cy+2,24,cy-7]],INK,10);stroke([[-24,cy-7],[-10,cy+2,10,cy+2,24,cy-7]],dg?'#d8383f':'#33608f',5.5);oval(0,cy+6,6.5,6.5,INK,2.4);oval(0,cy+6,6.5,6.5,dg?'#ffd34d':'#d9a82f')}
  c.restore();c.restore();
}
/* đổi góc cho chó mèo theo hành động: thu người lại một nhịp rồi mới đổi, không lật cái rụp */
function drawPet(who,x,d,act,u){
  const side=who==='v'?dog:cat,view=act==='front'?'front':act==='turnback'||act==='away'?'back':'side';
  if(view==='side'){side(x,684,d,1.0);return}
  if(u<.16){c.save();c.translate(x,0);c.scale(1-u/.16*.35,1);c.translate(-x,0);side(x,684,d,1.0);c.restore();return}
  const far=act==='away'?ease((u-.4)/2.2):0;d.walk=act==='away'&&u>.3&&u<2.6?1:0;
  petView(who,x,684-far*110,d,1-far*.34,view);
}

/* ---------- phông cảnh giống đời thật ----------
   Phần đứng yên chỉ vẽ một lần vào tấm đệm (nét gấp rưỡi để máy quay zoom vẫn rõ), phần chuyển động vẽ đè mỗi khung. */
const rect=(x,y,w,h,f,line=0,r=0)=>rr(x,y,w,h,r,f,line);
const mod=(a,n)=>((a%n)+n)%n;
const PADS={};
function pad(key,w,fn){
  let p=PADS[key];
  if(!p){p=PADS[key]=document.createElement('canvas');p.width=w*1.5;p.height=1080;const keep=c;c=p.getContext('2d');c.scale(1.5,1.5);c.lineCap=c.lineJoin='round';fn(seeded(key));c=keep}
  return p;
}
const put=(key,fn)=>c.drawImage(pad(key,W,fn),0,0,W,H);
/* tấm cuộn ngang: lặp lại liền nhau */
function roll(key,w,shift,fn){const p=pad(key,w,fn);for(let x=-mod(shift,w);x<W;x+=w)c.drawImage(p,x,0,w,H)}
function seeded(key){let s=7;for(const ch of key)s=(s*31+ch.charCodeAt(0))>>>0;return ()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
function lin(x0,y0,x1,y1,...cols){const g=c.createLinearGradient(x0,y0,x1,y1);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g}
function box(x,y,w,h,f,r=0){c.beginPath();const q=Math.min(r,w/2,h/2);c.moveTo(x+q,y);c.arcTo(x+w,y,x+w,y+h,q);c.arcTo(x+w,y+h,x,y+h,q);c.arcTo(x,y+h,x,y,q);c.arcTo(x,y,x+w,y,q);c.closePath();c.fillStyle=f;c.fill()}
const quad=(p,f)=>{path(p);c.closePath();c.fillStyle=f;c.fill()};
/* khối có bóng đổ mềm */
function solid(x,y,w,h,f,r=4,blur=14,dx=6,dy=8){c.save();c.shadowColor='#2b150555';c.shadowBlur=blur*1.5;c.shadowOffsetX=dx*1.5;c.shadowOffsetY=dy*1.5;box(x,y,w,h,f,r);c.restore()}
function glow(x,y,rx,ry,col,a=1){c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,2*PI);c.fill();c.restore()}
function dot(x,y,rx,ry,f,rot=0){c.beginPath();c.ellipse(x,y,Math.max(rx,.1),Math.max(ry,.1),rot,0,2*PI);c.fillStyle=f;c.fill()}
function line(p,col,w){path(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function speckle(R,x,y,w,h,n,cols,s=1.6){for(let i=0;i<n;i++)dot(x+R()*w,y+R()*h,s*(.4+R()),s*(.3+R()*.7),cols[R()*cols.length|0])}
/* tán lá: nhiều chiếc lá nhỏ, dưới tối trên sáng */
function crown(R,x,y,rx,ry,n=520,pal=['#2f6b2a','#3f8533','#56a03f','#7cbb4f'],s=9){
  for(let i=0;i<n;i++){const a=R()*2*PI,d=Math.sqrt(R()),px=x+cos(a)*d*rx,py=y+sin(a)*d*ry,k=cl((.5-(py-y)/ry*.5-(px-x)/rx*.12)+(R()-.5)*.5,0,.999);
    dot(px,py,s*(.7+R()*.6),s*.45,pal[k*pal.length|0],R()*PI)}}
function trunk(x,y,h,w){quad([[x-w,y],[x-w*.55,y-h*.4,x-w*.5,y-h*.7,x-w*.42,y-h],[x+w*.42,y-h],[x+w*.5,y-h*.6,x+w*.6,y-h*.3,x+w,y]],lin(x-w,0,x+w,0,'#8a6240','#5d3f27','#3f2a1a'));
  for(let k=1;k<9;k++)line([[x-w*.4,y-h*k/9],[x+w*.1,y-h*k/9-6]],'#3a26184d',2)}
function fruitTree(R,x,y,s,fruit){trunk(x,y,150*s,15*s);line([[x,y-110*s],[x-55*s,y-175*s]],'#5d3f27',9*s);line([[x,y-125*s],[x+52*s,y-190*s]],'#5d3f27',8*s);
  glow(x,y+2,90*s,16*s,'#1d3a12',.5);crown(R,x,y-205*s,105*s,82*s,560,undefined,9*s);
  if(fruit)for(let i=0;i<16;i++){const px=x+(R()-.5)*170*s,py=y-205*s+(R()-.3)*100*s;dot(px,py,7*s,7.5*s,fruit);dot(px-2*s,py-2.5*s,2*s,2*s,'#ffffff99')}}
function banana(x,y,s,R){line([[x,y],[x-4,y-60*s,x+2,y-90*s,x+6,y-125*s]],'#8d9b4a',15*s);
  for(let i=0;i<7;i++){const a=-PI*.95+i*PI*.15+(R()-.5)*.2,L=(95+R()*40)*s,sx=x+6*s,sy=y-125*s,ex=sx+cos(a)*L,ey=sy+sin(a)*L*.8+L*.35,mx=sx+cos(a)*L*.55,my=sy+sin(a)*L*.8-12*s;
    quad([[sx,sy],[mx-16*s,my-20*s,ex-10*s,ey-22*s,ex,ey],[ex-14*s,ey+4*s,mx+6*s,my+22*s,sx,sy]],['#4f9a35','#66ad3f','#3f8630'][i%3]);line([[sx,sy],[mx,my-2,ex-6,ey-10,ex,ey]],'#b9d77a',2.2*s)}}
function sky(top,bottom,h){box(0,0,W,h,lin(0,0,0,h,top,bottom))}
function puff(x,y,s){for(const [dx,dy,r,a] of [[0,0,70,.95],[55,12,55,.85],[-60,14,52,.85],[16,-24,48,.95],[-22,-14,46,.9],[100,22,34,.7]])glow(x+dx*s,y+dy*s,r*s,r*s*.62,'#ffffff',a)}
function planks(R,y0,h,vx,vy,cols){
  box(0,y0,W,h,cols[0]);
  const at=(bx,y)=>vx+(bx-vx)*(y-vy)/(720-vy);
  for(let bx=-640,i=0;bx<1920;bx+=92,i++){
    quad([[at(bx,y0),y0],[at(bx+92,y0),y0],[bx+92,720],[bx,720]],cols[(i*7)%cols.length]);
    line([[at(bx,y0),y0],[bx,720]],'#4a2a1466',1.6);
    for(let k=0;k<5;k++){const y=y0+R()*h,x=at(bx+14+R()*64,y);line([[x,y],[at(bx+14+R()*64,y+30),y+30]],'#5a321533',1)}
    const cut=y0+30+R()*(h-50);line([[at(bx,cut),cut],[at(bx+92,cut),cut]],'#4a2a1455',1.6)}
  box(0,y0,W,h*.35,lin(0,y0,0,y0+h*.35,'#2b150540','#2b150500'));
}

/* ---- phòng khách ---- */
function homeStill(R){
  box(0,0,W,540,lin(0,0,0,540,'#f7ead2','#ecd6b0'));speckle(R,0,0,W,520,2600,['#ffffff33','#b8955a1f'],1.3);
  glow(640,30,520,240,'#fff6dc',.8);box(0,0,W,20,'#e6d0a8');box(0,20,W,5,'#c9ad80');
  /* cửa sổ nhìn ra vườn */
  solid(62,104,252,236,'#6e4424',6);box(76,118,224,208,lin(0,118,0,326,'#8ccdf0','#e6f6fb'));
  c.save();c.beginPath();c.rect(76,118,224,208);c.clip();puff(140,160,.55);quad([[76,290],[120,240,180,275,205,262],[240,240,280,262,300,255],[300,326],[76,326]],'#8db98a');crown(R,268,285,60,55,260);crown(R,95,310,55,35,160);c.restore();
  for(const x of [186])box(x,118,7,208,'#7d5130');box(76,216,224,7,'#7d5130');quad([[80,122],[140,122],[92,200],[80,205]],'#ffffff30');box(52,338,272,14,'#8a5a33',3);
  /* ảnh gia đình, đồng hồ (kim vẽ sau) */
  for(const [x,y,w,h] of [[430,112,128,100],[588,86,104,134],[722,120,118,92]]){solid(x,y,w,h,'#5d3a1f',5,10,4,6);box(x+8,y+8,w-16,h-16,'#f4ecdc');box(x+16,y+16,w-32,h-32,lin(0,y,0,y+h,'#b9d8e6','#e9d9b9'));
    const cx=x+w/2,b=y+h-16;for(const [dx,s,h2] of [[-18,1,'#2b1a12'],[18,.95,'#d9a84a'],[0,.62,'#2b1a12']]){dot(cx+dx,b,13*s,22*s,['#5b7fa6','#e8657f','#ffd45c'][dx<0?0:dx>0?1:2]);dot(cx+dx,b-27*s,10*s,11*s,'#f3c29a');dot(cx+dx,b-33*s,10.5*s,7*s,h2)}}
  solid(905,104,76,76,'#5d3a1f',38,10,3,6);dot(943,142,31,31,'#fdf8ec');for(let k=0;k<12;k++)dot(943+cos(k*PI/6)*25,142+sin(k*PI/6)*25,1.8,1.8,'#4a3222');
  /* tủ kệ và tivi */
  solid(985,330,268,190,lin(0,330,0,520,'#8d5a31','#5f3a1e'),6);box(978,320,282,16,'#a56d3d',4);
  for(const x of [998,1122]){box(x,352,118,154,'#74492a',4);box(x+9,362,100,134,'#85562f',3);dot(x+(x<1100?100:18),430,4,4,'#e8c26a')}
  solid(1010,196,216,126,'#1b1d22',8);box(1018,204,200,110,lin(1018,204,1218,314,'#33445a','#141a24','#26303f'));quad([[1030,206],[1090,206],[1040,312],[1022,312]],'#ffffff18');box(1096,322,44,8,'#1b1d22',3);
  dot(1238,312,15,11,'#c8553d');crown(R,1238,286,22,26,80,undefined,6);
  /* sàn gỗ, thảm, nắng hắt từ cửa sổ */
  planks(R,520,200,640,150,['#b57a47','#a86f3e','#bd8350','#ae7443','#c08855']);
  box(0,508,W,14,'#8a5a33');box(0,522,W,6,'#2b150533');
  quad([[120,528],[330,528],[520,720],[180,720]],'#fff0c01f');
  c.save();c.shadowColor='#2b150544';c.shadowBlur=20;quad([[300,576],[980,576],[1085,708],[195,708]],'#a8323a');c.restore();
  quad([[322,586],[958,586],[1047,698],[233,698]],'#e9cf94');quad([[338,593],[942,593],[1020,690],[260,690]],'#b73e43');
  for(let k=0;k<13;k++){const x=300+k*56;quad([[x+18,626],[x+32,641],[x+18,656],[x+4,641]],'#e9cf9470')}speckle(R,262,594,756,94,900,['#00000018','#ffffff14']);
  /* bộ ghế gỗ đệm êm và bàn trà */
  glow(640,556,330,26,'#2b1505',.55);
  solid(372,318,536,170,lin(0,318,0,488,'#7a4a27','#5a3519'),26);for(let x=398;x<890;x+=42)box(x,334,16,110,'#94603599',8);
  line([[380,330],[470,292,560,338,640,304],[720,338,810,292,900,330]],'#6b3f20',14);
  for(const x of [388,558,728]){solid(x,372,164,88,lin(0,372,0,460,'#4f9a8f','#357a72'),20,6,0,4);line([[x+18,388],[x+80,378,x+120,380,x+146,390]],'#ffffff33',4)}
  solid(366,452,548,48,lin(0,452,0,500,'#5cab9f','#3b857c'),16);for(const x of [342,876]){solid(x,404,62,142,lin(x,0,x+62,0,'#94603a','#5a3519'),14);dot(x+31,406,34,14,'#a56d3d')}
  for(const x of [384,882])box(x,498,14,56,'#4a2a14',4);
  solid(548,486,184,16,lin(548,0,732,0,'#a56d3d','#c48a52','#8d5a31'),6);for(const x of [564,704])box(x,500,12,46,'#5a3519',3);
  dot(612,474,24,16,'#e8eef0');line([[634,470],[652,462,654,456,658,452]],'#e8eef0',6);line([[590,466],[576,470,578,484,590,482]],'#d5dee2',4);box(604,455,16,6,'#c9d4da',3);
  for(const x of [662,696]){box(x,474,18,13,'#e8eef0',4);dot(x+9,475,8,2.6,'#8a5a2a')}
  /* cây cảnh, đồ chơi của bé */
  glow(345,545,50,10,'#2b1505',.6);quad([[322,492],[370,492],[362,546],[330,546]],lin(322,0,370,0,'#c9724a','#8f4a2c'));
  for(let i=0;i<11;i++){const a=-PI*.92+i*PI*.084,L=64+R()*38,ex=346+cos(a)*L*.7,ey=492+sin(a)*L;quad([[346,494],[346+(ex-346)*.2-14,ey+20,ex-10,ey+4,ex,ey],[ex+12,ey+22,352+(ex-346)*.4,470,346,494]],['#2f7a3b','#3f9048','#56a457'][i%3])}
  for(const [x,y,f] of [[952,668,'#e0513f'],[980,668,'#3f8fd6'],[966,642,'#f4c23f']]){solid(x,y,28,26,f,4,6,2,3);box(x+8,y+7,12,12,'#ffffff55',2)}
}
function home(t){
  put('phong-khach',homeStill);
  /* rèm bay nhẹ */
  for(const [x0,s] of [[50,1],[326,-1]]){const w=sin(t*1.1+x0)*5;
    quad([[x0,96],[x0+62*s,100],[x0+40*s,180,x0+22*s,205,x0+30*s,232],[x0+50*s+w,290,x0+58*s+w,330,x0+52*s+w,368],[x0-8*s+w*.4,372],[x0-4*s,260,x0+4*s,160,x0,96]],lin(x0,0,x0+62*s,0,'#d96a52','#f09a7c','#c95943','#ea8a6c'));
    for(const k of [14,30,45])line([[x0+k*s,104],[x0+k*s*.6,170,x0+k*s*.5,210,x0+k*s*.55+w*.3,236],[x0+k*s+w,290,x0+k*s+w,330,x0+k*s*.95+w,364]],'#8f2f2040',3);dot(x0+24*s,232,13,7,'#f4c96a')}
  box(36,88,306,10,'#5d3a1f',5);dot(36,93,8,8,'#c99a4a');dot(342,93,8,8,'#c99a4a');
  line([[943,142],[943+cos(t*.02-PI/2)*16,142+sin(t*.02-PI/2)*16]],'#2b1a12',3.5);line([[943,142],[943+cos(t*.21)*23,142+sin(t*.21)*23]],'#2b1a12',2.4);line([[943,142],[943+cos(t*6.28/8)*25,142+sin(t*6.28/8)*25]],'#c8362c',1.2);
  /* quạt trần quay */
  box(816,20,6,26,'#8d8f96');for(let k=0;k<3;k++){const a=t*7+k*2.094;line([[819,50],[819+cos(a)*92,50+sin(a)*17]],'#7a5a3ccc',13)}dot(819,50,22,11,'#c9ccd4');dot(819,57,9,5,'#fff6d8');
}

/* ---- bếp ---- */
function kitchenStill(R){
  box(0,0,W,590,lin(0,0,0,590,'#f6efe2','#e9dcc3'));
  for(let j=0,y=222;y<440;j++,y+=36)for(let x=-72+(j%2)*36;x<W;x+=72){box(x+1.5,y+1.5,69,33,['#f7f8f4','#eef1ec','#f2f4ef'][R()*3|0],3);line([[x+6,y+6],[x+44,y+6]],'#ffffff',2)}
  /* tủ trên */
  const door=(x,y,w,h)=>{solid(x,y,w,h,lin(x,0,x+w,0,'#b98350','#a56f3f','#b67f4b'),4,10,3,6);box(x+10,y+10,w-20,h-20,'#c08a55',3);for(let k=0;k<9;k++){const px=x+14+R()*(w-28);line([[px,y+14],[px+(R()-.5)*14,y+h*.4,px+(R()-.5)*14,y+h*.6,px,y+h-14]],'#6e431f33',1.3)}box(x+w/2-22,y+h-30,44,7,lin(0,y+h-30,0,y+h-23,'#f0f0f0','#8e9298'),3)};
  for(const x of [20,160,300])door(x,28,136,176);for(const x of [862,1002])door(x,28,136,176);
  box(20,206,416,6,'#2b150522');
  /* cửa sổ */
  solid(528,44,292,216,'#f8f6f0',4);box(540,56,268,192,lin(0,56,0,248,'#8ecdf2','#e8f7fb'));
  c.save();c.beginPath();c.rect(540,56,268,192);c.clip();puff(610,100,.5);quad([[540,205],[640,170,720,215,808,180],[808,248],[540,248]],'#86b878');crown(R,790,205,70,62,320);crown(R,565,238,60,36,200);c.restore();
  box(670,56,8,192,'#f8f6f0');box(516,256,316,14,'#d9cdb4',3);
  dot(560,244,17,14,'#c8704a');crown(R,560,218,22,24,90,['#3f8533','#56a03f','#7cbb4f'],6);
  /* giá treo muôi chảo */
  line([[858,250],[1092,250]],'#8e9298',6);
  for(const [x,k] of [[885,0],[935,1],[990,2],[1046,3]]){line([[x,250],[x,292]],'#5a5e66',4);if(k===0){dot(x,306,17,15,'#c9ced6');dot(x,303,11,8,'#9aa0aa')}else if(k===1)box(x-13,292,26,34,'#9aa0aa',6);else if(k===2){dot(x,322,30,30,'#3c3f46');dot(x-5,317,21,21,'#4b4f58')}else{for(const d of [-9,0,9])line([[x,292],[x+d,330]],'#b9bec6',2.4)}}
  /* sàn gạch men phối cảnh */
  box(0,590,W,130,'#d9c3a0');
  const at=(bx,y)=>640+(bx-640)*(y-200)/520;
  for(let j=0,y=590;y<720;j++){const h=26+j*9;for(let i=0,bx=-500;bx<1780;i++,bx+=120)quad([[at(bx,y),y],[at(bx+120,y),y],[at(bx+120,y+h),y+h],[at(bx,y+h),y+h]],(i+j)%2?'#c9a77c':'#e3d0ae');line([[0,y],[W,y]],'#8a6c4666',1.5);y+=h}
  for(let bx=-500;bx<=1780;bx+=120)line([[at(bx,590),590],[at(bx,720),720]],'#8a6c4666',1.5);
  speckle(R,0,590,W,130,1100,['#00000014','#ffffff22']);box(0,590,W,30,lin(0,590,0,620,'#2b150555','#2b150500'));
  /* tủ dưới, mặt đá */
  for(const [x0,n,w] of [[12,4,122],[832,2,128]]){solid(x0+8,446,n*w,166,'#8d5c33',4);for(let i=0;i<n;i++){const x=x0+12+i*w;box(x,458,w-8,142,lin(x,0,x+w,0,'#ae7745','#9b673a'),4);box(x+9,468,w-26,122,'#b4804d',3);box(x+w/2-26,476,44,7,'#d9dce0',3)}
    box(x0,428,n*w+18,22,lin(0,428,0,450,'#5c5f66','#3a3d44'),4);speckle(R,x0,429,n*w+16,18,n*90,['#ffffff55','#00000066','#b9a98a66'],1.2);box(x0,428,n*w+18,3,'#ffffff55')}
  /* bếp ga, nồi, chảo, máy hút mùi */
  quad([[176,150],[268,150],[318,214],[126,214]],lin(126,0,318,0,'#8e949c','#e6e9ee','#9aa0a8'));box(196,28,52,124,lin(196,0,248,0,'#aab0b8','#eef0f4','#98a0a8'));box(126,212,192,12,'#6f757e',3);
  box(96,414,336,18,'#22242a',5);for(const x of [170,350]){dot(x,414,44,7,'#4a4d55')}
  box(120,346,108,66,lin(120,0,228,0,'#9aa1ab','#f4f6f8','#7f8791'),10);dot(174,346,56,9,'#d8dce2');dot(174,342,48,7,'#aab1ba');box(162,330,24,10,'#2b2d33',4);for(const x of [104,226])box(x,358,20,9,'#2b2d33',4);
  quad([[300,388],[408,388],[392,412],[316,412]],lin(300,0,408,0,'#2e3036','#5a5e66','#24262b'));line([[406,394],[470,378]],'#2b2d33',11);
  for(const [x,y] of [[334,386],[370,384]]){dot(x,y,20,7,'#fffdf2');dot(x+2,y-2,8,4,'#ffbf2e')}
  /* nồi cơm điện, rổ rau, chậu rửa */
  solid(876,368,96,62,lin(876,0,972,0,'#d9dde2','#ffffff','#c2c8cf'),18,8,3,4);box(880,360,88,18,'#c8553d',9);box(910,398,28,14,'#2b2d33',4);dot(918,405,2.5,2.5,'#6ee07a');
  quad([[998,398],[1090,398],[1074,430],[1014,430]],'#b9894a');for(let k=0;k<7;k++)line([[1002+k*13,400],[1016+k*9,429]],'#7a5429',2);crown(R,1030,388,30,18,90,undefined,7);for(const [x,y,f] of [[1062,392,'#e0452f'],[1080,394,'#e0452f'],[1054,380,'#f08a24']])dot(x,y,11,11,f);
  box(36,420,4,4,'#999');line([[56,428],[56,390,60,380,76,380],[90,382,90,392,90,400]],'#c3c9d1',8);
  /* tủ lạnh */
  solid(1150,190,128,432,lin(1150,0,1278,0,'#cdd3d9','#f6f8fa','#b7bec6'),12,18,-6,8);line([[1150,334],[1278,334]],'#8f979f',3);for(const [y,h] of [[260,58],[350,90]])box(1162,y,9,h,'#8f979f',4);
  for(const [x,y,f] of [[1194,232,'#e8584a'],[1232,246,'#4f9ad8'],[1206,286,'#f4c23f']]){solid(x,y,22,18,f,3,3,1,2)}quad([[1184,192],[1222,192],[1190,620],[1168,620]],'#ffffff30');
  /* bàn ăn bày mâm cơm */
  glow(660,588,200,20,'#2b1505',.6);for(const x of [492,816])box(x,492,16,96,'#6e431f',4);
  solid(466,478,392,20,lin(466,0,858,0,'#a56d3d','#c99058','#94602f'),6);dot(662,474,182,16,'#cfd4da');dot(662,471,172,13,'#e8ebef');
  for(const [x,y,r,f] of [[532,465,30,'#4f9a3c'],[742,458,34,'#c96a2e'],[800,468,26,'#f4d9a0'],[640,474,20,'#7a3b22']]){dot(x,y+6,r+8,10,'#ffffff');dot(x,y+2,r,9,f);speckle(R,x-r*.7,y-4,r*1.4,10,26,[f,'#ffffff66','#00000033'],3)}
  for(const x of [494,574,776]){quad([[x-15,466],[x+15,466],[x+9,482],[x-9,482]],'#fbfdfd');dot(x,466,15,4.5,'#fffef6');line([[x-12,472],[x+12,472]],'#3f73a8',2)}
}
function kitchen(t){
  put('bep',kitchenStill);
  for(const [x,n] of [[170,13],[350,9]])for(let k=0;k<n;k++){const a=k/n*PI*2,h=8+sin(t*19+k*2.7)*3,px=x+cos(a)*36;quad([[px-4,414],[px-3,414-h*.6,px,414-h,px,414-h],[px+3,414-h*.5,px+4,414-h*.3,px+4,414]],'#4da3ffcc')}
  for(const [x,y,n] of [[174,332,7],[356,372,5]])for(let k=0;k<n;k++){const q=(t*.45+k/n)%1;glow(x+sin(q*7+k*1.7)*16*q,y-q*120,12+q*28,12+q*28,'#ffffff',(1-q)*Math.min(1,q*5)*.75)}
  c.save();c.beginPath();c.rect(540,56,268,192);c.clip();puff(mod(t*7,420)+480,96,.4);c.restore();box(670,56,8,192,'#f8f6f0');
  for(let k=0;k<3;k++){const q=(t*.9+k/3)%1;dot(90,402+q*26,2.4,3.6,'#7cc8ffcc')}
}

/* ---- sân vườn ---- */
function yardStill(R){
  sky('#6fb8ea','#e3f3fb',440);glow(150,92,120,120,'#fff2b0',.9);dot(150,92,40,40,'#fff4bd');
  /* núi xa, ruộng, lũy tre */
  quad([[0,352],[120,300,220,330,330,296],[450,262,560,330,700,318],[860,300,960,340,1280,300],[1280,440],[0,440]],'#a9c8cf');
  quad([[0,392],[180,356,340,388,520,368],[760,344,940,396,1280,368],[1280,450],[0,450]],'#86ae7e');
  for(let x=-10;x<900;x+=46)crown(R,x+R()*20,388+R()*14,34,24,90,['#4f7d4a','#62935a','#79a96a'],5);
  /* ao cá */
  box(0,414,880,70,lin(0,414,0,484,'#5f9fb8','#8cc4d2'));for(let i=0;i<60;i++){const x=R()*870,y=420+R()*58;line([[x,y],[x+10+R()*26,y]],'#ffffff66',1.4)}
  for(const [x,y] of [[250,452],[290,462],[610,446]]){dot(x,y,20,6,'#4f8f45');dot(x+5,y-5,5,5,'#f59ab0')}
  box(0,478,W,242,lin(0,478,0,720,'#7fae4c','#9cc860','#6f9c40'));
  speckle(R,0,478,W,242,2600,['#5f8f36','#b4dd74','#79aa45','#d2e88a'],2);
  for(let i=0;i<520;i++){const x=R()*1280,y=490+R()*230,h=5+(y-480)*.04;line([[x,y],[x+(R()-.5)*6,y-h]],['#4f7f2c','#a9d567','#689a3a'][i%3],1.6)}
  /* tường rào gạch thấp */
  const bricks=(x0,x1,y0,n)=>{box(x0,y0,x1-x0,n*15+2,'#c9b7a2');for(let j=0;j<n;j++)for(let x=x0-(j%2)*20;x<x1;x+=40){const a=Math.max(x0,x+1),b=Math.min(x1,x+38);if(b>a)box(a,y0+1+j*15,b-a,13,['#b5603f','#a9553a','#bd6a45','#9e4f37'][R()*4|0],2)}box(x0-4,y0-8,x1-x0+8,11,'#8f8578',3)};
  bricks(0,232,456,4);bricks(690,860,456,4);
  banana(236,500,1.05,R);fruitTree(R,108,540,1.12,'#f2a524');fruitTree(R,770,498,.72,'#d93b4a');
  /* nhà mái bằng có hiên */
  glow(1085,526,290,28,'#23380f',.55);solid(866,178,420,340,lin(866,0,1280,0,'#fbe7bd','#f4d9a4'),2,20,-10,8);
  box(848,160,440,30,lin(0,160,0,190,'#d9c6a4','#a8916c'),3);box(856,126,424,36,'#efe0c0');for(let x=868;x<1270;x+=44)box(x,134,20,22,'#c9b089',8);box(850,120,436,12,'#b8a07a',3);
  speckle(R,866,192,414,320,900,['#ffffff44','#b8934a22'],1.4);
  box(846,252,440,14,'#c8553d',3);for(let x=852;x<1280;x+=26)quad([[x,266],[x+26,266],[x+13,280]],'#b0452f');box(866,266,420,26,lin(0,266,0,292,'#2b150544','#2b150500'));
  const win=(x,y,w,h)=>{solid(x-7,y-7,w+14,h+14,'#6e4424',3,6,2,3);box(x,y,w,h,lin(x,y,x+w,y+h,'#bfe6f7','#6fa9c9','#a9d6ea'));box(x+w/2-3,y,6,h,'#6e4424');box(x,y+h*.38,w,5,'#6e4424');for(let k=1;k<5;k++)line([[x+k*w/5,y],[x+k*w/5,y+h]],'#3a2a1c88',2);box(x-10,y+h+8,w+20,9,'#d9c6a4',2)};
  win(894,318,76,96);win(1186,318,76,96);
  solid(1006,304,148,210,'#5d3a1f',3,8,3,4);for(const x of [1014,1082]){box(x,312,64,200,lin(x,0,x+64,0,'#94603a','#7a4a27'));box(x+8,322,48,70,'#6e4424',2);box(x+8,404,48,96,'#6e4424',2)}dot(1072,420,4,6,'#e8c26a');dot(1090,420,4,6,'#e8c26a');
  for(const x of [872,1148]){box(x,200,14,316,lin(x,0,x+14,0,'#f4ead6','#c3ae89'));box(x-5,506,24,12,'#a8916c',2)}
  box(852,512,436,14,'#b9a488');box(852,526,436,10,'#8f7a5c');
  for(const [x,f] of [[918,'#e8405a'],[1216,'#f4b02f']]){quad([[x-22,488],[x+22,488],[x+16,522],[x-16,522]],lin(x-22,0,x+22,0,'#c9724a','#8f4a2c'));crown(R,x,470,30,24,120,undefined,7);for(let i=0;i<14;i++)dot(x+(R()-.5)*50,462+(R()-.5)*30,4.5,4.5,f)}
  /* giàn hoa giấy trước hiên */
  for(let i=0;i<9;i++)crown(R,858+i*13,200+sin(i)*18+(i<3?i*30:0),24,20,46,['#3f8533','#56a03f'],7);
  for(let i=0;i<330;i++){const a=R(),x=848+a*190+(R()-.5)*30,y=186+(R()-.5)*44+(a<.2?R()*120:0);dot(x,y,4+R()*3,3+R()*2.5,['#e0368c','#f055a5','#c42377','#ff7fbd'][R()*4|0],R()*3)}
  /* lối gạch dẫn vào cửa */
  quad([[1010,532],[1150,532],[900,720],[470,720]],'#c9a27a');
  c.save();path([[1010,532],[1150,532],[900,720],[470,720]]);c.closePath();c.clip();
  for(let j=0,y=532;y<720;j++){const h=10+j*3.4;for(let x=440+(j%2)*30;x<1160;x+=60)box(x+(y-532)*-.2,y+1,56,h-2,['#c07a58','#b56e4f','#c8886a','#ad684a'][R()*4|0],2);y+=h}c.restore();
  line([[1010,532],[470,720]],'#7d5f43',5);line([[1150,532],[900,720]],'#7d5f43',5);
  /* luống rau, hàng hoa */
  for(const [y,x0,x1,s] of [[556,6,300,.8],[590,0,330,1],[548,1180,1280,.8]]){quad([[x0,y+8],[x0+12,y-6,x1-12,y-6,x1,y+8],[x1-8,y+16],[x0+8,y+16]],'#7d5434');speckle(R,x0+8,y-2,x1-x0-16,14,120,['#5f3d24','#9a6c46'],2);
    for(let x=x0+22;x<x1-10;x+=34*s)crown(R,x,y-6,17*s,13*s,46,['#3f8a32','#62ac3d','#8ccc52','#b5e070'],7*s)}
  for(let i=0;i<70;i++){const left=i%2,x=left?R()*360:880+R()*400,y=628+R()*88,col=['#ff6f91','#ffd23f','#ffffff','#ff8c42','#c77dff'][i%5];line([[x,y+9],[x,y]],'#4f7f2c',2);for(let k=0;k<5;k++){const a=k*1.2566;dot(x+5*cos(a),y+3.6*sin(a),4.2,3.4,col)}dot(x,y,2.6,2.4,'#f29b1d')}
}
function hen(x,y,s,dir,peck,f){c.save();c.translate(x,y);c.scale(s*dir,s);glow(0,2,26,5,'#1d3a12',.6);
  for(const d of [-6,6])line([[d,-12],[d,0],[d+6,1]],'#d9962a',2.6);
  quad([[-20,-26],[-34,-44,-28,-48,-18,-36],[-6,-42,14,-40,18,-28],[20,-12,4,-6,-8,-8],[-20,-10,-24,-18,-20,-26]],f);dot(-4,-22,12,8,'#00000022',.3);
  c.translate(14,-30);c.rotate(peck*1.25);dot(6,-9,8,8,f);line([[0,0],[5,-7]],f,11);dot(5,-18,4.5,3.5,'#d9352b');quad([[13,-11],[22,-8],[13,-5]],'#f0a81e');dot(9,-11,1.7,1.7,'#1b120c');c.restore()}
function yard(t){
  put('san-vuon',yardStill);
  c.save();c.beginPath();c.rect(0,0,840,260);c.clip();for(let k=0;k<4;k++)puff(mod(k*410+t*9,1640)-200,70+(k%3)*46,.75+(k%2)*.3);c.restore();
  for(let i=0;i<14;i++){const x=mod(i*137+t*14,850),y=422+mod(i*29,50);line([[x,y],[x+16,y]],'#ffffff99',1.6)}
  /* lá rung theo gió */
  const R=seeded('gio');for(let i=0;i<46;i++){const x=40+R()*180,y=280+R()*120;dot(x+sin(t*2+i)*3,y,8,4,['#56a03f','#7cbb4f','#3f8533'][i%3],sin(t*2.4+i)*.6+i)}
  for(const [x,y,s,d,o,f] of [[492,560,1,1,0,'#c96a2a'],[548,590,.85,-1,1.7,'#f4ead8'],[752,564,.8,-1,3.1,'#9a4a20']]){const q=(t+o)%3.4;hen(x+sin(t*.5+o)*14,y,s,d,q<1?abs(sin(q*PI*3)):0,f)}
  for(let k=0;k<3;k++){const x=260+k*300+sin(t*.7+k*2)*90,y=470+sin(t*1.9+k)*46,w=abs(sin(t*13+k*2))*9+2,col=['#ffb020','#ffffff','#6fd0ff'][k];dot(x-w*.7,y,w,6,col,-.4);dot(x+w*.7,y,w,6,col,.4);line([[x,y-5],[x,y+6]],'#2b1a12',2)}
}

/* ---- đường đi học ---- */
function farCity(R){for(let x=0;x<1280;){const w=50+R()*70,h=70+R()*130;box(x,470-h,w-4,h,['#b9cbd9','#a9bfd0','#c6d4de'][R()*3|0]);for(let y=480-h;y<455;y+=18)for(let q=x+8;q<x+w-14;q+=16)box(q,y,8,9,'#8fa9be88');x+=w}
  for(let x=20;x<1280;x+=90)crown(R,x,452,48,26,110,['#6f9a6a','#85ac7a','#9cbf8c'],6)}
function shopHouses(R){
  const names=['TẠP HOÁ CÔ LAN','PHỞ BÒ','HIỆU THUỐC','CÀ PHÊ SÁNG','BÁNH MÌ','VĂN PHÒNG PHẨM','BÚN CHẢ','SỬA XE'];
  for(let x=0,i=0;x<1600;i++,x+=200){const w=190,h=230+R()*120,y=522-h,wall=['#f3d9a4','#e9b7a0','#bfdcc8','#f6e7c6','#b9d3e8','#f0c9c0','#d9c9ec','#f7d88a'][i%8];
    solid(x+5,y,w,h,lin(x,0,x+w,0,wall,wall),2,10,7,0);box(x+5,y,w,h,lin(x,0,x+w,0,'#ffffff22','#00000018'));box(x,y-12,w+10,16,'#8f7a66',3);speckle(R,x+5,y,w,h,160,['#00000012','#ffffff33'],2);
    for(let fy=y+22;fy<390;fy+=92){for(const q of [24,108]){box(x+q,fy,66,60,'#6e4a30',3);box(x+q+5,fy+5,56,50,lin(x+q,fy,x+q+66,fy+60,'#cfe9f6','#6f9dbb'));box(x+q+31,fy+5,4,50,'#6e4a30')}
      box(x+12,fy+58,172,7,'#4f5560');for(let q=x+16;q<x+184;q+=12)line([[q,fy+42],[q,fy+60]],'#4f5560',2);line([[x+14,fy+42],[x+182,fy+42]],'#4f5560',3);crown(R,x+40,fy+44,18,12,40,undefined,5)}
    box(x+22,418,156,104,'#4a3527');box(x+28,424,144,98,lin(0,424,0,522,'#3a2a20','#6b513c'));for(let k=0;k<3;k++){box(x+34,446+k*26,132,4,'#8a6a4c');for(let q=x+38;q<x+160;q+=15)box(q,430+k*26,10,16,['#e0513f','#3f8fd6','#f4c23f','#58a95c','#fff'][R()*5|0],2)}
    const aw=['#d9453c','#2f8f6f','#2f6fb0','#d98a1f'][i%4];quad([[x+6,400],[x+w+4,400],[x+w+16,428],[x-6,428]],aw);for(let q=0;q<8;q+=2)quad([[x+6+q*24.7,400],[x+31+q*24.7,400],[x+22+q*27.7,428],[x-6+q*27.7,428]],'#ffffff44');
    solid(x+22,370,156,28,'#fdf6e4',3,4,2,3);text(names[i%8],x+100,390,names[i%8].length>11?14:17,aw)}
}
function streetFront(R){
  for(const x of [30,600,1040,1500]){trunk(x,556,170,13);crown(R,x,330,100,80,520);box(x-30,548,60,10,'#8f8578',3)}
  for(const x of [580,1190]){box(x-7,110,14,446,lin(x-7,0,x+7,0,'#b9b4aa','#7d776e'));for(const y of [130,150])box(x-30,y,60,7,'#6b655d',2);box(x-14,210,28,44,'#5f6a73',4)}
  for(const [y,d] of [[132,26],[152,44],[160,70],[175,34]]){line([[580,y],[780,y+d,990,y+d,1190,y]],'#2b2b30aa',1.8);line([[1190,y],[1500,y+d,1700,y+d,1760,y+4]],'#2b2b30aa',1.8);line([[0,y+4],[180,y+d*.7,400,y+d*.6,580,y]],'#2b2b30aa',1.8)}
}
function schoolGate(){
  solid(70,218,470,304,'#fbe3a0',4,16,6,6);box(56,196,498,30,'#c8553d',5);for(let i=0;i<5;i++){box(94+i*92,250,62,72,'#6e4a30',5);box(100+i*92,256,50,60,lin(0,256,0,316,'#cfe9f6','#79acc8'))}
  box(130,190,8,12,'#8f7a66');box(472,190,8,12,'#8f7a66');solid(96,122,418,70,'#d9352b',8,8,3,4);box(104,130,402,54,'#fff7e2',5);text('TRƯỜNG MẦM NON',305,170,36,'#d9352b');
  box(214,392,182,130,'#7a4a2c',4);for(let x=222;x<394;x+=16)line([[x,396],[x,520]],'#e8c26a',3);
  for(const x of [96,436]){box(x,398,88,70,'#fff7e2',6);dot(x+28,428,11,11,'#ff6f91');dot(x+58,440,14,14,'#4fb4e0');dot(x+44,452,9,9,'#8ccc52')}
  for(let i=0;i<10;i++){const x=80+i*50;line([[x,196],[x+25,216]],'#888',1);quad([[x+4,200],[x+22,206],[x+10,220]],['#e0513f','#f4c23f','#3f8fd6','#58a95c'][i%4])}
}
function ground(R){
  box(0,520,W,84,lin(0,520,0,604,'#5c5f66','#74777d'));speckle(R,0,520,W,84,900,['#00000030','#ffffff20'],1.6);for(let x=10;x<1280;x+=160)box(x,556,76,6,'#f4f1e4',2);
  box(0,514,W,9,'#c9c4ba');box(0,602,W,12,'#d9d4ca');box(0,613,W,6,'#8f8a80');
  box(0,618,W,102,'#c3a58c');for(let j=0,y=619;y<720;j++){const h=18+j*6;for(let x=-(j%2)*32;x<1280;x+=64)box(x+1,y+1,62,h-2,['#c78f77','#bd8570','#cf9c84','#b8b0a6'][(R()*R()*4)|0],2);y+=h}
  speckle(R,0,618,W,102,700,['#00000018','#ffffff20'],1.6);
}
function moto(x,y,dir,col,t){c.save();c.translate(x,y);c.scale(dir,1);glow(0,4,70,8,'#000000',.6);
  for(const d of [-40,42]){dot(d,-17,19,19,'#23242a');dot(d,-17,9,9,'#c9ccd4');for(let k=0;k<3;k++){const a=t*14+k*2.094;line([[d,-17],[d+cos(a)*13,-17+sin(a)*13]],'#8e9298',2)}}
  quad([[-52,-34],[-44,-52,-10,-52,6,-44],[20,-30,28,-58,38,-64],[50,-62],[52,-36,44,-30,30,-24],[-30,-20],[-52,-34]],col);box(-42,-56,40,9,'#2b2d33',4);line([[38,-64],[34,-78],[24,-80]],'#2b2d33',5);dot(52,-52,6,8,'#fff4bd');
  line([[-14,-56],[-6,-90]],'#3a4a63',20);line([[-14,-54],[14,-50],[22,-28]],'#2f3b52',10);line([[-4,-84],[14,-74],[28,-78]],'#c9764a',7);dot(-3,-104,13,13,'#f3c29a');quad([[-19,-106],[-16,-128,14,-128,14,-106]],col);dot(-3,-106,17,4,'#2b2d3355');c.restore()}
function road(t,off){
  put('troi-duong',()=>{sky('#79c2ee','#e8f5fb',520);glow(1140,96,130,130,'#fff2b0',.9);dot(1140,96,42,42,'#fff4bd')});
  for(let k=0;k<4;k++)puff(mod(k*420+t*9-off*.1,1700)-200,70+(k%3)*36,.7+(k%2)*.3);
  roll('pho-xa',1280,off*.18,farCity);
  roll('nha-pho',1600,off*.45+520,shopHouses);
  if(off<1200){c.save();c.translate(-off*.8,0);c.drawImage(pad('cong-truong',W,schoolGate),0,0,W,H);c.restore()}
  roll('mat-duong',1280,off,ground);
  roll('cay-cot',1760,off*.8,streetFront);
  moto(mod(t*190-off,1900)-300,586,1,'#d9453c',t);moto(W+300-mod(t*140+700+off,2200),566,-1,'#2f6fb0',t);
}

/* ---------- kịch bản ---------- */
const NAMES={b:'Phong',m:'Mẹ',d:'Bố',v:'Chó Vện',c:'Mèo Mướp'};
const BGS={road:'Đường đi học',yard:'Sân nhà',kitchen:'Bếp',home:'Phòng khách'};Object.assign(BGS,sceneNames());
const SLOT={b:640,m:380,d:900,v:830,c:250};
const ACTS={idle:'Đứng nói',enterL:'Đi vào từ trái',enterR:'Đi vào từ phải',run:'Chạy vào',exit:'Đi ra ngoài',walk:'Đi bộ trên đường',side:'Đứng nhìn ngang',turnback:'Đứng quay lưng',away:'Đi vào trong',wave:'Vẫy tay',cheer:'Nhảy mừng',show:'Khoe bài điểm 10',hug:'Ôm',explain:'Giải thích',point:'Chỉ tay',think:'Suy nghĩ',head:'Gãi đầu',shush:'Suỵt',cook:'Nấu ăn',hip:'Chống nạnh',gift:'Tặng ô tô đồ chơi',clap:'Vỗ tay',dance:'Nhảy múa',jump:'Nhảy cao',laugh:'Cười to',cry:'Khóc',sad:'Buồn',angry:'Tức giận',surprise:'Ngạc nhiên',greet:'Khoanh tay chào',shake:'Lắc đầu',nap:'Ngủ gật',eat:'Ăn cơm',phone:'Nghe điện thoại',read:'Đọc sách',kick:'Đá bóng',gym:'Tập thể dục',heart:'Thả tim'};
const DACTS={still:'Đứng yên',idle:'Vẫy đuôi',front:'Nhìn thẳng',turnback:'Đứng quay lưng',away:'Đi vào trong',sleep:'Ngủ',enterL:'Vào từ trái',enterR:'Vào từ phải',run:'Chạy vào',exit:'Chạy ra ngoài',cheer:'Nhảy mừng',sit:'Ngồi',bark:'Sủa',paper:'Ngoạm bài kiểm tra',spin:'Xoay vòng',stand:'Đứng hai chân',around:'Chạy quanh',ask:'Hỏi (nghiêng đầu)',wink:'Láu lỉnh (nháy mắt)',play:'Rủ chơi',hop:'Nhảy chân sáo'};
const CACTS={still:'Đứng yên',idle:'Đứng vẫy đuôi',front:'Nhìn thẳng',turnback:'Đứng quay lưng',away:'Đi vào trong',sit:'Ngồi',sleep:'Ngủ',enterL:'Vào từ trái',enterR:'Vào từ phải',run:'Chạy vào',exit:'Chạy ra ngoài',around:'Chạy quanh',hop:'Nhảy chân sáo',cheer:'Cười tít',bark:'Kêu meo meo',ask:'Hỏi (nghiêng đầu)',wink:'Nháy mắt',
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
  return {...base,kind:n.type,style:n.style,dress:fem,top,skin:n.skin,hair:n.hairColor,shirt:{blouse:'#ffffff',chef:'#ffffff',soldier:'#5d7a3a'}[top]||n.shirt,pants:bare?n.skin:top==='soldier'?'#4c6330':n.pants,bottom:n.pants,shoe:n.shoe,shoeStyle:n.shoeStyle,glasses:n.glasses,beard:n.beard,hat:n.hat,views:true,face:n.face||base.face,eyes:n.eyes||base.eyes,nose:n.nose||'nho',mouth:n.lips||'vua',brow:n.brow||'cong',old:n.old}}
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
    const opt=el('div',{className:'bar'},el('span',{className:'small',textContent:'Buổi, thời tiết, máy quay, chuyển cảnh:'}),select(TONES,sc.tone||'',v=>{sc.tone=v;store();still(i)}),select(WEATHER,sc.wx||'',v=>{sc.wx=v;store();still(i)}),select(CAMS,sc.cam||'',v=>{sc.cam=v;store()}),select(TRANS,sc.tr||'',v=>{sc.tr=v;store()}));
    box.append(head,opt);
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
  const custom=GR.du(voice);
  const blob=await new Promise((ok,no)=>{waiting={ok,no};engine().postMessage({text:line,speed:1,voice,custom})});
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
/* mỗi câu một nét mặt: đọc nội dung câu để chọn, bạn nào đã chọn tay thì giữ nguyên */
const hasW=(s,r)=>r.test(s);
function autoFace(ln,line){
  if(ln.face)return ln.face;if(PET(ln.who))return '';
  const s=norm(line||'');if(!s)return '';
  if(hasW(s,/(^|\s)(tức|điên|bực|giận|cút|biến đi|im đi|láo|hỗn|khốn|mày dám|đồ )/))return 'angry';
  if(hasW(s,/(sợ|hoảng|cứu|ma |tha cho|đừng đánh|run )/))return 'scared';
  if(hasW(s,/(\?!|!\?)|^(hả|ơ|trời|cái gì|gì cơ|thật á|thật hả|sao cơ)/))return 'shock';
  if(hasW(s,/(buồn|khóc|hu hu|tội nghiệp|xin lỗi|thất vọng|nhớ )/))return 'sad';
  if(hasW(s,/(mệt|chán|buồn ngủ|ngáp)/))return 'tired';
  if(hasW(s,/(lo |không biết|làm sao|biết làm gì|rắc rối|toang|xong rồi|chết rồi)/))return 'worry';
  if(hasW(s,/(ha ha|hi hi|hê hê|buồn cười|cười)/))return 'laugh';
  if(hasW(s,/(tất nhiên|dĩ nhiên|đương nhiên|thấy chưa|biết chưa)/))return 'smug';
  if(hasW(s,/(tuyệt|giỏi|hay quá|ngon|thích|yêu|cảm ơn|mừng|vui|đẹp|chúc mừng|hoan hô|được rồi|ok luôn)/))return 'vui';
  if(hasW(s,/(để xem|hay là|có khi|hình như|liệu|nghĩ|thế à|thật không)/))return 'ponder';
  if(/(…|\.\.\.)\s*$/.test(s))return 'letdown';
  if(/\?\s*$/.test(s))return 'doubt';
  if(/!\s*$/.test(s))return 'serious';
  return 'calm';
}
function petEmo(ln,line){
  const k=ln.mood||ACTMOOD[ln.act];if(k)return k;
  const s=norm(line||'');if(!s)return 'binh';
  if(hasW(s,/(sợ|hoảng|cứu|ối|chết|ma |trời ơi|run)/))return 'so';
  if(hasW(s,/(giận|tức|điên|cút|im đi|hỗn|dám|đồ |khốn|gừ)/))return 'cau';
  if(hasW(s,/(buồn|khóc|tủi|hu hu|thôi rồi|không có|hết rồi|mất|đành|bỏ đói|đói)/)||/(…|\.\.\.)\s*$/.test(s))return 'buon';
  if(hasW(s,/(vui|tuyệt|ngon|thích|hay quá|mừng|ha ha|xương|thịt|ăn |giỏi)/))return 'vui';
  return 'binh';
}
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
    let t=.4;const events=[];
    for(const ln of sc.lines){
      let a=null,fake=false,cry=false,line=ln.text.trim();
      if(PET(ln.who)){const has=/[\p{L}\p{N}]/u.test(line);if(has?heard(ln,cast)==='cry':!!ln.mood){const k=cryOf(ln.who,line,moodOf(ln));a=k.a;cry=true;line=k.text}}
      const ask=false;
      if(cry);else if(line&&/[\p{L}\p{N}]/u.test(line)){if($('voice').checked){say('Đang đọc câu '+(++done)+' / '+total+'…');a=await speak(voiceOf(ln.who),line);if(my!==run)return null}
        else{fake=true;a=new Float32Array(Math.round((.5+line.length*.065)*SR));for(let i=0;i<a.length;i++)a[i]=.2*abs(sin(i/SR*14))}}
      else line='';
      const moving=['enterL','enterR','run','exit','walk'].includes(ln.act);
      let dur=a?a.length/SR+.22:(moving?2.2:ln.act==='sleep'?1.8:1.1);
      if(MOVE.includes(ln.act))dur=Math.max(dur,travel(ln.who,ln.act,layout(cast)[ln.who])+.2);
      events.push({s:t,e:t+dur,who:ln.who,laughs:!PET(ln.who)&&(ln.act==='laugh'||['laugh','happytears'].includes(ln.face||autoFace(ln,line)))&&!/ha ha|hi hi|hê hê/i.test(line),mood:ln.mood||'',act:ask?'ask':ln.act,face:ln.face||autoFace(ln,line),emo:PET(ln.who)?petEmo(ln,line):'',note:ln.note||'',spark:ln.who==='v'&&/(thịt|xương|ngon|thơm|ăn )/.test(norm(ln.text||'')),a,fake,cry,text:line});t+=dur;
    }
    await fxLoad([...events.flatMap(ev=>fxMatch(ev.note).map(m=>m.f)),...sceneSounds(sc).map(x=>x[0])]);
    for(const ev of events)if(ev.laughs&&$('voice').checked){say('Đang tạo tiếng cười…');ev.laugh=await speak(voiceOf(ev.who),'Ha ha ha ha!');if(my!==run)return null}
    out.push({bg:sc.bg,tone:sc.tone||'',wx:sc.wx||'',cam:sc.cam||'',tr:sc.tr||'',cast,events,start:T,dur:t+.8});T+=t+.8;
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
/* tốc độ đi thong thả (điểm ảnh/giây): vào ra cảnh lâu hay mau tuỳ quãng đường */
const ROAD=170;
const travelFrom=(act,home)=>act==='enterR'?1420:act==='exit'?home:-140;
function travel(who,act,home){const to=act==='exit'?(home<640?-160:1440):home,run=act==='run',v=PET(who)?(run?470:250):kid(who)?(run?320:165):(run?390:205);
  return cl(Math.abs(to-travelFrom(act,home))/v,1,6)}
const glide=u=>{u=cl(u);const a=.14,k=1/(1-a);return u<a?u*u*k/(2*a):u>1-a?1-(1-u)*(1-u)*k/(2*a):(u-a/2)*k};
function actorState(sc,who,t){
  const mine=sc.events.filter(e=>e.who===who);
  const first=mine[0];
  const home=layout(sc.cast)[who];
  let x=home,visible=true,walking=0,dir=who==='d'||who==='v'?-1:1,cur=null,prev=null;
  if(first&&['enterL','enterR','run'].includes(first.act)&&t<first.s){visible=false}
  for(const e of mine){if(e.s>t)break;prev=cur;cur=e}
  if(cur&&MOVE.includes(cur.act)){
    const span=Math.min(cur.e-cur.s,travel(who,cur.act,home)),u=(t-cur.s)/span;
    const from=cur.act==='enterR'?1420:cur.act==='exit'?home:-140,to=cur.act==='exit'?(home<640?-160:1440):home;
    x=from+(to-from)*glide(u);if(u<1){walking=1;dir=to>from?1:-1}else if(cur.act==='exit')visible=false;
  }
  const span=cur&&MOVE.includes(cur.act)?Math.min(cur.e-cur.s,travel(who,cur.act,home)):0;
  const went=walking?Math.abs(x-(cur.act==='enterR'?1420:cur.act==='exit'?home:-140)):0;
  return {x,visible,walking,dir,cur,prev,span,went};
}
const blink=(t,o,p)=>(t+o)%p<.14;
function mouthLevel(e,t){
  if(!e||!e.a)return null;const i=Math.floor((t-e.s-.12)*SR);if(i<0||i>=e.a.length)return null;
  let sum=0,n=0;for(let k=Math.max(0,i-500);k<Math.min(e.a.length,i+1500);k+=4){sum+=e.a[k]*e.a[k];n++}
  return cl(Math.sqrt(sum/n)/.2);
}
/* mồm thú: lọc tiếng ồn nhỏ, so với đỉnh của chính câu đó để mỗi âm tiết là một lần mở rồi ngậm */
const rmsAt=(a,i,h)=>{let s=0,n=0;for(let k=Math.max(0,i-h);k<Math.min(a.length,i+h);k+=3){s+=a[k]*a[k];n++}return n?Math.sqrt(s/n):0};
function petMouth(e,t){
  if(!e||!e.a)return 0;const a=e.a,i=Math.floor((t-e.s-.12)*SR),h=Math.round(SR*.028);if(i<0||i>=a.length)return 0;
  if(!e.pk){let m=.01;for(let k=h;k<a.length;k+=h)m=Math.max(m,rmsAt(a,k,h));e.pk=m}
  const v=cl((rmsAt(a,i,h)/e.pk-.14)/.6);return v<.12?0:.16+.46*v;
}
function camera(sc,t){
  const key=e=>e.a&&!e.cry&&!MOVE.includes(e.act)?(PET(e.who)?[cl(layout(sc.cast)[e.who],430,850),540,1.45]:[cl(layout(sc.cast)[e.who],460,820),who_y(e.who),1.22]):[640,360,1];
  let cur=[640,360,1],prev=cur,at=0;
  for(const e of sc.events){if(e.s>t)break;prev=cur;cur=key(e);at=e.s}
  const k=ease((t-at)/.9),v=prev.map((p,i)=>p+(cur[i]-p)*k);
  v[0]=cl(v[0],W/2/v[2],W-W/2/v[2]);v[1]=cl(v[1],H/2/v[2],H-H/2/v[2]);return camFx(sc,t,v);
}
const who_y=w=>kid(w)?470:400;
function drawFrame(film,T,subs){
  let sc=film.scenes[0];for(const s of film.scenes)if(T>=s.start)sc=s;
  const t=T-sc.start;
  const speaking=sc.events.find(e=>e.a&&t>=e.s&&t<e.e);
  const walkEv=sc.bg==='road'?sc.events:[];
  let off=0;for(const e of walkEv)if(e.act==='walk')off+=cl(t-e.s,0,e.e-e.s)*ROAD;
  const [cx,cy,z]=camera(sc,t);
  c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-cx,-cy);
  if(sc.bg==='road')road(t,off);else if(sc.bg==='yard')yard(t);else if(sc.bg==='kitchen')kitchen(t);else if(!drawScene(sc,t))home(t);
  const gift=sc.events.find(e=>e.act==='gift'&&t>e.s+1);
  for(const who of ['m','d',...customs.map(n=>n.id),'b','v','c']){
    if(!sc.cast.includes(who))continue;
    const st=actorState(sc,who,t);if(!st.visible)continue;
    const active=st.cur&&t<st.cur.e;
    let act=st.cur?st.cur.act:'idle';if(!active&&!['sleep','sit','paper','cook','away'].includes(act))act='idle';
    const still=PET(who)&&st.cur&&st.cur.act==='still';if(act==='still')act='idle';
    if(PET(who)){
      const dg=who==='v',talking=speaking&&speaking.who===who,lv=talking?mouthLevel(speaking,t):null;
      const d={t,mood:act,dir:st.dir,ph:t*14,run:st.walking,dy:0,bow:0,tail:sin(t*(active?17:8))*(still||!active?.2:1),tilt:sin(t*2)*.06,mouth:0,sleep:act==='sleep',paper:act==='paper',rot:0,sit:0,blink:blink(t,dg?.4:1.7,dg?3.3:4.1),happy:false};
      d.feel=st.cur?(st.cur.emo||''):'';d.nolook=still;
      if(dg){d.tail*=({so:.12,buon:.1,doi:.12,cau:.3}[d.feel]??1);d.tilt+=({buon:.1,doi:.1,so:-.05}[d.feel]||0)}
      if(!dg&&d.mood==='idle'){const mm={so:'surprise',buon:'sad',doi:'sad',cau:'angry'}[d.feel];if(mm)d.mood=mm}
      let x=st.x;const u=active?t-st.cur.s:0;
      /* quay mặt về phía bạn đang nói chuyện */
      if(!st.walking){const other=speaking&&speaking.who!==who?speaking.who:sc.cast.find(k=>PET(k)&&k!==who);if(other){const o=layout(sc.cast)[other];if(o!==undefined&&Math.abs(o-x)>60)d.dir=o>x?1:-1}}
      if(act==='sleep')d.ph=t*2.2;
      if(act==='cheer'){const j=u<1.5?abs(sin(u*4.2)):0;d.dy=j*(dg?34:30);d.rot=-j*.12;d.run=j?.3:0;d.happy=true;d.mouth=dg?.35:.2}
      if(act==='sit')d.sit=ease(u*2);
      if(act==='bark'){d.dy=st.cur.a?0:abs(sin(t*9))*(dg?6:3);d.mouth=!st.cur.a&&u%.6<.3?.6:0}
      if(act==='paper'){d.run=.8;d.mouth=0;d.happy=true;x+=sin(u*2.4)*220;d.dir=cos(u*2.4)>0?1:-1}
      if(act==='spin'){d.dir=sin(u*9)>0?1:-1;d.run=.7;d.happy=true}
      if(act==='stand'){d.rot=-.62*ease(u*3);d.dy=38*ease(u*3);d.happy=true}
      if(act==='around'){d.run=1;x+=sin(u*2.4)*240;d.dir=cos(u*2.4)>0?1:-1}
      if(act==='play'&&active){d.bow=ease(u*4)*(.85+.15*sin(t*9));d.tail=sin(t*20);d.dy=abs(sin(t*7))*6}
      if(act==='hop'&&active){const j=abs(sin(u*5.2));d.dy=j*26;d.rot=-.05*cos(u*5.2);d.run=.45;x+=sin(u*1.7)*130;d.dir=cos(u*1.7)>0?1:-1}
      if(act==='wink')d.tail=sin(t*12);
      if(st.walking)d.run=dg||act==='run'?1:.55;
      d.u=u;
      if(talking){d.talk=true;d.mouth=petMouth(speaking,t);d.tilt-=d.mouth*.06}
      else if(speaking)d.mouth=0;
      drawPet(who,x,d,active||act==='away'?act:'idle',st.cur?t-st.cur.s:0);
      if(st.cur&&st.cur.spark&&t>=st.cur.s&&t<st.cur.e+.2){const dr=d.dir||1,hx=x+dr*(dg?52:46),hy=dg?548:540,w=t*6;
        [[0,0,26],[-34,-30,18],[30,-34,20]].forEach(([ox,oy,sz],i)=>{const k=.75+.25*sin(w+i*2.1);text('✦',hx+ox,hy+oy-8,sz*k+8,'#ffe27a')})}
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
    const p={armL:mix(-1),armR:mix(1),ph:t*(act==='run'?9:6),walk:st.walking||(act==='walk'&&active?1:0),dy:0,lean:0,tilt:sin(t*1.5+o)*.025,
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
    const gy=kid(who)?676:664;
    if(!SPEC[who].views){person(who,st.x,gy,p,1.06);continue}
    const V=viewOf(who,st,sc,speaking,t,act,active),deep=V.far||0;
    p.dir=V.dir||1;p.run=act==='run'&&st.walking?1:0;p.hold=p.paper;
    if(V.walking){p.walk=1;p.ph=t*6}
    if(V.view==='side'&&p.walk){const sp=SPEC[who],stride=2*reach(sp,p.run)/duty(p.run)*1.06;p.ph=(V.walking?off+(o*40):st.went)/stride*2*PI}
    if(V.view!=='front'&&!['wave','point','cheer','jump','cry','laugh'].includes(p.act)){p.armL=[10,12];p.armR=[10,12]}
    (V.view==='side'?personSide:V.view==='back'?personBack:person)(who,st.x,gy-deep*96,p,1.06*(1-deep*.3));
  }
  if(gift){const u=ease((t-gift.s-1)*2);car(770,716-sin(cl((t-gift.s-1)/.6)*PI)*90,.85*u+.01)}
  if(sc.tone==='dusk'||sc.tone==='night'){const g=c.createLinearGradient(0,0,0,H),n=sc.tone==='night';g.addColorStop(0,n?'rgba(20,30,80,.5)':'rgba(110,80,170,.38)');g.addColorStop(.6,n?'rgba(25,35,90,.42)':'rgba(255,150,80,.36)');g.addColorStop(1,n?'rgba(15,20,60,.4)':'rgba(255,110,60,.3)');c.fillStyle=g;c.fillRect(0,0,W,H)}
  sceneFx(sc,t);
  c.restore();
  if(subs&&speaking&&!speaking.cry&&t<speaking.e-.25){
    c.font='bold 27px system-ui,sans-serif';const lines=[''];
    for(const w of (PET(speaking.who)?NAMES[speaking.who].split(' ').pop()+': '+speaking.text:speaking.text).split(/\s+/)){const q=(lines[lines.length-1]+' '+w).trim();if(c.measureText(q).width>1100)lines.push(w);else lines[lines.length-1]=q}
    lines.slice(-3).forEach((l,i,a)=>{const y=700-(a.length-1-i)*40,wd=c.measureText(l).width;rr(640-wd/2-14,y-29,wd+28,39,10,'#000',0,.55);text(l,640,y,27,{b:'#ffe27a',m:'#ffd0dc',d:'#cfe8ff',v:'#ffc58a',c:'#d5f5b0'}[speaking.who]||'#fff')});
  }
  const nt=subs&&sc.events.find(e=>e.note&&t>=e.s&&t<e.s+Math.min(e.e-e.s,2.8));
  if(nt){c.font='italic bold 30px system-ui,sans-serif';const wd=c.measureText('('+nt.note+')').width;rr(640-wd/2-18,40,wd+36,50,14,'#000',0,.55);c.save();c.font='italic bold 30px system-ui,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('('+nt.note+')',640,76);c.restore()}
  if(transFx(sc,t))return;
  const f=Math.min(1,t/.35,(sc.dur-t)/.35);
  if(f<1){c.globalAlpha=1-cl(f);c.fillStyle='#2b1a15';c.fillRect(0,0,W,H);c.globalAlpha=1}
}
function still(i){
  if(player)return;const sc=doc.scenes[i]||doc.scenes[0];if(!sc)return;
  drawFrame({scenes:[{bg:sc.bg,tone:sc.tone||'',wx:sc.wx||'',cam:sc.cam||'',tr:sc.tr||'',cast:sc.cast,events:[],start:0,dur:10}],total:10},1,false);
}

/* ---------- âm thanh ---------- */

/* ---------- tiếng nền và tiếng động: tạo ngay trong trình duyệt, không tải thêm gì ---------- */
const rnd=(()=>{let q=20231219;return()=>((q=(q*1664525+1013904223)>>>0)/4294967296)})();
const noiseA=n=>{const x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=rnd()*2-1;return x};
const lpf=(x,f)=>{const a=1-Math.exp(-2*PI*f/SR);let y=0;const o=new Float32Array(x.length);for(let i=0;i<x.length;i++){y+=a*(x[i]-y);o[i]=y}return o};
const hpf=(x,f)=>{const l=lpf(x,f),o=new Float32Array(x.length);for(let i=0;i<x.length;i++)o[i]=x[i]-l[i];return o};
const mk=(d,fn)=>{const n=Math.round(d*SR),x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=fn(i/SR,i);return x};
const lfo=(f,ph=0)=>t=>.5+.5*sin(2*PI*f*t+ph);
const SFX={
  step:()=>{const n=noiseA(Math.round(.12*SR)),l=lpf(n,500);return mk(.12,(t,i)=>(l[i]*3+sin(2*PI*85*t)*.5)*Math.exp(-t*38))},
  clap:()=>{const n=hpf(noiseA(Math.round(.16*SR)),900);return mk(.16,(t,i)=>n[i]*Math.exp(-t*55)*.9)},
  door:()=>{const n=lpf(noiseA(Math.round(.5*SR)),700);return mk(.5,(t,i)=>(sin(2*PI*62*t)*.9+n[i]*1.5)*Math.exp(-t*9))},
  knock:()=>{const x=new Float32Array(Math.round(1*SR));for(const at of [0,.28,.56]){const k=mk(.12,t=>sin(2*PI*180*t)*Math.exp(-t*45));x.set(k,Math.round(at*SR))}return x},
  phone:()=>{const x=new Float32Array(Math.round(2.1*SR));for(const at of [0,.5,1.2,1.7]){const k=mk(.32,t=>(sin(2*PI*1320*t)+sin(2*PI*1760*t))*.4*Math.min(1,t*200)*Math.min(1,(.32-t)*200));x.set(k,Math.round(at*SR))}return x},
  munch:()=>{const x=new Float32Array(Math.round(1.3*SR));for(const at of [0,.3,.62,.95]){const n=lpf(noiseA(Math.round(.14*SR)),1800),k=mk(.14,(t,i)=>n[i]*Math.exp(-t*30)*1.6);x.set(k,Math.round(at*SR))}return x},
  moto:()=>{const D=4.2;let ph=0;const nz=lpf(noiseA(Math.round(D*SR)),900);return mk(D,(t,i)=>{const k=t/D,pass=Math.exp(-Math.pow((k-.5)*3.2,2)),f=(1.18-.4*k)*110*(1+.0*k);ph+=2*PI*f/SR;const chug=.6+.4*sin(2*PI*17*t);let v=0;for(let h=1;h<=6;h++)v+=sin(ph*h)/h;return (v*.55+nz[i]*.5)*chug*pass*.9})},
  wind:D=>{const n=lpf(noiseA(Math.round(D*SR)),420),m=lfo(.13),m2=lfo(.31,1.7);return mk(D,(t,i)=>n[i]*(.25+.75*m(t)*m2(t))*3)},
  leaves:D=>{const n=hpf(lpf(noiseA(Math.round(D*SR)),6500),2400),m=lfo(.21,.8),m2=lfo(1.3);return mk(D,(t,i)=>n[i]*m(t)*(.4+.6*m2(t))*(rnd()>.15?1:.2)*1.2)},
  birds:D=>{const x=new Float32Array(Math.round(D*SR));let at=1+rnd()*2;while(at<D-1){const reps=2+(rnd()*4|0),f0=2400+rnd()*1600;for(let r=0;r<reps;r++){const k=mk(.09,t=>sin(2*PI*(f0+700*t/.09*(r%2?-1:1))*t)*Math.sin(PI*t/.09)*.5);x.set(k,Math.round((at+r*.13)*SR))}at+=3+rnd()*6}return x},
  crickets:D=>mk(D,t=>sin(2*PI*4300*t)*(sin(2*PI*28*t)>0?1:0)*lfo(2.2)(t)*.35*(.6+.4*lfo(.2)(t))),
  fan:D=>{const n=lpf(noiseA(Math.round(D*SR)),260);return mk(D,(t,i)=>(n[i]*2.2+sin(2*PI*100*t)*.12)*(.85+.15*sin(2*PI*6*t)))},
  clock:D=>{const x=new Float32Array(Math.round(D*SR));for(let at=.3;at<D;at+=1){const k=mk(.03,t=>sin(2*PI*2300*t)*Math.exp(-t*160));x.set(k,Math.round(at*SR))}return x},
  sizzle:D=>{const n=hpf(noiseA(Math.round(D*SR)),3500);return mk(D,(t,i)=>n[i]*(.5+.5*lfo(7)(t)))}
};
const sfxC={};const sfx=(k,D)=>sfxC[k+D]||(sfxC[k+D]=SFX[k](D));
function ambient(sc){
  const L=[],tone=sc.tone,bg=sc.bg,night=tone==='night';
  if(bg==='yard'||bg==='road'){L.push(['wind',.03],['leaves',night?.008:.016]);if(night)L.push(['crickets',.035]);else if(tone==='dusk')L.push(['birds',.03],['crickets',.015]);else L.push(['birds',.045])}
  if(bg==='home'){L.push(['fan',.03],['clock',.03]);if(night)L.push(['crickets',.015])}
  if(bg==='kitchen')L.push(['sizzle',.012],['clock',.03],['fan',.02]);
  return L;
}
const NOTEFX=[[/xe máy|xe gắn máy|xe honda/,'moto',.12],[/gió/,'wind',.06],[/lá /,'leaves',.05],[/chim/,'birds',.09],[/dế|ve sầu|côn trùng/,'crickets',.06],[/quạt/,'fan',.05],[/đồng hồ/,'clock',.06],[/chuông|điện thoại/,'phone',.35],[/cửa/,'door',.5],[/gõ|cốc cốc/,'knock',.5],[/vỗ tay/,'clap',.5],[/chảo|xèo/,'sizzle',.04]];

/* ---------- tiếng từ mục "Tiếng động" của kho: ghi chú (tiếng mưa), (tiếng chuông cửa)... ---------- */
const FXMAP=[ // [regex, tên file trong tieng-dong/, âm lượng, nền (lặp suốt cảnh)]
[/bật lửa/,'bat_lua',.4],[/lò vi sóng/,'lo_vi_song',.25],
[/mưa.{0,6}(mái )?tôn/,'mua_ton',.16,1],[/mưa.{0,10}sấm|sấm.{0,10}mưa/,'mua_sam',.16,1],[/mưa/,'mua',.16,1],[/sấm|sét/,'sam',.3],
[/gió/,'gio',.14,1],[/lá (cây )?(xào|rơi|xạc)|xào xạc/,'la_xao',.12,1],[/suối/,'suoi',.16,1],[/thác/,'thac',.14,1],[/sóng/,'song_bien',.16,1],
[/chim/,'chim_hot',.14,1],[/gà gáy/,'ga_gay',.28],[/ếch|nhái/,'ech_nhai',.14,1],[/ve sầu|ve kêu/,'ve_sau',.12,1],[/dế|côn trùng/,'con_trung_dem',.12,1],
[/củi/,'cui_chay',.3,1],[/lửa/,'lua_no',.3,1],[/quạt/,'quat_may',.1,1],[/tủ lạnh/,'tu_lanh',.12,1],[/máy giặt/,'may_giat',.14,1],[/máy sấy/,'may_say_toc',.14,1],[/hút bụi/,'may_hut_bui',.14,1],
[/chợ/,'cho_on',.16,1],[/sân trường|ra chơi/,'san_truong',.16,1],[/công trường|khoan|búa/,'cong_truong',.16,1],
[/còi (xe máy|honda)/,'coi_xe_may',.25],[/còi (ô tô|xe hơi|xe)/,'coi_o_to',.25],[/còi hú|báo động/,'coi_hu',.2],[/cấp cứu/,'xe_cap_cuu',.2],[/cảnh sát/,'xe_canh_sat',.2],
[/xe máy|xe gắn máy|xe honda/,'xe_may',.3],[/ô tô|xe hơi|xe con/,'o_to',.3],[/xe đạp/,'xe_dap',.25],[/xe buýt|xe bus/,'xe_buyt',.3],[/tàu hỏa|tàu lửa|xe lửa/,'tau_hoa',.3],[/máy bay/,'may_bay',.3],[/phanh|thắng gấp/,'phanh_gap',.3],
[/gõ cửa|cốc cốc/,'go_cua',.4],[/chuông cửa/,'chuong_cua',.35],[/cửa.{0,8}(kẹt|kẽo|mở)/,'cua_ket',.3],[/cửa.{0,8}(sập|đóng|đập)/,'cua_sap',.4],[/tủ/,'tu_dong_mo',.4],[/công tắc|bật đèn/,'cong_tac',.4],
[/nồi cơm/,'com_dien',.3],[/báo thức/,'bao_thuc',.25],[/đồng hồ/,'dong_ho',.12,1],[/điện thoại|chuông reo|reo chuông/,'dien_thoai',.25],[/tin nhắn/,'tin_nhan',.3],
[/bàn phím|gõ phím/,'go_phim',.3],[/bước chân|đi bộ/,'buoc_chan',.3],[/chạy bộ/,'chay_bo',.3],[/vòi nước|nước chảy/,'voi_nuoc',.2],[/đổ nước|rót nước/,'nuoc_do_ly',.25],[/nước sôi|ấm nước/,'am_nuoc_soi',.2],[/xả nước/,'xa_nuoc',.3],
[/dao|thớt|thái|băm/,'dao_thot',.35],[/chảo|xèo|rán|chiên/,'chao_xeo',.2],[/nhai|(^|[\s,.(])ăn($|[\s,.)])/,'nhai',.35],[/cụng ly|ly chạm|chạm ly/,'ly_cham',.3],[/khóa kéo|kéo khóa/,'keo_khoa',.4],
[/xé giấy/,'xe_giay',.4],[/giấy/,'giay_sot_soat',.2],[/lật sách|lật trang/,'lat_sach',.4],[/chìa khóa|chìa khoá/,'chia_khoa',.3],[/kéo ghế/,'keo_ghe',.3],
[/khán giả|vỗ tay rào/,'khan_gia',.3],[/vỗ tay/,'vo_tay',.4],[/hò reo|reo hò/,'ho_reo',.3],[/cười/,'cuoi',.4],[/khóc|khoc/,'khoc',.4],[/hắt hơi|hắt xì/,'hat_hoi',.4],[/\bho\b/,'ho',.4],[/ngáp/,'ngap',.4],[/thở dài/,'tho_dai',.4],[/thở phào|xì hơi/,'xit_hoi',.3],[/huýt sáo|huýt gió/,'huyt_sao',.25],[/tim đập/,'tim_dap',.4],
[/ngã sấp|vấp ngã/,'nga_sap',.4],[/ngã|té/,'nga',.4],[/boing|nảy/,'boing',.35],[/lò xo/,'lo_xo',.35],[/vút|vèo|lướt qua/,'vut',.35],[/\bpop\b|bật ra/,'pop',.4],[/bonk|đập đầu/,'bonk',.4],[/đấm|tát/,'dam',.45],[/vỡ|loảng xoảng/,'vo_do',.35],[/ngạc nhiên|(^|[\s,.(])ồ([\s,.!)]|$)/,'ngac_nhien',.3],[/\bting\b|nảy ra ý|nảy số/,'ting',.35],[/hồi hộp|căng thẳng/,'hoi_hop',.2,1],[/nhạc buồn|buồn man mác/,'nhac_buon',.2,1]];
const FXC={};
function fxMatch(note){let s=(note||'').toLowerCase();const out=[];for(const [re,f,g,amb] of FXMAP){if(re.test(s)){out.push({f,g,amb});s=s.replace(re,' ')}}return out}
async function fxLoad(files){const ac=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,SR);
  await Promise.all([...new Set(files)].filter(f=>!(f in FXC)).map(async f=>{FXC[f]=null;try{const r=await fetch('tieng-dong/'+f+'.mp3');if(!r.ok)return;const b=await ac.decodeAudioData(await r.arrayBuffer());FXC[f]=Float32Array.from(b.getChannelData(0))}catch(_){}}))}
function fxClip(d,len,amb){ // cắt hoặc lặp cho đủ len mẫu, có lướt vào và lướt ra
  const o=new Float32Array(len);
  if(amb){const X=Math.min(Math.round(.6*SR),d.length>>2);let at=0;while(at<len){for(let i=0;i<d.length&&at+i<len;i++){let f=1;if(at>0&&i<X)f=i/X;if(i>=d.length-X)f*=(d.length-i)/X;o[at+i]+=d[i]*f}at+=d.length-X}}
  else o.set(d.subarray(0,Math.min(d.length,len)));
  const F=Math.min(len>>1,Math.round(.5*SR));for(let i=0;i<F;i++){o[len-1-i]*=i/F;if(amb)o[i]*=i/F}return o}
function mixdown(film,music){
  const mix=new Float32Array(Math.ceil(film.total*SR)),duck=new Uint8Array(mix.length);
  const put=(t,x,g=1)=>{const i=Math.round(t*SR);for(let k=0;k<x.length&&i+k<mix.length;k++)mix[i+k]+=x[k]*g};
  for(const sc of film.scenes){
    const D=sc.dur,fade=Math.min(1.2,D/3);
    for(const [k,g] of ambient(sc)){const x=sfx(k,Math.ceil(D)),i0=Math.round(sc.start*SR);for(let i=0;i<x.length&&i<D*SR&&i0+i<mix.length;i++){const t=i/SR,f=Math.min(1,t/fade,(D-t)/fade);mix[i0+i]+=x[i]*g*Math.max(0,f)}}
    if(sc.bg==='road'&&D>6)put(sc.start+D*.35,sfx('moto',0),.1);
    for(const [f,g] of sceneSounds(sc)){const d=FXC[f];if(d)put(sc.start,fxClip(d,Math.round(D*SR),true),g)}
  }
  for(const sc of film.scenes)for(const e of sc.events){
    const T0=sc.start+e.s,dur=e.e-e.s;
    if(['enterL','enterR','exit','run','walk'].includes(e.act)){const gap=PET(e.who)?.26:e.act==='run'?.3:.5;for(let t=.15;t<dur-.2;t+=gap)put(T0+t,sfx('step',0),PET(e.who)?.1:.18)}
    if(e.act==='clap')for(let t=.1;t<dur-.1&&t<1.6;t+=.32)put(T0+t,sfx('clap',0),.32);
    if(e.act==='eat'&&!e.a)put(T0+.2,sfx('munch',0),.3);
    if(e.act==='phone')put(T0-.05,sfx('phone',0),.18);
    if(e.laugh){const st=T0+(e.a&&!e.fake?.12+e.a.length/SR+.05:.15),len=Math.min(e.laugh.length,Math.round((Math.max(1.2,e.e-e.s+.6))*SR));put(st,e.laugh.subarray(0,len),.9)}
    if(e.note){let hit=false;for(const m of fxMatch(e.note)){const d=FXC[m.f];if(!d)continue;hit=true;const rest=Math.max(2,sc.dur-e.s);const len=Math.round((m.amb?Math.min(rest,60):Math.min(Math.max(dur+2,3),d.length/SR))*SR);put(T0+.1,fxClip(d,len,m.amb),m.g)}
      if(!hit){const nn=e.note.toLowerCase();for(const [re,k,g] of NOTEFX)if(re.test(nn)){put(T0+.1,sfx(k,k==='moto'?0:6),g);break}}}
    if(e.a&&!e.fake){const s=sc.start+e.s+.12;put(s,e.a);duck.fill(1,Math.max(0,Math.round((s-.15)*SR)),Math.min(mix.length,Math.round((s+e.a.length/SR+.2)*SR)))}
    if(PET(e.who)&&!e.a&&(e.act==='bark'||e.act==='cheer'))for(let t=e.s;t<e.e-.3;t+=1.1)put(sc.start+t,sound(e.who,moodOf(e)));
  }
  if(music){
    const scale=[261.6,293.7,329.6,392,440,523.3,587.3,659.3],tune=[0,2,3,4,3,2,3,1,2,4,5,4,3,2,1,0,3,5,6,7,6,5,4,3,2,3,4,2,1,2,0,0],shift=[0,2,1];
    const note=(f,d,decay)=>{const x=new Float32Array(Math.round(d*SR));for(let i=0;i<x.length;i++){const s=i/SR;x[i]=(sin(2*PI*f*s)+.28*sin(4*PI*f*s))*Math.exp(-s*decay)*Math.min(1,s*250)}return x};
    const notes=scale.map(f=>note(f,.8,5.5)),bass=[0,3,4,0].map(i=>note(scale[i]/2,1.5,2.5));
    let g=1;const beat=.4;
    const add=(t,x,v)=>{const i=Math.round(t*SR);for(let k=0;k<x.length&&i+k<mix.length;k++){g+=((duck[i+k]?.3:1)-g)*.0002;mix[i+k]+=x[k]*v*g}};
    for(let k=0;k*beat<film.total;k++){add(k*beat,notes[(tune[k%32]+shift[(k/32|0)%3])%8],.03);if(k%4===0)add(k*beat,bass[(k/8|0)%4],.025)}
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
  $('save').hidden=false;$('save').textContent=/iPhone|iPad|Android/i.test(navigator.userAgent)?'⬇ Lưu video vào máy':'⬇ Tải video về';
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
  if(player){const p=player;player=null;clearTimeout(p.timer);if(p.rec)doNet(1);try{p.src.stop()}catch(e){}if(p.rec&&p.rec.state!=='inactive'){p.rec.onstop=null;p.rec.stop()}}
  busy(false);if(msg)say(msg);
}
/* Khung hình vẽ theo hệ 1280×720, phóng lên đúng độ nét cần (Full HD thì phông nền và nhân vật đều vẽ lại sắc nét, không phải kéo giãn). */
function doNet(k){const w=Math.round(W*k),h=Math.round(H*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}mainC.setTransform(k,0,0,k,0,0);mainC.lineCap=mainC.lineJoin='round'}
const nghi=()=>new Promise(r=>{const m=new MessageChannel();m.port1.onmessage=r;m.port2.postMessage(0)}); // nhường máy mà không bị chậm khi ông chuyển sang tab khác
async function chonMa(w,h,kbps){
  if(typeof VideoEncoder!=='function'||typeof AudioEncoder!=='function'||!window.Mp4Muxer)return null;
  let v=null,a=null;
  for(const codec of ['avc1.640028','avc1.4D0028','avc1.42E028','avc1.42001F'])for(const hardwareAcceleration of ['no-preference','prefer-software']){const c={codec,width:w,height:h,bitrate:kbps*1000,framerate:30,hardwareAcceleration,avc:{format:'avc'}};try{if(!v&&(await VideoEncoder.isConfigSupported(c)).supported)v=c}catch(e){}}
  for(const codec of ['mp4a.40.2','opus']){const c={codec,sampleRate:SR,numberOfChannels:1,bitrate:160000};try{if(!a&&(await AudioEncoder.isConfigSupported(c)).supported)a=c}catch(e){}}
  return v&&a?{v,a}:null;
}
/* Dựng video từng khung hình: máy khỏe thì nhanh hơn thời gian thật nhiều lần, máy yếu thì chậm hơn nhưng không bao giờ mất hình. */
async function xuatNhanh(film,mix,my,ma){
  const FPS=30,N=Math.ceil(film.total*FPS),subs=$('subs').checked,t0=Date.now();let loi=null;
  const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),fastStart:'in-memory',firstTimestampBehavior:'offset',video:{codec:'avc',width:ma.v.width,height:ma.v.height,frameRate:FPS},audio:{codec:ma.a.codec==='opus'?'opus':'aac',sampleRate:SR,numberOfChannels:1}});
  const ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:e=>loi=e}),ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:e=>loi=e});
  try{
    ve.configure(ma.v);ae.configure(ma.a);
    for(let i=0;i<mix.length;i+=SR){const d=mix.slice(i,i+SR);const ad=new AudioData({format:'f32-planar',sampleRate:SR,numberOfFrames:d.length,numberOfChannels:1,timestamp:Math.round(i/SR*1e6),data:d});ae.encode(ad);ad.close()}
    for(let i=0;i<N;i++){
      if(my!==run)return null;if(loi)throw loi;
      drawFrame(film,Math.min(film.total-.001,i/FPS),subs);
      const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});ve.encode(f,{keyFrame:i%60===0});f.close();
      while(ve.encodeQueueSize>4&&!loi)await new Promise(r=>setTimeout(r,2));
      if(i%5===0){const el=(Date.now()-t0)/1000,con=i>20?el/i*(N-i):0;say('Đang dựng video '+Math.round(100*i/N)+'%'+(con?' · còn khoảng '+(con>90?Math.ceil(con/60)+' phút':Math.ceil(con)+' giây'):'')+'. Ông cứ làm việc khác, đừng đóng trang.');await nghi()}
    }
    await Promise.all([ve.flush(),ae.flush()]);if(loi)throw loi;if(my!==run)return null;mux.finalize();
    return new Blob([mux.target.buffer],{type:'video/mp4'});
  }finally{try{ve.state!=='closed'&&ve.close();ae.state!=='closed'&&ae.close()}catch(e){}}
}
async function go(record){
  const net=$('net').value==='720'?1:1.5,ma=record?await chonMa(Math.round(W*net),Math.round(H*net),net>1?12000:7000):null;
  if(record&&!ma&&(typeof MediaRecorder!=='function'||!cv.captureStream)){say('Trình duyệt này không quay được video, ông mở bằng Chrome hoặc Edge trên máy tính.');return}
  const my=++run;busy(true);$('save').hidden=true;
  try{
    audioCtx=audioCtx||new AudioContext({sampleRate:SR});await audioCtx.resume();
    const film=await build(my);if(!film||my!==run)return;
    say('Đang trộn âm thanh…');await new Promise(r=>setTimeout(r,30));
    const mix=mixdown(film,$('music').checked),buf=audioCtx.createBuffer(1,mix.length,SR);buf.copyToChannel(mix,0);
    if(my!==run)return;
    if(record&&ma){
      player={src:{stop(){}},rec:null,timer:0};doNet(net);let bl=null,ly='';
      try{bl=await xuatNhanh(film,mix,my,ma)}catch(e){ly=e.message;console.warn(e)}finally{doNet(1)}
      if(my!==run){still(0);return}
      if(bl){const first=film.scenes.flatMap(s=>s.events).find(e=>e.text);
        const kept=await keepVideo(bl,'phim-hoat-hinh.mp4',Math.round(film.total),first?first.text.slice(0,40):'Phim hoạt hình');
        stop('Xong video '+Math.round(film.total)+' giây, '+(net>1?'Full HD 1080p':'720p')+'.'+(kept?'':' Máy không giữ được bản tạm, ông lưu về ngay.'));still(0);upload();return}
      if(typeof MediaRecorder!=='function'||!cv.captureStream)throw new Error('máy không dựng được video ('+ly+')');
      say('Cách dựng nhanh không chạy được trên máy này, chuyển sang quay trực tiếp…');
    }
    if(record)doNet(net);
    const src=audioCtx.createBufferSource();src.buffer=buf;src.connect(audioCtx.destination);
    let rec=null;const chunks=[];let type='';
    drawFrame(film,0,$('subs').checked);
    if(record){
      const dest=audioCtx.createMediaStreamDestination();src.connect(dest);
      const stream=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]);
      type=['video/mp4;codecs=avc1.4D401F,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x))||'';
      rec=new MediaRecorder(stream,{mimeType:type||undefined,videoBitsPerSecond:net>1?12e6:7e6,audioBitsPerSecond:128e3});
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
  const scenes=[],bad=[];let sc=null,note='';
  for(const raw of src.split('\n')){
    const line=raw.replace(/[*#`]/g,'').trim();if(!line)continue;
    const head=line.normalize('NFC').match(/^cảnh\s*\d*\s*[:\-–]\s*(.+)$/i);
    if(head){const tone=/hoàng hôn|chiều/i.test(head[1])?'dusk':/đêm|tối/i.test(head[1])?'night':'',bg=findScene(BGS,head[1]);if(!bg)bad.push(line);sc={bg:bg||'home',tone,...sceneTags(head[1]),cast:[],lines:[]};scenes.push(sc);note='';continue}
    const nm=line.match(/^[(\[]\s*(.+?)\s*[)\]]$/);if(nm){note=nm[1];continue}
    const m=line.match(/^([^:(]+?)\s*(?:\(((?:[^()]|\([^()]*\))*)\))?\s*(?::\s*(.*))?$/),who=m&&find(NAMES,m[1]);
    if(!who){bad.push(line);continue}
    if(!sc){sc={bg:'home',cast:[],lines:[]};scenes.push(sc)}
    const acts=actsOf(who);let act='',face='',hear='',mood='';
    for(const word of (m[2]||'').split(/[,;+]/)){if(!word.trim())continue;const a=find(acts,word)||(PET(who)&&find(DACTS,word)),f=!PET(who)&&find(FACES,word),h=PET(who)&&Object.keys(HEARW).find(k=>HEARW[k].includes(norm(word))),md=PET(who)&&Object.keys(MOODW).find(k=>MOODW[k].includes(norm(word)));
      if(a&&!act)act=a;else if(f)face=f;else if(h)hear=h;else if(md)mood=md;else bad.push(line)}
    if(!sc.cast.includes(who))sc.cast.push(who);
    sc.lines.push({...L(who,(m[3]||'').slice(0,300),act||(PET(who)?'still':'idle')),face,hear,mood,note});note='';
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
      'Có thể thêm sau tên cảnh: ", hoàng hôn" hoặc ", ban đêm" (đổi màu trời); ", mưa", ", mưa bão", ", tuyết", ", sương mù", ", nắng đẹp", ", lá rơi", ", đom đóm" (thời tiết); ", zoom vào", ", zoom ra", ", lia máy" (máy quay). Ví dụ: CẢNH: Công viên, hoàng hôn, lá rơi, zoom vào. Có thể thêm một dòng chú thích riêng trong ngoặc, ví dụ (Mắt Vện sáng rực), ngay trước dòng thoại nó đi kèm. Muốn có tiếng động thì ghi vào dòng chú thích, ví dụ (tiếng xe máy chạy qua), (tiếng mưa rơi, sấm), (tiếng gõ cửa), (tiếng điện thoại reo). Phim hiểu các tiếng trong mục Tiếng động của kho: mưa, gió, chuông cửa, còi xe, tàu, chợ ồn, cười, khóc, ngáp, boing, nhạc hồi hộp... Tiếng nền như mưa, gió, chợ chạy suốt cảnh, tiếng khác chỉ nổ một lần. Dòng nào không ghi hành động trong ngoặc thì nhân vật đứng yên, chỉ nói.\n'+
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
fetch('tts/giong.json?v=20270102').then(r=>r.json()).then(GR.them).then(d=>{voiceMap.list=d.groups;fillVoices()}).catch(()=>say('Chưa nạp được danh sách giọng, ông tải lại trang.'));
