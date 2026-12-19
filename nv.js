'use strict';
/* Bộ vẽ người MỚI (kiểu phim hoạt hình 2D vẽ tay): thân 6 đầu, mắt nhỏ, tóc mảng phẳng, bóng một tầng, nét run.
   Chỉ dùng cho nhìn thẳng của bé (b), mẹ (m), bố (d). Các góc khác và nhân vật khác vẫn dùng bộ cũ. */
const NVINK='#3a2216';
const NV={
 b:{H:300,head:.22,hw:.9,neck:.02,torso:.27,leg:.36,sw:30,ww:27,hip:26,lw:15,arm:[30,27],aw:12,skin:'#e0aa7e',shade:'#c48f66',hair:'#17100d',top:'#df8a45',topShade:'#bf6f32',pants:'#5fa6a2',pantsShade:'#4a8885',shoe:'#4a6fa5',sleeve:0,shorts:.55,hairKind:'boy'},
 m:{H:470,head:.145,hw:.86,neck:.035,torso:.3,leg:.47,sw:40,ww:30,hip:36,lw:17,arm:[64,58],aw:13,skin:'#e0aa7e',shade:'#c48f66',hair:'#1b1210',top:'#c9695a',topShade:'#a95044',pants:'#3d4a55',pantsShade:'#2f3943',shoe:'#8a4a3a',sleeve:1,shorts:0,hairKind:'mom'},
 d:{H:460,head:.15,hw:.9,neck:.04,torso:.31,leg:.46,sw:46,ww:44,hip:38,lw:21,arm:[64,58],aw:15,skin:'#d79e72',shade:'#b98259',hair:'#15100e',top:'#6f8fa3',topShade:'#58788c',pants:'#3a4350',pantsShade:'#2d3440',shoe:'#d9d3c3',sleeve:1,shorts:0,hairKind:'dad',glasses:true,belly:1}
};
function nvPoly(P,f,lw=2.4,jit=1.1){const q=P.map(a=>a.map(v=>v+jn()*jit));path(q);c.closePath();c.fillStyle=f;c.fill();if(lw){c.strokeStyle=NVINK;c.lineWidth=lw;c.stroke()}}
function nvEll(x,y,rx,ry,f,lw=2.4,rot=0){const n=18,pts=[];for(let i=0;i<n;i++){const t=i/n*2*PI,u=rx*cos(t)+jn()*.7,v=ry*sin(t)+jn()*.7;pts.push([x+u*cos(rot)-v*sin(rot),y+u*sin(rot)+v*cos(rot)])}
  c.beginPath();pts.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]));c.closePath();c.fillStyle=f;c.fill();if(lw){c.strokeStyle=NVINK;c.lineWidth=lw;c.stroke()}}
function nvLine(P,w=2.2,col=NVINK){c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++){const q=P[i];if(q.length===2)c.lineTo(q[0],q[1]);else if(q.length===4)c.quadraticCurveTo(q[0],q[1],q[2],q[3]);else c.bezierCurveTo(...q)}c.strokeStyle=col;c.lineWidth=w;c.stroke()}
/* ống tay/chân thon: P khớp, D bề ngang; vẽ viền rồi tô */
function nvTube(P,D,f,sh){tube(P,D,NVINK,2);tube(P,D,f);
  if(sh){const Q=P.map((a,i)=>[a[0]+D[i]*.2,a[1]]);tube(Q,D.map(v=>v*.5),sh)}}
function nvHand(E,Hn,r,side,skin,shade,open){
  const th=Math.atan2(-(Hn[0]-E[0]),Hn[1]-E[1]);c.save();c.translate(Hn[0],Hn[1]);c.rotate(th);
  nvEll(0,r*.55,r*.78,r*1.0,skin,2);
  nvPoly([[side*r*.55,r*.1],[side*r*1.15,r*.5],[side*r*1.1,r*1.0],[side*r*.6,r*.9]],skin,2);
  for(const k of [-.28,0,.28])nvLine([[k*r*1.5,r*1.2],[k*r*1.5,r*1.75]],1.6,shade);
  c.restore()}
