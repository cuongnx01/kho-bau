(()=>{
'use strict';
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),stage=$('stage'),editor=$('editor');
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rad=d=>d*Math.PI/180;
const STICKY=['#fff176','#ffd54f','#ffab91','#f48fb1','#ce93d8','#90caf9','#80deea','#a5d6a7','#e6e6e6'];
const FILLS=['transparent','#ffffff','#fff176','#ffcc80','#f48fb1','#b39ddb','#90caf9','#80cbc4','#a5d6a7','#cfd8dc','#263238'];
const LINES=['#1f2430','#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa','#757575','#ffffff'];
const FONT='"Segoe UI","Noto Sans",Arial,sans-serif';
const SHAPES={rect:['⬜','Chữ nhật'],round:['▢','Bo góc'],ellipse:['⭕','Elip'],diamond:['◇','Thoi'],triangle:['△','Tam giác'],hexagon:['⬡','Lục giác'],star:['☆','Ngôi sao'],cloud:['☁️','Đám mây'],cyl:['🛢️','Trụ']};
let boards=[],B=null,V={x:0,y:0,z:1},sel=new Set(),tool='select',curShape='rect',penColor='#1f2430',penW=4;
let pres=null,hist=[],hpos=0,clip=null,editing=null,D=null,tmp=null,hoverT=null,marquee=null,spaceDown=false,penLive=null,raf=0;
const ptrs=new Map(),imgCache=new Map();let dpr=1,W=0,H=0;
let _m=null,_mA=null,_mL=-1;function byId(id){if(_mA!==B.objs||_mL!==B.objs.length){_m=new Map(B.objs.map(o=>[o.id,o]));_mA=B.objs;_mL=B.objs.length}return _m.get(id)}
let lpShown=0,lod=false,penHL=false,touchMode=false,lastTap=null,lpT=0,lpX=0,lpY=0,snapOn=localStorage.getItem('kb-bt-snap')==='1';

/* ---------- hình học ---------- */
function resize(){const r=stage.getBoundingClientRect();dpr=window.devicePixelRatio||1;W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);redraw()}
new ResizeObserver(resize).observe(stage);
const toWorld=(cx,cy)=>{const r=cv.getBoundingClientRect();return{x:(cx-r.left-V.x)/V.z,y:(cy-r.top-V.y)/V.z}};
const toScreen=(x,y)=>({x:x*V.z+V.x,y:y*V.z+V.y});
const cen=o=>({x:o.x+o.w/2,y:o.y+o.h/2});
function rot(p,c,a){const s=Math.sin(a),k=Math.cos(a),dx=p.x-c.x,dy=p.y-c.y;return{x:c.x+dx*k-dy*s,y:c.y+dx*s+dy*k}}
function corners(o){const c=cen(o),a=rad(o.rot||0);return[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.h],[o.x,o.y+o.h]].map(p=>rot({x:p[0],y:p[1]},c,a))}
function edgePoint(t,p){const c=cen(t),dx=p.x-c.x,dy=p.y-c.y;if(!dx&&!dy)return c;const a=-rad(t.rot||0),lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);let k;
 if(t.t==='shape'&&(t.shape==='ellipse'||t.shape==='cloud'))k=1/Math.sqrt((lx/(t.w/2))**2+(ly/(t.h/2))**2);else k=Math.min(lx?(t.w/2)/Math.abs(lx):1e9,ly?(t.h/2)/Math.abs(ly):1e9);
 const q=rot({x:c.x+lx*k,y:c.y+ly*k},c,-a);const L=Math.hypot(q.x-c.x,q.y-c.y)||1;return{x:q.x+(q.x-c.x)/L*3,y:q.y+(q.y-c.y)/L*3}}
function arrowEnds(o){const ea=o.a,eb=o.b,ta=ea.id&&byId(ea.id),tb=eb.id&&byId(eb.id);let A,Bp;
 const pa=ta?cen(ta):{x:ea.x,y:ea.y},pb=tb?cen(tb):{x:eb.x,y:eb.y};
 A=ta?edgePoint(ta,tb?pb:{x:eb.x,y:eb.y}):{x:ea.x,y:ea.y};Bp=tb?edgePoint(tb,ta?pa:{x:ea.x,y:ea.y}):{x:eb.x,y:eb.y};return[A,Bp]}
function elbowPts(o,A,Bp){const dx=Bp.x-A.x,dy=Bp.y-A.y,hor=Math.abs(dx)>=Math.abs(dy);const obs=B.objs.filter(x=>x.t!=='arrow'&&x.t!=='frame'&&x.t!=='pen'&&x.id!==o.a.id&&x.id!==o.b.id).map(bbox);
 const mk=c=>hor?[A,{x:c,y:A.y},{x:c,y:Bp.y},Bp]:[A,{x:A.x,y:c},{x:Bp.x,y:c},Bp],mid=hor?A.x+dx/2:A.y+dy/2;
 const bad=pts=>{for(let i=0;i<3;i++){const p=pts[i],q=pts[i+1],x0=Math.min(p.x,q.x),x1=Math.max(p.x,q.x),y0=Math.min(p.y,q.y),y1=Math.max(p.y,q.y);for(const b of obs)if(x1>b.x-4&&x0<b.x+b.w+4&&y1>b.y-4&&y0<b.y+b.h+4)return true}return false};
 const best=mk(mid);if(!obs.length||!bad(best))return best;const cand=[];for(const b of obs){if(hor)cand.push(b.x-16,b.x+b.w+16);else cand.push(b.y-16,b.y+b.h+16)}
 cand.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));for(const c of cand){const p=mk(c);if(!bad(p))return p}
 const sg=hor?Math.sign(dx)||1:Math.sign(dy)||1,off=22,cross=[];for(const b of obs){if(hor)cross.push(b.y-16,b.y+b.h+16);else cross.push(b.x-16,b.x+b.w+16)}cross.push(hor?A.y-90:A.x-90,hor?A.y+90:A.x+90);const cm=hor?(A.y+Bp.y)/2:(A.x+Bp.x)/2;cross.sort((a,b)=>Math.abs(a-cm)-Math.abs(b-cm));
 for(const c of cross){const p=hor?[A,{x:A.x+sg*off,y:A.y},{x:A.x+sg*off,y:c},{x:Bp.x-sg*off,y:c},{x:Bp.x-sg*off,y:Bp.y},Bp]:[A,{x:A.x,y:A.y+sg*off},{x:c,y:A.y+sg*off},{x:c,y:Bp.y-sg*off},{x:Bp.x,y:Bp.y-sg*off},Bp];let ok=true;for(let i=0;i<p.length-1&&ok;i++){const a=p[i],q=p[i+1],x0=Math.min(a.x,q.x),x1=Math.max(a.x,q.x),y0=Math.min(a.y,q.y),y1=Math.max(a.y,q.y);for(const b of obs)if(x1>b.x-4&&x0<b.x+b.w+4&&y1>b.y-4&&y0<b.y+b.h+4){ok=false;break}}if(ok)return p}
 return best}
function arrowPts(o){const [A,Bp]=arrowEnds(o),dx=Bp.x-A.x,dy=Bp.y-A.y,k=o.kind||'straight';
 if(k==='elbow')return elbowPts(o,A,Bp);
 if(k==='curve'){const h=Math.abs(dx)>=Math.abs(dy),c1=h?{x:A.x+dx/2,y:A.y}:{x:A.x,y:A.y+dy/2},c2=h?{x:Bp.x-dx/2,y:Bp.y}:{x:Bp.x,y:Bp.y-dy/2},out=[];
  for(let i=0;i<=28;i++){const t=i/28,u=1-t;out.push({x:u*u*u*A.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*Bp.x,y:u*u*u*A.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*Bp.y})}return out}
 return[A,Bp]}
function bbox(o){let pts;if(o.t==='arrow')pts=arrowPts(o);else pts=corners(o);const xs=pts.map(p=>Array.isArray(p)?p[0]:p.x),ys=pts.map(p=>Array.isArray(p)?p[1]:p.y);
 const x0=Math.min(...xs),y0=Math.min(...ys);return{x:x0,y:y0,w:Math.max(...xs)-x0,h:Math.max(...ys)-y0}}
function segDist(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;let t=l?((p.x-a.x)*dx+(p.y-a.y)*dy)/l:0;t=clamp(t,0,1);return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
function hit(o,p){const tol=8/V.z;
 if(o.t==='arrow'){const pts=arrowPts(o);for(let i=0;i<pts.length-1;i++)if(segDist(p,pts[i],pts[i+1])<tol)return true;return false}
 const c=cen(o),q=rot(p,c,-rad(o.rot||0)),lx=q.x-o.x,ly=q.y-o.y;
 if(o.t==='frame'){const inside=lx>=0&&ly>=0&&lx<=o.w&&ly<=o.h;const title=lx>=0&&lx<=Math.max(120,o.w*.6)&&ly>=-30/V.z&&ly<0;const edge=inside&&(lx<tol||ly<tol||lx>o.w-tol||ly>o.h-tol);return title||edge}
 if(o.t==='pen'){const sx=o.w/o.ow,sy=o.h/o.oh;const pts=o.pts.map(a=>({x:a[0]*sx,y:a[1]*sy}));for(let i=0;i<pts.length-1;i++)if(segDist({x:lx,y:ly},pts[i],pts[i+1])<Math.max(tol,o.sw/2+3/V.z))return true;return pts.length===1&&Math.hypot(lx-pts[0].x,ly-pts[0].y)<tol}
 return lx>=-2&&ly>=-2&&lx<=o.w+2&&ly<=o.h+2}
function hitObj(p,opt={}){const L=B.objs;for(let i=L.length-1;i>=0;i--){const o=L[i];if(opt.skip&&opt.skip.has(o.id))continue;if(opt.connect&&(o.t==='arrow'||o.t==='pen'||o.t==='frame'))continue;if(hit(o,p))return o}return null}
const nonFrameFirst=()=>[...B.objs.filter(o=>o.t==='frame'),...B.objs.filter(o=>o.t!=='frame')];

/* ---------- vẽ ---------- */
function redraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
function wrap(g,text,maxW){const out=[];for(const para of String(text||'').split('\n')){if(!para){out.push('');continue}let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(g.measureText(t).width<=maxW||!line){if(g.measureText(t).width>maxW&&!line){let s='';for(const ch of w){if(g.measureText(s+ch).width>maxW&&s){out.push(s);s=ch}else s+=ch}line=s}else line=t}else{out.push(line);line=w;if(g.measureText(line).width>maxW){let s='';for(const ch of w){if(g.measureText(s+ch).width>maxW&&s){out.push(s);s=ch}else s+=ch}line=s}}}out.push(line)}return out}
const FF={sans:FONT,serif:'Georgia,"Times New Roman",serif',mono:'Consolas,"Courier New",monospace',hand:'"Segoe Print","Bradley Hand","Comic Sans MS",cursive'};
const fontOf=(fs,bold,it,ff)=>`${it?'italic ':''}${bold?'700 ':'400 '}${fs}px ${FF[ff]||FONT}`;
const TXT=['sticky','shape','text','card'];
const padOf=o=>(o.t==='sticky'||o.t==='card')?14:(o.shape==='ellipse'||o.shape==='diamond'||o.shape==='cloud'||o.shape==='star'||o.shape==='triangle'||o.shape==='hexagon'?o.w*.14:10);
function fsOf(o){if(o.t==='text'||o.t==='frame')return o.fs||24;if(o.auto===false)return o.fs||20;const key=o.text+'|'+o.w+'|'+o.h+'|'+(o.shape||'');if(o._fk===key)return o._fs;
 const g=ctx;g.save();let fs=44;const pad=padOf(o),mw=o.w-pad*2,mh=o.t==='card'?o.h-10-pad*2:o.h-(o.t==='sticky'?pad*2:o.h*.2);
 for(;fs>9;fs-=2){g.font=fontOf(fs,o.bold,o.it,o.ff);const n=wrap(g,o.text,mw).length;if(n*fs*1.25<=mh)break}g.restore();o._fk=key;o._fs=fs;return fs}
