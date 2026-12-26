'use strict';
/* Ảnh 3D dựng sẵn, nằm trong app nên không cần mạng. Tên ảnh: le/ đồ lễ, con/ con vật, den/ đèn, ng/ người, nen/ cảnh nền, tt/ trang trí, vat/ đồ khác, cay/ thân cây phúc */
const A3=(()=>{
 const g=window.A3TEP||{},v=typeof BAN==='object'?BAN.so:0,u=k=>g[k]||`anh/${k}.webp?v=${v}`,nho={};
 const im=(k,x,y,w,h=w,o='')=>`<image href="${u(k)}" x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" ${o}/>`;
 const nen=k=>`<rect width="360" height="460" fill="${/_d$/.test(k)?'#1b1a45':'#cfe0e6'}"/>`+im('nen/'+k,0,0,360,460,'preserveAspectRatio="xMidYMid slice"');
 /* ảnh lưu lại: chép ảnh vào thẳng trong hình, vì hình vẽ ra ảnh không tự tải tệp ngoài */
 const lay=a=>nho[a]||(nho[a]=fetch(a).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>new Promise((ok,hong)=>{const f=new FileReader();f.onload=()=>ok(f.result.replace(/^data:[^;,]*/,'data:image/webp'));f.onerror=hong;f.readAsDataURL(b)})).catch(()=>{delete nho[a];return ''}));
 async function nhung(s){const ds=[...new Set([...s.matchAll(/href="(anh\/[^"]+)"/g)].map(x=>x[1]))],d={};await Promise.all(ds.map(async a=>d[a]=await lay(a)));return s.replace(/href="(anh\/[^"]+)"/g,(_,a)=>`href="${d[a]}"`)}
 return {im,nen,nhung,u}})();