function nvHead(S,who,p,R,lk,F){
  const hy=0;
  /* tóc sau gáy (mẹ) */
  if(S.hairKind==='mom')nvPoly([[-R*1.0,-R*.3],[-R*1.15,-R*1.45,R*1.15,-R*1.45,R*1.0,-R*.3],[R*1.0,R*.9],[R*.6,R*1.5,-R*.6,R*1.5,-R*1.0,R*.9]],S.hair,2.2);
  /* tai */
  for(const sd of [-1,1])nvEll(sd*R*.92,R*.12,R*.13,R*.22,S.skin,2);
  /* mặt hình trứng */
  nvPoly([[-R*.9,-R*.12],[-R*.9,-R*1.3,R*.9,-R*1.3,R*.9,-R*.12],[R*.86,R*.72,R*.36,R*1.12,0,R*1.12],[-R*.36,R*1.12,-R*.86,R*.72,-R*.9,-R*.12]],S.skin,2.4);
  /* bóng dưới tóc và bên phải mặt, một tầng */
  c.save();path([[-R*.9,-R*.12],[-R*.9,-R*1.3,R*.9,-R*1.3,R*.9,-R*.12],[R*.86,R*.72,R*.36,R*1.12,0,R*1.12],[-R*.36,R*1.12,-R*.86,R*.72,-R*.9,-R*.12]]);c.closePath();c.clip();
  c.fillStyle=S.shade;c.beginPath();c.moveTo(R*.5,-R*1.3);c.bezierCurveTo(R*.2,-R*.2,R*.3,R*.7,R*.1,R*1.2);c.lineTo(R*1.2,R*1.2);c.lineTo(R*1.2,-R*1.3);c.closePath();c.globalAlpha=.55;c.fill();c.globalAlpha=1;c.restore();
  /* tóc phía trước */
  if(S.hairKind==='boy'){nvPoly([[-R*.95,-R*.02],[-R*1.08,-R*1.35,R*1.08,-R*1.35,R*.95,-R*.02],[R*.7,-R*.55],[R*.2,-R*.8,-R*.35,-R*.5,-R*.9,-R*.4]],S.hair,2.2);nvPoly([[R*.05,-R*1.28],[R*.2,-R*1.7,R*.5,-R*1.75,R*.62,-R*1.55],[R*.4,-R*1.45,R*.3,-R*1.3,R*.3,-R*1.2]],S.hair,2)}
  else if(S.hairKind==='mom')nvPoly([[-R*.95,R*.5],[-R*1.1,-R*1.35,R*1.1,-R*1.35,R*.95,R*.5],[R*.8,-R*.2],[R*.3,-R*.85,-R*.2,-R*.8,-R*.55,-R*.5],[-R*.85,-R*.1,-R*.9,R*.25,-R*.95,R*.5]],S.hair,2.2);
  else nvPoly([[-R*.93,-R*.05],[-R*1.05,-R*1.3,R*1.05,-R*1.3,R*.93,-R*.05],[R*.72,-R*.5],[R*.3,-R*.78,-R*.3,-R*.62,-R*.9,-R*.3]],S.hair,2.2);
  /* mắt, mày */
  const ey=R*.08,gx=R*.4,er=R*.085,eye=F.eye;
  for(const sd of [-1,1]){const x=lk+sd*gx;
    if(p.blink||eye==='closed')nvLine([[x-er*1.5,ey],[x,ey+er*.7,x+er*1.5,ey]],2.6);
    else if(eye==='happy'||p.happy)nvLine([[x-er*1.5,ey+er*.6],[x,ey-er*1.1,x+er*1.5,ey+er*.6]],2.8);
    else if(eye==='squeeze')nvLine([[x+sd*er*1.4,ey-er],[x-sd*er,ey],[x+sd*er*1.4,ey+er]],2.8);
    else if(eye==='half'){nvEll(x,ey+er*.2,er*1.2,er*.55,NVINK,0);nvLine([[x-er*1.6,ey-er*.2],[x+er*1.6,ey-er*.2]],2.2)}
    else{const w=eye==='wide'||eye==='up'?1.5:1;nvEll(x+cl(p.look,-1,1)*er*.5,ey,er*1.05*w*.95,er*1.35*w,'#fffdf6',1.4);nvEll(x+cl(p.look,-1,1)*er*.9,ey+er*.1,er*.78*w,er*.95*w,'#241510',0);nvEll(x+cl(p.look,-1,1)*er*.6,ey-er*.4,er*.22,er*.22,'#fff',0)}
    const by=ey-er*(F.brow==='up'?3.6:3),sl=(F.brow==='angry'?1:F.brow==='sad'?-1:0)*er*1.1;
    nvLine([[x-sd*er*2.2,by+sl*sd*0+(sl>0?er*.7:-er*(sl<0?.3:0))],[x,by-er*.5],[x+sd*er*2.2,by-sl+er*.2]],S.kind==='d'?4.6:3.6,S.hair)}
  /* mũi, miệng */
  nvLine([[lk*1.2-R*.05,R*.38],[lk*1.2+R*.02,R*.46,lk*1.2+R*.1,R*.46,lk*1.2+R*.12,R*.4]],2,S.shade);
  const mx=lk*1.3,my=R*.66,mw=R*.2,lv=p.mouth,m=lv===null||lv===undefined?F.mouth:'';
  if(lv!==null&&lv!==undefined&&lv>.12){const h=R*(.08+.3*lv);nvPoly([[mx-mw,my],[mx-mw*.4,my-R*.03,mx+mw*.4,my-R*.03,mx+mw,my],[mx+mw*.8,my+h*1.2,mx-mw*.8,my+h*1.2,mx-mw,my]],'#7d2a22',2);nvEll(mx,my+h*.85,mw*.45,h*.28,'#d9786d',0)}
  else if(m==='grin'||m==='big'||p.happy){nvPoly([[mx-mw*1.1,my-R*.03],[mx-mw*.4,my+R*.06,mx+mw*.4,my+R*.06,mx+mw*1.1,my-R*.03],[mx+mw*.8,my+R*.3,mx-mw*.8,my+R*.3,mx-mw*1.1,my-R*.03]],'#7d2a22',2)}
  else if(m==='frown'||m==='wavy'||m==='pout')nvLine([[mx-mw*.8,my+R*.08],[mx-mw*.3,my-R*.04,mx+mw*.3,my-R*.04,mx+mw*.8,my+R*.08]],2.6,'#7d2a22');
  else if(m==='o'||m==='O')nvEll(mx,my+R*.05,mw*.4,mw*.5,'#7d2a22',1.6);
  else nvLine([[mx-mw*.8,my],[mx-mw*.3,my+R*.06,mx+mw*.3,my+R*.06,mx+mw*.8,my]],2.6,'#7d2a22');
  if(S.glasses)for(const sd of [-1,1]){c.beginPath();c.ellipse(lk+sd*gx,ey,er*3.4,er*3,0,0,2*PI);c.strokeStyle='#2c2c33';c.lineWidth=2.4;c.stroke()}
  if(S.glasses)nvLine([[lk-gx+er*3.4,ey],[lk+gx-er*3.4,ey]],2.4,'#2c2c33');
}
function filmPerson(who,x,gy,p,scale){
  const S=NV[who];S.kind=who;const t=p.t||0,k=who==='b'?1.3:1,walk=p.walk||0;
  JI=who.charCodeAt(0)*977+5;
  c.save();c.translate(x,gy);ell(0,2,S.hip*1.9*scale,9*scale,'#000',0,.16);c.scale(scale,scale);c.translate(0,-(p.dy||0));
  const bob=abs(sin(p.ph))*6*walk;c.translate(0,-bob);
  const H=S.H,legL=H*S.leg,hipY=-legL,torL=H*S.torso,shY=hipY-torL,breath=sin(t*2.2)*1.3,tilt=(p.lean||0)+(walk?0:sin(t*.7+(who==='m'?0:2))*.012-.014*(who==='d'?-1:1));
  const hh=H*S.head,R=hh*S.hw*.62,neckL=H*S.neck;
  /* chân */
  const legs=[-1,1].map(sd=>{const ph=sin(p.ph+(sd>0?PI:0)),lift=Math.max(0,ph)*22*walk,fx=sd*S.hip*.72+ph*16*walk+(walk?0:(sd<0?14:3)),fy=-6-lift,hx=sd*S.hip*.62;
    const kn=[hx+(fx-hx)*.5+sd*(walk?lift*.4:(sd<0?4:0)),(hipY+fy)/2-(walk?lift*.4:0)];return {sd,hx,fx,fy,kn}});
  for(const L of legs){const bare=S.shorts>0,P=[[L.hx,hipY+8],L.kn,[L.fx,L.fy]],D=[S.lw*2.1,S.lw*1.8,S.lw*1.35];
    if(bare){const cut=S.shorts;const Pt=[P[0],[P[0][0]+(P[1][0]-P[0][0])*cut*1.2,P[0][1]+(P[1][1]-P[0][1])*cut*1.2],P[1]];nvTube(P,D,S.skin,S.shade);nvTube(Pt,[D[0]*1.15,D[0]*1.1,D[1]*1.08],S.pants,S.pantsShade)}
    else nvTube(P,D,S.pants,S.pantsShade);
    nvPoly([[L.fx-S.lw*1.1,L.fy-S.lw*.5],[L.fx+S.lw*1.2,L.fy-S.lw*.4],[L.fx+S.lw*1.6,L.fy+S.lw*.5],[L.fx-S.lw*1.2,L.fy+S.lw*.6]],S.shoe,2.2)}
  c.save();c.translate(0,0);c.rotate(tilt);
  /* thân */
  const sw=S.sw,ww=S.ww+(S.belly?5:0),sy=shY+(who==='b'?10:14);
  const torso=[[-sw,sy+14],[-sw*.55,sy-6,sw*.55,sy-6,sw,sy+14],[sw*.98,sy+torL*.4],[ww,sy+torL*.62,ww+(S.belly?4:0),hipY-torL*.12,S.hip+2,hipY+10],[S.hip*.4,hipY+22,-S.hip*.4,hipY+22,-S.hip-2,hipY+10],[-ww,hipY-torL*.12,-ww-(S.belly?4:0),sy+torL*.62,-sw*.98,sy+torL*.4]];
  if(who==='b')torso[2]=[sw*.9,sy+torL*.4];
  nvPoly(torso,S.top,2.4);
  c.save();path(torso);c.closePath();c.clip();c.fillStyle=S.topShade;c.globalAlpha=.6;c.beginPath();c.moveTo(sw*.15,sy-8);c.bezierCurveTo(sw*.5,sy+torL*.3,sw*.35,sy+torL*.7,sw*.55,hipY+30);c.lineTo(sw*1.4,hipY+30);c.lineTo(sw*1.4,sy-8);c.fill();c.globalAlpha=1;c.restore();
  nvLine([[-sw*.3,sy+torL*.45],[-sw*.2,sy+torL*.6]],1.8,S.topShade);nvLine([[sw*.1,sy+torL*.3],[sw*.05,sy+torL*.44]],1.8,S.topShade);
  if(who==='d'){nvPoly([[-sw*.42,sy-5],[0,sy+18],[-sw*.1,sy+26],[-sw*.55,sy+4]],'#e8eef2',2);nvPoly([[sw*.42,sy-5],[0,sy+18],[sw*.1,sy+26],[sw*.55,sy+4]],'#e8eef2',2);nvEll(0,sy+torL*.45,2.4,2.4,'#e8eef2',1.4);nvEll(0,sy+torL*.68,2.4,2.4,'#e8eef2',1.4);nvPoly([[-ww,hipY-4],[ww,hipY-4],[ww,hipY+6],[-ww,hipY+6]],'#4a342a',2);nvEll(0,hipY+1,6,5,'#c9a24a',1.8)}
  if(who==='m'){nvPoly([[-sw*.38,sy-4],[0,sy+34],[sw*.38,sy-4]],'#f4ece2',2);nvLine([[-sw*.7,hipY-6],[sw*.7,hipY-6]],4,'#2a323b')}
  /* cổ, đầu */
  const neckTop=shY-neckL-(who==='b'?4:6);
  nvPoly([[-S.aw*.9,sy-4],[-S.aw*.8,neckTop+4],[S.aw*.8,neckTop+4],[S.aw*.9,sy-4]],S.skin,2.2);
  /* tay */
  for(const [sd,a] of [[-1,p.armL],[1,p.armR]]){
    const a1=a[0]*PI/180,a2=a[1]*PI/180,Sh=[sd*(sw-5),sy+16+(sd>0?-2:2)],[L1,L2]=S.arm,E=[Sh[0]+sd*sin(a1)*L1,Sh[1]+cos(a1)*L1],Hn=[E[0]+sd*sin(a2)*L2,E[1]+cos(a2)*L2];
    const AP=[Sh,E,Hn],AD=[S.aw*1.9,S.aw*1.6,S.aw*1.2];
    nvTube(AP,AD,S.skin,S.shade);
    if(S.sleeve){const Em=[E[0]+(Hn[0]-E[0])*(who==='m'?.55:.7),E[1]+(Hn[1]-E[1])*(who==='m'?.55:.7)];nvTube([Sh,E,Em],[S.aw*2.2,S.aw*1.95,S.aw*1.75],S.top,S.topShade)}
    else nvTube([Sh,[Sh[0]+(E[0]-Sh[0])*.14,Sh[1]+(E[1]-Sh[1])*.14]],[S.aw*1.9,S.aw*1.8],S.top);
    nvHand(E,Hn,S.aw*.95,sd,S.skin,S.shade);
    if(p.paper&&sd===1)paper(Hn[0]+4,Hn[1]-30);
    if(p.act==='phone'&&sd===1)rr(Hn[0]-9,Hn[1]-24,18,36,5,'#33333a');
    if(p.act==='eat'&&sd===-1){path([[Hn[0]-22,Hn[1]-10],[Hn[0]-18,Hn[1]+16,Hn[0]+18,Hn[1]+16,Hn[0]+22,Hn[1]-10]]);c.closePath();fill('#fff');ell(Hn[0],Hn[1]-11,21,7,'#fffbe8',2.5)}
  }
  /* đầu */
  c.save();c.translate(0,neckTop-R*.95+breath*.4);c.rotate((p.tilt||0)+sin(t*.9)*.015);
  const lk=(p.turn||0)*R*.25,F=FACE[p.face]||{eye:'',brow:'',mouth:'',x:[]};
  nvHead(S,who,p,R,lk,F);c.restore();
  c.restore();c.restore();
}
const _personOld=person;
person=function(who,x,gy,p,sc){if(NV[who]&&!window.NV_OFF){PERS++;try{filmPerson(who,x,gy,idleLife(who,x,p),sc)}finally{PERS--}}else _personOld(who,x,gy,p,sc)};
