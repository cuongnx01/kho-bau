'use strict';
/* Chuyển đổi phông chữ: TTF, OTF, WOFF, WOFF2 */
(function(){
const dv=u8=>new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
const tagOf=(d,o)=>String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3));
const pad4=n=>(n+3)&~3;
function checksum(u8){let s=0;const n=pad4(u8.length);for(let i=0;i<n;i+=4){const v=((u8[i]||0)<<24|(u8[i+1]||0)<<16|(u8[i+2]||0)<<8|(u8[i+3]||0))>>>0;s=(s+v)>>>0}return s}
function kind(u8){
  if(u8.length<12)return null;const d=dv(u8),t=tagOf(d,0);
  if(t==='wOFF')return 'woff';if(t==='wOF2')return 'woff2';if(t==='OTTO')return 'otf';if(t==='true'||d.getUint32(0)===0x00010000)return 'ttf';if(t==='ttcf')return 'ttc';return null;
}
/* sfnt <-> bảng */
function readSfnt(u8){const d=dv(u8),n=d.getUint16(4),tables={};for(let i=0;i<n;i++){const o=12+i*16,tag=tagOf(d,o),off=d.getUint32(o+8),len=d.getUint32(o+12);tables[tag]=u8.slice(off,off+len)}return {flavor:d.getUint32(0),tables}}
function writeSfnt(flavor,tables){
  const tags=Object.keys(tables).sort(),n=tags.length;let sr=1,es=0;while(sr*2<=n){sr*=2;es++}
  const hdr=12+16*n;let total=hdr;for(const t of tags)total+=pad4(tables[t].length);
  const out=new Uint8Array(total),d=dv(out);d.setUint32(0,flavor);d.setUint16(4,n);d.setUint16(6,sr*16);d.setUint16(8,es);d.setUint16(10,n*16-sr*16);
  let off=hdr;tags.forEach((t,i)=>{const o=12+i*16,b=tables[t];for(let k=0;k<4;k++)out[o+k]=t.charCodeAt(k);
    if(t==='head'){b[8]=b[9]=b[10]=b[11]=0}
    d.setUint32(o+4,checksum(b));d.setUint32(o+8,off);d.setUint32(o+12,b.length);out.set(b,off);off+=pad4(b.length)});
  /* checkSumAdjustment */
  const hi=tags.indexOf('head');if(hi>=0){const ho=d.getUint32(12+hi*16+8);d.setUint32(ho+8,(0xB1B0AFBA-checksum(out))>>>0)}
  return out;
}
/* WOFF */
function woffToSfnt(u8){
  const d=dv(u8),flavor=d.getUint32(4),n=d.getUint16(12),tables={};
  for(let i=0;i<n;i++){const o=44+i*20,tag=tagOf(d,o),off=d.getUint32(o+4),cl=d.getUint32(o+8),ol=d.getUint32(o+12),raw=u8.subarray(off,off+cl);
    tables[tag]=cl<ol?pako.inflate(raw):raw.slice()}
  return writeSfnt(flavor,tables);
}
function sfntToWoff(u8){
  const {flavor,tables}=readSfnt(u8),tags=Object.keys(tables).sort(),n=tags.length;
  const comp=tags.map(t=>{const c=pako.deflate(tables[t],{level:9});return c.length<tables[t].length?c:tables[t]});
  let off=44+20*n,tot=12+16*n;const offs=[];comp.forEach((c,i)=>{offs.push(off);off+=pad4(c.length);tot+=pad4(tables[tags[i]].length)});
  const out=new Uint8Array(off),d=dv(out);out.set([0x77,0x4F,0x46,0x46],0);d.setUint32(4,flavor);d.setUint32(8,off);d.setUint16(12,n);d.setUint32(16,tot);d.setUint16(20,1);d.setUint16(22,0);
  tags.forEach((t,i)=>{const o=44+i*20;for(let k=0;k<4;k++)out[o+k]=t.charCodeAt(k);d.setUint32(o+4,offs[i]);d.setUint32(o+8,comp[i].length);d.setUint32(o+12,tables[t].length);d.setUint32(o+16,checksum(tables[t]));out.set(comp[i],offs[i])});
  return out;
}
/* đổi nét vẽ */
function cubicToQuad(p){
  const out=new opentype.Path();let cx=0,cy=0;
  const q=(x0,y0,x1,y1,x2,y2,x3,y3,dp)=>{
    const qx=(3*x1-x0+3*x2-x3)/4,qy=(3*y1-y0+3*y2-y3)/4,mx=(x0+3*x1+3*x2+x3)/8,my=(y0+3*y1+3*y2+y3)/8,qm=(x0+2*qx+x3)/4,qmy=(y0+2*qy+y3)/4;
    if(Math.hypot(mx-qm,my-qmy)<0.4||dp>=4){out.quadraticCurveTo(qx,qy,x3,y3);return}
    const a1x=(x0+x1)/2,a1y=(y0+y1)/2,b1x=(x1+x2)/2,b1y=(y1+y2)/2,c1x=(x2+x3)/2,c1y=(y2+y3)/2,a2x=(a1x+b1x)/2,a2y=(a1y+b1y)/2,b2x=(b1x+c1x)/2,b2y=(b1y+c1y)/2,m2x=(a2x+b2x)/2,m2y=(a2y+b2y)/2;
    q(x0,y0,a1x,a1y,a2x,a2y,m2x,m2y,dp+1);q(m2x,m2y,b2x,b2y,c1x,c1y,x3,y3,dp+1)};
  for(const c of p.commands){
    if(c.type==='M'){out.moveTo(c.x,c.y);cx=c.x;cy=c.y}else if(c.type==='L'){out.lineTo(c.x,c.y);cx=c.x;cy=c.y}
    else if(c.type==='Q'){out.quadraticCurveTo(c.x1,c.y1,c.x,c.y);cx=c.x;cy=c.y}
    else if(c.type==='C'){q(cx,cy,c.x1,c.y1,c.x2,c.y2,c.x,c.y,0);cx=c.x;cy=c.y}else if(c.type==='Z')out.close()}
  return out;
}
function rebuild(f,quad){
  const glyphs=[];
  for(let i=0;i<f.numGlyphs;i++){const g=f.glyphs.get(i);glyphs.push(new opentype.Glyph({name:g.name||('g'+i),unicode:g.unicode,unicodes:g.unicodes,advanceWidth:g.advanceWidth,leftSideBearing:g.leftSideBearing,path:quad?cubicToQuad(g.path):g.path}))}
  const gn=o=>o&&(o.en||Object.values(o)[0])||'';const N=f.names.fontFamily?f.names:(f.names.windows||f.names);
  return new opentype.Font({familyName:gn(N.fontFamily)||'Font',styleName:gn(N.fontSubfamily)||'Regular',unitsPerEm:f.unitsPerEm,ascender:f.ascender,descender:f.descender,glyphs});
}
/* ghi bảng glyf cho TTF từ các đường nét bậc hai */
function glyfFrom(font){
  const recs=[];let maxPts=0,maxCont=0;
  for(let i=0;i<font.glyphs.length;i++){
    const g=font.glyphs.get(i),cmds=g.path.commands;const conts=[];let cur=null;
    for(const c of cmds){
      if(c.type==='M'){cur=[{x:Math.round(c.x),y:Math.round(c.y),on:1}];conts.push(cur)}
      else if(c.type==='L'&&cur)cur.push({x:Math.round(c.x),y:Math.round(c.y),on:1});
      else if(c.type==='Q'&&cur){cur.push({x:Math.round(c.x1),y:Math.round(c.y1),on:0});cur.push({x:Math.round(c.x),y:Math.round(c.y),on:1})}
      else if(c.type==='Z'){cur=null}
    }
    const cs=conts.map(c=>{if(c.length>1){const a=c[0],b=c[c.length-1];if(b.on&&a.x===b.x&&a.y===b.y)c.pop()}return c}).filter(c=>c.length>=2);
    if(!cs.length){recs.push(new Uint8Array(0));continue}
    const pts=cs.flat();maxPts=Math.max(maxPts,pts.length);maxCont=Math.max(maxCont,cs.length);
    let xmin=1e9,ymin=1e9,xmax=-1e9,ymax=-1e9;for(const p of pts){xmin=Math.min(xmin,p.x);xmax=Math.max(xmax,p.x);ymin=Math.min(ymin,p.y);ymax=Math.max(ymax,p.y)}
    const body=[],push16=v=>body.push((v>>8)&255,v&255);
    push16(cs.length);push16(xmin);push16(ymin);push16(xmax);push16(ymax);
    let e=-1;for(const c of cs){e+=c.length;push16(e)}push16(0);
    const flags=[],xs=[],ys=[];let px=0,py=0;
    for(const p of pts){let fl=p.on?1:0;const dx=p.x-px,dy=p.y-py;
      if(dx===0)fl|=16;else if(Math.abs(dx)<256){fl|=2;if(dx>0)fl|=16;xs.push(Math.abs(dx))}else{xs.push((dx>>8)&255,dx&255)}
      if(dy===0)fl|=32;else if(Math.abs(dy)<256){fl|=4;if(dy>0)fl|=32;ys.push(Math.abs(dy))}else{ys.push((dy>>8)&255,dy&255)}
      flags.push(fl);px=p.x;py=p.y}
    const all=new Uint8Array(body.length+flags.length+xs.length+ys.length);all.set(body,0);all.set(flags,body.length);all.set(xs,body.length+flags.length);all.set(ys,body.length+flags.length+xs.length);
    recs.push(all);
  }
  let off=0;const loca=new Uint8Array(4*(recs.length+1)),ld=dv(loca);recs.forEach((r,i)=>{ld.setUint32(i*4,off);off+=pad4(r.length)});ld.setUint32(recs.length*4,off);
  const glyf=new Uint8Array(off);let o=0;for(const r of recs){glyf.set(r,o);o+=pad4(r.length)}
  const maxp=new Uint8Array(32),md=dv(maxp);md.setUint32(0,0x00010000);md.setUint16(4,recs.length);md.setUint16(6,maxPts);md.setUint16(8,maxCont);md.setUint16(14,2);
  return {glyf,loca,maxp};
}
function cffToTtf(otfU8){
  const f=opentype.parse(otfU8.buffer.slice(otfU8.byteOffset,otfU8.byteOffset+otfU8.byteLength));
  const nf=rebuild(f,true);const tmp=new Uint8Array(nf.toArrayBuffer());const {tables}=readSfnt(tmp);
  const {glyf,loca,maxp}=glyfFrom(nf);
  delete tables['CFF '];tables.glyf=glyf;tables.loca=loca;tables.maxp=maxp;
  const head=tables.head;head[50]=0;head[51]=1; /* indexToLocFormat = 1 (dài) */
  if(tables.post){const p=tables.post;p[0]=0;p[1]=3;p[2]=0;p[3]=0}
  return writeSfnt(0x00010000,tables);
}
function ttfToOtf(ttfU8){
  const f=opentype.parse(ttfU8.buffer.slice(ttfU8.byteOffset,ttfU8.byteOffset+ttfU8.byteLength));
  return new Uint8Array(rebuild(f,false).toArrayBuffer());
}
/* WOFF2 (wasm của Google, mỗi module nạp trong phạm vi riêng) */
const w2={};
async function w2mod(name){
  if(w2[name])return w2[name];
  return w2[name]=(async()=>{
    const txt=await (await fetch('lib/cd/woff2-'+name+'.js')).text();
    const Mod={};const mod={exports:{}};
    const fn=new Function('Module','module','exports','require','process',txt+'\n;return Module;');
    const M=fn(Mod,mod,mod.exports,()=>({}),{versions:{},env:{},argv:[],on(){}});
    await new Promise((res,rej)=>{if(M.calledRun){res()}else{const prev=M.onRuntimeInitialized;M.onRuntimeInitialized=()=>{if(prev)prev();res()};setTimeout(()=>rej(new Error('Không nạp được bộ nén WOFF2')),15000)}});
    return M;
  })();
}
const wawoff2={
  async compress(u8){const M=await w2mod('compress');const r=M.compress(u8);if(r===false||!r)throw new Error('Nén WOFF2 thất bại');return r},
  async decompress(u8){const M=await w2mod('decompress');const r=M.decompress(u8);if(r===false||!r)throw new Error('Mở WOFF2 thất bại (file hỏng?)');return r}
};
/* điểm vào */
async function convert(u8,to){
  let k=kind(u8);if(!k)throw new Error('Đây không phải file phông chữ hợp lệ (TTF, OTF, WOFF, WOFF2)');
  if(k==='ttc')throw new Error('File TTC chứa nhiều phông, công cụ này chưa tách được');
  let sf=u8,sk=k;
  if(k==='woff'){sf=woffToSfnt(u8);sk=kind(sf)}
  else if(k==='woff2'){sf=new Uint8Array(await wawoff2.decompress(u8));sk=kind(sf)}
  const wantSfnt=(to==='ttf'||to==='woff'||to==='woff2')?'ttf':'otf';
  const target={ttf:'ttf',otf:'otf',woff:null,woff2:null}[to];
  let outSf=sf;
  /* nếu đích là WOFF/WOFF2 thì giữ nguyên loại nét vẽ của nguồn */
  if(to==='ttf'&&sk==='otf')outSf=cffToTtf(sf);
  else if(to==='otf'&&sk==='ttf')outSf=ttfToOtf(sf);
  if(to==='ttf'||to==='otf')return {data:outSf,note:(to==='ttf'&&sk==='otf')||(to==='otf'&&sk==='ttf')?'Đã đổi kiểu nét vẽ. Phông mới giữ hình dạng chữ và dấu tiếng Việt, nhưng bỏ bớt dữ liệu hiển thị nâng cao (hinting, kerning, tính năng OpenType).':''};
  if(to==='woff')return {data:sfntToWoff(outSf),note:''};
  if(to==='woff2')return {data:new Uint8Array(await wawoff2.compress(outSf)),note:''};
  throw new Error('Chưa hỗ trợ');
}
window.CDF={convert,kind};
})();