function shapePath(g,s,w,h){g.beginPath();
 if(s==='round'){const r=Math.min(w,h)*.18;if(g.roundRect)g.roundRect(0,0,w,h,r);else g.rect(0,0,w,h)}
 else if(s==='ellipse'){g.ellipse(w/2,h/2,w/2,h/2,0,0,7)}
 else if(s==='diamond'){g.moveTo(w/2,0);g.lineTo(w,h/2);g.lineTo(w/2,h);g.lineTo(0,h/2);g.closePath()}
 else if(s==='triangle'){g.moveTo(w/2,0);g.lineTo(w,h);g.lineTo(0,h);g.closePath()}
 else if(s==='hexagon'){g.moveTo(w*.25,0);g.lineTo(w*.75,0);g.lineTo(w,h/2);g.lineTo(w*.75,h);g.lineTo(w*.25,h);g.lineTo(0,h/2);g.closePath()}
 else if(s==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.4:1,x=w/2+Math.cos(a)*r*w/2,y=h/2+Math.sin(a)*r*h/2;i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
 else if(s==='cloud'){g.moveTo(w*.2,h*.8);g.bezierCurveTo(-w*.05,h*.8,-w*.02,h*.42,w*.22,h*.45);g.bezierCurveTo(w*.2,h*.1,w*.5,h*.05,w*.58,h*.28);g.bezierCurveTo(w*.7,h*.05,w*.98,h*.2,w*.86,h*.5);g.bezierCurveTo(w*1.06,h*.5,w*1.04,h*.85,w*.82,h*.8);g.closePath()}
 else if(s==='cyl'){const e=h*.14;g.moveTo(0,e);g.ellipse(w/2,e,w/2,e,0,Math.PI,0);g.lineTo(w,h-e);g.ellipse(w/2,h-e,w/2,e,0,0,Math.PI);g.closePath()}
 else g.rect(0,0,w,h)}
function penPath(g,pts){g.beginPath();if(pts.length<3){pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(pts.length===1)g.lineTo(pts[0][0]+.01,pts[0][1]);return}g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;g.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}const l=pts[pts.length-1];g.lineTo(l[0],l[1])}
function rdp(pts,eps){if(pts.length<3)return pts;let dm=0,idx=0;const a=pts[0],b=pts[pts.length-1];for(let i=1;i<pts.length-1;i++){const d=segDist(pts[i],a,b);if(d>dm){dm=d;idx=i}}if(dm>eps){const l=rdp(pts.slice(0,idx+1),eps),r=rdp(pts.slice(idx),eps);return l.slice(0,-1).concat(r)}return[a,b]}
function ulx(g,x,y,w,fs){g.save();g.strokeStyle=g.fillStyle;g.lineWidth=Math.max(1,fs/16);g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);g.stroke();g.restore()}
function drawText(g,o,fs){if(o._edit||!o.text||lod)return;g.font=fontOf(fs,o.bold,o.it,o.ff);g.fillStyle=o.tc||'#1f2430';g.textBaseline='top';
 if(o.t==='text'){g.textAlign='left';wrap(g,o.text,o.w).forEach((l,i)=>{g.fillText(l,0,i*fs*1.3);if(o.ul)ulx(g,0,i*fs*1.3+fs*1.08,g.measureText(l).width,fs)})}
 else{const pad=padOf(o),top=o.t==='card'?10:0,lines=wrap(g,o.text,o.w-pad*2),lh=fs*1.25,y0=top+(o.h-top-lines.length*lh)/2;g.textAlign='center';lines.forEach((l,i)=>{const y=y0+i*lh+(lh-fs)/2;g.fillText(l,o.w/2,y);if(o.ul){const tw=g.measureText(l).width;ulx(g,o.w/2-tw/2,y+fs*1.08,tw,fs)}})}}
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function paramOn(pts,p){const L=[];let tot=0;for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1].x-pts[i].x,pts[i+1].y-pts[i].y);L.push(l);tot+=l}if(!tot)return .5;let acc=0,best=1e9,bt=.5;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;let t=l2?((p.x-a.x)*dx+(p.y-a.y)*dy)/l2:0;t=clamp(t,0,1);const d=Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);if(d<best){best=d;bt=(acc+t*L[i])/tot}acc+=L[i]}return bt}
function midPoint(pts,t0){let tot=0;for(let i=0;i<pts.length-1;i++)tot+=Math.hypot(pts[i+1].x-pts[i].x,pts[i+1].y-pts[i].y);let h=tot*(t0==null?.5:t0);for(let i=0;i<pts.length-1;i++){const d=Math.hypot(pts[i+1].x-pts[i].x,pts[i+1].y-pts[i].y);if(h<=d&&d>0){const t=h/d;return{x:pts[i].x+(pts[i+1].x-pts[i].x)*t,y:pts[i].y+(pts[i+1].y-pts[i].y)*t}}h-=d}return pts[0]}
function arrowLabel(g,o,pts){const m=midPoint(pts,o.lp);g.save();g.font=fontOf(14,false);const w=g.measureText(o.label).width+14;g.fillStyle='#fff';rr(g,m.x-w/2,m.y-12,w,24,6);g.fill();g.fillStyle=o.color||'#1f2430';g.textAlign='center';g.textBaseline='middle';g.fillText(o.label,m.x,m.y+1);g.restore()}
function mkTable(r,c){return{t:'table',cw:Array(c).fill(130),rh:Array(r).fill(44),w:130*c,h:44*r,cells:Array.from({length:r},()=>Array(c).fill('')),head:'#e8eefc'}}
function tableFit(o){ctx.save();for(let r=0;r<o.rh.length;r++){let need=44;for(let c=0;c<o.cw.length;c++){ctx.font=fontOf(16,r===0);const n=wrap(ctx,o.cells[r][c]||'',o.cw[c]-14).length;need=Math.max(need,n*20+12)}o.rh[r]=Math.max(o.rh[r],need)}ctx.restore();o.w=o.cw.reduce((a,b)=>a+b,0);o.h=o.rh.reduce((a,b)=>a+b,0)}
function cellAt(o,p){if(!p)return{r:0,c:0};const q=rot(p,cen(o),-rad(o.rot||0)),lx=q.x-o.x,ly=q.y-o.y;let c=0,x=0;while(c<o.cw.length-1&&lx>x+o.cw[c]){x+=o.cw[c];c++}let r=0,y=0;while(r<o.rh.length-1&&ly>y+o.rh[r]){y+=o.rh[r];r++}return{r,c}}
const hostOf=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}};
const normUrl=u=>/^https?:\/\//i.test(u.trim())?u.trim():'https://'+u.trim();
function drawObj(g,o){
 if(o.t==='arrow'){drawArrow(g,o);return}
 g.save();const c=cen(o);g.translate(c.x,c.y);g.rotate(rad(o.rot||0));g.translate(-o.w/2,-o.h/2);
 if(o.t==='sticky'){g.shadowColor='rgba(0,0,0,.2)';g.shadowBlur=9;g.shadowOffsetY=3;g.fillStyle=o.color;g.fillRect(0,0,o.w,o.h);g.shadowColor='transparent';drawText(g,o,fsOf(o))}
 else if(o.t==='shape'){shapePath(g,o.shape,o.w,o.h);if(o.fill&&o.fill!=='transparent'){g.fillStyle=o.fill;g.fill()}if(o.sw>0){g.lineWidth=o.sw;g.strokeStyle=o.stroke||'#1f2430';g.lineJoin='round';if(o.dash)g.setLineDash([o.sw*3,o.sw*2]);g.stroke();g.setLineDash([])}drawText(g,o,fsOf(o))}
 else if(o.t==='text'){drawText(g,o,fsOf(o))}
 else if(o.t==='frame'){g.fillStyle=o.fill&&o.fill!=='transparent'?o.fill:'rgba(255,255,255,.55)';g.fillRect(0,0,o.w,o.h);g.lineWidth=1.5;g.strokeStyle='#b6bdcf';g.strokeRect(0,0,o.w,o.h);
  if(!o._edit){g.font=fontOf(14,true);g.fillStyle='#5b6478';g.textBaseline='bottom';g.textAlign='left';g.fillText(o.title||'Khung',0,-6)}}
 else if(o.t==='image'){const im=getImg(o.img);if(im&&im.complete&&im.naturalWidth)g.drawImage(im,0,0,o.w,o.h);else{g.fillStyle='#e6e9f2';g.fillRect(0,0,o.w,o.h)}}
 else if(o.t==='card'){g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=8;g.shadowOffsetY=2;g.fillStyle='#fff';rr(g,0,0,o.w,o.h,8);g.fill();g.shadowColor='transparent';g.save();rr(g,0,0,o.w,o.h,8);g.clip();g.fillStyle=o.color||'#90caf9';g.fillRect(0,0,o.w,10);g.restore();drawText(g,o,fsOf(o))}
 else if(o.t==='table'){const cw=o.cw,rh=o.rh;g.fillStyle='#fff';g.fillRect(0,0,o.w,o.h);g.fillStyle=o.head||'#e8eefc';g.fillRect(0,0,o.w,rh[0]);g.strokeStyle='#8a93a8';g.lineWidth=1.2;g.strokeRect(0,0,o.w,o.h);
  let x=0;for(let c=0;c<cw.length-1;c++){x+=cw[c];g.beginPath();g.moveTo(x,0);g.lineTo(x,o.h);g.stroke()}let y=0;for(let r=0;r<rh.length-1;r++){y+=rh[r];g.beginPath();g.moveTo(0,y);g.lineTo(o.w,y);g.stroke()}
  g.textBaseline='top';g.textAlign='left';g.fillStyle='#1f2430';y=0;for(let r=0;r<rh.length;r++){x=0;for(let c=0;c<cw.length;c++){const t=o.cells[r][c];if(t&&!(o._ec&&o._ec[0]===r&&o._ec[1]===c)){g.font=fontOf(16,r===0);wrap(g,t,cw[c]-14).forEach((l,i)=>g.fillText(l,x+7,y+6+i*20))}x+=cw[c]}y+=rh[r]}}
 else if(o.t==='link'){g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=8;g.shadowOffsetY=2;g.fillStyle='#fff';rr(g,0,0,o.w,o.h,10);g.fill();g.shadowColor='transparent';g.strokeStyle='#cfd6e6';g.lineWidth=1;g.stroke();g.textBaseline='middle';g.textAlign='left';g.font=fontOf(26,false);g.fillStyle='#3b6cff';g.fillText('🔗',14,o.h/2);
  const fit=(t,mw,font)=>{g.font=font;while(t.length>3&&g.measureText(t).width>mw)t=t.slice(0,-2);return t};g.fillStyle='#1f2430';g.fillText(fit(o.title||hostOf(o.url),o.w-70,fontOf(16,true)),54,o.h/2-10);g.fillStyle='#7b8499';g.fillText(fit(o.url,o.w-70,fontOf(12,false)),54,o.h/2+11)}
 else if(o.t==='pen'){const sx=o.w/o.ow,sy=o.h/o.oh;g.scale(sx,sy);g.lineWidth=o.sw/Math.max(.0001,(sx+sy)/2);g.strokeStyle=o.color;g.lineCap='round';g.lineJoin='round';if(o.hl)g.globalAlpha=.38;penPath(g,o.pts);g.stroke()}
 g.restore()}
function head(g,p,from,size){const a=Math.atan2(p.y-from.y,p.x-from.x);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-size*Math.cos(a-.42),p.y-size*Math.sin(a-.42));g.lineTo(p.x-size*Math.cos(a+.42),p.y-size*Math.sin(a+.42));g.closePath();g.fill()}
function drawArrow(g,o){const pts=arrowPts(o);if(pts.length<2)return;g.save();g.strokeStyle=o.color||'#1f2430';g.fillStyle=o.color||'#1f2430';g.lineWidth=o.sw||2;g.lineJoin='round';g.lineCap='round';if(o.dash)g.setLineDash([(o.sw||2)*3,(o.sw||2)*2.4]);
 g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.setLineDash([]);const hs=7+(o.sw||2)*2.2,hd=o.head==null?'end':o.head;
 if(hd==='end'||hd==='both')head(g,pts[pts.length-1],pts[Math.max(0,pts.length-2)],hs);if(hd==='both')head(g,pts[0],pts[1],hs);g.restore();if(o.label&&!o._edit)arrowLabel(g,o,pts)}
function getImg(key){if(!key||!B.assets[key])return null;let im=imgCache.get(key);if(!im){im=new Image();im.onload=redraw;im.src=B.assets[key];imgCache.set(key,im)}return im}
function drawScene(g,objs,view){const fr=[],rest=[];for(const o of objs)(o.t==='frame'?fr:rest).push(o);for(const o of fr.concat(rest)){if(view){const b=bbox(o);if(b.x>view.x1||b.y>view.y1||b.x+b.w<view.x0||b.y+b.h<view.y0)continue}drawObj(g,o)}}
function grid(){const s0=24;let s=s0*V.z;let k=1;while(s<14){s*=2;k*=2}ctx.fillStyle='#c4cad8';const ox=((V.x%s)+s)%s,oy=((V.y%s)+s)%s;for(let x=ox;x<W;x+=s)for(let y=oy;y<H;y+=s)ctx.fillRect(x-.8,y-.8,1.6,1.6)}
function render(){if(!B)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#fafafc';ctx.fillRect(0,0,W,H);grid();
 ctx.save();ctx.translate(V.x,V.y);ctx.scale(V.z,V.z);lod=V.z<.12;const m=40/V.z;drawScene(ctx,B.objs,{x0:-V.x/V.z-m,y0:-V.y/V.z-m,x1:(W-V.x)/V.z+m,y1:(H-V.y)/V.z+m});lod=false;if(tmp)drawObj(ctx,tmp);
 if(penLive&&penLive.length>1){ctx.globalAlpha=penHL?.38:1;ctx.strokeStyle=penColor;ctx.lineWidth=penHL?penW*3:penW;ctx.lineCap='round';ctx.lineJoin='round';penPath(ctx,penLive.map(p=>[p.x,p.y]));ctx.stroke()}
 ctx.restore();overlay();drawMini();$('zl').textContent=Math.round(V.z*100)+'%'}
function strokePoly(pts,col,w,dash){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.setLineDash([])}
function handles(o){const c=cen(o),a=rad(o.rot||0),mk=(fx,fy)=>{const p=rot({x:o.x+o.w*fx,y:o.y+o.h*fy},c,a);return toScreen(p.x,p.y)};
 const hs=[['nw',0,0,-1,-1],['n',.5,0,0,-1],['ne',1,0,1,-1],['e',1,.5,1,0],['se',1,1,1,1],['s',.5,1,0,1],['sw',0,1,-1,1],['w',0,.5,-1,0]].map(([k,fx,fy,hx,hy])=>({k,hx,hy,...mk(fx,fy)}));
 const top=rot({x:o.x+o.w/2,y:o.y},c,a),up={x:Math.sin(a),y:-Math.cos(a)},ts=toScreen(top.x,top.y);hs.push({k:'rot',x:ts.x+up.x*38,y:ts.y+up.y*38,hx:0,hy:0});return hs}
const canDot=o=>o&&['sticky','shape','card','image','table','link','text'].includes(o.t);
function dots(o){const c=cen(o),a=rad(o.rot||0);return[[0,-1,'t'],[1,0,'r'],[0,1,'b'],[-1,0,'l']].map(([hx,hy,side])=>{const p=rot({x:c.x+hx*o.w/2,y:c.y+hy*o.h/2},c,a),s=toScreen(p.x,p.y),dx=hx*Math.cos(a)-hy*Math.sin(a),dy=hx*Math.sin(a)+hy*Math.cos(a);return{side,x:s.x+dx*16,y:s.y+dy*16}})}
function drawExtras(){
 if(D&&D.mode==='move'&&D.guides&&D.guides.length){ctx.save();ctx.strokeStyle='#ff4081';ctx.lineWidth=1;ctx.setLineDash([5,4]);for(const g of D.guides){ctx.beginPath();if(g.x!==undefined){const x=toScreen(g.x,0).x;ctx.moveTo(x,0);ctx.lineTo(x,H)}else{const y=toScreen(0,g.y).y;ctx.moveTo(0,y);ctx.lineTo(W,y)}ctx.stroke()}ctx.restore()}
 for(const o of B.objs)if(o.lock&&sel.has(o.id)&&o.t!=='arrow'){const p=corners(o)[1],s=toScreen(p.x,p.y);ctx.font='15px sans-serif';ctx.textBaseline='bottom';ctx.textAlign='left';ctx.fillStyle='#1f2430';ctx.fillText('🔒',s.x+5,s.y-3)}
 const one=sel.size===1?byId([...sel][0]):null;if(one&&canDot(one)&&!one.lock&&!one._edit&&!D){for(const d of dots(one)){ctx.fillStyle='#3b6cff';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(d.x,d.y,6,0,7);ctx.fill();ctx.stroke()}}}
