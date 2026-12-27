'use strict';
/* Quay video ngay trên máy: chép cảnh đang chạy sang khung 720×1280, kèm tiếng và chữ. Không gửi gì ra ngoài */
/* ---- Đường tiếng chung: vừa ra loa, vừa vào video ---- */
const TIENG=(()=>{let ac=null,ra=null,ghi=null;const daNoi=new WeakSet();
 const mo=()=>{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();ra=ac.createGain();ra.connect(ac.destination)}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac};
 /* gắn thẻ audio vào đường tiếng chung; chỉ gắn khi đang quay, để máy không quay thì vẫn phát như thường */
 const noi=a=>{if(!ghi||daNoi.has(a))return;try{mo().createMediaElementSource(a).connect(ra);daNoi.add(a)}catch(e){/* thẻ này giữ đường tiếng riêng */}};
 return {mo,ra:()=>{mo();return ra},noi,batGhi:()=>{mo();if(!ghi){ghi=ac.createMediaStreamDestination();ra.connect(ghi)}return ghi.stream}}})();
const QUAY=(()=>{
 const W=720,H=1280,NHIP=50;let q=null;
 const LOAI=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp8,opus','video/webm'];
 const kieu=()=>window.MediaRecorder?LOAI.find(k=>MediaRecorder.isTypeSupported(k))||'':'';
 /* app bản cũ chưa biết lưu video thì không quay */
 const co=()=>!!(kieu()&&HTMLCanvasElement.prototype.captureStream&&(window.AudioContext||window.webkitAudioContext)&&(!MAY||MAY.tepDau));
 /* ---- chép SVG đang chạy ---- */
 const anh=new Map(),loc=new Map();
 const layAnh=u=>{let a=anh.get(u);if(!a){a=new Image();a.src=u;anh.set(u,a)}return a.complete&&a.naturalWidth?a:null};
 const locAnh=(u,a,f)=>{const k=f+'|'+u;let c=loc.get(k);if(!c){c=document.createElement('canvas');c.width=a.naturalWidth;c.height=a.naturalHeight;const g=c.getContext('2d');g.filter=f;g.drawImage(a,0,0);loc.set(k,c)}return c};
 const so_=(e,k,m=0)=>{const v=parseFloat(e.getAttribute(k));return isNaN(v)?m:v};
 function to(g,e,mau,duong,mo_){ // tô một hình bằng màu hoặc dải màu
  if(!mau||mau==='none')return;const m=/url\("?#([^")]+)/.exec(mau);
  if(!m){g.globalAlpha=mo_;g.fillStyle=mau;g.fill(duong);return}
  const d=document.getElementById(m[1]);if(!d)return;const b=e.getBBox(),pt=(k,x)=>{const v=d.getAttribute(k);return v===null?x:/%$/.test(v)?parseFloat(v)/100:+v};g.save();g.clip(duong);g.translate(b.x,b.y);g.scale(b.width||1,b.height||1);
  const r=d.tagName[0]==='r'?g.createRadialGradient(pt('cx',.5),pt('cy',.5),0,pt('cx',.5),pt('cy',.5),pt('r',.5)):g.createLinearGradient(pt('x1',0),pt('y1',0),pt('x2',1),pt('y2',0));
  for(const s of d.children){const c=s.getAttribute('stop-color')||'#000',o=s.getAttribute('stop-opacity');r.addColorStop((v=>/%$/.test(v)?parseFloat(v)/100:+v||0)(s.getAttribute('offset')||'0'),o===null?c:c+Math.round(+o*255).toString(16).padStart(2,'0'))}
  g.globalAlpha=mo_;g.fillStyle=r;g.fillRect(0,0,1,1);g.restore()}
 const DUONG=new WeakMap();
 function duongCua(e){let d=DUONG.get(e);if(d)return d;d=new Path2D();const t=e.tagName;
  if(t==='path')d=new Path2D(e.getAttribute('d'));else if(t==='circle')d.arc(so_(e,'cx'),so_(e,'cy'),so_(e,'r'),0,7);else if(t==='ellipse')d.ellipse(so_(e,'cx'),so_(e,'cy'),so_(e,'rx'),so_(e,'ry'),0,0,7);else if(t==='rect')d.rect(so_(e,'x'),so_(e,'y'),so_(e,'width'),so_(e,'height'));else return null;DUONG.set(e,d);return d}
 function chep(g,e,mo_,f,goc){const t=e.tagName;if(t==='defs'||t==='title')return;const s=getComputedStyle(e),o=mo_*(+s.opacity);if(o<.01||s.display==='none')return;
  let ff=f;if(s.filter&&s.filter!=='none')ff=/url\(/.test(s.filter)?'brightness(.86) saturate(.95)':s.filter;
  if(e.getAttribute&&e.getAttribute('filter')&&/url/.test(e.getAttribute('filter')))ff='brightness(.86) saturate(.95)';
  if(t==='g'||t==='svg'){for(const c of e.children)chep(g,c,o,ff,goc);return}
  const m=e.getScreenCTM();if(!m)return;g.setTransform(goc.k*m.a,goc.k*m.b,goc.k*m.c,goc.k*m.d,goc.k*(m.e-goc.x)+goc.X,goc.k*(m.f-goc.y)+goc.Y);
  if(t==='image'){const u=e.getAttribute('href'),a=layAnh(u);if(!a)return;let x=so_(e,'x'),y=so_(e,'y'),w=so_(e,'width'),h=so_(e,'height'),n=a.naturalWidth,c=a.naturalHeight,src=ff?locAnh(u,a,ff):a;g.globalAlpha=o;
   if(/slice/.test(e.getAttribute('preserveAspectRatio')||'')){const k=Math.max(w/n,h/c),sw=w/k,sh=h/k;g.drawImage(src,(n-sw)/2,(c-sh)/2,sw,sh,x,y,w,h)}else{const k=Math.min(w/n,h/c),dw=n*k,dh=c*k;g.drawImage(src,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}return}
  if(t==='text'){g.font=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;g.textAlign={middle:'center',end:'right'}[s.textAnchor]||'left';g.globalAlpha=o;if(s.stroke&&s.stroke!=='none'){g.strokeStyle=s.stroke;g.lineWidth=parseFloat(s.strokeWidth)||1;g.lineJoin='round';g.strokeText(e.textContent,so_(e,'x'),so_(e,'y'))}g.fillStyle=s.fill;g.fillText(e.textContent,so_(e,'x'),so_(e,'y'));return}
  const d=duongCua(e);if(!d)return;to(g,e,s.fill,d,o*(+s.fillOpacity));
  if(s.stroke&&s.stroke!=='none'){g.globalAlpha=o*(+s.strokeOpacity);g.strokeStyle=s.stroke;g.lineWidth=parseFloat(s.strokeWidth)||1;g.lineCap=s.strokeLinecap;g.setLineDash(s.strokeDasharray==='none'?[]:s.strokeDasharray.split(/[ ,]+/).map(parseFloat));g.lineDashOffset=parseFloat(s.strokeDashoffset)||0;g.stroke(d);g.setLineDash([])}}
 /* ---- chữ ---- */
 const phong=(g,co_,dam)=>{g.font=`${dam} ${co_}px BV,system-ui,sans-serif`};
 function ngat(g,t,rong){const o=[];let d='';for(const w of String(t).split(/\s+/)){const z=d?d+' '+w:w;if(g.measureText(z).width>rong&&d){o.push(d);d=w}else d=z}if(d)o.push(d);return o}
 function khoiChu(g,t,y,cao,co_,dam,mau){let ds;for(;;co_-=2){phong(g,co_,dam);ds=ngat(g,t,W-72);if(ds.length*co_*1.34<=cao||co_<=20)break}g.fillStyle=mau;g.textAlign='center';const y0=y+(cao-ds.length*co_*1.34)/2+co_;ds.forEach((x,i)=>g.fillText(x,W/2,y0+i*co_*1.34))}
 /* chữ niệm: từ đang gõ sáng lên */
 function chuMo(g,ds,y,cao){let co_=46;phong(g,co_,700);const hang=[[]];let r=0;for(const x of ds){const w=g.measureText(x[0]+' ').width;if(r+w>W-80){hang.push([]);r=0}hang[hang.length-1].push([...x,w]);r+=w}const y0=y+(cao-hang.length*62)/2+46;g.textAlign='left';hang.forEach((h,i)=>{let x=(W-h.reduce((a,b)=>a+b[2],0))/2;for(const [t,c,w] of h){g.fillStyle=c==='nay'?'#b3261e':c==='roi'?'#a98d7c':'#4a1f18';g.fillText(t,x,y0+i*62);x+=w}})}
 function nenVe(g){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#fbf1dd';g.fillRect(0,0,W,H);g.fillStyle='#b3261e';g.fillRect(0,0,W,132);g.fillStyle='#f3b53f';g.fillRect(0,132,W,6)}
 const chan=g=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;phong(g,30,800);g.textAlign='center';g.fillStyle='#b3261e';g.fillText(TENAPP(),W/2,H-30)};
 function khung(){if(!q)return;const g=q.g;nenVe(g);khoiChu(g,q.ten,14,104,46,800,'#fff6e2');
  if(q.ket){const s=(performance.now()-q.ketTu)/1000;if(q.anhCuoi)g.drawImage(q.anhCuoi,0,138,W,q.anhCuoi.height);g.fillStyle='rgba(251,241,221,'+Math.min(.93,s*2)+')';g.fillRect(0,138,W,H-138);if(s>.25){khoiChu(g,q.ket[0],330,190,58,800,'#b3261e');khoiChu(g,q.ket[1]||'',540,170,36,600,'#4a1f18');khoiChu(g,q.ket[2]||'Làm một việc lành nhỏ mỗi ngày cùng app',930,60,30,400,'#7b5648');khoiChu(g,TENAPP(),985,90,56,800,'#b3261e')}return}
  const e=q.canh;if(e&&e.isConnected){const r=e.getBoundingClientRect();if(r.width>10){const k=Math.min(W/r.width,(q.chu?860:920)/r.height),cao=r.height*k,X=(W-r.width*k)/2;q.cao=cao;g.save();g.beginPath();g.rect(X,138,r.width*k,cao);g.clip();const goc={x:r.left,y:r.top,X,Y:138,k};for(const s of e.children)if(s.tagName==='svg')chep(g,s,1,'',goc);else if(s.tagName==='CANVAS'&&s.width){const o=+getComputedStyle(s).opacity;if(o>.01){const b=s.getBoundingClientRect();g.setTransform(1,0,0,1,0,0);g.globalAlpha=o;g.drawImage(s,k*(b.left-r.left)+X,k*(b.top-r.top)+138,b.width*k,b.height*k)}}g.restore()}}
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const y=138+(q.cao||920)+6,con=H-66-y,c=q.lay();if(Array.isArray(c))chuMo(g,c,y,con);else if(c)khoiChu(g,c,y,con,40,600,'#4a1f18');chan(g)}
 /* ---- điều khiển ---- */
 /* o: {ten, canh: phần tử chứa cảnh, lay: () => chữ đang hiện} */
 function bat(o){huy();if(!co())return false;try{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{alpha:false}),am=TIENG.batGhi(),s=c.captureStream(1000/NHIP),k=kieu();q={...o,c,g,cao:920,kq:null,phan:[],k};
   for(const i of o.canh.querySelectorAll('image'))layAnh(i.getAttribute('href'));
   const r=new MediaRecorder(new MediaStream([...s.getVideoTracks(),...am.getAudioTracks()]),{mimeType:k,videoBitsPerSecond:3e6,audioBitsPerSecond:96e3}),m=q;q.r=r;r.ondataavailable=e=>e.data.size&&m.phan.push(e.data);m.xong=new Promise(ok=>r.onstop=()=>{s.getTracks().forEach(t=>t.stop());ok(m.bo?null:new Blob(m.phan,{type:k.split(';')[0]}))});
   khung();r.start(1000);q.tho=setInterval(()=>{try{khung()}catch(e){/* bỏ một khung */}},NHIP);return true}catch(e){q=null;return false}}
 const doiCanh=e=>{if(q){q.canh=e;for(const i of e.querySelectorAll('image'))layAnh(i.getAttribute('href'))}};
 /* dừng quay, thêm màn kết 2,6 giây. Trả hứa cho tệp video */
 function dung(ket){if(!q||q.ket)return null;const m=q;try{const a=document.createElement('canvas');a.width=W;a.height=H-138;a.getContext('2d').drawImage(m.c,0,138,W,H-138,0,0,W,H-138);m.anhCuoi=a}catch(e){}m.ket=ket;m.ketTu=performance.now();setTimeout(()=>{clearInterval(m.tho);if(m.r.state!=='inactive')m.r.stop();if(q===m)q=null},2600);return m.xong}
 function huy(){if(!q)return;const m=q;q=null;m.bo=true;clearInterval(m.tho);try{if(m.r.state!=='inactive')m.r.stop()}catch(e){}}
 return {co,bat,dung,huy,doiCanh,dangQuay:()=>!!q&&!q.ket,_chep:(g,svg,goc)=>chep(g,svg,1,'',goc)}})();

