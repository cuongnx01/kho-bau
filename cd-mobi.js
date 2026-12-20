'use strict';
/* MOBI: đọc (qua KBMobi) và ghi (tự viết, MOBI6 không nén) */
(function(){
const enc=new TextEncoder();
const u32=(v)=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255],u16=(v)=>[(v>>>8)&255,v&255];
function put32(a,o,v){a[o]=(v>>>24)&255;a[o+1]=(v>>>16)&255;a[o+2]=(v>>>8)&255;a[o+3]=v&255}
function put16(a,o,v){a[o]=(v>>>8)&255;a[o+1]=v&255}
const b64u8=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

async function toJpeg(src){
  const im=new Image();await new Promise(r=>{im.onload=im.onerror=r;im.src=src});
  let w=im.naturalWidth||1,h=im.naturalHeight||1;const mx=900;if(w>mx){h=Math.round(h*mx/w);w=mx}
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.8));return new Uint8Array(await b.arrayBuffer());
}
async function htmlToMobi(html,title,author){
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');
  const imgs=[];
  for(const im of [...d.querySelectorAll('img')]){
    const s=im.getAttribute('src')||'';
    if(/^data:image\//i.test(s)){try{imgs.push(await toJpeg(s));im.setAttribute('recindex',String(imgs.length).padStart(5,'0'));im.removeAttribute('src');im.removeAttribute('width');im.removeAttribute('height');im.removeAttribute('style')}catch(_){im.remove()}}
    else im.remove();
  }
  /* làm sạch thuộc tính: MOBI6 chỉ cần thẻ đơn giản */
  const keep={recindex:1,colspan:1,rowspan:1,align:1};
  for(const el of d.body.querySelectorAll('*')){
    const al=/text-align:\s*(center|right|justify)/.exec(el.getAttribute('style')||'');
    for(const a of [...el.attributes])if(!keep[a.name])el.removeAttribute(a.name);
    if(al&&/^(P|DIV|H[1-6])$/.test(el.tagName))el.setAttribute('align',al[1]);
  }
  for(const el of [...d.body.querySelectorAll('script,style,link,meta,iframe,object,svg')])el.remove();
  let body=d.body.innerHTML.replace(/<div[^>]*><\/div>/g,'<mbp:pagebreak/>');
  /* thẻ đóng cho img/br/hr theo kiểu XHTML */
  body=body.replace(/<(img|br|hr)([^>]*?)\/?>/g,'<$1$2/>');
  const full='<html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/><guide></guide></head><body>'+body+'</body></html>';
  const text=enc.encode(full);
  /* tách bản ghi chữ 4096 byte, không cắt giữa ký tự UTF-8 */
  const recs=[];let p=0;
  while(p<text.length){let e=Math.min(p+4096,text.length);while(e<text.length&&e>p&&(text[e]&0xC0)===0x80)e--;recs.push(text.subarray(p,e));p=e}
  if(!recs.length)recs.push(new Uint8Array(0));
  const nText=recs.length;
  /* bản ghi 0 */
  const name=enc.encode(title||'Sách'),au=enc.encode(author||'Không rõ');
  const exth=[];const er=(t,v)=>{exth.push(...u32(t),...u32(8+v.length),...v)};
  er(100,au);er(503,name);er(501,enc.encode('EBOK'));er(524,enc.encode('vi'));
  let exthLen=12+exth.length;const pad=(4-(exthLen%4))%4;exthLen+=pad;
  const EX=new Uint8Array(exthLen);EX.set(enc.encode('EXTH'),0);put32(EX,4,exthLen);put32(EX,8,4);EX.set(exth,12);
  const HL=232,rec0Head=16+HL;
  const nameOff=rec0Head+exthLen;
  let r0len=nameOff+name.length+2;r0len+=(4-(r0len%4))%4;r0len+=1024; /* đệm cuối như các sách thật */
  const R0=new Uint8Array(r0len);
  put16(R0,0,1);put32(R0,4,text.length);put16(R0,8,nText);put16(R0,10,4096);
  const M=16;R0.set(enc.encode('MOBI'),M);put32(R0,M+4,HL);put32(R0,M+8,2);put32(R0,M+12,65001);put32(R0,M+16,(Math.random()*0xFFFFFFFF)>>>0);put32(R0,M+20,6);
  for(let i=24;i<64;i+=4)put32(R0,M+i,0xFFFFFFFF);
  put32(R0,M+64,nText+1+imgs.length+1);
  put32(R0,M+68,nameOff);put32(R0,M+72,name.length);put32(R0,M+76,0x042A);put32(R0,M+88,6);
  put32(R0,M+92,imgs.length?nText+1:0xFFFFFFFF);
  put32(R0,M+112,0x40);put32(R0,M+148,0xFFFFFFFF);put32(R0,M+152,0xFFFFFFFF);
  put16(R0,M+164+16,1);put16(R0,M+164+18,nText+imgs.length);
  put32(R0,M+188,0xFFFFFFFF);put32(R0,M+196,0xFFFFFFFF);put32(R0,M+212,0xFFFFFFFF);put32(R0,M+220,0xFFFFFFFF);put32(R0,M+228,0xFFFFFFFF);
  R0.set(EX,rec0Head);R0.set(name,nameOff);
  const eof=new Uint8Array([0xE9,0x8E,0x0D,0x0A]);
  const all=[R0,...recs,...imgs,eof];
  /* tiêu đề PalmDB */
  const nrec=all.length,hdr=78+nrec*8+2;let off=hdr;const H=new Uint8Array(hdr);
  const nm=enc.encode((title||'Sach').replace(/[^\x20-\x7e]/g,'_').slice(0,31));H.set(nm,0);
  const now=Math.floor(Date.now()/1000)+2082844800;put32(H,36,now);put32(H,40,now);H.set(enc.encode('BOOKMOBI'),60);put32(H,68,2*nrec-1);put16(H,76,nrec);
  all.forEach((r,i)=>{put32(H,78+i*8,off);H[78+i*8+4]=0;H[78+i*8+5]=(i>>16)&255;H[78+i*8+6]=(i>>8)&255;H[78+i*8+7]=i&255;off+=r.length});
  return new Blob([H,...all],{type:'application/x-mobipocket-ebook'});
}

async function dataUrlOf(blobUrl){const b=await (await fetch(blobUrl)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}
async function mobiToHtml(file){
  const K=window.KBMobi;let book=null;
  try{book=await K.initMobiFile(file)}catch(e1){try{book=await K.initKf8File(file)}catch(e2){throw new Error('Không đọc được file này (có thể có khóa bản quyền DRM hoặc bị hỏng)')}}
  const meta=book.getMetadata?book.getMetadata():{};let html='';
  try{
    for(const sp of book.getSpine()){
      const ch=book.loadChapter(sp.id);if(!ch)continue;
      const dd=new DOMParser().parseFromString('<body>'+ch.html+'</body>','text/html');
      for(const im of dd.querySelectorAll('img')){const s=im.getAttribute('src')||'';if(s.startsWith('blob:')){try{im.setAttribute('src',await dataUrlOf(s))}catch(_){im.remove()}}else if(!/^data:/.test(s))im.remove();im.removeAttribute('style')}
      for(const a of dd.querySelectorAll('a'))a.removeAttribute('href');
      for(const el of dd.querySelectorAll('script,style,link'))el.remove();
      html+=dd.body.innerHTML;
    }
  }finally{try{book.destroy()}catch(_){}}
  return {html,title:(meta&&meta.title)||''};
}
window.CDM={htmlToMobi,mobiToHtml};
})();