function overlay(){drawExtras();
 if(hoverT){const b=hoverT;const pts=corners(b).map(p=>toScreen(p.x,p.y));strokePoly(pts,'#3b6cff',3)}
 const items=[...sel].map(byId).filter(Boolean);
 for(const o of items){if(o.t==='arrow'){const pts=arrowPts(o).map(p=>toScreen(p.x,p.y));ctx.strokeStyle='#3b6cff';ctx.lineWidth=(o.sw||2)*V.z+4;ctx.globalAlpha=.25;ctx.lineJoin='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.globalAlpha=1}
  else strokePoly(corners(o).map(p=>toScreen(p.x,p.y)),'#3b6cff',1.5)}
 if(items.length===1){const o=items[0];if(o.t==='arrow'){const [A,Bp]=arrowEnds(o);for(const p of[A,Bp]){const s=toScreen(p.x,p.y);ctx.fillStyle='#fff';ctx.strokeStyle='#3b6cff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,6,0,7);ctx.fill();ctx.stroke()}}
  else if(!o._edit&&!o.lock){const hs=handles(o),r=hs.find(h=>h.k==='rot'),n=hs.find(h=>h.k==='n');ctx.strokeStyle='#3b6cff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(r.x,r.y);ctx.stroke();
   for(const h of hs){ctx.fillStyle='#fff';ctx.strokeStyle='#3b6cff';ctx.lineWidth=1.6;ctx.beginPath();if(h.k==='rot')ctx.arc(h.x,h.y,6.5,0,7);else ctx.rect(h.x-5,h.y-5,10,10);ctx.fill();ctx.stroke()}}}
 else if(items.length>1){const bb=items.map(bbox);const x0=Math.min(...bb.map(b=>b.x)),y0=Math.min(...bb.map(b=>b.y)),x1=Math.max(...bb.map(b=>b.x+b.w)),y1=Math.max(...bb.map(b=>b.y+b.h));const a=toScreen(x0,y0),b=toScreen(x1,y1);ctx.setLineDash([6,4]);ctx.strokeStyle='#3b6cff';ctx.lineWidth=1.2;ctx.strokeRect(a.x-4,a.y-4,b.x-a.x+8,b.y-a.y+8);ctx.setLineDash([]);
  if(!items.some(o=>o.lock)){const bx=groupBox(items);if(bx){const hs=groupHandles(bx),n=hs.find(q=>q.k==='n'),r=hs.find(q=>q.k==='rot');ctx.strokeStyle='#3b6cff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(r.x,r.y);ctx.stroke();for(const q of hs){ctx.fillStyle='#fff';ctx.beginPath();if(q.k==='rot')ctx.arc(q.x,q.y,6.5,0,7);else ctx.rect(q.x-5,q.y-5,10,10);ctx.fill();ctx.stroke()}}}}
 if(marquee){const a=toScreen(marquee.x0,marquee.y0),b=toScreen(marquee.x1,marquee.y1);ctx.fillStyle='rgba(59,108,255,.1)';ctx.strokeStyle='#3b6cff';ctx.lineWidth=1;ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);ctx.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)}}

/* ---------- lịch sử, lưu ---------- */
const snap=()=>JSON.stringify(B.objs,(k,v)=>k[0]==='_'?undefined:v);
function commit(){_mL=-1;const s=snap();if(hist[hpos]===s)return;hist=hist.slice(0,hpos+1);hist.push(s);if(hist.length>120)hist.shift();hpos=hist.length-1;upUndo();scheduleSave()}
function upUndo(){$('undo').disabled=hpos<=0;$('redo').disabled=hpos>=hist.length-1}
function restore(){B.objs=JSON.parse(hist[hpos]);sel=new Set([...sel].filter(id=>byId(id)));upUndo();renderProps();scheduleSave();redraw()}
function undo(){if(editing)commitEdit();if(hpos>0){hpos--;restore()}}
function redo(){if(hpos<hist.length-1){hpos++;restore()}}
let db=null,saveT=0,memOnly=false;
function idb(){return new Promise((res,rej)=>{try{const r=indexedDB.open('kb-bang-trang',1);r.onupgradeneeded=()=>r.result.createObjectStore('boards',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
const tx=(mode,fn)=>new Promise((res,rej)=>{const t=db.transaction('boards',mode),s=t.objectStore('boards'),r=fn(s);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)});
async function dbAll(){return db?await tx('readonly',s=>s.getAll()):[]}
async function dbPut(b){if(db)await tx('readwrite',s=>s.put(JSON.parse(KC.J(b))))}
async function dbDel(id){if(db)await tx('readwrite',s=>s.delete(id))}
function scheduleSave(){dirty=true;try{bkCheck()}catch(e){}$('saved').textContent='Đang lưu…';clearTimeout(saveT);saveT=setTimeout(saveNow,500)}
/* Lưu có ghép: tab khác (hoặc tool) vừa sửa cùng bảng thì ghép từng vật lại, không đè mất của nhau. */
const KC=window.KBChung,kenh='BroadcastChannel' in window?new BroadcastChannel('kb-bang-trang'):null;let dirty=false,goc='[]',gocTen='';
const viewKey=b=>'kb-bt-v-'+b.id;
function saveView(){if(!B)return;B.view=V;try{localStorage.setItem(viewKey(B),JSON.stringify(V))}catch(e){}}
function dbGhep(id,fn){ // đọc rồi ghi trong cùng một lượt nên hai tab không chen nhau
  return new Promise((res,rej)=>{const t=db.transaction('boards','readwrite'),st=t.objectStore('boards'),q=st.get(id);let kq;q.onsuccess=()=>{try{kq=fn(q.result||null);if(kq)st.put(kq)}catch(e){t.abort();rej(e)}};t.oncomplete=()=>res(kq);t.onerror=t.onabort=()=>rej(t.error||new Error('không ghi được'))})}
async function saveNow(){if(!B)return;clearTimeout(saveT);saveView();if(!dirty)return;const b=B;dirty=false;
  const cua=JSON.parse(KC.J(b.objs)),ten=b.name,g=JSON.parse(goc),gt=gocTen,anh={...b.assets};b.updated=Date.now();
  if(!db){$('saved').textContent='Chưa lưu được (trình duyệt chặn)';dirty=true;return}
  try{
    const r=await dbGhep(b.id,c=>c?{...c,objs:KC.ghep(g,cua,c.objs),name:ten!==gt?ten:c.name,assets:{...c.assets,...anh},updated:Date.now(),rev:(c.rev||0)+1}:{id:b.id,name:ten,objs:cua,assets:anh,view:b.view,updated:Date.now(),rev:1});
    nhanBan(b,cua,r);if(kenh)kenh.postMessage({id:b.id});$('saved').textContent=dirty?'Đang lưu…':'Đã lưu ✓'+(KC.on&&KC.ok?' · chung với '+(KC.tool?'web':'tool'):'');dongBoSoon()
  }catch(e){dirty=true;$('saved').textContent='Lưu lỗi: '+(e&&e.message||e)}}
/* Đưa bản vừa ghép vào bảng đang mở: giữ phần ông đang sửa dở, cập nhật phần bên kia sửa, và để Hoàn tác không xóa mất của bên kia. */
function nhanBan(b,tu,r){Object.assign(b.assets,r.assets);b.rev=r.rev;
  if(B!==b){b.objs=r.objs;b.name=r.name;return}
  const moi=KC.J(r.objs);if(moi!==KC.J(tu)){
    const ghep=x=>KC.ghep(tu,x,r.objs);b.objs=ghep(b.objs);hist=hist.slice(Math.max(0,hpos-30)).map(h=>KC.J(ghep(JSON.parse(h))));hpos=Math.min(hpos,30);hist=hist.slice(0,hpos+1);if(hist[hpos]!==snap()){hist.push(snap());hpos++}
    _mL=-1;sel=new Set([...sel].filter(id=>byId(id)));upUndo();renderProps();redraw()}
  if(b.name===gocTen||b.name===r.name){b.name=r.name;fillBsel()}
  goc=moi;gocTen=r.name}
const ban=()=>D||editing||tmp;
let choT=0;async function docLai(id){ // tab khác hoặc tool vừa ghi bảng này
  if(!db)return;if(B&&id===B.id&&ban()){clearTimeout(choT);choT=setTimeout(()=>docLai(id),400);return}
  const r=await tx('readonly',s=>s.get(id)),i=boards.findIndex(b=>b.id===id);
  if(!r){if(i<0)return;boards.splice(i,1);if(B&&B.id===id){B=null;dirty=false;if(!boards.length){const nb=newBoard('Bảng 1');boards.push(nb);await dbPut(nb)}loadBoard(boards[0]);toast('Bảng này vừa được xóa ở chỗ khác')}else fillBsel();return}
  if(i<0){boards.push(r);fillBsel();return}
  if(B&&B.id===id)nhanBan(B,JSON.parse(goc),r);else Object.assign(boards[i],r);if(B)fillBsel()}
if(kenh)kenh.onmessage=e=>docLai(e.data.id).catch(()=>{});
function saveKhiDong(){if(!B||!db||!dirty)return;dirty=false; // đang đóng trang: ghi thẳng một lần cho kịp
  try{const t=db.transaction('boards','readwrite');t.objectStore('boards').put(JSON.parse(KC.J({...B,updated:Date.now(),rev:(B.rev||0)+1})));if(t.commit)t.commit();if(kenh)kenh.postMessage({id:B.id})}catch(e){dirty=true}}
window.addEventListener('pagehide',()=>{if(editing)commitEdit();saveView();saveKhiDong()});window.addEventListener('beforeunload',()=>{if(editing)commitEdit();saveView();saveKhiDong()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow();else dongBoSoon(50)});
const newBoard=name=>({id:uid(),name:name||'Bảng '+(boards.length+1),objs:[],assets:{},view:{x:0,y:0,z:1,set:false},updated:Date.now()});
function fillBsel(){const s=$('bsel');s.innerHTML='';[...boards].sort((a,b)=>a.name.localeCompare(b.name,'vi')).forEach(b=>{const o=document.createElement('option');o.value=b.id;o.textContent=b.name;s.appendChild(o)});s.value=B.id}
function loadBoard(b){if(B&&B!==b)saveNow();B=b;goc=KC.J(b.objs);gocTen=b.name;dirty=false;try{const v=JSON.parse(localStorage.getItem(viewKey(b))||'null');if(v)b.view=v}catch(e){}V=b.view||(b.view={x:0,y:0,z:1,set:false});if(!V.set){V.x=W/2;V.y=H/2;V.z=1;V.set=true}b.view=V;hist=[snap()];hpos=0;sel.clear();tmp=null;D=null;editing=null;editor.style.display='none';fillBsel();upUndo();renderProps();updHint();localStorage.setItem('kb-bt-last',b.id);redraw()}

/* ---------- soạn chữ ---------- */
const canText=o=>o&&(o.t==='sticky'||o.t==='shape'||o.t==='text'||o.t==='frame'||o.t==='card'||o.t==='table'||o.t==='arrow');
function startEdit(o,wp){if(!canText(o))return;if(editing)commitEdit();sel=new Set([o.id]);renderProps();
 editing={o,isNew:false,f:'text',fs:16,pad:'0'};let bx,by,bw,bh,fs,align='center',lh=1.25,rotd=o.rot||0,val,bg='transparent',color=o.tc||'#1f2430',bold=!!o.bold;
 if(o.t==='table'){const rc=cellAt(o,wp);editing.f='cell';editing.r=rc.r;editing.c=rc.c;o._ec=[rc.r,rc.c];bx=o.x+o.cw.slice(0,rc.c).reduce((a,b)=>a+b,0);by=o.y+o.rh.slice(0,rc.r).reduce((a,b)=>a+b,0);bw=o.cw[rc.c];bh=o.rh[rc.r];fs=16;align='left';lh=1.25;rotd=0;val=o.cells[rc.r][rc.c]||'';color='#1f2430';bold=rc.r===0;editing.pad='6px 7px';bg=rc.r===0?(o.head||'#e8eefc'):'#fff'}
 else if(o.t==='arrow'){editing.f='label';const m=midPoint(arrowPts(o),o.lp);bw=150;bh=26;bx=m.x-75;by=m.y-13;fs=14;rotd=0;val=o.label||'';bg='#fff';color=o.color||'#1f2430';editing.pad='2px 6px';lh=1.6}
 else if(o.t==='frame'){editing.f='title';bx=o.x;by=o.y-26;bw=o.w;bh=24;fs=14;align='left';rotd=0;val=o.title||'';bg='#fff';color='#5b6478';bold=true}
 else{bx=o.x;by=o.y;bw=o.w;bh=o.h;fs=fsOf(o);if(o.t==='text')align='left';if(o.t==='text')lh=1.3;val=o.text||''}
 editing.fs=fs;o._edit=true;
 const s=editor.style;s.display='block';s.left=(bx*V.z+V.x)+'px';s.top=(by*V.z+V.y)+'px';s.width=(bw*V.z)+'px';s.height=(bh*V.z)+'px';s.transformOrigin='50% 50%';s.transform=rotd?`rotate(${rotd}deg)`:'none';s.fontSize=(fs*V.z)+'px';s.lineHeight=lh;s.textAlign=align;s.color=color;s.fontWeight=bold?'700':'400';s.fontStyle=o.it?'italic':'normal';s.fontFamily=FF[o.ff]||FONT;s.textDecoration=o.ul?'underline':'none';s.background=bg;
 editor.value=val;layoutEditor();redraw();editor.focus();editor.select();setTimeout(()=>{if(editing&&document.activeElement!==editor){editor.focus();editor.select()}},30)}
function layoutEditor(){if(!editing)return;const o=editing.o;if(o.t==='sticky'||o.t==='shape'||o.t==='card'){const pad=padOf(o)*V.z,top=o.t==='card'?10:0;ctx.save();ctx.font=fontOf(editing.fs,o.bold,o.it,o.ff);const n=wrap(ctx,editor.value,(o.w-padOf(o)*2)).length;ctx.restore();const th=n*editing.fs*1.25*V.z;editor.style.padding=(top*V.z+Math.max(0,((o.h-top)*V.z-th)/2))+'px '+pad+'px 0'}
 else editor.style.padding=editing.pad||'0';
 if(o.t==='text'){editor.style.height=Math.max(o.h*V.z,editor.scrollHeight)+'px'}}
editor.addEventListener('input',layoutEditor);
editor.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const o=editing&&editing.o;commitEdit();if(o&&['sticky','shape','card'].includes(o.t)){sel=new Set([o.id]);addChild()}return}
 if(e.key==='Escape'){e.preventDefault();commitEdit()}if(e.key==='Enter'&&(e.ctrlKey||e.metaKey||(editing&&editing.o.t==='frame'))){e.preventDefault();commitEdit()}e.stopPropagation()});
editor.addEventListener('blur',()=>{setTimeout(()=>{if(editing&&document.activeElement!==editor)commitEdit()},0)});
function commitEdit(){if(!editing)return;const {o,f,fs,r,c}=editing;editing=null;o._edit=false;o._ec=null;const v=editor.value;editor.style.display='none';editor.style.padding='0';editor.blur();
 if(f==='cell'){o.cells[r][c]=v;tableFit(o)}else o[f]=v;
 if(o.t==='text'){ctx.save();ctx.font=fontOf(fs,o.bold,o.it,o.ff);const n=wrap(ctx,o.text,o.w).length;ctx.restore();o.h=Math.max(fs*1.3,n*fs*1.3);if(!o.text.trim()){B.objs=B.objs.filter(x=>x!==o);sel.delete(o.id)}}
 o._fk=null;commit();renderProps();redraw()}
/* ---------- đối tượng ---------- */
const defaults={sticky:()=>({t:'sticky',w:200,h:200,color:STICKY[0],text:''}),shape:()=>({t:'shape',shape:curShape,w:170,h:110,fill:'#ffffff',stroke:'#1f2430',sw:2,text:''}),text:()=>({t:'text',w:260,h:34,text:'',fs:24,tc:'#1f2430'}),frame:()=>({t:'frame',w:520,h:340,title:'Khung',fill:'transparent'})};
function add(o){o.id=o.id||uid();o.rot=o.rot||0;B.objs.push(o);return o}
function createBox(kind,x0,y0,x1,y1,drag){const o=defaults[kind]();let x=Math.min(x0,x1),y=Math.min(y0,y1),w=Math.abs(x1-x0),h=Math.abs(y1-y0);
 if(!drag){x=x0-(kind==='text'?0:o.w/2);y=y0-(kind==='text'?o.h/2:o.h/2);w=o.w;h=o.h}else{w=Math.max(w,kind==='text'?60:50);h=kind==='text'?o.h:Math.max(h,40);if(kind==='sticky'){const s=Math.max(w,h);w=h=s}}
 Object.assign(o,{x,y,w,h});add(o);sel=new Set([o.id]);commit();return o}
function removeObjs(ids){const set=new Set(ids);for(const a of B.objs){if(a.t!=='arrow')continue;for(const k of['a','b']){if(a[k].id&&set.has(a[k].id)){const [A,Bp]=arrowEnds(a);const p=k==='a'?A:Bp;a[k]={x:p.x,y:p.y}}}}B.objs=B.objs.filter(o=>!set.has(o.id))}
function delSel(){if(!sel.size)return;const ids=[...sel].filter(i=>{const o=byId(i);return o&&!o.lock});if(!ids.length)return toast('Hình đang khóa, mở khóa mới xóa được');removeObjs(ids);sel.clear();commit();renderProps();redraw()}
function expandGroups(ids){const gs=new Set(),out=new Set(ids);for(const id of ids){const o=byId(id);if(o&&o.g)gs.add(o.g)}if(gs.size)for(const o of B.objs)if(gs.has(o.g))out.add(o.id);return out}
function dupSel(){if(!sel.size)return;copySel();pasteClip(30)}
function copySel(){const items=[...sel].map(byId).filter(Boolean);if(!items.length)return;clip=JSON.parse(JSON.stringify(items,(k,v)=>k[0]==='_'?undefined:v));toast('Đã sao chép '+items.length+' thứ')}
function pasteClip(off){if(!clip||!clip.length)return;const map={},gm={};const ids=new Set(clip.map(o=>o.id));const items=JSON.parse(JSON.stringify(clip));
 for(const o of items){map[o.id]=uid();if(o.g)gm[o.g]=gm[o.g]||uid()}
 sel=new Set();for(const o of items){o.id=map[o.id];if(o.g)o.g=gm[o.g];if(o.t==='arrow'){for(const k of['a','b']){const e=o[k];if(e.id){if(ids.has(e.id))e.id=map[e.id];else{const t=byId(e.id);const p=t?cen(t):{x:0,y:0};o[k]={x:p.x,y:p.y}}}else{e.x+=off;e.y+=off}}}else{o.x+=off;o.y+=off}B.objs.push(o);sel.add(o.id)}
 clip=JSON.parse(JSON.stringify(items.map(o=>({...o,id:Object.keys(map).find(k=>map[k]===o.id)||o.id}))));commit();renderProps();redraw()}
function order(front){const items=B.objs.filter(o=>sel.has(o.id)),rest=B.objs.filter(o=>!sel.has(o.id));B.objs=front?[...rest,...items]:[...items,...rest];commit();redraw()}
function group(on){const items=[...sel].map(byId).filter(Boolean);if(on){if(items.length<2)return toast('Chọn từ 2 thứ trở lên để nhóm');const g=uid();items.forEach(o=>o.g=g)}else items.forEach(o=>delete o.g);commit();renderProps();redraw()}

/* ---------- ảnh ---------- */
function readImage(file){return new Promise(res=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{let w=im.naturalWidth,h=im.naturalHeight,url=fr.result;const big=Math.max(w,h)>1800||file.size>2.5e6;
 if(big){const k=Math.min(1,1800/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);url=c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.88);w=c.width;h=c.height}res({url,w,h})};im.onerror=()=>res(null);im.src=fr.result};fr.onerror=()=>res(null);fr.readAsDataURL(file)})}
async function addImages(files,at){let n=0;const base=at||toWorld(cv.getBoundingClientRect().left+W/2,cv.getBoundingClientRect().top+H/2);sel=new Set();
 for(const f of files){if(!/^image\//.test(f.type))continue;const r=await readImage(f);if(!r){toast('Không đọc được ảnh “'+f.name+'”');continue}const key=uid();B.assets[key]=r.url;const k=Math.min(1,420/Math.max(r.w,r.h)),w=r.w*k,h=r.h*k;
  const o=add({t:'image',img:key,x:base.x-w/2+n*30,y:base.y-h/2+n*30,w,h});sel.add(o.id);n++}
 if(n){commit();renderProps();redraw()}}

/* ---------- chuột, cảm ứng ---------- */
const cursorFor=()=>({hand:'grab',select:'default',pen:'crosshair'}[tool]||'crosshair');
function setTool(t){if(editing)commitEdit();if(t==='tpl'){togglePop('tplpop');return}if(t==='more'){togglePop('morepop');return}if(t==='shape'&&tool==='shape'){togglePop('shapepop');return}
 if(t==='image'){$('imgf').click();return}tool=t;document.querySelectorAll('#tools [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));hidePops();if(t==='shape')togglePop('shapepop');cv.style.cursor=cursorFor();updHint();if(t!=='select'&&t!=='hand'){sel.clear();renderProps()}redraw()}
function hidePops(){$('shapepop').hidden=true;$('tplpop').hidden=true;$('morepop').hidden=true}
function togglePop(id){const p=$(id),was=!p.hidden;hidePops();p.hidden=was;if(!was){const b=id==='shapepop'?$('toolshape'):document.querySelector(id==='morepop'?'[data-tool=more]':'[data-tool=tpl]');const r=b.getBoundingClientRect(),sr=stage.getBoundingClientRect();p.style.top=Math.max(4,Math.min(r.top-sr.top,sr.height-p.offsetHeight-4))+'px'}}
const HINTS={select:'Bấm để chọn, kéo để dời. Bấm đúp vào chữ để sửa. Kéo vùng trống để chọn nhiều.',hand:'Kéo để dịch bảng. Lăn chuột để phóng to, thu nhỏ.',sticky:'Bấm để đặt ghi chú, hoặc kéo để vẽ đúng cỡ.',shape:'Bấm để đặt hình, hoặc kéo để vẽ đúng cỡ.',text:'Bấm để viết chữ, hoặc kéo để chọn bề rộng.',arrow:'Kéo từ hình này sang hình khác để nối. Thả ra chỗ trống cũng được.',pen:'Kéo để vẽ tay. Chọn bút dạ quang ở thanh trên.',eraser:'Kéo lên nét vẽ tay để xóa.',frame:'Kéo để vẽ khung chứa các thứ bên trong.'};
function updHint(){$('hint').textContent=HINTS[tool]||''}
function groupBox(items){const its=items.filter(o=>o.t!=='arrow');if(!its.length)return null;const bb=its.map(bbox),x0=Math.min(...bb.map(b=>b.x)),y0=Math.min(...bb.map(b=>b.y)),x1=Math.max(...bb.map(b=>b.x+b.w)),y1=Math.max(...bb.map(b=>b.y+b.h));return{x:x0,y:y0,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)}}
function groupHandles(bx){const hs=[['nw',0,0,-1,-1],['n',.5,0,0,-1],['ne',1,0,1,-1],['e',1,.5,1,0],['se',1,1,1,1],['s',.5,1,0,1],['sw',0,1,-1,1],['w',0,.5,-1,0]].map(([k,fx,fy,hx,hy])=>{const s=toScreen(bx.x+bx.w*fx,bx.y+bx.h*fy);return{k,hx,hy,x:s.x,y:s.y}});const t=toScreen(bx.x+bx.w/2,bx.y);hs.push({k:'rot',hx:0,hy:0,x:t.x,y:t.y-38});return hs}
function pickGroup(p0){const its=[...sel].map(byId).filter(Boolean);if(its.some(o=>o.lock))return null;const bx=groupBox(its);if(!bx)return null;for(const h of groupHandles(bx))if(Math.hypot(h.x-p0.sx,h.y-p0.sy)<(h.k==='rot'?11:10)*(touchMode?1.8:1))return{multi:true,k:h.k,hx:h.hx,hy:h.hy,box:bx};return null}
function startGroup(h,w){const snap=[...sel].map(byId).filter(Boolean).map(o=>({o,x:o.x,y:o.y,w:o.w,h:o.h,rot:o.rot||0,fs:o.fs,cw:o.cw&&[...o.cw],rh:o.rh&&[...o.rh],a:o.a&&{...o.a},b:o.b&&{...o.b}}));D={mode:h.k==='rot'?'grotate':'gresize',h,box:h.box,snap,w0:w}}
function doGroup(w,shift){const {box,h,snap}=D;
 if(D.mode==='grotate'){const c={x:box.x+box.w/2,y:box.y+box.h/2};let deg=(Math.atan2(w.y-c.y,w.x-c.x)-Math.atan2(D.w0.y-c.y,D.w0.x-c.x))*180/Math.PI;if(shift)deg=Math.round(deg/15)*15;const da=rad(deg);
  for(const q of snap){const o=q.o;if(o.t==='arrow'){for(const k of['a','b'])if(!q[k].id){const p=rot({x:q[k].x,y:q[k].y},c,da);o[k].x=p.x;o[k].y=p.y}}else{const p=rot({x:q.x+q.w/2,y:q.y+q.h/2},c,da);o.x=p.x-o.w/2;o.y=p.y-o.h/2;o.rot=((q.rot+deg)%360+360)%360}}return}
 const ax=h.hx?(h.hx>0?box.x:box.x+box.w):box.x+box.w/2,ay=h.hy?(h.hy>0?box.y:box.y+box.h):box.y+box.h/2;
 let kx=h.hx?clamp(Math.abs(w.x-ax)/box.w,.05,30):1,ky=h.hy?clamp(Math.abs(w.y-ay)/box.h,.05,30):1;if(h.hx&&h.hy){kx=ky=Math.max(kx,ky)}else if(shift){kx=ky=Math.max(kx,ky)}
 for(const q of snap){const o=q.o;if(o.t==='arrow'){for(const k of['a','b'])if(!q[k].id){o[k].x=ax+(q[k].x-ax)*kx;o[k].y=ay+(q[k].y-ay)*ky}continue}
  const cx=q.x+q.w/2,cy=q.y+q.h/2,ncx=ax+(cx-ax)*kx,ncy=ay+(cy-ay)*ky;o.w=q.w*kx;o.h=q.h*ky;o.x=ncx-o.w/2;o.y=ncy-o.h/2;
  if(q.fs!=null&&(o.t==='text'||o.auto===false))o.fs=Math.max(6,q.fs*Math.min(kx,ky));if(o.t==='table'){o.cw=q.cw.map(v=>v*kx);o.rh=q.rh.map(v=>v*ky)}o._fk=null}}
function pickHandle(p0){if(sel.size>1)return pickGroup(p0);if(sel.size!==1)return null;const o=byId([...sel][0]);if(!o||o._edit||o.lock)return null;
 if(o.t==='arrow'){const [A,Bp]=arrowEnds(o);for(const [k,p] of[['a',A],['b',Bp]]){const s=toScreen(p.x,p.y);if(Math.hypot(s.x-p0.sx,s.y-p0.sy)<12*(touchMode?1.8:1))return{o,k:'end',which:k}}if(o.label){const m=midPoint(arrowPts(o),o.lp),s=toScreen(m.x,m.y);if(Math.hypot(s.x-p0.sx,s.y-p0.sy)<(touchMode?30:20))return{o,k:'label'}}return null}
 if(canDot(o))for(const d of dots(o))if(Math.hypot(d.x-p0.sx,d.y-p0.sy)<9)return{o,k:'dot',side:d.side};
 for(const h of handles(o)){if(Math.hypot(h.x-p0.sx,h.y-p0.sy)<(h.k==='rot'?11:10))return{o,k:h.k,hx:h.hx,hy:h.hy}}return null}
cv.addEventListener('pointerdown',e=>{
 if(e.button===2)return;if(pres){presGo(pres.i+(e.clientX<W*.3?-1:1));return}cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});hidePops();closeMenus();
 if(editing)commitEdit();
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];D={mode:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y),z0:V.z,c0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},v0:{x:V.x,y:V.y}};tmp=null;marquee=null;penLive=null;return}
 const r=cv.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top,w=toWorld(e.clientX,e.clientY),p0={sx,sy,x:w.x,y:w.y,cx:e.clientX,cy:e.clientY};
 if(e.button===1||spaceDown||tool==='hand'){D={mode:'pan',p0,v0:{x:V.x,y:V.y}};cv.style.cursor='grabbing';return}
 if(tool==='select'){
  const h=pickHandle(p0);
  if(h&&h.multi){startGroup(h,w);return}
  if(h){const o=h.o;if(h.k==='end'){D={mode:'aend',o,which:h.which};return}
   if(h.k==='label'){D={mode:'alabel',o};return}
   if(h.k==='dot'){tmp={t:'arrow',id:'tmp',a:{id:o.id},b:{x:w.x,y:w.y},color:'#1f2430',sw:2,kind:'straight',head:'end'};D={mode:'arrowdraw',p0,from:o,dot:true};return}
   if(h.k==='rot'){D={mode:'rotate',o,c:cen(o),orig:o.rot||0};return}
   D={mode:'resize',o,h,orig:{x:o.x,y:o.y,w:o.w,h:o.h,rot:o.rot||0},tab:o.t==='table'?{cw:[...o.cw],rh:[...o.rh]}:null};return}
  const o=hitObj(w);
  if(o){let ids=new Set([o.id]);ids=expandGroups([...ids]);if(e.shiftKey){const all=[...ids].every(i=>sel.has(i));ids.forEach(i=>all?sel.delete(i):sel.add(i));D=null;renderProps();redraw();return}
   if(!sel.has(o.id)){sel=ids}
   renderProps();startMove(p0);redraw();return}
  if(!e.shiftKey){sel.clear();renderProps()}D={mode:'marquee',p0,base:new Set(sel)};marquee={x0:w.x,y0:w.y,x1:w.x,y1:w.y};redraw();return}
 if(tool==='arrow'){const t=hitObj(w,{connect:true});const a=t?{id:t.id}:{x:w.x,y:w.y};tmp={t:'arrow',id:'tmp',a,b:{x:w.x,y:w.y},color:'#1f2430',sw:2,kind:'straight',head:'end'};D={mode:'arrowdraw',p0,from:t};return}
 if(tool==='pen'){penLive=[{x:w.x,y:w.y}];D={mode:'pen',p0};redraw();return}
 if(tool==='eraser'){D={mode:'erase',n:0};eraseAt(w);return}
 D={mode:'box',p0,kind:tool==='shape'?'shape':tool};tmp={...defaults[D.kind](),id:'tmp',rot:0,x:w.x,y:w.y,w:1,h:1,text:''};redraw()});
