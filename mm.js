/* mm.js - kieu hinh "Hai Thang Bon Chan" (tap_1.mp4): cho Mo (vang, tai cup), cho Mun (den, tai nhon),
   ong chu, ba chu, be, bac Tu. Ve phang, vien manh, khoi tron, chan hinh vien thuoc.
   Ve theo CUNG trang thai voi web (goc tay, di, chay, nhay, ngoi, ngu, noi...), nen moi dong tac cua web deu chay.
   Bat/tat: window.MM_ON (localStorage 'phim-kieu' = 'cu' thi dung kieu cu). */
const MMINK='#2a1b14';
function mmLimb(P,w,col){c.save();c.lineCap='round';c.lineJoin='round';
  for(const [cc,ww] of [[MMINK,w+5],[col,w]]){c.strokeStyle=cc;c.lineWidth=ww;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}c.restore()}
function mmEll(x,y,rx,ry,col,lw,rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.beginPath();c.ellipse(0,0,Math.max(rx,.1),Math.max(ry,.1),0,0,7);
  if(col){c.fillStyle=col;c.fill()}if(lw){c.strokeStyle=MMINK;c.lineWidth=lw;c.stroke()}c.restore()}
function mmPoly(pts,col,lw){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();
  if(col){c.fillStyle=col;c.fill()}if(lw){c.strokeStyle=MMINK;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function mmLine(pts,w,col){c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=col||MMINK;c.lineWidth=w;c.beginPath();
  pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.restore()}
function mmShadow(x,gy,rx,k){c.save();c.fillStyle='rgba(70,35,20,'+(.26*(k||1))+')';c.beginPath();c.ellipse(x,gy+4,rx,rx*.14,0,0,7);c.fill();c.restore()}
const mmCl=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ================= CHO ================= */
function mmExpr(d){
  const m=d.mood||'idle',f=d.feel||'';
  if(d.sleep||m==='sleep')return 'sleep';
  if(m==='angry'||f==='cau')return 'angry';
  if(m==='surprise'||f==='so')return 'surprise';
  if(m==='sad'||f==='buon'||f==='doi')return 'sad';
  if(m==='yawn')return 'yawn';
  if(m==='lick')return 'lick';
  if(m==='think'||m==='doubt')return 'think';
  if(m==='wink')return 'wink';
  if(d.happy||m==='cheer'||m==='play'||m==='spin'||m==='hop'||m==='around')return 'happy';
  return 'norm';
}
function mmDogSide(who,x,gy,d,sc){
  d=d||{};sc=sc||1;const mun=who==='mun',t=d.t||0,dir=d.dir||1,run=d.run||0,ph=d.ph||0,ex=mmExpr(d);
  const sleep=ex==='sleep',sit=mmCl(d.sit||0,0,1),bow=mmCl((d.bow||0)+(d.mood==='stretch'?.9:0),0,1),rot=d.rot||0;
  const body=mun?'#2c2a35':'#e9a63b',belly=mun?'#54515f':'#f8d68c',farc=mun?'#1d1c25':'#cb8d2a';
  const bob=run?Math.abs(Math.sin(ph))*6*run:Math.sin(t*2.2)*1.4,breath=Math.sin(t*2.4)*1.6,S0=mun?.93:1;
  c.save();c.translate(x,gy);c.scale(dir*sc*S0,sc*S0);
  mmShadow(0,0,mun?118:128,1-mmCl((d.dy||0)/90,0,.8));
  c.translate(0,-(d.dy||0));
  if(rot)c.rotate(rot*.9);
  const BY=-(mun?116:100),by=BY+(sleep?0:bob),hip=-54,sh=mun?54:48;
  if(sleep){
    mmLimb([[-86,-30],[-118,-34],[-122,-8],[-96,-6]],mun?12:15,body);
    mmEll(0,-42+breath*.5,mun?96:90,mun?30:40,body,3);mmEll(8,-30,mun?66:62,mun?14:22,belly,0);
    mmEll(56,-14,mun?18:22,10,farc,2.4);mmEll(82,-12,mun?18:22,10,body,2.4);
    const hx=mun?100:92,hy=-44;
    mmDogHead(who,hx,hy,d,'sleep',0);
    for(let i=0;i<3;i++){const k=((t*.5+i*.33)%1);text('z',hx+30+k*40,hy-60-k*80,22+i*6,'rgba(70,90,150,'+(1-k)+')')}
    c.restore();return}
  const legSwing=k=>run?Math.sin(ph+k*Math.PI)*26*run:0,lift=k=>run?Math.max(0,Math.sin(ph+k*Math.PI))*14*run:0;
  const lw=mun?17:24,top=by+16;
  const pawc=mun?'#3a3845':'#f3c872';
  const lg=(lx,k,col,front,far)=>{const a=legSwing(k),l=lift(k);
    if(sit&&!front){mmEll(lx+10,-14,mun?30:34,mun?18:22,col,2.6);mmEll(lx+38,-6,mun?24:28,9,col,2.4);return}
    const fx=lx+a,fy=-9-l,kx=lx+a*.5+(front?1:-1)*(run?6+l*.9:2),ky=(top+fy)/2;
    mmLimb([[lx+a*.2,top],[kx,ky],[fx,fy]],lw,col);
    mmEll(fx+(front?3:2),fy+2,lw*.66,lw*.42,pawc,2.4)};
  lg(hip+6,0.5,farc,false);lg(sh+10,1,farc,true);
  const wag=d.tail||0,tx=-84,ty=by-2;
  mmLimb([[tx,ty],[tx-14+wag*14,ty-24-wag*4],[tx-20+wag*26,ty-(mun?60:44)]],mun?12:15,body);
  c.save();
  if(sit){c.translate(-50,0);c.rotate(-.3*sit);c.translate(50,0);c.translate(0,26*sit)}
  if(bow){c.translate(-40,0);c.rotate(bow*.3);c.translate(40,0)}
  mmEll(0,by+breath*.3,mun?96:88,mun?40:62,body,3);mmEll(6,by+(mun?10:16),mun?66:62,mun?22:36,belly,0);
  if(d.mood==='angry')for(let i=0;i<7;i++){const sx=-70+i*22;mmPoly([[sx-9,by-(mun?36:56)],[sx+1,by-(mun?58:76)],[sx+11,by-(mun?36:56)]],body,2.4)}
  const hx=mun?90:78,hy=by-(mun?52:60)-(sit?8*sit:0);
  mmCollar(who,hx,hy);
  const tilt=(d.tilt||0)+(d.mood==='ask'?.24:0)+(ex==='think'?-.1:0)+(ex==='sad'?.12:0);
  const lickK=ex==='lick'?(.5+.5*Math.sin(t*7)):0;
  c.save();c.translate(hx,hy);c.rotate(tilt+lickK*.18+(ex==='yawn'?-.18:0));c.translate(-hx,-hy);
  mmDogHead(who,hx,hy+lickK*10,d,ex,1);
  c.restore();
  c.restore();
  lg(hip+30,0,body,false);
  if(sit)lg(sh+6,.5,body,true);else lg(sh-12,.5,body,true);
  c.restore();
}
function mmCollar(who,hx,hy){
  if(who==='mun'){mmPoly([[hx-34,hy+36],[hx+8,hy+44],[hx+10,hy+70],[hx-34,hy+60]],'#8a5a3a',2.4);mmEll(hx-4,hy+58,9,9,'#e8c14a',2)}
  else{mmPoly([[hx-38,hy+38],[hx+10,hy+44],[hx+4,hy+66],[hx-30,hy+58]],'#d93a34',2.4);mmEll(hx-8,hy+62,9,9,'#e8c14a',2)}
}
function mmDogHead(who,hx,hy,d,ex){
  const mun=who==='mun',t=d.t||0,body=mun?'#2c2a35':'#e9a63b',earc=mun?'#2c2a35':'#c98a2c',belly=mun?'#6a6775':'#f8d68c';
  const m=mmCl((d.mouth||0)+(ex==='yawn'?.9:0),0,1),blink=!!d.blink&&ex!=='sleep';
  if(mun){
    const pk=ex==='angry'?[[-14,-38,-14],[22,-40,6]]:ex==='sad'?[[-16,-26,-18],[22,-26,10]]:[[-16,-34,-6],[22,-36,10]];
    for(const e of pk){mmPoly([[hx+e[0]-16,hy-20],[hx+e[0]+e[2],hy+e[1]-52],[hx+e[0]+22,hy-16]],body,2.8);mmPoly([[hx+e[0]-4,hy-22],[hx+e[0]+e[2]*.8,hy+e[1]-16],[hx+e[0]+10,hy-18]],'#a8738f',0)}
    mmEll(hx,hy,52,50,body,3);
    if(m>.15){const g=m*16;mmPoly([[hx+14,hy+26],[hx+66,hy+22],[hx+60,hy+30+g],[hx+20,hy+36+g]],'#7a2a30',2.4);mmEll(hx+36,hy+30+g*.7,12,5+g*.3,'#d34a52',0);mmEll(hx+34,hy+22+g,36,18,belly,3)}
    mmEll(hx+34,hy+14,40,26,belly,3);
    mmEll(hx+68,hy+4,13,10,'#111',2);
    if(m<=.15){mmLine([[hx+28,hy+24],[hx+46,hy+24],[hx+66,hy+18]],2.6);if(d.happy||ex==='lick'||ex==='happy')mmEll(hx+42,hy+32,8,10,'#e0505a',1.8)}
    mmDogEyes(who,hx,hy,ex,blink,d);
  }else{
    mmEll(hx,hy,56,52,body,3);
    mmEll(hx+32,hy+22,40,28,belly,3);
    mmEll(hx+68,hy+14,9,7,MMINK,0);
    mmEll(hx-24,hy+22,14,11,'rgba(235,110,110,.65)',0);
    if(m>.15){const g=m*16;mmEll(hx+36,hy+40+g*.4,17,6+g*.45,'#c93a44',2);mmEll(hx+34,hy+44+g*.8,10,g*.35,'#ef7a80',0)}
    else{mmLine([[hx+14,hy+36],[hx+34,hy+40],[hx+62,hy+32]],2.6);if(d.happy||ex==='happy'||ex==='lick')mmEll(hx+36,hy+50,9,12+(ex==='lick'?6:0),'#e0505a',1.8)}
    mmDogEyes(who,hx,hy,ex,blink,d);
    const fl=Math.sin(t*5)*((d.run||0)*.12+.03)+(ex==='sad'?.25:0);
    mmEll(hx-58,hy+4,19,40,earc,3,.1+fl);mmEll(hx+58,hy+2,19,40,earc,3,-.1-fl);
  }
  if(d.paper){c.save();c.translate(hx+70,hy+34);c.rotate(-.25);mmPoly([[-4,-24],[34,-26],[36,18],[-2,20]],'#fff',2.2);for(const y of [-14,-4,6])mmLine([[4,y],[28,y]],1.6,'#8fa5c8');c.restore()}
}
function mmDogEyes(who,hx,hy,ex,blink,d){
  const mun=who==='mun',pts=mun?[-8,30]:[-16,20],ey=mun?-6:-14,r=mun?[13,9]:[17,17];
  const look=ex==='think'?[-3,-6]:ex==='sad'?[0,5]:[mun?4:3,mun?2:1];
  pts.forEach((p,i)=>{const x=hx+p,y=hy+ey;
    if(ex==='sleep'||ex==='yawn'||(blink&&ex!=='surprise')){mmLine([[x-r[0]*.7,y],[x,y+(ex==='yawn'?-3:3)],[x+r[0]*.7,y]],3);return}
    if(ex==='wink'&&i===1){mmLine([[x-r[0]*.7,y+3],[x,y-3],[x+r[0]*.7,y+3]],3.2);return}
    if(ex==='happy'&&mun){mmLine([[x-r[0]*.7,y+4],[x,y-4],[x+r[0]*.7,y+4]],3.4);return}
    const big=ex==='surprise'?1.25:1;
    mmEll(x,y,r[0]*big,r[1]*big,'#fff',2.2);
    mmEll(x+look[0]*big,y+look[1]*big,mun?5:8.5,mun?5:8.5,'#1a1210',0);
    if(!mun)mmEll(x+look[0]+2.5,y+look[1]-3,2.6,2.6,'#fff',0);
    if(mun){
      const lid=ex==='surprise'?-1:ex==='angry'?1.5:ex==='happy'?.2:ex==='sad'?.9:1;
      if(lid>0)mmPoly([[x-r[0]-3,y-r[1]-3-(i?2:0)],[x+r[0]+3,y-r[1]-3-(i?-3:1)+lid*(i?6:2)],[x+r[0]+3,y-3+lid*(i?3:-1)],[x-r[0]-3,y-r[1]*.2+(i?-1:3)]],'#2c2a35',2);
    }else if(ex==='sad'||ex==='angry'||ex==='think'){
      const sl=ex==='angry'?1:-1;mmLine([[x-r[0]*.9,y-r[1]-8-sl*5],[x+r[0]*.9,y-r[1]-8+sl*5]],3)}
  });
}
/* nhin thang / tu sau */
function mmDogFront(who,x,gy,d,sc,back){
  d=d||{};sc=sc||1;const mun=who==='mun',t=d.t||0,ex=mmExpr(d),wk=d.walk||0,blink=!!d.blink;
  const body=mun?'#2c2a35':'#e9a63b',belly=mun?'#54515f':'#f8d68c',earc=mun?'#2c2a35':'#c98a2c';
  c.save();c.translate(x,gy);c.scale(sc*(mun?.93:1),sc*(mun?.93:1));mmShadow(0,0,96);c.translate(0,-(d.dy||0)-Math.abs(Math.sin(t*9))*5*wk);
  const sw=Math.sin(d.ph||t*9)*14*wk,wag=Math.sin(t*(d.happy?14:4))*(d.tail||.3)*30;
  if(back)mmLimb([[0,-96],[wag*.5,-130],[wag,-(mun?170:156)]],mun?13:16,body);
  for(const s of [-1,1])mmLimb([[s*(mun?36:42),-70],[s*(mun?38:46)+(s>0?sw:-sw)*.3,-10]],mun?20:25,body);
  mmEll(0,-96,mun?60:72,mun?60:62,body,3);
  if(!back)mmEll(0,-84,mun?34:44,mun?42:44,belly,0);
  if(!back)for(const s of [-1,1])mmLimb([[s*(mun?30:40),-100],[s*(mun?30:40)+(s>0?sw:-sw)*.4,-8]],mun?20:25,body);
  const hy=-176,tilt=(d.tilt||0)+(d.mood==='ask'?.22:0);
  c.save();c.translate(0,hy);c.rotate(tilt);
  if(mun){
    for(const s of [-1,1]){mmPoly([[s*10,-30],[s*(back?32:38),-86],[s*44,-24]],body,2.8);if(!back)mmPoly([[s*18,-30],[s*36,-70],[s*38,-28]],'#a8738f',0)}
    mmEll(0,0,50,46,body,3);
  }else{mmEll(-56,6,19,42,earc,3,.12);mmEll(56,6,19,42,earc,3,-.12);mmEll(0,0,58,52,body,3)}
  if(!back){
    if(mun){mmEll(0,22,30,24,'#6a6775',3);mmEll(0,12,13,10,'#111',2);
      for(const s of [-1,1]){const x1=s*22,y1=-8;
        if(ex==='sleep'||blink)mmLine([[x1-11,y1],[x1,y1+3],[x1+11,y1]],3);
        else{mmEll(x1,y1,12,9,'#fff',2);mmEll(x1,y1+1,5,5,'#1a1210',0);mmPoly([[x1-14,y1-12],[x1+14,y1-12],[x1+14,y1-2+(ex==='angry'?-5:3)],[x1-14,y1-3]],body,2)}}
      const m=mmCl(d.mouth||0,0,1);if(m>.15)mmEll(0,40,13,4+m*12,'#7a2a30',2);else mmLine([[-12,34],[0,38],[12,34]],2.6)}
    else{mmEll(0,20,34,26,belly,3);mmEll(0,10,10,8,MMINK,0);mmEll(-34,22,12,10,'rgba(235,110,110,.6)',0);mmEll(34,22,12,10,'rgba(235,110,110,.6)',0);
      for(const s of [-1,1]){const x1=s*20,y1=-12;
        if(ex==='sleep'||blink)mmLine([[x1-12,y1],[x1,y1+3],[x1+12,y1]],3.2);
        else{mmEll(x1,y1,16,16,'#fff',2.4);mmEll(x1,y1+1,8,8,'#1a1210',0);mmEll(x1+3,y1-3,2.6,2.6,'#fff',0)}}
      const m=mmCl(d.mouth||0,0,1);if(m>.15)mmEll(0,38,15,5+m*13,'#c93a44',2);else{mmLine([[-14,32],[0,38],[14,32]],2.6);if(d.happy)mmEll(0,44,8,11,'#e0505a',1.8)}}
    if(d.paper){mmPoly([[-26,28],[26,26],[28,70],[-24,72]],'#fff',2.2);mmLine([[-16,40],[16,40]],1.6,'#8fa5c8');mmLine([[-16,50],[16,50]],1.6,'#8fa5c8')}
  }
  c.restore();
  if(!back){const cy=hy+46;mmPoly([[-34,cy],[34,cy],[30,cy+14],[-30,cy+14]],mun?'#8a5a3a':'#d93a34',2.4);mmEll(0,cy+16,8,8,'#e8c14a',2)}
  c.restore();
}

/* ================= NGUOI ================= */
const MMH={
 ong:{H:400,R:54,skin:'#d9a37a',hair:'#b6b5ba',hk:'old',top:'#7a5a3e',topShade:'#5f4430',pants:'#2e323c',shoe:'#1f1f24',sw:60,ww:66,hip:38,arm:[78,74],aw:13,lw:17,sleeve:1,worry:1},
 tu: {H:400,R:52,skin:'#d9a066',hair:'#2a1b14',hk:'bald',top:'#f6f3ea',topShade:'#ddd8c8',pants:'#2c303a',shoe:'#1f1f24',sw:54,ww:84,hip:42,arm:[80,76],aw:14,lw:17,sleeve:0,belly:1},
 ba: {H:380,R:46,skin:'#e8bd98',hair:'#3a2418',hk:'curl',top:'#d96b7b',topShade:'#b6525f',pants:'#e8bd98',skirt:'#3b4a63',shoe:'#8a3a3a',sw:42,ww:42,hip:42,arm:[76,72],aw:9,lw:11,glasses:1,sleeve:1,teeth:1},
 be: {H:250,R:46,skin:'#e8b890',hair:'#1c120f',hk:'boy',top:'#f2c14e',topShade:'#d3a233',pants:'#4a78b8',shoe:'#d9533a',sw:36,ww:42,hip:32,arm:[62,58],aw:11,lw:14,sleeve:1}
};
function mmFaceOf(p){const F=(typeof FACE!=='undefined'&&FACE[p.face])||null;return F||{eye:'',brow:'',mouth:'',x:[]}}
function mmHuman(who,x,gy,p,sc,view){
  const S=MMH[who];if(!S)return;view=view||'front';p=p||{};sc=sc||1;
  const t=p.t||0,walk=p.walk||0,ph=p.ph||0,back=view==='back',side=view==='side',dir=p.dir||1;
  const k=sc/1.06;
  c.save();c.translate(x,gy);if(side)c.scale(dir,1);c.scale(k,k);mmShadow(0,0,S.hip*2.2);
  c.translate(0,-(p.dy||0)-Math.abs(Math.sin(ph))*6*walk);
  const H=S.H,legL=H*.36,hipY=-legL,torL=H*.30,shY=hipY-torL,R=S.R,kick=p.kick||0,lw=S.lw,skirt=!!S.skirt;
  for(const sd of [-1,1]){
    const q=Math.sin(ph+(sd>0?Math.PI:0)),lift=Math.max(0,q)*22*walk,sx=side?0:sd*S.hip*.6;
    let fx=side?q*38*walk:sd*S.hip*.78+(walk?0:sd*4),fyy=-8-lift;
    if(kick&&sd>0){fx+=kick*H*.26;fyy-=kick*H*.1}
    const kx=side?(sx+fx)/2+(lift?lift*.45:2):(sx+fx)/2+sd*(lift?4:2),ky=(hipY+fyy)/2-(lift?lift*.2:0);
    const col=skirt?S.skin:S.pants;
    mmLimb([[sx,hipY+6],[kx,ky]],lw*2.15,col);mmLimb([[kx,ky],[fx,fyy-6]],lw*1.85,col);
    mmEll(kx,ky,lw*1.0,lw*1.0,col,0);
    if(skirt)mmEll(fx,fyy-14,lw*1.0,lw*.55,S.skin,0);
    const sh=side?1:0;
    mmPoly([[fx-lw*1.05,fyy-10],[fx+lw*1.05,fyy-10],[fx+lw*1.1+(side?18:6),fyy+5],[fx-lw*1.1-(side?0:6),fyy+5]],S.shoe,2.6);
  }
  c.save();c.translate(0,hipY);c.rotate(p.lean||0);c.translate(0,-hipY);
  const sy=shY+10,sw=S.sw*(side?.62:1),ww=S.ww*(side?.7:1);
  if(skirt){mmPoly([[-sw*.95,sy],[sw*.95,sy],[sw*.8,sy+torL*.6],[-sw*.8,sy+torL*.6]],S.top,2.6);
    mmPoly([[-sw*.85,sy+torL*.55],[sw*.85,sy+torL*.55],[sw*1.5,hipY+44],[-sw*1.5,hipY+44]],S.skirt,2.6)}
  else{
    if(S.belly)mmEll(0,sy+torL*.55,ww,torL*.62,S.top,2.8);else mmPoly([[-sw,sy],[sw,sy],[ww,hipY-4],[-ww,hipY-4]],S.top,2.8);
    if(who==='be')mmPoly([[-ww,hipY-24],[ww,hipY-24],[ww+2,hipY+6],[-ww-2,hipY+6]],S.pants,2.6);
    if(who==='ong'&&!side){mmLine([[0,sy+6],[0,hipY-6]],2,S.topShade);mmEll(0,sy+torL*.35,2.6,2.6,S.topShade,0);mmEll(0,sy+torL*.6,2.6,2.6,S.topShade,0)}
  }
  const neckTop=shY-R*.5;
  mmLimb([[0,shY+8],[0,neckTop+6]],S.aw*1.8,S.skin);
  const arms=[[-1,p.armL||[13,8]],[1,p.armR||[13,8]]];
  for(const [sd,a] of arms){
    if(side&&sd<0)continue;
    const a1=a[0]*Math.PI/180,a2=a[1]*Math.PI/180,Sx=side?0:sd*(sw-4),Sy=sy+14,L1=S.arm[0],L2=S.arm[1],f=side?1:sd,sk=side?.55:1;
    const E=[Sx+f*Math.sin(a1)*L1*sk,Sy+Math.cos(a1)*L1],Hn=[E[0]+f*Math.sin(a2)*L2*sk,E[1]+Math.cos(a2)*L2];
    if(S.sleeve){const Em=[E[0]+(Hn[0]-E[0])*.4,E[1]+(Hn[1]-E[1])*.4];mmLimb([E,Hn],S.aw*1.7,S.skin);mmLimb([[Sx,Sy],E,Em],S.aw*2.1,S.top)}
    else mmLimb([[Sx,Sy],E,Hn],S.aw*2,S.skin);
    mmEll(E[0],E[1],S.aw*.95,S.aw*.95,S.sleeve?S.top:S.skin,0);mmEll(Sx,Sy,S.aw*1.05,S.aw*1.05,S.sleeve?S.top:S.skin,0);
    mmEll(Hn[0]+(Hn[0]-E[0])*.1,Hn[1]+(Hn[1]-E[1])*.12,S.aw*1.2,S.aw*1.25,S.skin,2.4);
    if(sd===1){
      if(p.paper)mmPoly([[Hn[0]-4,Hn[1]-52],[Hn[0]+40,Hn[1]-52],[Hn[0]+42,Hn[1]-6],[Hn[0]-2,Hn[1]-6]],'#fff',2.4);
      if(p.act==='phone')mmPoly([[Hn[0]-10,Hn[1]-26],[Hn[0]+10,Hn[1]-26],[Hn[0]+10,Hn[1]+10],[Hn[0]-10,Hn[1]+10]],'#33333a',2.4);
      if(p.act==='read')mmPoly([[Hn[0]-34,Hn[1]-14],[Hn[0]+6,Hn[1]-24],[Hn[0]+40,Hn[1]-14],[Hn[0]+40,Hn[1]+22],[Hn[0]+6,Hn[1]+12],[Hn[0]-34,Hn[1]+22]],'#c8483c',2.4);
    }
    if(sd===-1&&p.act==='eat')mmPoly([[Hn[0]-24,Hn[1]-8],[Hn[0]+24,Hn[1]-8],[Hn[0]+16,Hn[1]+22],[Hn[0]-16,Hn[1]+22]],'#fff',2.4);
  }
  c.save();c.translate(0,neckTop-R*.78);c.rotate(p.tilt||0);
  mmHead(who,S,p,R,view,mmFaceOf(p));
  c.restore();
  c.restore();c.restore();
}
function mmHead(who,S,p,R,view,F){
  const back=view==='back',side=view==='side',lk=mmCl(p.look||0,-1,1)*R*.22;
  if(S.hk==='curl'&&!back)mmEll(0,R*.15,R*1.2,R*1.25,S.hair,2.6);
  if(S.hk==='bald'&&!side&&!back){mmEll(-R*1.03,R*.1,R*.28,R*.5,S.hair,2.4);mmEll(R*1.03,R*.1,R*.28,R*.5,S.hair,2.4)}
  if(!back&&!side)for(const s of [-1,1])mmEll(s*R*.98,R*.1,R*.14,R*.22,S.skin,2.2);
  mmEll(0,0,R*(side?.88:.98),R*1.08,S.skin,2.8);
  if(side){mmPoly([[R*.82,-R*.05],[R*1.18,R*.28],[R*.84,R*.34]],S.skin,2.6);mmEll(-R*.12,R*.08,R*.13,R*.22,S.skin,2.2)}
  const hk=S.hk;
  if(hk==='old')mmPoly([[-R*1.02,R*.02],[-R*1.0,-R*.9],[0,-R*1.18],[R*1.0,-R*.9],[R*1.02,R*.02],[R*.7,-R*.42],[0,-R*.62],[-R*.7,-R*.42]],S.hair,2.6);
  else if(hk==='bald')mmPoly([[-R*.38,-R*1.02],[0,-R*1.08],[R*.38,-R*1.02],[R*.2,-R*.92],[-R*.2,-R*.92]],S.hair,0);
  else if(hk==='curl'){mmPoly([[-R*1.12,R*.9],[-R*1.2,-R*.6],[0,-R*1.32],[R*1.2,-R*.6],[R*1.12,R*.9],[R*.86,R*.1],[R*.3,-R*.55],[-R*.5,-R*.4],[-R*.86,R*.1]],S.hair,2.6);
    for(const s of [-1,1])mmEll(s*R*1.05,R*.95,R*.22,R*.26,S.hair,2.4)}
  else if(hk==='boy'){mmPoly([[-R*1.02,-R*.05],[-R*1.0,-R*.95],[0,-R*1.18],[R*1.0,-R*.95],[R*1.02,-R*.05],[R*.7,-R*.5],[-R*.4,-R*.55]],S.hair,2.6);
    mmPoly([[-R*.1,-R*1.12],[R*.1,-R*1.62],[R*.32,-R*1.14]],S.hair,2.4);mmPoly([[R*.2,-R*1.1],[R*.5,-R*1.5],[R*.6,-R*1.0]],S.hair,2.4)}
  if(back){mmEll(0,0,R*1.0,R*1.1,S.hair,2.8);return}
  const ey=R*.04,gx=R*.4*(side?.5:1),er=R*.095,eye=F.eye,ox=side?R*.28:lk;
  for(const sd of (side?[1]:[-1,1])){const x=ox+sd*gx;
    if(p.blink||eye==='closed')mmLine([[x-er*1.6,ey],[x,ey+er*.8],[x+er*1.6,ey]],2.8);
    else if(eye==='happy'||p.happy)mmLine([[x-er*1.6,ey+er*.7],[x,ey-er*1.2],[x+er*1.6,ey+er*.7]],3);
    else if(eye==='squeeze')mmLine([[x+sd*er*1.4,ey-er],[x-sd*er,ey],[x+sd*er*1.4,ey+er]],3);
    else if(eye==='wink'&&sd===1)mmLine([[x-er*1.6,ey+er*.7],[x,ey-er*1.2],[x+er*1.6,ey+er*.7]],3);
    else if(eye==='half'){mmEll(x,ey+er*.2,er*1.2,er*.6,MMINK,0);mmLine([[x-er*1.7,ey-er*.1],[x+er*1.7,ey-er*.1]],2.2)}
    else if(eye==='heart')mmEll(x,ey,er*1.5,er*1.4,'#e8404f',0);
    else{const w=eye==='wide'||eye==='up'?1.6:1;mmEll(x,ey,er*1.2*w,er*1.2*w,w>1?'#fff':null,w>1?1.6:0);mmEll(x+(p.look||0)*er*.7,ey,er*(w>1?.9:1.15),er*(w>1?.9:1.15),'#1a1210',0)}
    const by=ey-er*(F.brow==='up'?4.2:3.2),sl=F.brow==='angry'?1:(F.brow==='sad'||(S.worry&&!F.brow&&!p.happy))?-1:0;
    if(!(F.brow==='one'&&sd===-1))mmLine([[x-sd*er*2.2,by+(sl>0?er*.9:sl<0?-er*.6:0)],[x+sd*er*2.2,by+(sl>0?-er*.6:sl<0?er*.9:0)]],3);
  }
  if(S.glasses&&!side){for(const sd of [-1,1])mmEll(ox+sd*gx,ey,R*.28,R*.24,'rgba(255,255,255,.12)',2.6);mmLine([[ox-gx+R*.28,ey],[ox+gx-R*.28,ey]],2.4)}
  if(!side)mmLine([[ox*1.1,ey+R*.1],[ox*1.1-R*.07,R*.42],[ox*1.1+R*.08,R*.44]],2.6);
  const mx=side?R*.62:ox*1.2,my=R*.68,mw=R*.22,lv=p.mouth,m=lv===null||lv===undefined?F.mouth:'';
  if(lv!==null&&lv!==undefined&&lv>.12){const h=R*(.08+.3*lv);mmPoly([[mx-mw,my],[mx+mw,my],[mx+mw*.8,my+h*1.3],[mx-mw*.8,my+h*1.3]],'#7d2a22',2.4);
    if(S.teeth)mmPoly([[mx+mw*.2,my],[mx+mw*.55,my],[mx+mw*.45,my+h*.5]],'#fff',1.4)}
  else if(m==='grin'||m==='big'||p.happy){mmPoly([[mx-mw*1.1,my-R*.04],[mx+mw*1.1,my-R*.04],[mx+mw*.8,my+R*.3],[mx-mw*.8,my+R*.3]],'#7d2a22',2.4);if(S.teeth)mmPoly([[mx+mw*.3,my-R*.03],[mx+mw*.7,my-R*.03],[mx+mw*.6,my+R*.1]],'#fff',1.4)}
  else if(m==='frown'||m==='wavy'||m==='pout')mmLine([[mx-mw*.8,my+R*.1],[mx,my-R*.02],[mx+mw*.8,my+R*.1]],2.8,'#7d2a22');
  else if(m==='tongue'){mmLine([[mx-mw,my],[mx+mw,my]],2.8);mmEll(mx,my+R*.14,mw*.5,R*.16,'#e0505a',1.8)}
  else if(m==='smile'||m==='smirk')mmLine([[mx-mw,my-R*.02],[mx,my+R*.1],[mx+mw*(m==='smirk'?1.2:1),my-R*.02]],2.8,'#7d2a22');
  else if(m==='kiss')mmEll(mx,my+R*.04,R*.08,R*.1,'#d85a68',1.8);
  else if(S.worry)mmLine([[mx-mw,my+R*.08],[mx,my],[mx+mw,my+R*.08]],2.8,'#7d2a22');
  else mmLine([[mx-mw*.9,my],[mx,my+R*.08],[mx+mw*.9,my]],2.8,'#7d2a22');
  const xs=Array.isArray(F.x)?F.x:[];
  if(xs.includes('blush'))for(const s of [-1,1])mmEll(ox+s*R*.62,R*.4,R*.18,R*.12,'rgba(235,110,110,.55)',0);
  if(xs.includes('tears')){mmEll(ox-R*.4,R*.5,R*.07,R*.14,'#6fb7e8',0);mmEll(ox+R*.4,R*.5,R*.07,R*.14,'#6fb7e8',0)}
}

/* ================= GAN VAO WEB ================= */
window.MM_ON=(function(){try{return localStorage.getItem('phim-kieu')!=='cu'}catch(e){return true}})();
const mmSkinOf=w=>{if(!window.MM_ON)return null;try{const n=NAMES[w];if(n==='Bác Tư'||n==='Bac Tu')return 'tu';if(n==='Ông chủ')return 'ong';if(n==='Bà chủ')return 'ba'}catch(e){}if(w==='b')return 'be';if(w==='m')return 'ba';if(w==='d')return 'ong';return null};
const _mmPerson=person,_mmSide=personSide,_mmBack=personBack,_mmDog=dog,_mmCat=cat,_mmPet=petView;
person=function(who,x,gy,p,sc){const k=mmSkinOf(who);if(!k)return _mmPerson(who,x,gy,p,sc);mmHuman(k,x,gy,k==='tu'?p:idleLife(who,x,p),sc,'front')};
personSide=function(who,x,gy,p,sc){const k=mmSkinOf(who);if(!k)return _mmSide(who,x,gy,p,sc);mmHuman(k,x,gy,p,sc,'side')};
personBack=function(who,x,gy,p,sc){const k=mmSkinOf(who);if(!k)return _mmBack(who,x,gy,p,sc);mmHuman(k,x,gy,p,sc,'back')};
dog=function(x,gy,d,sc){if(!window.MM_ON)return _mmDog(x,gy,d,sc);mmDogSide('mo',x,gy,d,sc)};
cat=function(x,gy,d,sc){if(!window.MM_ON)return _mmCat(x,gy,d,sc);mmDogSide('mun',x,gy,d,sc)};
petView=function(who,x,gy,d,sc,view){if(!window.MM_ON)return _mmPet(who,x,gy,d,sc,view);mmDogFront(who==='v'?'mo':'mun',x,gy,d,sc,view==='back')};