/* ---- Gửi ảnh, video sang ứng dụng khác ---- */
const MANGXH=[['tiktok','TikTok'],['facebook','Facebook'],['youtube','YouTube'],['zalo','Zalo']];
let choTep=null;window.xongTep=(ok,ly)=>{const f=choTep;choTep=null;if(f)f(ok,ly)};
/* viec: 'luu', 'chia' hoặc tên ứng dụng trong MANGXH */
async function guiTep(blob,ten,loi,viec){const duoi=blob.type==='image/png'?'png':/mp4/.test(blob.type)?'mp4':'webm',tep=ten+'.'+duoi;
 if(MAY&&MAY.tepDau){if(choTep)return bao('Đang gửi tệp trước, chờ một chút.');return new Promise(ok=>{choTep=(r,ly)=>{if(r)bao(viec==='luu'?(duoi==='png'?'Đã lưu ảnh ✓':'Đã lưu video ✓'):'');else bao(ly==='thieu'?`Máy chưa cài ${(MANGXH.find(x=>x[0]===viec)||['','ứng dụng này'])[1]}.`:'Máy không lưu được tệp này.');if(r&&viec!=='luu')TIN.className='';ok(r)};
   (async()=>{try{MAY.tepDau(duoi);const b=new Uint8Array(await blob.arrayBuffer()),N=393216;for(let i=0;i<b.length;i+=N){let s='';const p=b.subarray(i,i+N);for(let k=0;k<p.length;k+=8192)s+=String.fromCharCode.apply(null,p.subarray(k,k+8192));MAY.tepThem(btoa(s));if(i%(N*4)===0)await new Promise(r=>setTimeout(r))}MAY.tepXong(tep,viec,loi||'')}catch(e){xongTep(false)}})()})}
 const f=new File([blob],tep,{type:blob.type});if(viec!=='luu')try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:loi});return true}}catch(e){if(e.name==='AbortError')return false}
 const a=tao('a',{href:URL.createObjectURL(blob),download:tep});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);bao(viec==='luu'?'Đã lưu vào mục Tải xuống ✓':'Đã lưu tệp. Mở ứng dụng kia rồi chọn tệp vừa lưu để đăng.');return true}