function startMove(p0){const movers=new Set(sel);for(const id of [...sel]){const o=byId(id);if(o&&o.t==='frame'){const c0=cen(o);for(const x of B.objs){if(x===o||x.t==='arrow'||x.t==='frame'&&sel.has(x.id))continue;const c=cen(x);if(c.x>o.x&&c.x<o.x+o.w&&c.y>o.y&&c.y<o.y+o.h)movers.add(x.id)}}}
 const orig=new Map();for(const id of movers){const o=byId(id);if(!o||o.lock)continue;orig.set(id,o.t==='arrow'?{a:{...o.a},b:{...o.b}}:{x:o.x,y:o.y})}
 if(!orig.size){D=null;if([...sel].some(i=>{const o=byId(i);return o&&o.lock}))toast('Hình đang khóa, mở khóa mới dời được');return}
 let u=null;for(const id of orig.keys()){const o=byId(id);if(o.t==='arrow')continue;const b=bbox(o);u=u?{x:Math.min(u.x,b.x),y:Math.min(u.y,b.y),x2:Math.max(u.x2,b.x+b.w),y2:Math.max(u.y2,b.y+b.h)}:{x:b.x,y:b.y,x2:b.x+b.w,y2:b.y+b.h}}
 const bb=u?{x:u.x,y:u.y,w:u.x2-u.x,h:u.y2-u.y}:null,others=B.objs.filter(x=>!orig.has(x.id)&&x.t!=='arrow'&&x.t!=='pen').map(bbox);
 D={mode:'move',p0,orig,moved:false,bb,others,guides:[]}}
window.addEventListener('pointermove',e=>{
 if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(!D){hoverCursor(e);return}
 const w=toWorld(e.clientX,e.clientY);
 if(D.mode==='pinch'&&ptrs.size>=2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),c={x:(a.x+b.x)/2,y:(a.y+b.y)/2},r=cv.getBoundingClientRect();const z=clamp(D.z0*d/D.d0,.05,5);const wx=(D.c0.x-r.left-D.v0.x)/D.z0,wy=(D.c0.y-r.top-D.v0.y)/D.z0;V.z=z;V.x=c.x-r.left-wx*z;V.y=c.y-r.top-wy*z;redraw();return}
 if(D.mode==='pan'){V.x=D.v0.x+(e.clientX-D.p0.cx);V.y=D.v0.y+(e.clientY-D.p0.cy);redraw();return}
 if(D.mode==='move'){let dx=w.x-D.p0.x,dy=w.y-D.p0.y;if(!D.moved&&Math.hypot(dx,dy)*V.z<3)return;D.moved=true;D.guides=[];
  if(D.bb&&(!e.altKey)){const th=6/V.z,b=D.bb,xs=[b.x+dx,b.x+dx+b.w/2,b.x+dx+b.w],ys=[b.y+dy,b.y+dy+b.h/2,b.y+dy+b.h];let bx=null,by=null;
   for(const q of D.others){const qx=[q.x,q.x+q.w/2,q.x+q.w],qy=[q.y,q.y+q.h/2,q.y+q.h];for(const a of xs)for(const c of qx){const d=c-a;if(Math.abs(d)<th&&(!bx||Math.abs(d)<Math.abs(bx.d)))bx={d,at:c}}for(const a of ys)for(const c of qy){const d=c-a;if(Math.abs(d)<th&&(!by||Math.abs(d)<Math.abs(by.d)))by={d,at:c}}}
   if(bx){dx+=bx.d;D.guides.push({x:bx.at})}else if(snapOn)dx=Math.round((b.x+dx)/20)*20-b.x;if(by){dy+=by.d;D.guides.push({y:by.at})}else if(snapOn)dy=Math.round((b.y+dy)/20)*20-b.y}
  for(const [id,s] of D.orig){const o=byId(id);if(!o)continue;if(o.t==='arrow'){if(!o.a.id){o.a.x=s.a.x+dx;o.a.y=s.a.y+dy}if(!o.b.id){o.b.x=s.b.x+dx;o.b.y=s.b.y+dy}}else{o.x=s.x+dx;o.y=s.y+dy}}redraw();return}
 if(D.mode==='marquee'){marquee.x1=w.x;marquee.y1=w.y;const x0=Math.min(marquee.x0,marquee.x1),x1=Math.max(marquee.x0,marquee.x1),y0=Math.min(marquee.y0,marquee.y1),y1=Math.max(marquee.y0,marquee.y1);
  const ids=new Set(D.base);for(const o of B.objs){const b=bbox(o);if(b.x>=x0&&b.y>=y0&&b.x+b.w<=x1&&b.y+b.h<=y1)ids.add(o.id)}sel=expandGroups([...ids]);redraw();return}
 if(D.mode==='box'){const o=tmp;o.x=Math.min(D.p0.x,w.x);o.y=Math.min(D.p0.y,w.y);o.w=Math.abs(w.x-D.p0.x);o.h=D.kind==='text'?34:Math.abs(w.y-D.p0.y);redraw();return}
 if(D.mode==='arrowdraw'){const t=hitObj(w,{connect:true,skip:new Set(D.from?[]:[])});hoverT=t&&!(D.from&&t.id===D.from.id)?t:null;tmp.b=hoverT?{id:hoverT.id}:{x:w.x,y:w.y};redraw();return}
 if(D.mode==='gresize'||D.mode==='grotate'){doGroup(w,e.shiftKey);redraw();return}
 if(D.mode==='alabel'){D.o.lp=paramOn(arrowPts(D.o),w);redraw();return}
 if(D.mode==='aend'){const o=D.o,other=byId(o[D.which==='a'?'b':'a'].id||''),t=hitObj(w,{connect:true});hoverT=t;o[D.which]=t?{id:t.id}:{x:w.x,y:w.y};redraw();return}
 if(D.mode==='erase'){eraseAt(w);return}
 if(D.mode==='pen'){const l=penLive[penLive.length-1];if(Math.hypot(w.x-l.x,w.y-l.y)*V.z>1.5){penLive.push({x:w.x,y:w.y});redraw()}return}
 if(D.mode==='rotate'){const c=D.c;let a=Math.atan2(w.y-c.y,w.x-c.x)*180/Math.PI+90;if(a>180)a-=360;const s=Math.round(a/15)*15;if(e.shiftKey||Math.abs(a-s)<3)a=s;D.o.rot=Math.round(a*10)/10;redraw();return}
 if(D.mode==='resize'){doResize(w,e.shiftKey);redraw();return}});
function doResize(w,shift){const {o,h,orig}=D,c0={x:orig.x+orig.w/2,y:orig.y+orig.h/2},a=rad(orig.rot);const q=rot(w,c0,-a),lx=q.x-c0.x,ly=q.y-c0.y;
 let nw=orig.w,nh=orig.h;const minW=o.t==='text'?60:20,minH=20;
 if(h.hx)nw=Math.max(minW,(lx-(-h.hx*orig.w/2))*h.hx);if(h.hy&&o.t!=='text')nh=Math.max(minH,(ly-(-h.hy*orig.h/2))*h.hy);
 const lock=(o.t==='sticky'||o.t==='image'||shift)&&h.hx&&h.hy;if(lock){const k=Math.max(nw/orig.w,nh/orig.h);nw=Math.max(minW,orig.w*k);nh=Math.max(minH,orig.h*k)}
 if(o.t==='sticky'&&(!h.hx||!h.hy)){const s=h.hx?nw:nh;nw=nh=s}
 const F={x:-h.hx*orig.w/2,y:-h.hy*orig.h/2};const C={x:F.x+h.hx*nw/2,y:F.y+h.hy*nh/2};const cw=rot({x:c0.x+C.x,y:c0.y+C.y},c0,a);
 o.w=nw;o.h=o.t==='text'?orig.h:nh;o.x=cw.x-nw/2;o.y=cw.y-o.h/2;if(o.t==='table'&&D.tab){const kx=o.w/orig.w,ky=o.h/orig.h;o.cw=D.tab.cw.map(v=>v*kx);o.rh=D.tab.rh.map(v=>v*ky)}}
window.addEventListener('pointerup',e=>{ptrs.delete(e.pointerId);if(!D)return;const d=D;
 if(d.mode==='pinch'){if(ptrs.size<2){D=null;saveView()}return}
 D=null;const w=toWorld(e.clientX,e.clientY);cv.style.cursor=cursorFor();
 if(d.mode==='pan'){saveSoon();return}
 if(d.mode==='move'){if(d.moved){commit()}renderProps();redraw();return}
 if(d.mode==='marquee'){marquee=null;renderProps();redraw();return}
 if(d.mode==='rotate'||d.mode==='resize'||d.mode==='aend'||d.mode==='alabel'||d.mode==='gresize'||d.mode==='grotate'){hoverT=null;if(d.mode==='resize'&&d.o.t==='table')tableFit(d.o);commit();renderProps();redraw();return}
 if(d.mode==='box'){tmp=null;const drag=Math.hypot(e.clientX-d.p0.cx,e.clientY-d.p0.cy)>6;const kind=d.kind;const o=createBox(kind,d.p0.x,d.p0.y,w.x,w.y,drag);tool='select';document.querySelectorAll('#tools [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool==='select'));updHint();renderProps();redraw();if(kind!=='frame'||true)startEdit(o);if(editing)editing.isNew=true;return}
 if(d.mode==='arrowdraw'){const t=tmp;tmp=null;hoverT=null;const len=Math.hypot(e.clientX-d.p0.cx,e.clientY-d.p0.cy);if(len<8&&!d.from){redraw();return}
  if(len<8){redraw();return}let nc=null;if(d.dot&&!t.b.id){nc=childOf(d.from,t.b.x,t.b.y);t.b={id:nc.id};setTimeout(()=>startEdit(nc),0)}const o=add({t:'arrow',a:t.a,b:t.b,color:'#1f2430',sw:2,kind:'straight',head:'end'});sel=new Set([o.id]);if(nc)sel=new Set([nc.id]);commit();tool='select';document.querySelectorAll('#tools [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool==='select'));updHint();renderProps();redraw();return}
 if(d.mode==='erase'){if(d.n)commit();redraw();return}
 if(d.mode==='pen'){let pts=penLive;penLive=null;if(pts&&pts.length>2)pts=rdp(pts,.7/V.z);if(pts&&pts.length>=1){const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),x0=Math.min(...xs),y0=Math.min(...ys),w2=Math.max(1,Math.max(...xs)-x0),h2=Math.max(1,Math.max(...ys)-y0);
   add({t:'pen',x:x0,y:y0,w:w2,h:h2,ow:w2,oh:h2,pts:pts.map(p=>[p.x-x0,p.y-y0]),color:penColor,sw:penHL?penW*3:penW,hl:penHL});commit()}redraw();return}});
window.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);if(D&&D.mode!=='pan'){D=null;tmp=null;marquee=null;penLive=null;hoverT=null;redraw()}});
let sT=0;function saveSoon(){clearTimeout(sT);sT=setTimeout(saveView,600)}
function hoverCursor(e){if(tool!=='select'||e.target!==cv||pres)return;const r=cv.getBoundingClientRect(),p0={sx:e.clientX-r.left,sy:e.clientY-r.top},h=pickHandle(p0);let c='default';
 if(h){c=h.k==='rot'?'grab':(h.k==='end'||h.k==='dot')?'crosshair':h.k==='label'?'ew-resize':({nw:'nwse-resize',se:'nwse-resize',ne:'nesw-resize',sw:'nesw-resize',n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize'}[h.k]||'default')}
 else if(hitObj(toWorld(e.clientX,e.clientY)))c='move';cv.style.cursor=c}
cv.addEventListener('dblclick',e=>{if(tool!=='select'||pres)return;const w=toWorld(e.clientX,e.clientY),o=hitObj(w);if(o&&o.t==='link'){window.open(o.url,'_blank','noopener');return}if(o&&canText(o)){startEdit(o,w);return}
 if(!o){const s=createBox('sticky',w.x,w.y,w.x,w.y,false);renderProps();redraw();startEdit(s)}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(pres)return;const r=cv.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top;const k=Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)*(e.deltaMode===1?16:1));zoomAt(cx,cy,V.z*k)},{passive:false});
function zoomAt(cx,cy,z){z=clamp(z,.05,5);const wx=(cx-V.x)/V.z,wy=(cy-V.y)/V.z;V.z=z;V.x=cx-wx*z;V.y=cy-wy*z;redraw();saveSoon()}
$('zin').onclick=()=>zoomAt(W/2,H/2,V.z*1.25);$('zout').onclick=()=>zoomAt(W/2,H/2,V.z/1.25);$('zl').onclick=()=>zoomAt(W/2,H/2,1);
function fit(){const all=B.objs;if(!all.length){V.z=1;V.x=W/2;V.y=H/2;redraw();return}const bb=all.map(bbox),x0=Math.min(...bb.map(b=>b.x)),y0=Math.min(...bb.map(b=>b.y)),x1=Math.max(...bb.map(b=>b.x+b.w)),y1=Math.max(...bb.map(b=>b.y+b.h));
 const z=clamp(Math.min((W-200)/Math.max(1,x1-x0),(H-160)/Math.max(1,y1-y0)),.05,1.5);V.z=z;V.x=W/2-(x0+x1)/2*z;V.y=H/2-(y0+y1)/2*z;redraw();saveSoon()}
$('zfit').onclick=fit;

/* ---------- thanh thuộc tính ---------- */
const props=$('props');
function closeMenus(){$('filemenu').hidden=true;$('ctx').hidden=true}
function mkSw(colors,cur,fn,title){const f=document.createDocumentFragment();for(const c of colors){const b=document.createElement('button');b.type='button';b.className='sw'+(c==='transparent'?' none':'')+(cur===c?' on':'');if(c!=='transparent')b.style.background=c;b.title=title||c;b.onclick=()=>fn(c);f.appendChild(b)}return f}
function mkSel(opts,cur,fn,title){const s=document.createElement('select');s.title=title||'';for(const [v,t] of opts){const o=document.createElement('option');o.value=v;o.textContent=t;if(String(v)===String(cur))o.selected=true;s.appendChild(o)}s.onchange=()=>fn(s.value);return s}
function mkBtn(t,title,fn,on){const b=document.createElement('button');b.type='button';b.className='btn'+(on?' on':'');b.textContent=t;b.title=title;b.onclick=fn;return b}
const sep=()=>{const s=document.createElement('span');s.className='sep';return s};
function setP(types,k,v,extra){for(const id of sel){const o=byId(id);if(o&&types.includes(o.t)){o[k]=v;if(extra)extra(o)}}commit();renderProps();redraw()}
function renderProps(){const items=[...sel].map(byId).filter(Boolean);props.innerHTML='';if(!items.length||editing){props.hidden=true;return}props.hidden=false;
 const ts=new Set(items.map(o=>o.t)),one=items.length===1?items[0]:null,mixed=ts.size>1&&!(ts.size===2&&ts.has('sticky')&&ts.has('shape')&&false),has=t=>!mixed&&ts.has(t);
 if(has('sticky')||has('card')){props.appendChild(mkSw(STICKY,one&&one.color,c=>setP(['sticky','card'],'color',c),'Màu'));props.appendChild(sep())}
 if(has('shape')){props.appendChild(mkSel(Object.entries(SHAPES).map(([k,v])=>[k,v[0]+' '+v[1]]),one&&one.shape,v=>setP(['shape'],'shape',v,o=>{o._fk=null}),'Kiểu hình'));props.appendChild(mkSw(FILLS,one&&one.fill,c=>setP(['shape'],'fill',c),'Màu nền'));
  props.appendChild(mkSw(LINES,one&&one.stroke,c=>setP(['shape'],'stroke',c,o=>{if(!o.sw)o.sw=2}),'Màu viền'));props.appendChild(mkSel([[0,'Không viền'],[1,'Viền 1'],[2,'Viền 2'],[4,'Viền 4'],[6,'Viền 6']],one&&one.sw,v=>setP(['shape'],'sw',+v),'Độ dày viền'));props.appendChild(sep())}
 if(has('frame')){props.appendChild(mkSw(['transparent','#ffffff','#fff3c4','#dff3e4','#dfeaff','#fde3ec'],one&&one.fill,c=>setP(['frame'],'fill',c),'Màu nền khung'));props.appendChild(sep())}
 if(has('sticky')||has('shape')||has('text')||has('card')){const cur=one?(one.t==='text'?one.fs:(one.auto===false?one.fs:'auto')):'';
  const sizes=[['auto','Cỡ chữ tự động'],...[12,14,16,20,24,32,40,56,72,96].map(n=>[n,n+'px'])];
  const opts=has('text')?sizes.slice(1):sizes;props.appendChild(mkSel(opts,cur,v=>{for(const o of items){if(!TXT.includes(o.t))continue;if(v==='auto')o.auto=true;else{o.auto=false;o.fs=+v;if(o.t==='text'){ctx.save();ctx.font=fontOf(o.fs,o.bold,o.it,o.ff);const n=wrap(ctx,o.text,o.w).length;ctx.restore();o.h=Math.max(o.fs*1.3,n*o.fs*1.3)}}o._fk=null}commit();renderProps();redraw()},'Cỡ chữ'));
  props.appendChild(mkBtn('B','In đậm',()=>setP(TXT,'bold',!(one?one.bold:items.every(o=>o.bold)),o=>{o._fk=null}),one&&one.bold));props.appendChild(mkSw(LINES,one&&one.tc,c=>setP(TXT,'tc',c),'Màu chữ'));
  props.appendChild(mkBtn('I','In nghiêng',()=>setP(TXT,'it',!(one?one.it:items.every(o=>o.it)),o=>{o._fk=null}),one&&one.it));
  props.appendChild(mkBtn('U','Gạch chân',()=>setP(TXT,'ul',!(one?one.ul:items.every(o=>o.ul))),one&&one.ul));
  props.appendChild(mkBtn('•','Danh sách gạch đầu dòng',()=>{for(const o of items){if(!TXT.includes(o.t))continue;const ls=String(o.text||'').split('\n'),on=ls.every(l=>/^• /.test(l));o.text=ls.map(l=>on?l.replace(/^• /,''):(/^• /.test(l)?l:'• '+l)).join('\n');o._fk=null;if(o.t==='text'){const f=o.fs||24;ctx.save();ctx.font=fontOf(f,o.bold,o.it,o.ff);const n=wrap(ctx,o.text,o.w).length;ctx.restore();o.h=Math.max(f*1.3,n*f*1.3)}}commit();renderProps();redraw()}));
  props.appendChild(mkSel([['sans','Phông thường'],['serif','Phông có chân'],['mono','Phông máy chữ'],['hand','Phông viết tay']],one&&one.ff||'sans',v=>setP(TXT,'ff',v,o=>{o._fk=null}),'Kiểu chữ'));props.appendChild(sep())}
 if(has('table')&&one){const T=one;props.appendChild(mkBtn('＋ Hàng','Thêm hàng',()=>{T.cells.push(Array(T.cw.length).fill(''));T.rh.push(44);tableFit(T);commit();renderProps();redraw()}));props.appendChild(mkBtn('＋ Cột','Thêm cột',()=>{T.cells.forEach(r=>r.push(''));T.cw.push(130);tableFit(T);commit();renderProps();redraw()}));
  props.appendChild(mkBtn('－ Hàng','Bớt hàng cuối',()=>{if(T.rh.length>1){T.rh.pop();T.cells.pop();tableFit(T);commit();renderProps();redraw()}}));props.appendChild(mkBtn('－ Cột','Bớt cột cuối',()=>{if(T.cw.length>1){T.cw.pop();T.cells.forEach(r=>r.pop());tableFit(T);commit();renderProps();redraw()}}));
  props.appendChild(mkSw(['#e8eefc','#fff3c4','#dff3e4','#fde3ec','#ffffff'],T.head,c=>setP(['table'],'head',c),'Màu hàng tiêu đề'));props.appendChild(sep())}
 if(has('link')&&one){const L=one;props.appendChild(mkBtn('✏️ Đổi link','Sửa địa chỉ',()=>{const u=prompt('Địa chỉ web:',L.url);if(u&&u.trim()){L.url=normUrl(u);L.title=hostOf(L.url);commit();redraw()}}));props.appendChild(mkBtn('↗ Mở','Mở trong tab mới',()=>window.open(L.url,'_blank','noopener')));props.appendChild(sep())}
 if(has('frame')&&one){const fl=frames(),ix=fl.indexOf(one)+1;props.appendChild(mkBtn('◀ Chiếu sớm','Đưa khung này lên trước trong trình chiếu (đang thứ '+ix+'/'+fl.length+')',()=>moveFrame(one,-1)));props.appendChild(mkBtn('Chiếu muộn ▶','Đưa khung này ra sau trong trình chiếu',()=>moveFrame(one,1)));props.appendChild(mkBtn('🖼️ Xuất ảnh khung','Tải khung này thành ảnh PNG',()=>exportFrame(one)));props.appendChild(sep())}
 if(has('arrow')){props.appendChild(mkSw(LINES.slice(0,8),one&&one.color,c=>setP(['arrow'],'color',c),'Màu nét'));props.appendChild(mkSel([[1,'Mảnh'],[2,'Vừa'],[4,'Dày'],[6,'Rất dày']],one&&one.sw,v=>setP(['arrow'],'sw',+v),'Độ dày'));
  props.appendChild(mkSel([['straight','Thẳng'],['elbow','Gấp khúc'],['curve','Cong']],one&&one.kind||'straight',v=>setP(['arrow'],'kind',v),'Kiểu đường'));props.appendChild(mkSel([['end','Mũi tên một đầu'],['both','Hai đầu'],['none','Không mũi tên']],one&&one.head||'end',v=>setP(['arrow'],'head',v),'Đầu mũi tên'));
  props.appendChild(mkBtn('┄','Nét đứt',()=>setP(['arrow'],'dash',!(one?one.dash:false)),one&&one.dash));props.appendChild(sep())}
 if(has('pen')){props.appendChild(mkSw(LINES.slice(0,8),one&&one.color,c=>setP(['pen'],'color',c),'Màu nét'));props.appendChild(mkSel([[2,'Mảnh'],[4,'Vừa'],[8,'Dày'],[14,'Rất dày']],one&&one.sw,v=>setP(['pen'],'sw',+v),'Độ dày'));props.appendChild(sep())}
 if(items.length>1){for(const [t,ti,m] of[['⇤','Căn trái','l'],['↔','Căn giữa ngang','cx'],['⇥','Căn phải','r'],['⇡','Căn trên','t'],['↕','Căn giữa dọc','cy'],['⇣','Căn dưới','b'],['⇹','Dàn đều ngang','dh'],['⇳','Dàn đều dọc','dv']])props.appendChild(mkBtn(t,ti,()=>alignSel(m)));props.appendChild(sep())}
 if(items.length>1||items.some(o=>o.g)){props.appendChild(items.some(o=>o.g)?mkBtn('⛓️‍💥','Bỏ nhóm (Ctrl+Shift+G)',()=>group(false)):mkBtn('⛓️','Nhóm (Ctrl+G)',()=>group(true)))}
 props.appendChild(mkBtn('🔒','Khóa hoặc mở khóa',()=>{const v=!items.every(o=>o.lock);items.forEach(o=>o.lock=v);commit();renderProps();redraw()},items.every(o=>o.lock)));props.appendChild(mkBtn('⧉','Nhân đôi (Ctrl+D)',dupSel));props.appendChild(mkBtn('⤒','Đưa lên trên cùng (])',()=>order(true)));props.appendChild(mkBtn('⤓','Đưa xuống dưới cùng ([)',()=>order(false)));
 const del=mkBtn('🗑️','Xóa (Delete)',delSel);props.appendChild(del)}
// công cụ vẽ tay: chọn màu nét
function eraseAt(w){const L=B.objs.filter(o=>o.t==='pen'&&!o.lock&&hit(o,w));if(L.length){B.objs=B.objs.filter(o=>!L.includes(o));D.n+=L.length;sel.clear();redraw()}}
function penBar(){props.hidden=false;props.innerHTML='';props.appendChild(mkSel([['pen','Bút thường'],['hl','Bút dạ quang']],penHL?'hl':'pen',v=>{penHL=v==='hl';if(penHL&&penColor==='#1f2430')penColor='#fdd835';if(!penHL&&penColor==='#fdd835')penColor='#1f2430';penBar()},'Loại bút'));props.appendChild(mkSw(LINES.slice(0,8),penColor,c=>{penColor=c;penBar()},'Màu bút'));props.appendChild(mkSel([[2,'Mảnh'],[4,'Vừa'],[8,'Dày'],[14,'Rất dày']],penW,v=>{penW=+v},'Độ dày bút'))}

/* ---------- bàn phím ---------- */
window.addEventListener('keydown',e=>{const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;if(!$('help').hidden){if(e.key==='Escape')$('help').hidden=true;return}
 if(pres){e.preventDefault();if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key))presGo(pres.i+1);else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key))presGo(pres.i-1);else if(e.key==='Escape')presEnd();return}
 const ctrl=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(e.code==='Space'){if(!spaceDown){spaceDown=true;cv.style.cursor='grab'}e.preventDefault();return}
 if(ctrl&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
 if(ctrl&&k==='y'){e.preventDefault();redo();return}
 if(ctrl&&k==='a'){e.preventDefault();sel=new Set(B.objs.map(o=>o.id));renderProps();redraw();return}
 if(ctrl&&k==='c'){copySel();return}
 if(ctrl&&k==='d'){e.preventDefault();dupSel();return}
 if(ctrl&&k==='g'){e.preventDefault();group(!e.shiftKey);return}
 if(ctrl&&k==='s'){e.preventDefault();saveFile();return}
 if(ctrl)return;
 if(e.key==='Tab'){e.preventDefault();addChild();return}
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel();return}
 if(e.key==='Escape'){sel.clear();hidePops();closeMenus();if(tool!=='select')setTool('select');renderProps();redraw();return}
 if(e.key==='Enter'&&sel.size===1){const o=byId([...sel][0]);if(canText(o)){e.preventDefault();startEdit(o)}return}
 if(e.key==='!'||(e.shiftKey&&e.code==='Digit1')){fit();return}
 if(e.key==='['){order(false);return}if(e.key===']'){order(true);return}
 if(e.key==='+'||e.key==='='){zoomAt(W/2,H/2,V.z*1.25);return}if(e.key==='-'){zoomAt(W/2,H/2,V.z/1.25);return}
 if(e.key.startsWith('Arrow')&&sel.size){e.preventDefault();const st=(e.shiftKey?10:1)/V.z*(V.z<1?1:1),dx=e.key==='ArrowLeft'?-st:e.key==='ArrowRight'?st:0,dy=e.key==='ArrowUp'?-st:e.key==='ArrowDown'?st:0;
  for(const id of sel){const o=byId(id);if(!o)continue;if(o.t==='arrow'){if(!o.a.id){o.a.x+=dx;o.a.y+=dy}if(!o.b.id){o.b.x+=dx;o.b.y+=dy}}else{o.x+=dx;o.y+=dy}}clearTimeout(window._nt);window._nt=setTimeout(commit,300);redraw();return}
 const map={v:'select',h:'hand',n:'sticky',s:'shape',t:'text',a:'arrow',p:'pen',e:'eraser',f:'frame',i:'image'};if(map[k]){tool==='shape'&&k==='s'?0:0;setTool(map[k]);if(k==='p')penBar()}});