const hangXH=(lay,ten,loi)=>tao('div',{class:'mxh',role:'group','aria-label':'Đăng lên mạng xã hội'},MANGXH.map(([k,t])=>tao('button',{class:'xh-'+k,onclick:async()=>{const b=await lay();if(b)guiTep(b,ten,loi,k)}},t)),tao('button',{onclick:async()=>{const b=await lay();if(b)guiTep(b,ten,loi,'chia')}},'Nơi khác'));
/* hộp xem lại video rồi lưu hoặc đăng */
function moVideo(blob,ten,loi){const u=URL.createObjectURL(blob),v=tao('video',{class:'videoxem',src:u,controls:true,playsinline:true,preload:'auto','aria-label':'Xem lại video'}),mb_=(blob.size/1048576).toFixed(1).replace('.',',');NGHE.dung();
 mo(tao('h1',{},'Video của bạn'),v,tao('p',{class:'nhat',style:'text-align:center;margin:8px 0 12px'},`Đủ hình, tiếng và chữ, ${mb_} MB.`),tao('button',{class:'nut',onclick:()=>guiTep(blob,ten,loi,'luu')},'Lưu video'),tao('h2',{style:'margin:16px 0 8px'},'Đăng lên'),hangXH(async()=>blob,ten,loi),tao('p',{class:'nhat',style:'margin:10px 0 0'},'App mở sẵn ứng dụng kèm video, bạn viết thêm lời rồi bấm đăng.'),tao('button',{class:'nut phu',style:'margin-top:14px',onclick:dong},'Đóng'));$('#hop').addEventListener('close',()=>{v.pause();setTimeout(()=>URL.revokeObjectURL(u),2e3)},{once:true})}
/* cụm nút sau khi xong một mục. o: {anh, video: hứa tệp, ten, loi, link: () => địa chỉ} */
function cumChia(o){const t=[];const nut=(c,f,p)=>tao('button',{class:'nut'+(p?' phu':''),onclick:f},c);
 if(o.video){const n=nut('Đang dựng video…',null);n.disabled=true;o.video.then(b=>{if(!b||b.size<2e4){n.remove();return}n.disabled=false;n.textContent='Lưu video, đăng lên mạng';n.onclick=()=>moVideo(b,o.ten,o.loi)});t.push(n)}
 const h=tao('div',{class:'hang',style:t.length?'margin-top:9px':''},nut('Lưu ảnh',o.anh,!!t.length),o.link?nut('Gửi link',()=>guiLink(o.link,o.loi),true):null);t.push(h);return tao('div',{class:'cumchia'},t)}