window.addEventListener('keyup',e=>{if(e.code==='Space'){spaceDown=false;cv.style.cursor=cursorFor()}});
document.querySelectorAll('#tools [data-tool]').forEach(b=>b.onclick=()=>{const t=b.dataset.tool;setTool(t);if(t==='pen')penBar()});
const sp=$('shapepop');for(const [k,v] of Object.entries(SHAPES)){const b=document.createElement('button');b.type='button';b.textContent=v[0];b.title=v[1];b.onclick=()=>{curShape=k;hidePops();tool='shape';document.querySelectorAll('#tools [data-tool]').forEach(x=>x.classList.toggle('on',x.dataset.tool==='shape'));$('toolshape').firstChild.textContent=v[0];cv.style.cursor='crosshair';updHint()};sp.appendChild(b)}
document.addEventListener('paste',async e=>{const tg=e.target;if(tg&&/INPUT|TEXTAREA/.test(tg.tagName))return;const files=[...(e.clipboardData&&e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));
 if(files.length){e.preventDefault();addImages(files);return}if(clip){e.preventDefault();pasteClip(30);return}
 const txt=e.clipboardData&&e.clipboardData.getData('text');if(txt&&/\t/.test(txt)&&/\n/.test(txt.trim())){e.preventDefault();const rows=txt.replace(/\r/g,'').replace(/\n+$/,'').split('\n').map(r=>r.split('\t'));const nc=Math.min(12,Math.max(...rows.map(r=>r.length))),nr=Math.min(60,rows.length);const T=mkTable(nr,nc);for(let r=0;r<nr;r++)for(let c=0;c<nc;c++)T.cells[r][c]=(rows[r][c]||'').trim();const c0=toWorld(cv.getBoundingClientRect().left+W/2,cv.getBoundingClientRect().top+H/2);tableFit(T);T.x=c0.x-T.w/2;T.y=c0.y-T.h/2;const o=add({...T,rot:0});sel=new Set([o.id]);commit();renderProps();redraw();toast('Đã dán thành bảng '+nr+'×'+nc);return}
 if(txt&&txt.trim()){e.preventDefault();const c=toWorld(cv.getBoundingClientRect().left+W/2,cv.getBoundingClientRect().top+H/2);const s=add({...defaults.sticky(),x:c.x-100,y:c.y-100,text:txt.trim().slice(0,400)});sel=new Set([s.id]);commit();renderProps();redraw()}});
stage.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files'))e.preventDefault()});
stage.addEventListener('drop',e=>{const fs=[...e.dataTransfer.files].filter(f=>/^image\//.test(f.type));if(!fs.length)return;e.preventDefault();addImages(fs,toWorld(e.clientX,e.clientY))});
$('imgf').onchange=e=>{addImages([...e.target.files]);e.target.value=''};

/* ---------- menu, tệp, xuất ---------- */
function toast(t,ms){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove("on"),ms||2600)}
$('mfile').onclick=e=>{e.stopPropagation();$('filemenu').hidden=!$('filemenu').hidden};
document.addEventListener('click',e=>{if(Date.now()-lpShown<700)return;if(!e.target.closest('.menuwrap'))closeMenus();if(!e.target.closest('.pop')&&!e.target.closest('#tools'))hidePops()});
$('m-new').onclick=async()=>{closeMenus();const nm=prompt('Tên bảng mới:','Bảng '+(boards.length+1));if(nm===null)return;const b=newBoard(nm.trim()||undefined);boards.push(b);await dbPut(b);loadBoard(b)};
$('m-ren').onclick=()=>{closeMenus();const nm=prompt('Đổi tên bảng:',B.name);if(nm&&nm.trim()){B.name=nm.trim();fillBsel();scheduleSave()}};
$('m-dup').onclick=async()=>{closeMenus();saveNow();const b=JSON.parse(KC.J(B));b.id=uid();b.rev=0;b.name=B.name+' (bản sao)';boards.push(b);await dbPut(b);loadBoard(b);toast('Đã nhân đôi bảng')};
$('m-del').onclick=async()=>{closeMenus();if(!confirm('Xóa bảng “'+B.name+'”? Không lấy lại được.'))return;const id=B.id;boards=boards.filter(b=>b.id!==id);await dbDel(id);if(kenh)kenh.postMessage({id});dongBoSoon();B=null;dirty=false;if(!boards.length){const nb=newBoard('Bảng 1');boards.push(nb);await dbPut(nb)}loadBoard(boards[0])};
$('m-tpl').onclick=()=>{closeMenus();togglePop('tplpop')};
$('bsel').onchange=e=>{const b=boards.find(x=>x.id===e.target.value);if(b){saveNow();loadBoard(b)}};
function saveFile(){closeMenus();B.view=V;const blob=new Blob([JSON.stringify({kind:'kho-bau-bang-trang',v:1,board:B})],{type:'application/json'});dl(blob,(B.name.replace(/[^\p{L}\p{N} _-]/gu,'')||'bang-trang')+'.json')}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('m-save').onclick=saveFile;$('m-open').onclick=()=>{closeMenus();$('openf').click()};
$('openf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.kind!=='kho-bau-bang-trang'||!j.board||!Array.isArray(j.board.objs))throw 0;const b=j.board;b.id=uid();b.rev=0;b.name=(b.name||'Bảng')+' (mở từ file)';b.assets=b.assets||{};b.view={x:0,y:0,z:1,set:false};boards.push(b);await dbPut(b);loadBoard(b);fit();toast('Đã mở “'+f.name+'”')}catch(_){toast('File này không phải bảng của Kho báu')}};
function renderPNG(maxSide,box){let x0,y0,x1,y1;if(box){({x0,y0,x1,y1}=box)}else{if(!B.objs.length)return null;const bb=B.objs.map(bbox),pad=48;x0=Math.min(...bb.map(b=>b.x))-pad;y0=Math.min(...bb.map(b=>b.y))-pad;x1=Math.max(...bb.map(b=>b.x+b.w))+pad;y1=Math.max(...bb.map(b=>b.y+b.h))+pad}
 const k=Math.min(2,maxSide/Math.max(x1-x0,y1-y0)),c=document.createElement('canvas');c.width=Math.max(1,Math.round((x1-x0)*k));c.height=Math.max(1,Math.round((y1-y0)*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.scale(k,k);g.translate(-x0,-y0);
 for(const o of B.objs)o._edit=false;drawScene(g,B.objs);return c}
$('m-png').onclick=()=>{closeMenus();const c=renderPNG(6000);if(!c)return toast('Bảng đang trống, chưa có gì để xuất');c.toBlob(b=>dl(b,(B.name||'bang')+'.png'),'image/png')};
const jb=c=>{const b64=c.toDataURL('image/jpeg',.92).split(',')[1],bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return{jpeg:u,w:c.width,h:c.height}};
$('m-pdf').onclick=()=>{closeMenus();const fr=frames();let pages;if(fr.length){pages=fr.map(f=>renderPNG(3000,{x0:f.x,y0:f.y,x1:f.x+f.w,y1:f.y+f.h})).filter(Boolean).map(jb);toast('Mỗi khung là một trang PDF')}else{const c=renderPNG(5000);if(!c)return toast('Bảng đang trống, chưa có gì để xuất');pages=[jb(c)]}dl(new Blob([pdf(pages)],{type:'application/pdf'}),(B.name||'bang')+'.pdf')};
function pdf(pages){const te=new TextEncoder(),parts=[],offs=[];let len=0;const add=x=>{const u=typeof x==='string'?te.encode(x):x;parts.push(u);len+=u.length};const n=pages.length;
 add('%PDF-1.4\n');offs[1]=len;add('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n');offs[2]=len;add(`2 0 obj<</Type/Pages/Kids[${pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')}]/Count ${n}>>endobj\n`);
 pages.forEach((p,i)=>{const id=3+i*3,Wp=Math.round(p.w*.75),Hp=Math.round(p.h*.75);offs[id]=len;add(`${id} 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${Wp} ${Hp}]/Resources<</XObject<</Im0 ${id+1} 0 R>>>>/Contents ${id+2} 0 R>>endobj\n`);
  offs[id+1]=len;add(`${id+1} 0 obj<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpeg.length}>>stream\n`);add(p.jpeg);add('\nendstream endobj\n');
  const cs=`q ${Wp} 0 0 ${Hp} 0 0 cm /Im0 Do Q`;offs[id+2]=len;add(`${id+2} 0 obj<</Length ${cs.length}>>stream\n${cs}\nendstream endobj\n`)});
 const total=3+n*3,xo=len;add(`xref\n0 ${total}\n0000000000 65535 f \n`+Array.from({length:total-1},(_,i)=>String(offs[i+1]).padStart(10,'0')+' 00000 n \n').join(''));add(`trailer<</Size ${total}/Root 1 0 R>>\nstartxref\n${xo}\n%%EOF`);
 const out=new Uint8Array(len);let p=0;for(const u of parts){out.set(u,p);p+=u.length}return out}
$('m-help').onclick=()=>{closeMenus();$('help').hidden=false};$('hclose').onclick=()=>$('help').hidden=true;$('help').onclick=e=>{if(e.target===$('help'))$('help').hidden=true};
$('undo').onclick=undo;$('redo').onclick=redo;

/* ---------- mẫu ---------- */
function viewCenter(){return toWorld(cv.getBoundingClientRect().left+W/2,cv.getBoundingClientRect().top+H/2)}
function template(kind){hidePops();const c=viewCenter(),mk=[],S=(x,y,text,col)=>{const o=add({t:'sticky',x:c.x+x-80,y:c.y+y-80,w:160,h:160,color:col||STICKY[0],text,auto:true});mk.push(o.id);return o},
 Sh=(shape,x,y,w,h,text,fill,tc)=>{const o=add({t:'shape',shape,x:c.x+x-w/2,y:c.y+y-h/2,w,h,fill:fill||'#fff',stroke:'#1f2430',sw:2,text,tc:tc||'#1f2430',auto:true});mk.push(o.id);return o},
 Ar=(a,b,kind2)=>{const o=add({t:'arrow',a:{id:a.id},b:{id:b.id},color:'#1f2430',sw:2,kind:kind2||'straight',head:'end'});mk.push(o.id);return o},
 Fr=(x,y,w,h,title)=>{const o=add({t:'frame',x:c.x+x,y:c.y+y,w,h,title,fill:'transparent'});mk.push(o.id);return o},
 Tx=(x,y,text,w)=>{const o=add({t:'text',x:c.x+x,y:c.y+y,w:w||80,h:30,text,fs:18,tc:'#1f2430'});mk.push(o.id);return o};
 if(kind==='mind'){const mid=Sh('ellipse',0,0,240,150,'Ý chính','#3b6cff','#fff');const cols=[STICKY[0],STICKY[3],STICKY[5],STICKY[7],STICKY[1]],names=['Ý 1','Ý 2','Ý 3','Ý 4','Ý 5'];
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5,s=S(Math.cos(a)*400,Math.sin(a)*300,names[i],cols[i]);Ar(mid,s,'curve')}}
 else if(kind==='flow'){const a=Sh('ellipse',-520,0,150,80,'Bắt đầu','#a5d6a7'),b=Sh('rect',-300,0,160,90,'Bước 1','#fff'),d=Sh('diamond',-60,0,190,130,'Điều kiện?','#fff176'),y=Sh('rect',210,-130,170,90,'Làm việc A','#fff'),n=Sh('rect',210,130,170,90,'Làm việc B','#fff'),e=Sh('ellipse',480,0,150,80,'Kết thúc','#ef9a9a');
  Ar(a,b);Ar(b,d);Ar(d,y,'elbow');Ar(d,n,'elbow');Ar(y,e,'elbow');Ar(n,e,'elbow');Tx(60,-110,'Có');Tx(60,70,'Không')}
 else if(kind==='org'){const top=Sh('round',0,-230,200,80,'Giám đốc','#3b6cff','#fff');const mid=[-330,0,330].map((x,i)=>Sh('round',x,-30,180,70,['Phòng A','Phòng B','Phòng C'][i],'#90caf9'));mid.forEach(m=>Ar(top,m,'elbow'));
  [-330,0,330].forEach((x,i)=>{[-90,90].forEach((dx,j)=>{const l=Sh('round',x+dx,170,150,60,'Nhân viên '+(i*2+j+1),'#fff');Ar(mid[i],l,'elbow')})})}
 else if(kind==='kanban'){const names=['Cần làm','Đang làm','Xong'],cols=[STICKY[1],STICKY[5],STICKY[7]];names.forEach((n,i)=>{Fr(-540+i*370,-290,340,580,n);S(-540+i*370+170,-130,['Việc 1','Việc 2','Việc 3'][i],cols[i]).w=160})}
 else if(kind==='timeline'){const ln=add({t:'arrow',a:{x:c.x-620,y:c.y},b:{x:c.x+620,y:c.y},color:'#1f2430',sw:4,kind:'straight',head:'end'});mk.push(ln.id);const cols=[STICKY[0],STICKY[5],STICKY[7],STICKY[3],STICKY[1]];
  [-480,-240,0,240,480].forEach((x,i)=>{Sh('ellipse',x,0,28,28,'','#3b6cff');Tx(x-40,i%2?24:-56,'Mốc '+(i+1),80);S(x,i%2?-140:140,'Sự kiện '+(i+1),cols[i])})}
 else if(kind==='swot'){[['Điểm mạnh',STICKY[7]],['Điểm yếu',STICKY[2]],['Cơ hội',STICKY[5]],['Thách thức',STICKY[1]]].forEach((q,i)=>{const x=(i%2)*410-410,y=Math.floor(i/2)*310-310;Fr(x,y,390,290,q[0]);S(x+105,y+160,'Ý 1',q[1]);S(x+285,y+160,'Ý 2',q[1])})}
 else if(kind==='retro'){[['Tốt',STICKY[7]],['Chưa tốt',STICKY[2]],['Cần làm tiếp',STICKY[5]]].forEach((q,i)=>{const x=i*370-555;Fr(x,-260,350,520,q[0]);S(x+175,-110,'Ý 1',q[1]);S(x+175,90,'Ý 2',q[1])})}
 else if(kind==='week'){['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'].forEach((d,i)=>{const x=i*200-700;Fr(x,-220,190,440,d);S(x+95,-70,'Việc',i>4?STICKY[3]:STICKY[0]).w=150})}
 sel=new Set(mk);commit();renderProps();redraw();setTimeout(fit,0)}
document.querySelectorAll('#tplpop [data-tpl]').forEach(b=>b.onclick=()=>template(b.dataset.tpl));

/* ---------- nối nhanh, căn hàng ---------- */
function childOf(src,cx,cy){let o;if(['sticky','shape','card'].includes(src.t)){o=JSON.parse(JSON.stringify(src));for(const k of Object.keys(o))if(k[0]==='_')delete o[k];delete o.g;delete o.lock;o.text='';o.rot=0}else o={t:'shape',shape:'rect',w:170,h:110,fill:'#ffffff',stroke:'#1f2430',sw:2,text:''};o.id=uid();o.x=cx-o.w/2;o.y=cy-o.h/2;B.objs.push(o);return o}
function addChild(){if(sel.size!==1)return;const o=byId([...sel][0]);if(!o||!['sticky','shape','card'].includes(o.t)||o.lock)return;if(editing)commitEdit();const n=B.objs.filter(a=>a.t==='arrow'&&a.a.id===o.id).length;
 const nc=childOf(o,o.x+o.w+120+o.w/2,o.y+o.h/2+n*(o.h+30));add({t:'arrow',a:{id:o.id},b:{id:nc.id},color:'#1f2430',sw:2,kind:'curve',head:'end'});sel=new Set([nc.id]);commit();renderProps();redraw();startEdit(nc)}
function alignSel(mode){const items=[...sel].map(byId).filter(o=>o&&o.t!=='arrow'&&!o.lock);if(items.length<2)return;const bb=items.map(o=>({o,b:bbox(o)}));
 const L=Math.min(...bb.map(q=>q.b.x)),R=Math.max(...bb.map(q=>q.b.x+q.b.w)),T=Math.min(...bb.map(q=>q.b.y)),Bt=Math.max(...bb.map(q=>q.b.y+q.b.h));
 if(mode==='dh'||mode==='dv'){if(items.length<3)return toast('Cần chọn từ 3 thứ để dàn đều');const h=mode==='dh';bb.sort((p,q)=>h?p.b.x-q.b.x:p.b.y-q.b.y);const total=bb.reduce((a,q)=>a+(h?q.b.w:q.b.h),0),gap=((h?R-L:Bt-T)-total)/(bb.length-1);let pos=h?L:T;for(const q of bb){const d=pos-(h?q.b.x:q.b.y);if(h)q.o.x+=d;else q.o.y+=d;pos+=(h?q.b.w:q.b.h)+gap}}
 else for(const q of bb){const b=q.b;if(mode==='l')q.o.x+=L-b.x;else if(mode==='r')q.o.x+=R-(b.x+b.w);else if(mode==='cx')q.o.x+=(L+R)/2-(b.x+b.w/2);else if(mode==='t')q.o.y+=T-b.y;else if(mode==='b')q.o.y+=Bt-(b.y+b.h);else if(mode==='cy')q.o.y+=(T+Bt)/2-(b.y+b.h/2)}
 commit();redraw()}
/* ---------- thêm: bảng, thẻ, liên kết, biểu tượng ---------- */
function addMore(kind,emo){hidePops();const c=viewCenter();let o;
 if(kind==='table'){o=Object.assign(mkTable(3,3),{id:uid(),rot:0});o.x=c.x-o.w/2;o.y=c.y-o.h/2}
 else if(kind==='card'){o={id:uid(),rot:0,t:'card',w:240,h:130,color:STICKY[5],text:'',x:c.x-120,y:c.y-65}}
 else if(kind==='link'){const u=prompt('Dán địa chỉ web (link):','https://');if(!u||!u.trim()||u.trim()==='https://')return;const url=normUrl(u);o={id:uid(),rot:0,t:'link',url,title:hostOf(url),w:300,h:70,x:c.x-150,y:c.y-35}}
 else if(kind==='emoji'){o={id:uid(),rot:0,t:'text',text:emo,fs:72,w:96,h:96,x:c.x-48,y:c.y-48}}
 if(!o)return;B.objs.push(o);sel=new Set([o.id]);commit();renderProps();redraw();if(kind==='card'||kind==='table')startEdit(o)}
const EMOJI=['👍','❤️','⭐','✅','❌','❓','❗','💡','🔥','🎯','🚀','⚠️','📌','📎','🏆','😀','😮','🤔','🎉','💰','📅','🔔','🔒','🧩'];
{const box=document.querySelector('#morepop .emo');for(const e of EMOJI){const b=document.createElement('button');b.type='button';b.textContent=e;b.onclick=()=>addMore('emoji',e);box.appendChild(b)}
 document.querySelectorAll('#morepop [data-add]').forEach(b=>b.onclick=()=>addMore(b.dataset.add))}
/* ---------- bản đồ thu nhỏ ---------- */
const mini=$('mini'),mg=mini.getContext('2d');let miniT=null,miniDrag=false;
function drawMini(){if(mini.hidden||!mini.offsetParent)return;const mw=mini.width,mh=mini.height;mg.clearRect(0,0,mw,mh);mg.fillStyle='#fff';mg.fillRect(0,0,mw,mh);
 const vr={x:-V.x/V.z,y:-V.y/V.z,w:W/V.z,h:H/V.z};
 if(!miniDrag||!miniT){let x0=vr.x,y0=vr.y,x1=vr.x+vr.w,y1=vr.y+vr.h;for(const o of B.objs){const b=bbox(o);x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w);y1=Math.max(y1,b.y+b.h)}
  const bw=Math.max(1,x1-x0),bh=Math.max(1,y1-y0),k=Math.min((mw-10)/bw,(mh-10)/bh);miniT={k,ox:(mw-bw*k)/2-x0*k,oy:(mh-bh*k)/2-y0*k}}
 const {k,ox,oy}=miniT;for(const o of B.objs){const b=bbox(o);const x=b.x*k+ox,y=b.y*k+oy,w=Math.max(2,b.w*k),h=Math.max(2,b.h*k);
  if(o.t==='frame'){mg.strokeStyle='#9aa3b8';mg.lineWidth=1;mg.strokeRect(x,y,w,h)}else if(o.t==='arrow'){mg.strokeStyle='#8a93a8';mg.lineWidth=1;mg.beginPath();const p=arrowPts(o);p.forEach((q,i)=>i?mg.lineTo(q.x*k+ox,q.y*k+oy):mg.moveTo(q.x*k+ox,q.y*k+oy));mg.stroke()}
  else{mg.fillStyle=o.t==='sticky'||o.t==='card'?o.color:(o.t==='shape'&&o.fill&&o.fill!=='transparent'?o.fill:'#aab3c8');mg.fillRect(x,y,w,h);mg.strokeStyle='#8a93a8';mg.lineWidth=.6;mg.strokeRect(x,y,w,h)}}
 mg.fillStyle='rgba(59,108,255,.10)';mg.strokeStyle='#3b6cff';mg.lineWidth=1.5;const vx=vr.x*k+ox,vy=vr.y*k+oy;mg.fillRect(vx,vy,vr.w*k,vr.h*k);mg.strokeRect(vx,vy,vr.w*k,vr.h*k)}
function miniGo(e){if(!miniT)return;const r=mini.getBoundingClientRect(),px=(e.clientX-r.left)*mini.width/r.width,py=(e.clientY-r.top)*mini.height/r.height;const wx=(px-miniT.ox)/miniT.k,wy=(py-miniT.oy)/miniT.k;V.x=W/2-wx*V.z;V.y=H/2-wy*V.z;redraw()}
mini.addEventListener('pointerdown',e=>{mini.setPointerCapture(e.pointerId);miniDrag=true;miniGo(e)});
mini.addEventListener('pointermove',e=>{if(miniDrag)miniGo(e)});
mini.addEventListener('pointerup',()=>{miniDrag=false;redraw();saveSoon()});
$('zmap').onclick=()=>{mini.hidden=!mini.hidden;redraw()};
if(matchMedia('(max-width:760px)').matches)mini.hidden=true;
/* ---------- trình chiếu, xuất khung ---------- */
const frames=()=>B.objs.filter(o=>o.t==='frame');
function moveFrame(f,d){const fl=frames(),i=fl.indexOf(f),j=i+d;if(j<0||j>=fl.length)return toast(d<0?'Khung này đã đứng đầu trình chiếu':'Khung này đã đứng cuối trình chiếu');const a=B.objs.indexOf(fl[i]),b=B.objs.indexOf(fl[j]);[B.objs[a],B.objs[b]]=[B.objs[b],B.objs[a]];commit();toast('Khung này giờ chiếu thứ '+(j+1)+'/'+fl.length);renderProps();redraw()}
function animateTo(x,y,z){const a={x:V.x,y:V.y,z:V.z},t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/350),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;V.x=a.x+(x-a.x)*e;V.y=a.y+(y-a.y)*e;V.z=a.z+(z-a.z)*e;redraw();if(k<1&&pres)requestAnimationFrame(step)})(t0)}
function presGo(i){const fs=frames();if(!pres||!fs.length)return;if(i>=fs.length||i<0){if(i>=fs.length){presEnd();return}i=0}pres.i=i;const f=fs[i],z=clamp(Math.min(W*.9/f.w,H*.86/f.h),.05,5),c=cen(f);animateTo(W/2-c.x*z,H/2-c.y*z,z);$('pn').textContent=(i+1)+' / '+fs.length+(f.title?'  ·  '+f.title:'')}
function presStart(){if(editing)commitEdit();const fs=frames();if(!fs.length)return toast('Chưa có khung nào. Vẽ khung (F) quanh từng phần, theo thứ tự muốn chiếu, rồi bấm lại');sel.clear();renderProps();pres={i:0,v:{x:V.x,y:V.y,z:V.z}};document.body.classList.add('present');hidePops();closeMenus();setTimeout(()=>{resize();presGo(0)},80);try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
function presEnd(){if(!pres)return;const v=pres.v;pres=null;document.body.classList.remove('present');try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}setTimeout(()=>{resize();V.x=v.x;V.y=v.y;V.z=v.z;redraw()},80)}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&pres)presEnd()});
$('mpres').onclick=presStart;$('pprev').onclick=()=>presGo(pres.i-1);$('pnext').onclick=()=>presGo(pres.i+1);$('pend').onclick=presEnd;
function exportFrame(f){const c=renderPNG(4000,{x0:f.x,y0:f.y,x1:f.x+f.w,y1:f.y+f.h});if(c)c.toBlob(b=>dl(b,(f.title||'khung').replace(/[^\p{L}\p{N} _-]/gu,'')+'.png'),'image/png')}
/* ---------- menu chuột phải ---------- */
cv.addEventListener('contextmenu',e=>{e.preventDefault();if(pres)return;if(editing)commitEdit();const w=toWorld(e.clientX,e.clientY),o=hitObj(w);if(o){if(!sel.has(o.id)){sel=expandGroups([o.id]);renderProps();redraw()}}else{sel.clear();renderProps();redraw()}showCtx(e.clientX,e.clientY,w)});
function showCtx(x,y,w){const m=$('ctx');m.innerHTML='';const items=[...sel].map(byId).filter(Boolean);const add2=(t,fn,dis)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.disabled=!!dis;b.onclick=()=>{m.hidden=true;fn()};m.appendChild(b)},hr=()=>m.appendChild(document.createElement('hr'));
 if(items.length){const one=items.length===1?items[0]:null;add2('✂️ Sao chép (Ctrl+C)',copySel);add2('⧉ Nhân đôi (Ctrl+D)',dupSel);add2('📋 Dán (Ctrl+V)',()=>pasteClip(30),!clip);hr();
  if(one&&canText(one))add2('✏️ Sửa chữ',()=>startEdit(one,w));if(one&&one.t==='frame')add2('🖼️ Xuất ảnh khung',()=>exportFrame(one));
  if(items.length>1)add2('⛓️ Nhóm (Ctrl+G)',()=>group(true));if(items.some(o=>o.g))add2('⛓️‍💥 Bỏ nhóm',()=>group(false));
  add2('⤒ Đưa lên trên cùng',()=>order(true));add2('⤓ Đưa xuống dưới cùng',()=>order(false));hr();
  const lk=items.every(o=>o.lock);add2(lk?'🔓 Mở khóa':'🔒 Khóa',()=>{items.forEach(o=>o.lock=!lk);commit();renderProps();redraw()});add2('🗑️ Xóa',delSel)}
 else{add2('📋 Dán',()=>pasteClip(30),!clip);add2('🗒️ Thêm ghi chú ở đây',()=>{const st=createBox('sticky',w.x,w.y,w.x,w.y,false);renderProps();redraw();startEdit(st)});add2('⤢ Vừa hết nội dung',fit);add2('▶ Trình chiếu',presStart)}
 m.hidden=false;m.style.left=Math.min(x,innerWidth-m.offsetWidth-8)+'px';m.style.top=Math.min(y,innerHeight-m.offsetHeight-8)+'px'}
/* ---------- khởi động ---------- */

// ===== svg export =====
function svgCtx(real,box){const out=[],stack=[];let n=0,P='';let st={fs:'#000',ss:'#000',lw:1,font:'16px sans-serif',ga:1,ld:[],lc:'butt',lj:'miter',ta:'start',tb:'alphabetic',m:[1,0,0,1,0,0],gr:0};
 const mt=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 const f=v=>+(+v).toFixed(2),M=()=>'matrix('+st.m.map(f).join(' ')+')',esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const pt=(x,y)=>f(x)+' '+f(y),has=()=>P.length>0;
 const arcPts=(cx,cy,rx,ry,rot,sa,ea,ccw)=>{let d=ea-sa;if(!ccw&&d<0)d+=Math.PI*2*Math.ceil(-d/(Math.PI*2));if(ccw&&d>0)d-=Math.PI*2*Math.ceil(d/(Math.PI*2));if(Math.abs(d)>Math.PI*2)d=Math.sign(d)*Math.PI*2;const N=Math.max(8,Math.ceil(Math.abs(d)/(Math.PI*2)*56)),c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<=N;i++){const a=sa+d*i/N,x=rx*Math.cos(a),y=ry*Math.sin(a);const X=cx+x*c-y*s,Y=cy+x*s+y*c;P+=(has()?'L':'M')+pt(X,Y)}};
 const g={
  get fillStyle(){return st.fs},set fillStyle(v){st.fs=v},get strokeStyle(){return st.ss},set strokeStyle(v){st.ss=v},get lineWidth(){return st.lw},set lineWidth(v){st.lw=v},
  get font(){return st.font},set font(v){st.font=v;real.font=v},get globalAlpha(){return st.ga},set globalAlpha(v){st.ga=v},get textAlign(){return st.ta},set textAlign(v){st.ta=v},get textBaseline(){return st.tb},set textBaseline(v){st.tb=v},
  get lineCap(){return st.lc},set lineCap(v){st.lc=v},get lineJoin(){return st.lj},set lineJoin(v){st.lj=v},shadowColor:'',shadowBlur:0,shadowOffsetX:0,shadowOffsetY:0,lineDashOffset:0,
  save(){stack.push(st);st={...st,gr:0}},restore(){for(let i=0;i<st.gr;i++)out.push('</g>');if(stack.length)st=stack.pop()},
  translate(x,y){st.m=mt(st.m,[1,0,0,1,x,y])},rotate(a){const c=Math.cos(a),s=Math.sin(a);st.m=mt(st.m,[c,s,-s,c,0,0])},scale(x,y){st.m=mt(st.m,[x,0,0,y,0,0])},setTransform(a,b,c,d,e,ff){st.m=[a,b,c,d,e,ff]},
  beginPath(){P=''},closePath(){P+='Z'},moveTo(x,y){P+='M'+pt(x,y)},lineTo(x,y){P+=(has()?'L':'M')+pt(x,y)},quadraticCurveTo(a,b,x,y){P+='Q'+pt(a,b)+' '+pt(x,y)},bezierCurveTo(a,b,c,d,x,y){P+='C'+pt(a,b)+' '+pt(c,d)+' '+pt(x,y)},
  rect(x,y,w,h){P+='M'+pt(x,y)+'L'+pt(x+w,y)+'L'+pt(x+w,y+h)+'L'+pt(x,y+h)+'Z'},
  roundRect(x,y,w,h,r){r=Array.isArray(r)?r[0]:(r||0);r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);P+='M'+pt(x+r,y)+'L'+pt(x+w-r,y)+'Q'+pt(x+w,y)+' '+pt(x+w,y+r)+'L'+pt(x+w,y+h-r)+'Q'+pt(x+w,y+h)+' '+pt(x+w-r,y+h)+'L'+pt(x+r,y+h)+'Q'+pt(x,y+h)+' '+pt(x,y+h-r)+'L'+pt(x,y+r)+'Q'+pt(x,y)+' '+pt(x+r,y)+'Z'},
  ellipse(cx,cy,rx,ry,rot,sa,ea,ccw){arcPts(cx,cy,rx,ry,rot||0,sa,ea,!!ccw)},arc(x,y,r,sa,ea,ccw){arcPts(x,y,r,r,0,sa,ea,!!ccw)},
  setLineDash(a){st.ld=a||[]},
  fill(){if(P)out.push('<path d="'+P+'" fill="'+esc(st.fs)+'"'+(st.ga<1?' opacity="'+st.ga+'"':'')+' transform="'+M()+'"/>')},
  stroke(){if(P)out.push('<path d="'+P+'" fill="none" stroke="'+esc(st.ss)+'" stroke-width="'+f(st.lw)+'" stroke-linecap="'+st.lc+'" stroke-linejoin="'+(st.lj==='miter'?'miter':st.lj)+'"'+(st.ld.length?' stroke-dasharray="'+st.ld.join(' ')+'"':'')+(st.ga<1?' opacity="'+st.ga+'"':'')+' transform="'+M()+'"/>')},
  fillRect(x,y,w,h){out.push('<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+esc(st.fs)+'"'+(st.ga<1?' opacity="'+st.ga+'"':'')+' transform="'+M()+'"/>')},
  strokeRect(x,y,w,h){out.push('<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="none" stroke="'+esc(st.ss)+'" stroke-width="'+f(st.lw)+'"'+(st.ld.length?' stroke-dasharray="'+st.ld.join(' ')+'"':'')+' transform="'+M()+'"/>')},
  clip(){const id='c'+(++n);out.push('<clipPath id="'+id+'"><path d="'+P+'" transform="'+M()+'"/></clipPath><g clip-path="url(#'+id+')">');st.gr++},
  measureText(t){real.font=st.font;return real.measureText(t)},
  fillText(t,x,y){if(t===''||t==null)return;const fo=st.font,sz=(/(\d+(?:\.\d+)?)px/.exec(fo)||[0,16])[1],fam=(fo.split(/px\s*/)[1]||'sans-serif').replace(/"/g,"'"),an={center:'middle',right:'end',end:'end'}[st.ta]||'start',bl={top:'text-before-edge',middle:'central',bottom:'text-after-edge',hanging:'hanging'}[st.tb]||'alphabetic';
   out.push('<text x="'+f(x)+'" y="'+f(y)+'" font-size="'+sz+'" font-family="'+esc(fam)+'"'+(/italic/.test(fo)?' font-style="italic"':'')+(/bold|700/.test(fo)?' font-weight="700"':'')+' text-anchor="'+an+'" dominant-baseline="'+bl+'" fill="'+esc(st.fs)+'"'+(st.ga<1?' opacity="'+st.ga+'"':'')+' transform="'+M()+'" xml:space="preserve">'+esc(t)+'</text>')},
  drawImage(im,x,y,w,h){let u='';try{u=im.toDataURL?im.toDataURL('image/png'):im.src}catch(e){}if(u)out.push('<image href="'+esc(u)+'" x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" preserveAspectRatio="none" transform="'+M()+'"/>')},
  done(){while(stack.length)g.restore();for(let i=0;i<st.gr;i++)out.push('</g>');const w=box.x1-box.x0,hh=box.y1-box.y0;return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="'+f(w)+'" height="'+f(hh)+'" viewBox="0 0 '+f(w)+' '+f(hh)+'"><rect width="100%" height="100%" fill="#ffffff"/>\n'+out.join('\n')+'\n</svg>'}};
 return g}
function exportSVG(){if(!B.objs.length)return toast('Bảng đang trống, chưa có gì để xuất');const bb=B.objs.map(bbox),pad=48,box={x0:Math.min(...bb.map(b=>b.x))-pad,y0:Math.min(...bb.map(b=>b.y))-pad,x1:Math.max(...bb.map(b=>b.x+b.w))+pad,y1:Math.max(...bb.map(b=>b.y+b.h))+pad};const g=svgCtx(ctx,box);g.translate(-box.x0,-box.y0);const sv=B.objs.map(o=>o._edit);drawScene(g,B.objs);const svg=g.done();dl(new Blob([svg],{type:'image/svg+xml'}),(B.name||'bang')+'.svg')}
$('m-svg').onclick=()=>{closeMenus();try{exportSVG()}catch(e){toast('Xuất SVG lỗi: '+e.message)}};
// ===== grid snap =====
function gridLbl(){$('m-grid').textContent='▦ Hít vào lưới: '+(snapOn?'bật':'tắt')}
$('m-grid').onclick=()=>{snapOn=!snapOn;localStorage.setItem('kb-bt-snap',snapOn?'1':'0');gridLbl();toast(snapOn?'Đã bật hít vào lưới 20 ô khi dời':'Đã tắt hít vào lưới')};gridLbl();
// ===== find =====
let fHits=[],fI=-1;
const objText=o=>[o.text,o.title,o.label,o.url,o.cells&&o.cells.flat().join(' ')].filter(Boolean).join(' ').toLowerCase();
function findRun(){const q=$('findin').value.trim().toLowerCase();fHits=q?B.objs.filter(o=>objText(o).includes(q)):[];fI=-1;$('findn').textContent=q?(fHits.length+' kết quả'):'';if(fHits.length)findGo(1)}
function findGo(d){if(!fHits.length)return;fI=(fI+d+fHits.length)%fHits.length;const o=fHits[fI],b=bbox(o);sel=new Set([o.id]);if(V.z<.5)V.z=.8;V.x=W/2-(b.x+b.w/2)*V.z;V.y=H/2-(b.y+b.h/2)*V.z;$('findn').textContent=(fI+1)+'/'+fHits.length;renderProps();redraw()}
function findOpen(){closeMenus();$('findbar').hidden=false;$('findin').focus();$('findin').select()}
$('m-find').onclick=findOpen;$('findx').onclick=()=>{$('findbar').hidden=true};$('findnext').onclick=()=>findGo(1);$('findprev').onclick=()=>findGo(-1);
$('findin').addEventListener('input',findRun);$('findin').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();findGo(e.shiftKey?-1:1)}if(e.key==='Escape')$('findbar').hidden=true});
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&!pres){e.preventDefault();findOpen()}},true);
// ===== backup reminder =====
function bkCheck(){const t=Math.max(+localStorage.getItem('kb-bt-file')||0,+localStorage.getItem('kb-bt-chung')||0),n=B&&B.objs.length;$('bk').hidden=!(n>=3&&Date.now()-t>3*864e5)}
$('bk').onclick=()=>{saveFile()};
const _sf=saveFile;saveFile=function(){_sf();try{localStorage.setItem('kb-bt-file',Date.now())}catch(e){}bkCheck()};
$('m-save').onclick=saveFile;
setInterval(bkCheck,20000);
// ===== touch =====
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touchMode=true;clearTimeout(lpT);lpX=e.clientX;lpY=e.clientY;if(ptrs.size===0)lpT=setTimeout(()=>{if(ptrs.size===1&&D&&((D.mode==='move'&&!D.moved)||D.mode==='marquee'||D.mode==='pan')){D=null;marquee=null;lpShown=Date.now();showCtx(lpX,lpY,toWorld(lpX,lpY));redraw()}},550)},true);
window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&Math.hypot(e.clientX-lpX,e.clientY-lpY)>10){clearTimeout(lpT);if(lastTap&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)>30)lastTap=null}},true);
window.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')return;clearTimeout(lpT);if(Math.hypot(e.clientX-lpX,e.clientY-lpY)>10)return;const t=Date.now();if(lastTap&&t-lastTap.t<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<30){lastTap=null;cv.dispatchEvent(new MouseEvent('dblclick',{clientX:e.clientX,clientY:e.clientY,bubbles:true}))}else lastTap={t,x:e.clientX,y:e.clientY}});

// ===== dùng chung giữa web và tool trên Win =====
let sdb=null;const kho2=()=>sdb?Promise.resolve(sdb):new Promise((res,rej)=>{const r=indexedDB.open('kb-bang-trang-chung',1);r.onupgradeneeded=()=>r.result.createObjectStore('y',{keyPath:'id'});r.onsuccess=()=>res(sdb=r.result);r.onerror=()=>rej(r.error)});
const yy=async(mode,fn)=>{const d=await kho2();return new Promise((res,rej)=>{const t=d.transaction('y',mode),r=fn(t.objectStore('y'));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})};
const G='ghi-chu';let dbT=0,dangDB=false;
function dongBoSoon(ms){if(!KC.on)return;clearTimeout(dbT);dbT=setTimeout(dongBo,ms||700)}
const khoaAnh=objs=>[...new Set(objs.filter(o=>o.t==='image'&&o.img).map(o=>o.img))];
async function guiAnh(id,L){const can=khoaAnh(L.objs);if(!can.length)return;const co=new Set((await KC.goi(G+'/'+id+'/anh')).keys);for(const k of can)if(!co.has(k)&&L.assets[k])await KC.goi(G+'/'+id+'/anh/'+k,L.assets[k])}
async function layAnh(id,objs,co){const a={};for(const k of khoaAnh(objs))if(!co[k])try{a[k]=(await KC.goi(G+'/'+id+'/anh/'+k)).data}catch(e){}return a}
async function day(id,L,rev){await guiAnh(id,L);const r=await KC.goi(G+'/'+id,{base:rev,name:L.name,data:{objs:L.objs}});if(r.ok)await yy('readwrite',s=>s.put({id,rev:r.rev,base:KC.J(L.objs),name:L.name}));return r.ok}
async function dongBo(){
  clearTimeout(dbT);if(!KC.on||!db||dangDB)return;dangDB=true;
  try{await KC.khoa('kb-chung-ghi-chu',async()=>{
    const {items}=await KC.goi(G),M=new Map(items.map(x=>[x.id,x])),Ls=new Map((await dbAll()).map(b=>[b.id,b])),Ys=new Map((await yy('readonly',s=>s.getAll())).map(y=>[y.id,y]));
    const bao=async id=>{if(kenh)kenh.postMessage({id});await docLai(id)};
    for(const id of new Set([...M.keys(),...Ls.keys(),...Ys.keys()])){
      const L=Ls.get(id),S=M.get(id),Y=Ys.get(id);
      if(!L){
        if(!S||S.deleted){if(Y)await yy('readwrite',s=>s.delete(id));continue}
        if(Y&&S.rev===Y.rev){const r=await KC.goi(G+'/'+id,{base:S.rev,name:S.name,deleted:true});if(r.ok)await yy('readwrite',s=>s.delete(id));continue} // ông đã xóa ở đây
        const it=(await KC.goi(G+'/'+id)).item;if(!it||!it.data)continue;const objs=it.data.objs||[],assets=await layAnh(id,objs,{});
        await dbGhep(id,c=>c||{id,name:it.name,objs,assets,view:{x:0,y:0,z:1,set:false},updated:it.updated,rev:1});await yy('readwrite',s=>s.put({id,rev:it.rev,base:KC.J(objs),name:it.name}));await bao(id);continue}
      if(!S){if(!Y&&!L.objs.length)continue;await day(id,L,0);continue} // bảng trống chưa dùng thì chưa gửi
      const suaDay=!Y||KC.J(L.objs)!==Y.base||L.name!==Y.name;
      if(S.deleted){if(Y&&!suaDay){await dbDel(id);await yy('readwrite',s=>s.delete(id));await bao(id)}else await day(id,L,S.rev);continue}
      if(Y&&S.rev===Y.rev){if(suaDay)await day(id,L,S.rev);continue}
      const it=(await KC.goi(G+'/'+id)).item;if(!it||!it.data)continue;const kia=it.data.objs||[],moi=await layAnh(id,kia,L.assets),bs=Y?JSON.parse(Y.base):[];
      const r=await dbGhep(id,c=>c?{...c,objs:KC.ghep(bs,c.objs,kia),name:Y&&c.name===Y.name?it.name:c.name,assets:{...c.assets,...moi},rev:(c.rev||0)+1,updated:Date.now()}:null);
      if(!r)continue;await yy('readwrite',s=>s.put({id,rev:it.rev,base:KC.J(kia),name:it.name}));await bao(id);
      if(KC.J(r.objs)!==KC.J(kia)||r.name!==it.name)await day(id,r,it.rev);
    }
    // bảng trống tự tạo lúc mới mở thì bỏ đi khi đã có bảng thật từ bên kia
    const that=boards.filter(b=>b.objs.length||Ys.has(b.id)||M.has(b.id));
    for(const b of [...boards])if(!b.objs.length&&/^Bảng 1$/.test(b.name)&&!M.has(b.id)&&!Ys.has(b.id)&&that.length&&!dirty&&!ban()){await dbDel(b.id);boards=boards.filter(x=>x!==b);if(B===b){B=null;loadBoard(that[0])}else fillBsel()}
    localStorage.setItem('kb-bt-chung',Date.now())})}
  catch(e){}
  dangDB=false;chungLbl();if(!document.hidden)dbT=setTimeout(dongBo,KC.ok?4000:15000)}
function chungLbl(){const m=$('m-chung');if(KC.tool){m.hidden=true}else{m.hidden=/iPhone|iPad|Android/i.test(navigator.userAgent);m.textContent=KC.on?'🔗 Dùng chung với tool Win: bật'+(KC.ok?'':' (tool chưa mở)'):'🔗 Dùng chung với tool Win: tắt'}
  if(!dirty&&/^Đã lưu|^$|chung/.test($('saved').textContent)&&KC.on)$('saved').textContent=KC.ok?'Đã lưu ✓ · chung với '+(KC.tool?'web':'tool'):'Đã lưu ✓';try{bkCheck()}catch(e){}}
$('m-chung').onclick=async()=>{closeMenus();if(KC.on){KC.tat();chungLbl();return toast('Đã tắt dùng chung. Ghi chú ở đây vẫn còn nguyên.')}
  toast('Đang tìm tool trên máy này…');try{await KC.bat();toast('Đã nối với tool. Ghi chú trên web và trong tool giờ là một.');dongBo()}catch(e){toast('Chưa thấy tool. Ông mở Kho báu trên Win trước rồi bấm lại; Chrome hỏi quyền truy cập thiết bị thì bấm Cho phép.',7000)}chungLbl()};
(async()=>{resize();try{db=await idb();boards=await dbAll()}catch(e){memOnly=true;db=null;boards=[]}
 if(!boards.length){const b=newBoard('Bảng 1');boards.push(b);await dbPut(b)}
 const last=localStorage.getItem('kb-bt-last');loadBoard(boards.find(b=>b.id===last)||boards[0]);$('saved').textContent=memOnly?'Trình duyệt không cho lưu: nhớ bấm Tệp → Lưu ra file':'';
 bkCheck();chungLbl();dongBo();window.__bt={get B(){return B},get V(){return V},get sel(){return sel},byId,setTool,fit,commit,template,boardsRef:()=>boards}})();
})();
