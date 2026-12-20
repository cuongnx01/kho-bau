'use strict';
/* Chuyển đổi tệp: chạy hoàn toàn trong trình duyệt. Ảnh (canvas), âm thanh và video (ffmpeg.wasm),
   tài liệu, bảng tính, dữ liệu, nén. Thư viện nạp khi cần. */
const $=id=>document.getElementById(id);
const say=t=>$('status').textContent=t;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmtSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
const stem=n=>n.replace(/\.[^.\/\\]+$/,'');
const extOf=n=>{const m=/\.([A-Za-z0-9]+)$/.exec(n);return m?m[1].toLowerCase():''};

/* ---------- nạp thư viện khi cần ---------- */
const LIBS={zip:['lib/jszip.min.js'],mammoth:['lib/mammoth.browser.min.js'],xlsx:['lib/xlsx.full.min.js'],docx:['lib/jszip.min.js','lib/docx-xuat.js'],
  pdflib:['nen/pdf-lib.min.js'],fontkit:['lib/cd/fontkit.umd.min.js'],office:['cd-office.js'],pptx:['lib/jszip.min.js','lib/cd/pptxgen.js','cd-pptx.js'],pptold:['lib/xlsx.full.min.js','lib/cd/pptxgen.js','cd-pptx.js'],mobi:['lib/cd/mobi-parser.js','cd-mobi.js'],mobiw:['cd-mobi.js'],sz:['lib/cd/7z/7zz.umd.js'],design:['cd-design.js'],font:['lib/cd/pako.min.js','lib/cd/font-libs.js','cd-font.js'],docext:['lib/cd/doc-extractor.js','cd-office.js'],pdfjs:['lib/cd/pdf.min.js'],marked:['lib/cd/marked.umd.js'],yaml:['lib/cd/js-yaml.umd.min.js'],
  utif:['lib/cd/UTIF.js'],trace:['lib/cd/imagetracer.js'],heic:['lib/cd/heic2any.min.js']};
const loaded={};
function loadScript(src){
  if(loaded[src])return loaded[src];
  return loaded[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;
    s.onerror=()=>{delete loaded[src];rej(new Error('Không tải được thư viện '+src+', ông kiểm tra mạng rồi thử lại'))};document.head.appendChild(s)});
}
async function need(...names){for(const n of names)for(const s of LIBS[n])await loadScript(s)}

/* ---------- bảng định dạng ---------- */
const GN={img:'Ảnh',aud:'Âm thanh',vid:'Video',doc:'Tài liệu',sht:'Bảng tính',dat:'Dữ liệu',arc:'Nén',fnt:'Phông chữ',oth:'Khác'};
const IMGIN='png jpg jpeg jpe jfif webp bmp gif avif heic heif ico svg tif tiff psd dxf dwg eps ai'.split(' ');
const AUDIN='mp3 wav ogg oga opus m4a aac flac wma aiff aif amr au caf ac3 mp2 weba'.split(' ');
const VIDIN='mp4 m4v mov webm mkv avi flv wmv 3gp mpg mpeg ts mts m2ts'.split(' ');
const DOCIN='docx html htm txt md markdown epub pdf rtf odt doc pptx ppt mobi azw azw3 prc'.split(' ');
const SHTIN='xlsx xls ods csv tsv'.split(' ');
const DATIN='json yaml yml xml'.split(' ');
const ARCIN='zip gz 7z rar tar tgz bz2 xz iso cab wim lzh'.split(' ');
const FNTIN='ttf otf woff woff2'.split(' ');
const groupOf=e=>FNTIN.includes(e)?'fnt':IMGIN.includes(e)?'img':AUDIN.includes(e)?'aud':VIDIN.includes(e)?'vid':DOCIN.includes(e)?'doc':SHTIN.includes(e)?'sht':DATIN.includes(e)?'dat':ARCIN.includes(e)?'arc':'oth';
const LBL={psd:'PSD (Photoshop)',dxf:'DXF (bản vẽ CAD)',png:'PNG',jpg:'JPG',webp:'WebP',bmp:'BMP',gif:'GIF',ico:'ICO (biểu tượng)',tiff:'TIFF',avif:'AVIF',svg:'SVG (vẽ lại nét vector)',pdf:'PDF',
  mp3:'MP3',wav:'WAV',ogg:'OGG',opus:'OPUS',m4a:'M4A',aac:'AAC',flac:'FLAC',wma:'WMA',aiff:'AIFF',ac3:'AC3',
  mp4:'MP4',webm:'WebM',mkv:'MKV',mov:'MOV',avi:'AVI',flv:'FLV',wmv:'WMV','3gp':'3GP',
  docx:'DOCX (Word)',html:'HTML',txt:'TXT (văn bản)',epub:'EPUB (sách điện tử)',
  xlsx:'XLSX (Excel)',xls:'XLS (Excel cũ)',ods:'ODS',csv:'CSV',tsv:'TSV',json:'JSON',yaml:'YAML',xml:'XML',
  ocrtxt:'TXT: nhận chữ trong ảnh (OCR)',ocrdocx:'DOCX: nhận chữ trong ảnh (OCR)',ocrpdf:'PDF tìm được chữ (OCR)',odt:'ODT (LibreOffice)',rtf:'RTF (văn bản giàu định dạng)',doc:'DOC (Word cũ, mở được bằng Word)',pptx:'PPTX (PowerPoint)',mobi:'MOBI (sách Kindle)',zip:'ZIP (nén lại)',unzip:'Giải nén (mở ra từng tệp)',gz:'GZ (nén lại)',ungz:'Giải nén GZ',ttf:'TTF (phông chữ)',otf:'OTF (phông chữ)',woff:'WOFF (phông cho web)',woff2:'WOFF2 (phông cho web, nhỏ nhất)','7z':'7Z (nén mạnh)',tar:'TAR',tgz:'TAR.GZ',bz2:'BZ2',xz:'XZ'};
/* nhóm hiển thị của đích (để gom trong ô chọn) */
const TG={psd:'img',dxf:'img',png:'img',jpg:'img',webp:'img',bmp:'img',gif:'img',ico:'img',tiff:'img',avif:'img',svg:'img',
  mp3:'aud',wav:'aud',ogg:'aud',opus:'aud',m4a:'aud',aac:'aud',flac:'aud',wma:'aud',aiff:'aud',ac3:'aud',
  mp4:'vid',webm:'vid',mkv:'vid',mov:'vid',avi:'vid',flv:'vid',wmv:'vid','3gp':'vid',
  pdf:'doc',docx:'doc',odt:'doc',rtf:'doc',doc:'doc',pptx:'doc',mobi:'doc',html:'doc',txt:'doc',epub:'doc',xlsx:'sht',xls:'sht',ods:'sht',csv:'sht',tsv:'sht',json:'dat',yaml:'dat',xml:'dat',
  ttf:'fnt',otf:'fnt',woff:'fnt',woff2:'fnt',zip:'arc',unzip:'arc',gz:'arc',ungz:'arc','7z':'arc',tar:'arc',tgz:'arc',bz2:'arc',xz:'arc',ocrtxt:'doc',ocrdocx:'doc',ocrpdf:'doc'};
const IMGOUT=['png','jpg','webp','bmp','gif','ico','tiff','avif','pdf','psd'];
const AUDOUT=['mp3','wav','ogg','opus','m4a','aac','flac','wma','aiff','ac3'];
const VIDOUT=['mp4','webm','mkv','mov','avi','flv','wmv','3gp'];
let avifOK=false;
const normExt=e=>({jpeg:'jpg',jpe:'jpg',jfif:'jpg',tif:'tiff',htm:'html',markdown:'md',yml:'yaml',oga:'ogg',aif:'aiff',weba:'webm',azw:'mobi',azw3:'mobi',prc:'mobi'})[e]||e;
function targets(ext,g){
  const e=normExt(ext);let t=[];
  if(g==='img'){t=IMGOUT.filter(x=>x!==e&&(x!=='avif'||avifOK));if(e!=='svg')t.push('svg');if(e==='gif')t.push('mp4','webm');if(e!=='svg'&&e!=='ico'&&e!=='dxf'&&e!=='dwg')t.push('ocrtxt','ocrdocx','ocrpdf');t.push('pptx');if(e==='dwg')t.push('dxf')}
  else if(g==='aud')t=AUDOUT.filter(x=>x!==e);
  else if(g==='vid')t=[...VIDOUT.filter(x=>x!==e),'gif',...AUDOUT];
  else if(g==='doc'){
    const all=['pdf','docx','odt','rtf','doc','html','txt','epub','mobi','pptx'];
    if(e==='pdf')t=['txt','png','jpg','webp','html','docx','odt','rtf','epub','mobi','pptx','ocrpdf'];
    else if(e==='pptx')t=['pdf','png','jpg','webp','html','txt','docx','odt','rtf','epub','mobi'];
    else if(e==='ppt')t=['pdf','html','txt','docx','odt','rtf','epub','mobi','pptx'];
    else t=all.filter(x=>x!==e);
  }
  else if(g==='sht')t=['xlsx','xls','ods','csv','tsv','json','yaml','xml','html','pdf'].filter(x=>x!==e);
  else if(g==='dat')t={json:['yaml','xml','csv','xlsx','xls','ods','tsv','html'],yaml:['json','xml','csv','xlsx','xls','ods','tsv'],xml:['json','yaml','csv','xlsx','xls','ods','tsv']}[e]||[];
  else if(g==='fnt')t=['ttf','otf','woff','woff2'].filter(x=>x!==e);
  else if(g==='arc')t=e==='gz'?['ungz']:['unzip',...['zip','7z','tar','tgz'].filter(x=>x!==e)];
  if(g!=='arc')t=[...t,'zip','7z','tar','tgz','gz','xz','bz2'];
  return t;
}
const DEF={psd:'png',dxf:'png',dwg:'png',eps:'png',ai:'png',png:'jpg',jpg:'png',webp:'png',bmp:'png',gif:'png',heic:'jpg',avif:'jpg',svg:'png',ico:'png',tiff:'jpg',
  mp3:'wav',wav:'mp3',ogg:'mp3',opus:'mp3',m4a:'mp3',aac:'mp3',flac:'mp3',wma:'mp3',aiff:'mp3',amr:'mp3',au:'mp3',caf:'mp3',ac3:'mp3',mp2:'mp3',webm:'mp4',
  mp4:'mp3',mov:'mp4',mkv:'mp4',avi:'mp4',flv:'mp4',wmv:'mp4','3gp':'mp4',m4v:'mp4',mpg:'mp4',mpeg:'mp4',ts:'mp4',mts:'mp4',m2ts:'mp4',
  docx:'pdf',html:'pdf',txt:'pdf',md:'html',epub:'pdf',pdf:'docx',xlsx:'csv',xls:'xlsx',ods:'xlsx',csv:'xlsx',tsv:'xlsx',json:'csv',yaml:'json',xml:'json',ttf:'woff2',otf:'woff2',woff:'ttf',woff2:'ttf',zip:'unzip',gz:'ungz','7z':'unzip',rar:'unzip',tar:'unzip',tgz:'unzip',bz2:'unzip',xz:'unzip',iso:'unzip',cab:'unzip',wim:'unzip',lzh:'unzip'};
const CHIPS=[['webp','png'],['webp','jpg'],['avif','jpg'],['heic','jpg'],['png','svg'],['svg','png'],['jpg','pdf'],['pdf','jpg'],['m4a','mp3'],['wav','mp3'],['mp3','wav'],['ogg','mp3'],['mp4','mp3'],['mov','mp4'],['mp4','gif'],
  ['docx','pdf'],['epub','pdf'],['pdf','docx'],['pdf','txt'],['xlsx','csv'],['csv','xlsx'],['json','csv'],['zip','unzip']];

/* ---------- trạng thái ---------- */
let mountSeq=0,items=[],running=false,stopFlag=false,seq=0,urls=[],ffmpeg=null,curItem=null;
const opt=id=>$(id).value;

/* ---------- ảnh ---------- */
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const toBlob=(cv,type,q)=>new Promise(r=>cv.toBlob(r,type,q));
function loadImg(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('Trình duyệt không đọc được ảnh này'));im.src=src})}
async function svgImage(file){
  let txt=await file.text();const doc=new DOMParser().parseFromString(txt,'image/svg+xml');const sv=doc.documentElement;
  if(!sv||sv.nodeName.toLowerCase()!=='svg'||doc.querySelector('parsererror'))throw new Error('File SVG này bị lỗi, không đọc được');
  let w=parseFloat(sv.getAttribute('width')),h=parseFloat(sv.getAttribute('height'));const pct=v=>/%/.test(v||'');
  if(!w||!h||pct(sv.getAttribute('width'))||pct(sv.getAttribute('height'))){
    const vb=(sv.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
    if(vb.length===4&&vb[2]>0&&vb[3]>0){w=vb[2];h=vb[3]}else{w=1024;h=1024}
    sv.setAttribute('width',w);sv.setAttribute('height',h);
  }
  const s=new XMLSerializer().serializeToString(sv);
  const u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}));
  try{const im=await loadImg(u);return {im,w,h}}finally{URL.revokeObjectURL(u)}
}
async function decodeImage(it){
  const f=it.file,e=normExt(it.ext);let src,w,h;
  if(e==='heic'||e==='heif'){await need('heic');const out=await heic2any({blob:f,toType:'image/png'});const b=Array.isArray(out)?out[0]:out;src=await createImageBitmap(b);w=src.width;h=src.height}
  else if(e==='tiff'){await need('utif');const buf=await f.arrayBuffer();const ifds=UTIF.decode(buf);if(!ifds.length)throw new Error('TIFF không đọc được');UTIF.decodeImage(buf,ifds[0]);
    const rgba=UTIF.toRGBA8(ifds[0]);w=ifds[0].width;h=ifds[0].height;const cv=mkCanvas(w,h);cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba),w,h),0,0);src=cv}
  else if(e==='psd'){await need('design');src=await CDD.psdToCanvas(await f.arrayBuffer());w=src.width;h=src.height}
  else if(e==='dxf'||e==='dwg'){await need('design');const svg=await CDD.cadToSvg(await f.arrayBuffer(),e);const r=await svgImage(new File([svg],'a.svg'));src=r.im;w=r.w;h=r.h;const lg=Math.max(w,h),k=2000/lg;w*=k;h*=k}
  else if(e==='eps'||e==='ai'){
    let pdf;const ab=await f.arrayBuffer(),u8=new Uint8Array(ab);
    if(e==='ai'&&String.fromCharCode(...u8.slice(0,5))==='%PDF-')pdf=await pdfOpen(f);
    else{await need('design');say('Đang đọc '+e.toUpperCase()+'…');const out=await CDD.psToPdf(u8,f.name);pdf=await pdfOpen(new File([out],'a.pdf'))}
    const pg=await pdf.getPage(1),v0=pg.getViewport({scale:1});let sc=Math.min(4,3000/Math.max(v0.width,v0.height));if(sc<1.5)sc=Math.max(sc,1);
    const v=pg.getViewport({scale:sc});const cv0=mkCanvas(v.width,v.height);const cx=cv0.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv0.width,cv0.height);
    await pg.render({canvasContext:cx,viewport:v}).promise;src=cv0;w=cv0.width;h=cv0.height}
  else if(e==='svg'){const r=await svgImage(f);src=r.im;w=r.w;h=r.h;const lg=Math.max(w,h);if(lg<1024){const k=1024/lg;w*=k;h*=k}}
  else{
    try{src=await createImageBitmap(f);w=src.width;h=src.height}
    catch(_){const u=URL.createObjectURL(f);try{src=await loadImg(u);w=src.naturalWidth;h=src.naturalHeight}finally{URL.revokeObjectURL(u)}}
  }
  const mx=+opt('imax');if(mx&&Math.max(w,h)>mx){const k=mx/Math.max(w,h);w*=k;h*=k}
  const lim=16000;if(Math.max(w,h)>lim){const k=lim/Math.max(w,h);w*=k;h*=k}
  const cv=mkCanvas(w,h);cv.getContext('2d').drawImage(src,0,0,cv.width,cv.height);
  if(src.close)try{src.close()}catch(_){}
  return cv;
}
function flatten(cv){const o=mkCanvas(cv.width,cv.height),g=o.getContext('2d');g.fillStyle=opt('bg');g.fillRect(0,0,o.width,o.height);g.drawImage(cv,0,0);return o}
function bmpBlob(cv){
  const c=flatten(cv),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,rs=(w*3+3)&~3,size=54+rs*h,b=new Uint8Array(size),v=new DataView(b.buffer);
  b[0]=66;b[1]=77;v.setUint32(2,size,true);v.setUint32(10,54,true);v.setUint32(14,40,true);v.setInt32(18,w,true);v.setInt32(22,h,true);v.setUint16(26,1,true);v.setUint16(28,24,true);v.setUint32(34,rs*h,true);v.setInt32(38,2835,true);v.setInt32(42,2835,true);
  for(let y=0;y<h;y++){let p=54+(h-1-y)*rs;for(let x=0;x<w;x++){const i=(y*w+x)*4;b[p++]=d[i+2];b[p++]=d[i+1];b[p++]=d[i]}}
  return new Blob([b],{type:'image/bmp'});
}
async function icoBlob(cv){
  const lg=Math.max(cv.width,cv.height),sizes=[16,32,48,64,128,256].filter(s=>s<=Math.max(lg,16));if(!sizes.length)sizes.push(16);
  const pngs=[];
  for(const s of sizes){const c=mkCanvas(s,s),g=c.getContext('2d');g.imageSmoothingQuality='high';const k=Math.min(s/cv.width,s/cv.height),w=cv.width*k,h=cv.height*k;g.drawImage(cv,(s-w)/2,(s-h)/2,w,h);
    const b=await toBlob(c,'image/png');pngs.push(new Uint8Array(await b.arrayBuffer()))}
  const n=sizes.length,head=6+16*n;let off=head;const out=new Uint8Array(head+pngs.reduce((a,p)=>a+p.length,0)),v=new DataView(out.buffer);
  v.setUint16(2,1,true);v.setUint16(4,n,true);
  pngs.forEach((p,i)=>{const o=6+16*i,s=sizes[i];out[o]=s>=256?0:s;out[o+1]=s>=256?0:s;v.setUint16(o+4,1,true);v.setUint16(o+6,32,true);v.setUint32(o+8,p.length,true);v.setUint32(o+12,off,true);out.set(p,off);off+=p.length});
  return new Blob([out],{type:'image/x-icon'});
}
async function gifBlob(cv){
  const m=await import('./lib/cd/gifenc.esm.js');const c=flatten(cv),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;
  const pal=m.quantize(d,256),idx=m.applyPalette(d,pal),g=m.GIFEncoder();g.writeFrame(idx,w,h,{palette:pal});g.finish();
  return new Blob([g.bytes()],{type:'image/gif'});
}
async function tiffBlob(cv){await need('utif');const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;const ab=UTIF.encodeImage(new Uint8Array(d.buffer),cv.width,cv.height);return new Blob([ab],{type:'image/tiff'})}
async function svgTrace(cv){
  await need('trace');let c=flatten(cv);const lg=Math.max(c.width,c.height);
  if(lg>900){const k=900/lg,o=mkCanvas(c.width*k,c.height*k);o.getContext('2d').drawImage(c,0,0,o.width,o.height);c=o}
  const id=c.getContext('2d').getImageData(0,0,c.width,c.height);const mode=opt('svgmode');
  const o={ltres:1,qtres:1,pathomit:8,colorquantcycles:3,strokewidth:0,roundcoords:1,viewbox:true,desc:false,blurradius:0};
  if(mode==='bw'){Object.assign(o,{numberofcolors:2,colorsampling:0,pal:[{r:0,g:0,b:0,a:255},{r:255,g:255,b:255,a:255}]})}
  else Object.assign(o,{numberofcolors:mode==='color64'?64:16,colorsampling:2});
  const svg=ImageTracer.imagedataToSVG(id,o);return new Blob([svg],{type:'image/svg+xml'});
}
async function encodeImage(cv,t){
  const q=+opt('q')/100;
  if(t==='png')return toBlob(cv,'image/png');
  if(t==='jpg')return toBlob(flatten(cv),'image/jpeg',q);
  if(t==='webp')return toBlob(cv,'image/webp',q);
  if(t==='avif'){const b=await toBlob(cv,'image/avif',q);if(!b||b.type!=='image/avif')throw new Error('Trình duyệt này không lưu được AVIF');return b}
  if(t==='bmp')return bmpBlob(cv);
  if(t==='ico')return icoBlob(cv);
  if(t==='gif')return gifBlob(cv);
  if(t==='tiff')return tiffBlob(cv);
  if(t==='psd'){await need('design');return CDD.canvasToPsd(cv)}
  if(t==='svg')return svgTrace(cv);
  throw new Error('Chưa hỗ trợ đổi ảnh sang '+t);
}
async function imageToPdfPages(cvs,names){
  await need('pdflib');const {PDFDocument}=PDFLib,pdf=await PDFDocument.create();
  for(let i=0;i<cvs.length;i++){
    const cv=cvs[i],usePng=names[i]==='png';let img;
    if(usePng)img=await pdf.embedPng(new Uint8Array(await (await toBlob(cv,'image/png')).arrayBuffer()));
    else img=await pdf.embedJpg(new Uint8Array(await (await toBlob(flatten(cv),'image/jpeg',.95)).arrayBuffer()));
    const pg=pdf.addPage([cv.width*0.75,cv.height*0.75]);pg.drawImage(img,{x:0,y:0,width:cv.width*0.75,height:cv.height*0.75});
  }
  return new Blob([await pdf.save()],{type:'application/pdf'});
}

/* ---------- âm thanh và video (ffmpeg) ---------- */
async function loadFF(){
  if(ffmpeg)return ffmpeg;say('Đang tải bộ chuyển âm thanh và video (lần đầu khoảng 32 MB)…');
  const {FFmpeg}=await import('./nen/esm/index.js');const F=new FFmpeg();const abs=p=>new URL(p,location.href).href;
  F.on('progress',({progress})=>{if(curItem&&isFinite(progress))setProg(curItem,Math.max(0,Math.min(1,progress)))});
  await F.load({coreURL:abs('nen/ffmpeg-core.js'),wasmURL:abs('nen/ffmpeg-core.wasm')});
  ffmpeg=F;return F;
}
function ffArgs(it,t){
  const ab=opt('abr')+'k',crf=+opt('vq'),res=opt('vres'),g=it.g;
  const A={mp3:['-c:a','libmp3lame','-b:a',ab],wav:['-c:a','pcm_s16le'],ogg:['-c:a','libvorbis','-b:a',ab],opus:['-c:a','libopus','-b:a',ab],
    m4a:['-c:a','aac','-b:a',ab],aac:['-c:a','aac','-b:a',ab],flac:['-c:a','flac'],wma:['-c:a','wmav2','-b:a',ab],aiff:['-c:a','pcm_s16be'],ac3:['-c:a','ac3','-b:a',ab]};
  if(A[t])return ['-vn',...A[t]];
  const scale=`scale=${res==='keep'?'trunc(iw/2)*2:trunc(ih/2)*2':`-2:'min(ih,${res})'`}`;
  if(t==='gif'){const fps=opt('gfps'),w=opt('gw'),sec=opt('gsec');
    return ['-t',sec,'-an','-vf',`fps=${fps},scale='min(${w},iw)':-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`,'-loop','0']}
  const aud=['-c:a','aac','-b:a','160k'];
  if(t==='mp4')return ['-vf',scale,'-c:v','libx264','-preset','veryfast','-crf',String(crf),'-pix_fmt','yuv420p',...aud,'-movflags','+faststart'];
  if(t==='mkv'||t==='mov')return ['-vf',scale,'-c:v','libx264','-preset','veryfast','-crf',String(crf),'-pix_fmt','yuv420p',...aud];
  if(t==='webm')return ['-vf',scale,'-pix_fmt','yuv420p','-c:v','libvpx','-b:v','2M','-crf',String({20:10,25:16,30:24}[crf]||16),'-deadline','realtime','-cpu-used','8','-c:a','libvorbis','-b:a','128k'];
  if(t==='avi')return ['-vf',scale,'-c:v','mpeg4','-q:v',String({20:3,25:5,30:8}[crf]||5),'-c:a','libmp3lame','-b:a','160k'];
  if(t==='flv')return ['-vf',scale,'-c:v','flv','-q:v',String({20:3,25:5,30:8}[crf]||5),'-c:a','libmp3lame','-ar','44100','-b:a','128k'];
  if(t==='wmv')return ['-vf',scale,'-c:v','wmv2','-q:v',String({20:3,25:5,30:8}[crf]||5),'-c:a','wmav2','-b:a','128k'];
  if(t==='3gp')return ['-vf',scale,'-c:v','mpeg4','-q:v',String({20:3,25:5,30:8}[crf]||5),'-c:a','aac','-ar','44100','-ac','1','-b:a','96k'];
  throw new Error('Chưa hỗ trợ đổi sang '+t);
}
async function ffConvert(it,t,noMount){
  if(it.file.size>2*1024*1024*1024)throw new Error('Tệp lớn hơn 2 GB, trình duyệt không mở nổi. Ông cắt nhỏ thành từng phần rồi đổi từng phần nhé.');
  const F=await loadFF();say('Đang đọc tệp…');
  const ext=it.ext.replace(/[^a-z0-9]/g,'')||'bin',out='out.'+t;let inn='in.'+ext,mounted=false;const md='/wfs'+(++mountSeq);
  /* tệp lớn: gắn thẳng vào ffmpeg, không chép cả tệp vào bộ nhớ */
  if(!noMount&&(it.file.size>96*1024*1024||window.__forceMount)){
    try{await F.createDir(md);await F.mount('WORKERFS',{files:[new File([it.file],'in.'+ext)]},md);await F.listDir(md);inn=''+md+'/in.'+ext;mounted=true}
    catch(_){mounted=false;inn='in.'+ext}
  }
  if(!mounted)await F.writeFile(inn,new Uint8Array(await it.file.arrayBuffer()));
  const logs=[];const lg=({message})=>{logs.push(message);if(logs.length>40)logs.shift()};F.on('log',lg);
  say('Đang chuyển đổi…');let code;
  try{code=await F.exec(['-i',inn,...ffArgs(it,t),out])}finally{F.off('log',lg)}
  let data=null;try{data=await F.readFile(out)}catch(_){}
  if(mounted){try{ffmpeg=null;F.terminate()}catch(_){}}else{try{await F.deleteFile(inn)}catch(_){}}try{await F.deleteFile(out)}catch(_){}
  if((code!==0||!data||!data.length)&&mounted&&it.file.size<1.6*1024*1024*1024)return ffConvert(it,t,true); /* một số định dạng đọc kiểu gắn thẳng bị lỗi: đọc vào bộ nhớ */
  if(code!==0||!data||!data.length){
    const why=logs.filter(l=>/error|invalid|not supported|unknown|fail|cannot|could not|no such|does not contain/i.test(l)).slice(-2).join(' / ');
    throw new Error('Không chuyển được (mã '+code+'). '+(why||'Có thể tệp bị lỗi hoặc định dạng không hỗ trợ.'));
  }
  const mime={mp4:'video/mp4',webm:'video/webm',mkv:'video/x-matroska',mov:'video/quicktime',avi:'video/x-msvideo',gif:'image/gif',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',opus:'audio/ogg',m4a:'audio/mp4',aac:'audio/aac',flac:'audio/flac'}[t]||'application/octet-stream';
  return [{blob:new Blob([data],{type:mime}),name:stem(it.file.name)+'.'+t}];
}

/* ---------- tài liệu ---------- */
const textToHtml=t=>t.replace(/\r\n?/g,'\n').split('\n').map(l=>l.trim()?'<p>'+esc(l)+'</p>':'<p><br></p>').join('');
function cleanHtml(html){
  const d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script,style,link,meta,title,iframe,object,embed,noscript').forEach(n=>n.remove());
  d.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value)))n.removeAttribute(a.name)})});
  return {html:d.body.innerHTML,title:(d.title||'').trim()};
}
function htmlToText(html){
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html'),out=[];
  const B=/^(P|DIV|H[1-6]|UL|OL|LI|TABLE|TR|BLOCKQUOTE|PRE|SECTION|ARTICLE|HR|FIGURE|HEADER|FOOTER)$/;
  (function w(n){
    if(n.nodeType===3){out.push(n.nodeValue.replace(/\s+/g,' '));return}
    if(n.nodeType!==1)return;const tag=n.tagName;
    if(tag==='BR'){out.push('\n');return}
    if(tag==='LI')out.push('\n• ');
    if(B.test(tag)&&tag!=='LI')out.push('\n');
    if(tag==='TD'||tag==='TH'){n.childNodes.forEach(w);out.push('\t');return}
    n.childNodes.forEach(w);if(B.test(tag))out.push('\n');
  })(d.body);
  return out.join('').replace(/[ \t]+\n/g,'\n').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim()+'\n';
}
const wrapHtml=(body,title)=>'<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>'+esc(title||'Tài liệu')+'</title><style>body{max-width:820px;margin:2em auto;padding:0 1em;font:16px/1.6 system-ui,sans-serif}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}</style></head><body>'+body+'</body></html>';
function resolvePath(base,rel){
  rel=decodeURIComponent(rel.split('#')[0].split('?')[0]);const parts=(rel.startsWith('/')?rel.slice(1):base+rel).split('/'),o=[];
  for(const p of parts){if(p==='..')o.pop();else if(p&&p!=='.')o.push(p)}return o.join('/');
}
async function epubToHtml(file){
  await need('zip');const z=await JSZip.loadAsync(file);const cf=z.file('META-INF/container.xml');if(!cf)throw new Error('Đây không phải file EPUB hợp lệ');
  const opfPath=/full-path="([^"]+)"/.exec(await cf.async('string'))[1],opf=await z.file(opfPath).async('string'),dir=opfPath.includes('/')?opfPath.replace(/[^\/]*$/,''):'';
  const doc=new DOMParser().parseFromString(opf,'application/xml'),man={};
  doc.querySelectorAll('manifest > item').forEach(i=>man[i.getAttribute('id')]={href:i.getAttribute('href'),type:i.getAttribute('media-type')});
  const title=(doc.querySelector('metadata > *|title,metadata title')||{}).textContent||'';
  const mime=p=>({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',webp:'image/webp'})[extOf(p)]||'application/octet-stream';
  let body='';
  for(const r of doc.querySelectorAll('spine > itemref')){
    const m=man[r.getAttribute('idref')];if(!m||!/html/.test(m.type||''))continue;
    const path=resolvePath(dir,m.href),zf=z.file(path);if(!zf)continue;const cdir=path.includes('/')?path.replace(/[^\/]*$/,''):'';
    const d=new DOMParser().parseFromString(await zf.async('string'),'text/html');d.querySelectorAll('script,style,link').forEach(n=>n.remove());
    for(const im of d.querySelectorAll('img,image')){
      const attr=im.hasAttribute('src')?'src':im.hasAttribute('href')?'href':im.hasAttribute('xlink:href')?'xlink:href':null;if(!attr)continue;
      const v=im.getAttribute(attr);if(!v||/^data:/.test(v))continue;const f=z.file(resolvePath(cdir,v));
      if(f){im.setAttribute(attr==='xlink:href'?'href':attr,'data:'+mime(v)+';base64,'+await f.async('base64'))}
    }
    body+=d.body.innerHTML+'<hr style="border:0;margin:1.2em 0">';
  }
  if(!body)throw new Error('Không đọc được nội dung sách này');
  return {html:body,title:title.trim()};
}
async function buildEpub(html,title){
  await need('zip');const z=new JSZip(),d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');
  d.querySelectorAll('script,style,link').forEach(n=>n.remove());
  const x=new XMLSerializer().serializeToString(d.body).replace(/^<body[^>]*>/,'').replace(/<\/body>$/,'');
  title=title||'Tài liệu';const id='kb-'+Date.now();
  z.file('mimetype','application/epub+zip',{compression:'STORE'});
  z.file('META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
  z.file('OEBPS/content.opf','<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="bid">'+id+'</dc:identifier><dc:title>'+esc(title)+'</dc:title><dc:language>vi</dc:language><meta property="dcterms:modified">'+new Date().toISOString().replace(/\.\d+Z$/,'Z')+'</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="c1" href="c1.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c1"/></spine></package>');
  const head='<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="vi"><head><meta charset="utf-8"/><title>'+esc(title)+'</title><style>img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #999;padding:3px 6px}</style></head><body>';
  z.file('OEBPS/nav.xhtml',head+'<nav epub:type="toc"><ol><li><a href="c1.xhtml">'+esc(title)+'</a></li></ol></nav></body></html>');
  z.file('OEBPS/c1.xhtml',head+x+'</body></html>');
  return z.generateAsync({type:'blob',mimeType:'application/epub+zip'});
}
async function pdfOpen(file){
  await need('pdfjs');pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('lib/cd/pdf.worker.min.js',location.href).href;
  try{return await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise}
  catch(e){throw new Error(/password/i.test(e.message||'')?'PDF này có mật khẩu, trang chưa mở được':'Không đọc được file PDF này')}
}
async function pdfPageTexts(pdf){
  const pages=[];
  for(let i=1;i<=pdf.numPages;i++){
    const pg=await pdf.getPage(i),tc=await pg.getTextContent();
    const its=tc.items.filter(t=>'str' in t&&t.str.trim()!=='').map(t=>({s:t.str,x:t.transform[4],y:t.transform[5],w:t.width||0,h:t.height||8}));
    its.sort((a,b)=>b.y-a.y);
    const rows=[];
    for(const t of its){const r=rows.find(r=>Math.abs(r.y-t.y)<=Math.max(2.5,t.h*.45));if(r){r.items.push(t)}else rows.push({y:t.y,items:[t]})}
    rows.sort((a,b)=>b.y-a.y);
    const lines=[];let prevY=null,prevH=0;
    for(const r of rows){
      r.items.sort((a,b)=>a.x-b.x);let out='',end=null;
      for(const t of r.items){
        if(end!==null&&t.x-end>1.5&&!/\s$/.test(out)&&!/^\s/.test(t.s))out+=' ';
        out+=t.s;end=Math.max(end===null?-1e9:end,t.x+t.w);
      }
      const h=Math.max(...r.items.map(t=>t.h));
      if(prevY!==null&&prevY-r.y>h*2.2)lines.push('');
      lines.push(out.replace(/\s+$/,''));prevY=r.y;prevH=h;
    }
    if(lines.join('').replace(/\s/g,'').length<8){say('Trang '+i+' là ảnh quét, đang nhận chữ (OCR)…');const cv=await pageCanvas(pg,2.5),r=await ocrCanvas(cv);cv.width=cv.height=1;pages.push(r.text.split('\n').map(l=>l.trim()).filter((l,k,a)=>l||(k&&a[k-1])))}
    else pages.push(lines);
  }
  return pages;
}
/* PDF thành HTML có cấu trúc: tiêu đề, đậm/nghiêng, căn lề, bảng, ảnh */
async function pdfStructuredHtml(it,onProg){
  const pdf=await pdfOpen(it.file);const outPages=[],allSizes=[];
  const pageData=[];
  for(let i=1;i<=pdf.numPages;i++){
    if(stopFlag)throw new Error('stop');if(onProg)onProg(i/pdf.numPages*0.5);say('Đang đọc trang '+i+'/'+pdf.numPages+'…');
    const pg=await pdf.getPage(i),tc=await pg.getTextContent(),vp=pg.getViewport({scale:1}),ol=await pg.getOperatorList();
    const bold={},ital={};
    for(const fn of new Set(tc.items.map(t=>t.fontName))){
      try{const f=pg.commonObjs.has(fn)?pg.commonObjs.get(fn):null;const nm=((f&&f.name)||(tc.styles[fn]&&tc.styles[fn].fontFamily)||'');
        bold[fn]=!!(f&&(f.bold||f.black))||/bold|black|heavy|semibold|demi/i.test(nm);ital[fn]=!!(f&&f.italic)||/italic|oblique/i.test(nm)}catch(_){}
    }
    const its=tc.items.filter(t=>'str' in t&&t.str.trim()!=='').map(t=>({s:t.str,x:t.transform[4],y:vp.height-t.transform[5],w:t.width||0,h:Math.hypot(t.transform[2],t.transform[3])||t.height||10,b:!!bold[t.fontName],i:!!ital[t.fontName]}));
    its.forEach(t=>{if(t.s.trim())allSizes.push([t.h,t.s.length])});
    /* vị trí ảnh: theo dõi ma trận khi gặp lệnh vẽ ảnh */
    const imgs=[],OPS=pdfjsLib.OPS;let ctm=[1,0,0,1,0,0];const stack=[];
    const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
    for(let k=0;k<ol.fnArray.length;k++){
      const f=ol.fnArray[k],a=ol.argsArray[k];
      if(f===OPS.save)stack.push(ctm.slice());else if(f===OPS.restore){if(stack.length)ctm=stack.pop()}
      else if(f===OPS.transform)ctm=mul(ctm,a);
      else if(f===OPS.paintImageXObject||f===OPS.paintInlineImageXObject||f===OPS.paintImageXObjectRepeat){
        const [vx,vy,vw,vh]=[vp.transform[0],vp.transform[3],0,0];
        const pts=[[0,0],[1,0],[0,1],[1,1]].map(([u,v])=>[ctm[0]*u+ctm[2]*v+ctm[4],ctm[1]*u+ctm[3]*v+ctm[5]]);
        const xs=pts.map(p=>p[0]),ys=pts.map(p=>vp.height-p[1]);
        const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
        if(x1-x0>12&&y1-y0>12&&x1-x0<vp.width*1.05+5)imgs.push({x:Math.max(0,x0),y:Math.max(0,y0),w:Math.min(vp.width,x1)-Math.max(0,x0),h:Math.min(vp.height,y1)-Math.max(0,y0)});
      }
    }
    pageData.push({pg,vp,its,imgs});
  }
  /* cỡ chữ thân bài = cỡ xuất hiện nhiều nhất theo số ký tự */
  const cnt={};allSizes.forEach(([h,n])=>{const k=Math.round(h*2)/2;cnt[k]=(cnt[k]||0)+n});
  const body=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||11;
  const esc2=esc;
  for(let pi=0;pi<pageData.length;pi++){
    const {pg,vp,its,imgs}=pageData[pi];if(onProg)onProg(0.5+(pi+1)/pageData.length*0.5);
    /* gom thành hàng */
    its.sort((a,b)=>a.y-b.y);const rows=[];
    for(const t of its){const r=rows.find(r=>Math.abs(r.y-t.y)<=Math.max(2.5,t.h*.45));if(r)r.items.push(t);else rows.push({y:t.y,items:[t]})}
    rows.sort((a,b)=>a.y-b.y);
    /* ảnh: cắt từ trang vẽ ra */
    const blocks=[];
    if(its.length<3){say('Trang '+(pi+1)+' là ảnh quét, đang nhận chữ (OCR)…');const cv0=await pageCanvas(pg,2.5),r0=await ocrCanvas(cv0);cv0.width=cv0.height=1;
      outPages.push(textToParas(r0.text));continue}
    if(imgs.length){
      const sc=2,cv=mkCanvas(vp.width*sc,vp.height*sc),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
      await pg.render({canvasContext:g,viewport:pg.getViewport({scale:sc})}).promise;
      for(const im of imgs){
        const c2=mkCanvas(im.w*sc,im.h*sc);c2.getContext('2d').drawImage(cv,im.x*sc,im.y*sc,im.w*sc,im.h*sc,0,0,c2.width,c2.height);
        const w=Math.min(600,Math.round(im.w*1.33));blocks.push({y:im.y,html:'<p><img src="'+c2.toDataURL('image/png')+'" width="'+w+'"></p>',img:im});
      }
      cv.width=cv.height=1;
    }
    const inImg=r=>imgs.some(im=>r.y>=im.y-2&&r.y<=im.y+im.h+2&&r.items.every(t=>t.x>=im.x-2&&t.x<=im.x+im.w+2));
    const lines=[];
    for(const r of rows){
      if(inImg(r))continue;r.items.sort((a,b)=>a.x-b.x);
      const cells=[];let cur=null;
      for(const t of r.items){
        const gap=cur?t.x-(cur.x+cur.w):0;
        if(cur&&gap<=Math.max(t.h*0.95,7)){const sp=gap>t.h*0.18&&!/\s$/.test(cur.s)&&!/^\s/.test(t.s)?' ':'';cur.s+=sp+t.s;cur.runs.push({s:sp+t.s,b:t.b,i:t.i});cur.w=t.x+t.w-cur.x;cur.h=Math.max(cur.h,t.h)}
        else{cur={s:t.s,x:t.x,w:t.w,h:t.h,runs:[{s:t.s,b:t.b,i:t.i}]};cells.push(cur)}
      }
      if(cells.every(c=>!c.s.trim()))continue;
      lines.push({y:r.y,cells,h:Math.max(...cells.map(c=>c.h)),x0:cells[0].x,x1:cells[cells.length-1].x+cells[cells.length-1].w});
    }
    const left=Math.min(...lines.map(l=>l.x0),vp.width),right=Math.max(...lines.map(l=>l.x1),0);
    const fmt=c=>{const rs=[];for(const r of c.runs){const l=rs[rs.length-1];if(l&&l.b===r.b&&l.i===r.i)l.s+=r.s;else rs.push({s:r.s,b:r.b,i:r.i})}
      let tx=rs.map(r=>{let h=esc2(r.s);if(!h.trim())return h;if(r.b&&r.i)h='<b><i>'+h+'</i></b>';else if(r.b)h='<b>'+h+'</b>';else if(r.i)h='<i>'+h+'</i>';return h}).join('');return tx.replace(/\s+$/,'')};
    const allBold=c=>c.runs.every(r=>r.b||!r.s.trim());
    let i=0;
    while(i<lines.length){
      const L=lines[i];
      if(L.cells.length>=2){ /* bảng: các hàng liên tiếp có nhiều ô */
        let j=i;const tb=[];while(j<lines.length&&lines[j].cells.length>=2&&(j===i||lines[j].y-lines[j-1].y<lines[j].h*3)){tb.push(lines[j]);j++}
        if(tb.length>=2||true){
          const colx=[];tb.forEach(r=>r.cells.forEach(c=>{if(!colx.some(x=>Math.abs(x-c.x)<body*1.2))colx.push(c.x)}));colx.sort((a,b)=>a-b);
          let h='<table>';
          for(const r of tb){const row=new Array(colx.length).fill('');r.cells.forEach(c=>{let k=0,bd=1e9;colx.forEach((x,n)=>{if(Math.abs(x-c.x)<bd){bd=Math.abs(x-c.x);k=n}});row[k]+=(row[k]?' ':'')+fmt(c)});h+='<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>'}
          h+='</table>';blocks.push({y:L.y,html:h});i=j;continue;
        }
      }
      /* đoạn văn: gom dòng liền nhau cùng cỡ */
      let j=i;const para=[L];
      while(j+1<lines.length&&lines[j+1].cells.length===1&&Math.abs(lines[j+1].h-L.h)<L.h*0.15&&lines[j+1].y-lines[j].y<L.h*1.85&&!(imgs.some(im=>lines[j].y<im.y&&lines[j+1].y>im.y))){para.push(lines[j+1]);j++}
      const first=L.cells[0],ratio=L.h/body;
      let txt=para.map(l=>l.cells.map(fmt).join(' ')).reduce((a,b)=>/-$/.test(a.replace(/<[^>]+>/g,''))&&/^[a-zà-ỹ]/.test(b.replace(/<[^>]+>/g,''))?a.replace(/-(<\/[bi]>)*$/,'$1')+b:a+' '+b);
      const mid=(first.x+first.w/2),pw=right-left,ctr=Math.abs(mid-(left+right)/2)<pw*0.04&&para.length<=2&&first.w<pw*0.85&&first.x-left>pw*0.08;
      const rgt=!ctr&&para.length===1&&right-(first.x+first.w)<pw*0.02&&first.x-left>pw*0.35;
      const al=ctr?' style="text-align:center"':rgt?' style="text-align:right"':'';
      const ind=!ctr&&!rgt&&first.x-left>body*1.5&&first.x-left<pw*0.3?' style="margin-left:'+Math.round((first.x-left)*0.75)+'px"':'';
      const listM=/^\s*(?:[•\-–·●○▪■]|\d{1,2}[.)])\s+/.exec(first.s);
      let tag='p';
      if(ratio>=1.7)tag='h1';else if(ratio>=1.4)tag='h2';else if(ratio>=1.2||(allBold(first)&&para.length===1&&txt.length<90&&ratio>=1.05))tag='h3';
      if(listM&&tag==='p'){const stripped=txt.replace(/^(<[bi]>)*\s*(?:[•\-–·●○▪■]|\d{1,2}[.)])\s+/,'$1');blocks.push({y:L.y,html:'<p style="margin-left:'+Math.round(body*1.6)+'px">• '+stripped+'</p>'})}
      else blocks.push({y:L.y,html:'<'+tag+(tag==='p'?ind:'')+(ctr||rgt?al:'')+'>'+txt+'</'+tag+'>'});
      i=j+1;
    }
    blocks.sort((a,b)=>a.y-b.y);
    outPages.push(blocks.map(b=>b.html).join(''));
  }
  return outPages;
}
/* ---------- nhận chữ (OCR) ---------- */
let ocrWorker=null,ocrLang='',ocrBusyFor=null;
async function getOcr(){
  const lang=opt('ocrlang');
  if(ocrWorker&&ocrLang===lang)return ocrWorker;
  if(ocrWorker){try{await ocrWorker.terminate()}catch(_){}ocrWorker=null}
  await loadScript('lib/cd/ocr/tesseract.min.js');const abs=p=>new URL(p,location.href).href;
  say('Đang nạp bộ nhận chữ (lần đầu mất vài giây)…');
  ocrWorker=await Tesseract.createWorker(lang,1,{workerPath:abs('lib/cd/ocr/worker.min.js'),corePath:abs('lib/cd/ocr'),langPath:abs('lib/cd/ocr'),gzip:true,
    logger:m=>{if(m.status==='recognizing text'&&ocrBusyFor&&ocrBusyFor.fn)ocrBusyFor.fn(m.progress)}});
  ocrLang=lang;return ocrWorker;
}
async function ocrCanvas(cv,onp){
  const w=await getOcr();ocrBusyFor={fn:onp};
  let src=cv;const lg=Math.max(cv.width,cv.height);
  if(lg<1600){const k=Math.min(3,1600/lg),o=mkCanvas(cv.width*k,cv.height*k),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cv,0,0,o.width,o.height);src=o}
  const k=src.width/cv.width;
  const res=await w.recognize(flatten(src),{},{text:true,blocks:true});ocrBusyFor=null;
  const words=[];
  for(const b of (res.data.blocks||[]))for(const pa of (b.paragraphs||[]))for(const ln of (pa.lines||[]))for(const wd of (ln.words||[])){
    if(!wd.text||!wd.text.trim())continue;words.push({t:wd.text,x0:wd.bbox.x0/k,y0:wd.bbox.y0/k,x1:wd.bbox.x1/k,y1:wd.bbox.y1/k})}
  return {text:(res.data.text||'').replace(/\r/g,''),words};
}
const textToParas=t=>t.split(/\n{2,}/).map(p=>p.trim()).filter(Boolean).map(p=>'<p>'+esc(p).replace(/\n/g,' ')+'</p>').join('');
async function searchablePdf(pages){
  await need('pdflib','fontkit');const {PDFDocument}=PDFLib,pdf=await PDFDocument.create();let tfont=null,cset=null;
  try{pdf.registerFontkit(fontkit);tfont=await pdf.embedFont(new Uint8Array(await (await fetch('lib/cd/fonts/DejaVuSans.ttf')).arrayBuffer()),{subset:true});cset=new Set(tfont.getCharacterSet())}catch(_){tfont=null}
  for(const P of pages){
    const k=P.k,Wp=P.cv.width*k,Hp=P.cv.height*k;
    const jb=await toBlob(flatten(P.cv),'image/jpeg',.9),img=await pdf.embedJpg(new Uint8Array(await jb.arrayBuffer())),pg=pdf.addPage([Wp,Hp]);
    pg.drawImage(img,{x:0,y:0,width:Wp,height:Hp});
    if(tfont)for(const w of P.words){
      const txt=[...w.t].filter(ch=>cset.has(ch.codePointAt(0))).join('');if(!txt)continue;
      const h=(w.y1-w.y0)*k,fs=Math.max(3,h*0.8),natural=tfont.widthOfTextAtSize(txt,fs),want=(w.x1-w.x0)*k;
      const sz=natural>0&&want>0?Math.max(2,Math.min(fs*1.3,fs*want/natural)):fs;
      try{pg.drawText(txt,{x:w.x0*k,y:Hp-w.y1*k+h*0.18,size:sz,font:tfont,opacity:0})}catch(_){}
    }
  }
  return new Blob([await pdf.save()],{type:'application/pdf'});
}
async function pageCanvas(pg,scale){const vp=pg.getViewport({scale}),cv=mkCanvas(vp.width,vp.height),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);await pg.render({canvasContext:g,viewport:vp}).promise;return cv}
async function convertOcr(it,t){
  const nm=stem(it.file.name);
  if(normExt(it.ext)==='pdf'){ /* t === 'ocrpdf' */
    const pdf=await pdfOpen(it.file),pages=[];
    for(let i=1;i<=pdf.numPages;i++){
      if(stopFlag)throw new Error('stop');say('Nhận chữ trang '+i+'/'+pdf.numPages+'…');
      const pg=await pdf.getPage(i),cv=await pageCanvas(pg,2.5),r=await ocrCanvas(cv,p=>setProg(it,((i-1)+p)/pdf.numPages));
      pages.push({cv,words:r.words,k:1/2.5});
    }
    return [{blob:await searchablePdf(pages),name:nm+'-ocr.pdf'}];
  }
  say('Đang đọc ảnh…');const cv=await decodeImage(it);say('Đang nhận chữ…');
  const r=await ocrCanvas(cv,p=>setProg(it,p));
  if(!r.text.trim()&&!r.words.length)throw new Error('Không nhận ra chữ nào trong ảnh này');
  if(t==='ocrtxt')return [{blob:new Blob(['\ufeff'+r.text],{type:'text/plain;charset=utf-8'}),name:nm+'.txt'}];
  if(t==='ocrdocx')return [{blob:await htmlToDocx(textToParas(r.text)),name:nm+'.docx'}];
  return [{blob:await searchablePdf([{cv,words:r.words,k:0.75}]),name:nm+'-ocr.pdf'}];
}
async function pdfToImages(it,t){
  const pdf=await pdfOpen(it.file),k=+opt('pdfdpi'),mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'}[t],out=[],q=+opt('q')/100;
  for(let i=1;i<=pdf.numPages;i++){
    if(stopFlag)throw new Error('stop');setProg(it,i/pdf.numPages);say('Đang vẽ trang '+i+'/'+pdf.numPages+'…');
    const pg=await pdf.getPage(i),vp=pg.getViewport({scale:k*1.34}),cv=mkCanvas(vp.width,vp.height),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
    await pg.render({canvasContext:g,viewport:vp}).promise;
    const b=await toBlob(cv,mime,t==='png'?undefined:q);out.push({blob:b,name:stem(it.file.name)+(pdf.numPages>1?'-trang'+String(i).padStart(String(pdf.numPages).length,'0'):'')+'.'+t});cv.width=cv.height=1;
  }
  return out;
}
async function docToHtml(it){
  const e=normExt(it.ext),f=it.file;
  if(e==='docx'){await need('mammoth');const r=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});return {html:r.value,title:stem(f.name)}}
  if(e==='html'){const r=cleanHtml(await f.text());return {html:r.html,title:r.title||stem(f.name)}}
  if(e==='txt')return {html:textToHtml(await f.text()),title:stem(f.name)};
  if(e==='md'){await need('marked');return {html:marked.parse(await f.text(),{gfm:true,breaks:true}),title:stem(f.name)}}
  if(e==='epub'){const r=await epubToHtml(f);return {html:r.html,title:r.title||stem(f.name)}}
  if(e==='pptx'){await need('pptx');return {html:await CDP.pptxToHtml(JSZip,f),title:stem(f.name)}}
  if(e==='ppt'){await need('pptold','office');return {html:CDP.pptToHtml(new Uint8Array(await f.arrayBuffer())),title:stem(f.name)}}
  if(e==='mobi'){await need('mobi');const r=await CDM.mobiToHtml(f);return {html:r.html,title:r.title||stem(f.name)}}
  if(e==='rtf'){await need('office');return {html:CDO.rtfToHtml(new Uint8Array(await f.arrayBuffer())),title:stem(f.name)}}
  if(e==='odt'){await need('zip','office');return {html:await CDO.odtToHtml(JSZip,f),title:stem(f.name)}}
  if(e==='doc'){const u8=new Uint8Array(await f.arrayBuffer());
    if(u8[0]===0x7B&&u8[1]===0x5C){await need('office');return {html:CDO.rtfToHtml(u8),title:stem(f.name)}}  /* tệp .doc thật ra là RTF */
    if(u8[0]===0x50&&u8[1]===0x4B){await need('mammoth');const r=await mammoth.convertToHtml({arrayBuffer:u8.buffer});return {html:r.value,title:stem(f.name)}}  /* .doc thật ra là DOCX */
    await need('docext');try{return {html:await CDO.docToHtml(u8),title:stem(f.name)}}catch(e){throw new Error('Không đọc được file DOC này (có thể đã đặt mật khẩu hoặc hỏng): '+(e.message||e))}}
  if(e==='pdf'){const pgs=await pdfStructuredHtml(it,p=>setProg(it,p));
    return {html:pgs.map((h,i)=>(i?'<div style="page-break-before:always;break-before:page;height:0"></div>':'')+h).join(''),title:stem(f.name)}}
  throw new Error('Chưa đọc được loại tệp này');
}
const PAGECSS='p{margin:0 0 .6em}h1,h2,h3,h4,h5,h6{margin:.8em 0 .4em;line-height:1.25}h1{font-size:1.9em}h2{font-size:1.5em}h3{font-size:1.25em}ul,ol{margin:0 0 .6em;padding-left:1.6em}table{border-collapse:collapse;margin:0 0 .8em}td,th{border:1px solid #888;padding:3px 6px;vertical-align:top}img{max-width:100%;height:auto}blockquote{margin:0 0 .6em 1em;padding-left:.8em;border-left:3px solid #bbb}pre{white-space:pre-wrap;font:13px/1.4 monospace}a{color:#0645ad}';
async function htmlToPdf(html,landscape,it){
  await need('pdflib');const {PDFDocument}=PDFLib;
  const W=landscape?1123:794,H=landscape?794:1123,M=48,CW=W-2*M,CH=H-2*M,S=2;
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:'+CW+'px;font:15px/1.55 "Times New Roman",Times,serif;color:#000;background:#fff';
  host.innerHTML='<style>'+PAGECSS+'</style><div class="c">'+html+'</div>';document.body.appendChild(host);
  try{
    const c=host.querySelector('.c');
    await Promise.all([...c.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})));
    const top0=c.getBoundingClientRect().top,cand=[];
    (function col(el,depth){
      for(const ch of el.children){const r=ch.getBoundingClientRect(),h=r.height;if(h<=0)continue;
        if(h>CH&&ch.children.length&&depth<4)col(ch,depth+1);else cand.push([r.top-top0,r.bottom-top0])}
    })(c,0);
    const total=Math.max(c.scrollHeight,cand.length?cand[cand.length-1][1]:0),pages=[0];
    for(let start=0;pages.length<2000;){
      const lim=start+CH;if(total<=lim+2)break;
      let best=-1;for(const x of cand){if(x[1]<=lim+0.5&&x[1]>start+30)best=Math.max(best,x[1])}
      const cut=best>0?best:lim,nt=cand.find(x=>x[0]>=cut-1);
      start=nt&&nt[0]-cut<40?nt[0]:cut;pages.push(start);
    }
    const ser=new XMLSerializer().serializeToString(c);
    /* lớp chữ ẩn: gom từng từ cùng vị trí để PDF chọn, copy, tìm được */
    let words=[],font=null;
    try{
      await need('fontkit');const fb=new Uint8Array(await (await fetch('lib/cd/fonts/DejaVuSans.ttf')).arrayBuffer());
      const cr=c.getBoundingClientRect(),tw=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);let n;
      while((n=tw.nextNode())){
        const tx=n.nodeValue;if(!tx.trim())continue;const pe=n.parentElement;if(pe&&/^(SCRIPT|STYLE)$/.test(pe.tagName))continue;
        const re=/\S+/g;let m;
        while((m=re.exec(tx))){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);
          for(const q of r.getClientRects()){if(q.width<.5||q.height<2)continue;words.push({t:m[0],x:q.left-cr.left,y:q.top-cr.top,w:q.width,h:q.height})}}
      }
      font={bytes:fb};
    }catch(_){words=[];font=null}
    if(pages.length>300)throw new Error('Tài liệu dài hơn 300 trang, ông chia nhỏ rồi chuyển từng phần nhé');
    const pdf=await PDFDocument.create();let tfont=null,cset=null;
    if(font){try{pdf.registerFontkit(fontkit);tfont=await pdf.embedFont(font.bytes,{subset:true});cset=new Set(tfont.getCharacterSet())}catch(_){tfont=null}}
    for(let p=0;p<pages.length;p++){
      if(stopFlag)throw new Error('stop');if(it)setProg(it,(p+1)/pages.length);say('Đang tạo trang '+(p+1)+'/'+pages.length+'…');
      const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject x="0" y="0" width="'+W+'" height="'+H+'"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+W+'px;height:'+H+'px;position:relative;overflow:hidden;background:#fff;font:15px/1.55 \'Times New Roman\',Times,serif;color:#000"><style>'+PAGECSS+'</style><div style="position:absolute;left:'+M+'px;top:'+M+'px;width:'+CW+'px;height:'+CH+'px;overflow:hidden"><div style="position:relative;top:-'+pages[p]+'px;width:'+CW+'px">'+ser+'</div></div></div></foreignObject></svg>';
      const u='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);let im=await loadImg(u);
      const cv=mkCanvas(W*S,H*S),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);
      const jb=await toBlob(cv,'image/jpeg',.92);if(!jb)throw new Error('Trình duyệt không vẽ được trang này');
      const img=await pdf.embedJpg(new Uint8Array(await jb.arrayBuffer())),pg=pdf.addPage([W*0.75,H*0.75]);pg.drawImage(img,{x:0,y:0,width:W*0.75,height:H*0.75});cv.width=cv.height=1;
      if(tfont){
        const top=pages[p],bot=top+CH;
        for(const w of words){const cy=w.y+w.h/2;if(cy<top||cy>=bot)continue;
          const txt=[...w.t].filter(ch=>cset.has(ch.codePointAt(0))).join('');if(!txt)continue;
          const fs=Math.max(3,w.h*0.75*0.8);let sz=fs;const natural=tfont.widthOfTextAtSize(txt,fs),want=w.w*0.75;if(natural>0&&want>0)sz=Math.max(2,Math.min(fs,fs*want/natural*1.02));
          try{pg.drawText(txt,{x:(M+w.x)*0.75,y:(H-(M+w.y-top+w.h*0.82))*0.75,size:sz,font:tfont,opacity:0})}catch(_){}}
      }
    }
    return new Blob([await pdf.save()],{type:'application/pdf'});
  }finally{host.remove()}
}
async function htmlToDocx(html){
  await need('docx');const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:700px;font:15px/1.5 serif;color:#000;background:#fff';
  host.innerHTML='<style>'+PAGECSS+'</style><div class="c">'+html+'</div>';document.body.appendChild(host);
  try{await Promise.all([...host.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})));return await KBDocx.build(host.querySelector('.c'))}
  finally{host.remove()}
}
async function convertPptxRender(it,t){
  await need('pptx');const nm=stem(it.file.name);
  const pages=await CDP.renderPptx(JSZip,it.file,(i,n)=>{setProg(it,i/n);say('Đang vẽ slide '+i+'/'+n+'…')},t==='pdf'?1600:1920);
  if(stopFlag)throw new Error('stop');
  if(t==='pdf')return [{blob:await searchablePdf(pages.map(p=>({cv:p.cv,words:p.words,k:p.k}))),name:nm+'.pdf'}];
  const mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'}[t],q=+opt('q')/100,out=[];
  for(let i=0;i<pages.length;i++){const cv=t==='png'?pages[i].cv:flatten(pages[i].cv);out.push({blob:await toBlob(cv,mime,t==='png'?undefined:q),name:nm+(pages.length>1?'-slide'+String(i+1).padStart(String(pages.length).length,'0'):'')+'.'+t})}
  return out;
}
async function convertPdfToPptx(it){
  await need('pptx');const pdf=await pdfOpen(it.file),pages=[];
  const texts=await pdfPageTexts(pdf);
  for(let i=1;i<=pdf.numPages;i++){
    if(stopFlag)throw new Error('stop');setProg(it,i/pdf.numPages);say('Đang tạo slide '+i+'/'+pdf.numPages+'…');
    const pg=await pdf.getPage(i),cv=await pageCanvas(pg,2),jb=await toBlob(cv,'image/jpeg',.85);
    const src=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(jb)});
    pages.push({src,w:cv.width,h:cv.height});cv.width=cv.height=1;
  }
  return [{blob:await CDP.imagesToPptx(pages,texts.map(t=>(t||[]).join('\n'))),name:stem(it.file.name)+'.pptx'}];
}
async function convertDoc(it,t){
  const e=normExt(it.ext),nm=stem(it.file.name);
  if(e==='pdf'&&(t==='png'||t==='jpg'||t==='webp'))return pdfToImages(it,t);
  if(e==='pdf'&&t==='txt'){const pdf=await pdfOpen(it.file),pages=await pdfPageTexts(pdf);return [{blob:new Blob(['\ufeff'+pages.map(p=>p.join('\n')).join('\n\n')],{type:'text/plain;charset=utf-8'}),name:nm+'.txt'}]}
  if(e==='pptx'&&(t==='pdf'||t==='png'||t==='jpg'||t==='webp'))return convertPptxRender(it,t);
  if(t==='pptx'&&e==='pdf')return convertPdfToPptx(it);
  const {html,title}=await docToHtml(it);let blob;
  if(t==='html')blob=new Blob([wrapHtml(html,title)],{type:'text/html;charset=utf-8'});
  else if(t==='txt')blob=new Blob(['\ufeff'+htmlToText(html)],{type:'text/plain;charset=utf-8'});
  else if(t==='epub')blob=await buildEpub(html,title);
  else if(t==='docx')blob=await htmlToDocx(html);
  else if(t==='odt'){await need('zip','office');blob=await CDO.htmlToOdt(JSZip,html,title)}
  else if(t==='rtf'||t==='doc'){await need('office');blob=new Blob([await CDO.htmlToRtf(html)],{type:'application/rtf'})}
  else if(t==='mobi'){await need('mobiw');blob=await CDM.htmlToMobi(html,title,'')}
  else if(t==='pptx'){await need('pptx');blob=await CDP.htmlToPptx(html,title)}
  else if(t==='pdf')blob=await htmlToPdf(html,false,it);
  else throw new Error('Chưa hỗ trợ đổi sang '+t);
  return [{blob,name:nm+'.'+t}];
}

/* ---------- bảng tính và dữ liệu ---------- */
function xmlToObj(n){
  const o={};if(n.attributes)for(const a of n.attributes)o['@'+a.name]=a.value;
  const kids=[...n.childNodes].filter(c=>c.nodeType===1);
  if(!kids.length){const t=n.textContent.trim();if(!Object.keys(o).length)return t;if(t)o['#text']=t;return o}
  for(const k of kids){const v=xmlToObj(k);if(k.nodeName in o){if(!Array.isArray(o[k.nodeName]))o[k.nodeName]=[o[k.nodeName]];o[k.nodeName].push(v)}else o[k.nodeName]=v}
  return o;
}
const xtag=s=>{s=String(s).replace(/[^A-Za-z0-9_.\-]/g,'_');return /^[A-Za-z_]/.test(s)?s:'_'+s};
function objToXml(v,name,ind){
  const pad='  '.repeat(ind);
  if(Array.isArray(v))return v.map(x=>objToXml(x,name,ind)).join('');
  if(v===null||v===undefined)return pad+'<'+xtag(name)+'/>\n';
  if(typeof v!=='object')return pad+'<'+xtag(name)+'>'+esc(v)+'</'+xtag(name)+'>\n';
  let at='',inner='';
  for(const k in v){if(k[0]==='@')at+=' '+xtag(k.slice(1))+'="'+esc(v[k])+'"';else if(k==='#text')inner+=pad+'  '+esc(v[k])+'\n';else inner+=objToXml(v[k],k,ind+1)}
  return inner?pad+'<'+xtag(name)+at+'>\n'+inner+pad+'</'+xtag(name)+'>\n':pad+'<'+xtag(name)+at+'/>\n';
}
function dataToXml(o){
  let root='root';if(!Array.isArray(o)&&o&&typeof o==='object'){const k=Object.keys(o);if(k.length===1&&!Array.isArray(o[k[0]])&&k[0][0]!=='@'){root=k[0];o=o[k[0]]}}
  else if(Array.isArray(o))o={item:o};
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+objToXml(o,root,0);
}
async function readData(it){
  const e=normExt(it.ext),txt=await it.file.text();
  if(e==='json'){try{return JSON.parse(txt.replace(/^\ufeff/,''))}catch(x){throw new Error('JSON bị lỗi cú pháp: '+x.message)}}
  if(e==='yaml'){await need('yaml');try{return jsyaml.load(txt)}catch(x){throw new Error('YAML bị lỗi: '+(x.reason||x.message))}}
  if(e==='xml'){const d=new DOMParser().parseFromString(txt,'application/xml');if(d.querySelector('parsererror'))throw new Error('XML bị lỗi cú pháp');const r=d.documentElement;return {[r.nodeName]:xmlToObj(r)}}
  throw new Error('Không đọc được dữ liệu');
}
function findRows(o){
  if(Array.isArray(o))return o;
  if(o&&typeof o==='object'){const k=Object.keys(o);if(k.length===1)return findRows(o[k[0]]);for(const x of k)if(Array.isArray(o[x]))return o[x];return [o]}
  return [{value:o}];
}
function flatRow(r){if(r===null||typeof r!=='object'||Array.isArray(r))return {value:Array.isArray(r)||typeof r==='object'?JSON.stringify(r):r};const o={};for(const k in r){const v=r[k];o[k]=v!==null&&typeof v==='object'?JSON.stringify(v):v}return o}
async function readBook(it){
  await need('xlsx');const e=normExt(it.ext),g=it.g;
  if(g==='dat'){const o=await readData(it),rows=findRows(o).map(flatRow);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Sheet1');return wb}
  if(e==='csv'||e==='tsv'){const t=(await it.file.text()).replace(/^\ufeff/,'');return XLSX.read(t,{type:'string',FS:e==='tsv'?'\t':undefined,raw:false})}
  return XLSX.read(await it.file.arrayBuffer(),{type:'array',cellDates:true});
}
function sheetRows(ws){return XLSX.utils.sheet_to_json(ws,{defval:'',raw:true})}
async function convertSheet(it,t){
  const wb=await readBook(it),nm=stem(it.file.name),names=wb.SheetNames;if(!names.length)throw new Error('Tệp này không có bảng nào');
  const W=bt=>new Blob([XLSX.write(wb,{bookType:bt,type:'array'})],{type:'application/octet-stream'});
  if(t==='xlsx')return [{blob:W('xlsx'),name:nm+'.xlsx'}];
  if(t==='xls')return [{blob:W('biff8'),name:nm+'.xls'}];
  if(t==='ods')return [{blob:W('ods'),name:nm+'.ods'}];
  if(t==='csv'||t==='tsv'){const fs=t==='tsv'?'\t':',';
    return names.map(n=>({blob:new Blob(['\ufeff'+XLSX.utils.sheet_to_csv(wb.Sheets[n],{FS:fs})],{type:'text/csv;charset=utf-8'}),name:nm+(names.length>1?'-'+n.replace(/[\\\/:*?"<>|]/g,'_'):'')+'.'+t}))}
  if(t==='json'||t==='yaml'||t==='xml'){
    const data=names.length===1?sheetRows(wb.Sheets[names[0]]):Object.fromEntries(names.map(n=>[n,sheetRows(wb.Sheets[n])]));
    let s;if(t==='json')s=JSON.stringify(data,(k,v)=>v instanceof Date?v.toISOString():v,2);
    else if(t==='yaml'){await need('yaml');s=jsyaml.dump(JSON.parse(JSON.stringify(data)),{lineWidth:-1})}
    else s=dataToXml(names.length===1?{rows:{row:data}}:Object.fromEntries(Object.entries(data).map(([k,v])=>[k,{row:v}])));
    return [{blob:new Blob([s],{type:'text/plain;charset=utf-8'}),name:nm+'.'+t}];
  }
  if(t==='html'||t==='pdf'){
    const body=names.map(n=>(names.length>1?'<h2>'+esc(n)+'</h2>':'')+XLSX.utils.sheet_to_html(wb.Sheets[n],{header:'',footer:''}).replace(/^[\s\S]*?<body>/i,'').replace(/<\/body>[\s\S]*$/i,'')).join('');
    if(t==='html')return [{blob:new Blob([wrapHtml(body,nm)],{type:'text/html;charset=utf-8'}),name:nm+'.html'}];
    return [{blob:await htmlToPdf(body.replace(/<table/g,'<table style="font-size:12px"'),opt('pland')==='l',it),name:nm+'.pdf'}];
  }
  throw new Error('Chưa hỗ trợ đổi sang '+t);
}
async function convertData(it,t){
  const nm=stem(it.file.name);
  if(['csv','xlsx','xls','ods','tsv','html'].includes(t))return convertSheet(it,t);
  const o=await readData(it);let s;
  if(t==='json')s=JSON.stringify(o,null,2);
  else if(t==='yaml'){await need('yaml');s=jsyaml.dump(o,{lineWidth:-1})}
  else if(t==='xml')s=dataToXml(o);
  else throw new Error('Chưa hỗ trợ đổi sang '+t);
  return [{blob:new Blob([s],{type:'text/plain;charset=utf-8'}),name:nm+'.'+t}];
}

/* ---------- nén và giải nén ---------- */
let szWorkMsg='';
async function sevenZip(){
  await need('sz');const out=[];
  const sz=await SevenZip({locateFile:f=>'lib/cd/7z/'+f,print:x=>out.push(x),printErr:x=>out.push(x)});sz.__log=out;return sz;
}
function szWrite(sz,path,u8){const st=sz.FS.open(path,'w+');sz.FS.write(st,u8,0,u8.length);sz.FS.close(st)}
function szWalk(sz,dir,rel,acc){
  for(const n of sz.FS.readdir(dir)){if(n==='.'||n==='..')continue;const full=dir+'/'+n,st=sz.FS.stat(full);
    if(sz.FS.isDir(st.mode))szWalk(sz,full,rel+n+'/',acc);else acc.push({full,rel:rel+n,size:st.size})}
  return acc;
}
function szCheck(sz,code){
  const log=sz.__log.join('\n');
  if(/Wrong password|Cannot open encrypted|ERROR: Data Error in encrypted|Enter password/i.test(log))throw new Error('File nén này có mật khẩu. Ông nhập mật khẩu vào ô "Mật khẩu file nén" trong phần Tùy chọn rồi bấm lại nhé');
  if(code===-1){const has=(opt('arcpw')||'').trim();throw new Error(has?'Không mở được: sai mật khẩu hoặc file nén bị hỏng':'File nén này có thể có mật khẩu. Ông nhập mật khẩu vào ô "Mật khẩu file nén" trong phần Tùy chọn rồi bấm lại nhé')}
  if(code&&code!==0&&code!==1){
    if(/Cannot open the file as archive|Is not archive|Can not open the file as/i.test(log))throw new Error('Không mở được file nén này (sai định dạng hoặc bị hỏng)');
    if(/Unsupported Method|Unsupported/i.test(log))throw new Error('File nén dùng phương pháp nén chưa hỗ trợ');
    throw new Error('Giải nén báo lỗi (có thể file bị hỏng): '+log.split('\n').filter(l=>/ERROR|error/.test(l)).slice(0,2).join(' | '));
  }
}
async function szExtract(it){
  const sz=await sevenZip(),nm=it.file.name;if(it.file.size>1.6e9)throw new Error('File nén lớn hơn 1,6 GB, trình duyệt không đủ bộ nhớ để mở');
  const ap='/'+(nm.replace(/[\\\/]/g,'_')||'in.bin');szWrite(sz,ap,new Uint8Array(await it.file.arrayBuffer()));sz.FS.mkdir('/out');
  const pw=(opt('arcpw')||'').trim();
  let code;try{code=sz.callMain(['x','-y','-o/out',ap].concat(pw?['-p'+pw]:['-p-']))}catch(_){code=-1}
  szCheck(sz,code);return sz;
}
async function szPack(sz,srcDir,type,name,pw){ /* nén toàn bộ nội dung thư mục srcDir */
  sz.FS.chdir(srcDir);const base='/res.'+(type==='gzip'?'gz':type);
  const args=['a','-y','-t'+type,base,'*'];
  if(pw&&(type==='7z'||type==='zip')){args.push('-p'+pw);if(type==='7z')args.push('-mhe=on');else args.push('-mem=AES256')}
  if(type==='7z'||type==='xz')args.push('-mx=5');
  let code;try{code=sz.callMain(args)}catch(_){code=-1}sz.FS.chdir('/');szCheck(sz,code);
  return new Blob([sz.FS.readFile(base)],{type:'application/octet-stream'});
}
async function convertArc7(it,t){
  const nm=it.file.name,g=it.g,pw=(opt('arcpw')||'').trim();
  if(t==='unzip'){
    const sz=await szExtract(it),files=szWalk(sz,'/out','',[]);if(!files.length)throw new Error('File nén này trống');
    const out=[];let n=0;for(const f of files){if(stopFlag)throw new Error('stop');setProg(it,++n/files.length);out.push({blob:new Blob([sz.FS.readFile(f.full)]),name:f.rel.replace(/[\\\/]+/g,'_')})}
    return out;
  }
  const type={zip:'zip','7z':'7z',tar:'tar',tgz:'tgz',xz:'xz',bz2:'bzip2',gz:'gzip'}[t],ext2={zip:'zip','7z':'7z',tar:'tar',tgz:'tar.gz',xz:'xz',bz2:'bz2',gz:'gz'}[t];
  let sz,src;
  if(g==='arc'){sz=await szExtract(it);src='/out'}
  else{
    if(it.file.size>1.6e9)throw new Error('File lớn hơn 1,6 GB, trình duyệt không đủ bộ nhớ để nén');
    sz=await sevenZip();sz.FS.mkdir('/src');szWrite(sz,'/src/'+nm.replace(/[\/]/g,'_'),new Uint8Array(await it.file.arrayBuffer()));src='/src';
  }
  say('Đang nén…');let blob;
  if(t==='tgz'){const tb=await szPack(sz,src,'tar',nm);const sz2=sz;szWrite(sz2,'/mid.tar',new Uint8Array(await tb.arrayBuffer()));sz2.FS.mkdir('/mid');sz2.FS.rename('/mid.tar','/mid/'+stem(nm)+'.tar');sz2.FS.unlink('/res.tar');blob=await szPack(sz2,'/mid','gzip',nm)}
  else blob=await szPack(sz,src,type,nm,pw);
  const base=g==='arc'?stem(nm):nm;
  return [{blob,name:(t==='gz'||t==='xz'||t==='bz2'?nm:stem(nm))+'.'+ext2}];
}
async function convertArc(it,t){
  const nm=it.file.name;
  if(['7z','tar','tgz','xz','bz2'].includes(t)||it.g==='arc'&&normExt(extOf(nm))!=='zip'&&normExt(extOf(nm))!=='gz'&&true)return convertArc7(it,t);
  if((t==='zip'&&(opt('arcpw')||'').trim())||(t==='unzip'&&(opt('arcpw')||'').trim()))return convertArc7(it,t);
  if(t==='zip'){await need('zip');const z=new JSZip();z.file(nm,it.file);return [{blob:await z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}}),name:stem(nm)+'.zip'}]}
  if(t==='unzip'){await need('zip');let z;try{z=await JSZip.loadAsync(it.file)}catch(_){return convertArc7(it,t)}
    const out=[];const ents=Object.values(z.files).filter(f=>!f.dir);if(!ents.length)throw new Error('File ZIP này trống');
    let n=0;for(const f of ents){if(stopFlag)throw new Error('stop');setProg(it,++n/ents.length);out.push({blob:await f.async('blob'),name:f.name.replace(/[\\\/]+/g,'_')})}return out}
  if(typeof CompressionStream==='undefined')throw new Error('Trình duyệt này chưa hỗ trợ nén GZ');
  if(t==='gz')return [{blob:await new Response(it.file.stream().pipeThrough(new CompressionStream('gzip'))).blob(),name:nm+'.gz'}];
  if(t==='ungz'){try{return [{blob:await new Response(it.file.stream().pipeThrough(new DecompressionStream('gzip'))).blob(),name:/\.gz$/i.test(nm)?nm.replace(/\.gz$/i,''):nm+'.out'}]}catch(_){throw new Error('Không giải nén được file GZ này')}}
  throw new Error('Chưa hỗ trợ');
}

/* ---------- điều phối ---------- */
async function convertFont(it,t){
  await need('font');const u8=new Uint8Array(await it.file.arrayBuffer());say('Đang đổi phông chữ…');
  const r=await CDF.convert(u8,t);
  const mime={ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2'}[t];
  const res=[{blob:new Blob([r.data],{type:mime}),name:stem(it.file.name)+'.'+t}];if(r.note)res.note=r.note;return res;
}
async function convertOne(it){
  const t=it.to,g=it.g;
  if(['zip','gz','unzip','ungz','7z','tar','tgz','xz','bz2'].includes(t))return convertArc(it,t);
  if(t==='ocrtxt'||t==='ocrdocx'||t==='ocrpdf')return convertOcr(it,t);
  if(g==='img'){
    if(normExt(it.ext)==='gif'&&(t==='mp4'||t==='webm'))return ffConvert(it,t);
    {const ne=normExt(it.ext);
     if((ne==='dxf'||ne==='dwg')&&t==='svg'){await need('design');say('Đang đọc bản vẽ…');const svg=await CDD.cadToSvg(await it.file.arrayBuffer(),ne);return [{blob:new Blob([svg],{type:'image/svg+xml'}),name:stem(it.file.name)+'.svg'}]}
     if(ne==='dwg'&&t==='dxf'){await need('design');say('Đang đổi DWG sang DXF…');return [{blob:await CDD.dwgToDxf(await it.file.arrayBuffer()),name:stem(it.file.name)+'.dxf'}]}}
    say('Đang đọc ảnh…');const cv=await decodeImage(it);
    if(t==='pptx'){await need('pptx');const jb=await toBlob(flatten(cv),'image/jpeg',.9),src=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(jb)});return [{blob:await CDP.imagesToPptx([{src,w:cv.width,h:cv.height}]),name:stem(it.file.name)+'.pptx'}]}
    if(t==='pdf')return [{blob:await imageToPdfPages([cv],[['png','svg','ico','gif','bmp'].includes(normExt(it.ext))?'png':'jpg']),name:stem(it.file.name)+'.pdf'}];
    say('Đang lưu…');const blob=await encodeImage(cv,t);if(!blob)throw new Error('Trình duyệt không tạo được '+t.toUpperCase());
    return [{blob,name:stem(it.file.name)+'.'+t}];
  }
  if(g==='aud'||g==='vid')return ffConvert(it,t);
  if(g==='doc')return convertDoc(it,t);
  if(g==='sht')return convertSheet(it,t);
  if(g==='dat')return convertData(it,t);
  if(g==='fnt')return convertFont(it,t);
  throw new Error('Chưa hỗ trợ');
}
async function mergeImagesPdf(group){
  const cvs=[],kinds=[];
  for(const it of group){if(stopFlag)throw new Error('stop');say('Đang đọc ảnh '+(cvs.length+1)+'/'+group.length+'…');cvs.push(await decodeImage(it));kinds.push(['png','svg','ico','gif','bmp'].includes(normExt(it.ext))?'png':'jpg')}
  say('Đang ghép thành PDF…');return imageToPdfPages(cvs,kinds);
}

/* ---------- giao diện ---------- */
function setProg(it,p){const e=$('pg'+it.id);if(e){e.hidden=false;e.value=Math.round(p*100)}}
function targetOptions(it,sel){
  const by={};for(const t of it.targets){(by[TG[t]]=by[TG[t]]||[]).push(t)}
  let h='<option value="">— đổi sang —</option>';
  for(const gk of Object.keys(GN)){if(!by[gk])continue;h+='<optgroup label="'+GN[gk]+'">'+by[gk].map(t=>'<option value="'+t+'"'+(t===sel?' selected':'')+'>'+esc(LBL[t]||t.toUpperCase())+'</option>').join('')+'</optgroup>'}
  return h;
}
function dlButtons(it){
  if(!it.res||!it.res.length)return '';
  const shown=it.res.slice(0,8).map((r,i)=>'<a class="dl" data-i="'+i+'" href="'+r.url+'" download="'+esc(r.name)+'">⬇ '+esc(r.name)+' ('+fmtSize(r.blob.size)+')</a>').join('');
  return shown+(it.res.length>8?'<span class="small">… và '+(it.res.length-8)+' tệp nữa, bấm "Tải tất cả (zip)" bên dưới.</span>':'');
}
function paint(it){
  let d=$('row'+it.id);if(!d)return;
  const st=it.state==='run'?'<span class="warn">Đang chuyển…</span>':it.state==='done'?'<span class="ok">✔ Xong</span>'+(it.note?' <span class="small">'+esc(it.note)+'</span>':''):it.state==='err'?'<span class="bad">Lỗi: '+esc(it.err)+'</span>':'';
  $('st'+it.id).innerHTML=st;$('rs'+it.id).innerHTML=dlButtons(it);
  const sel=$('sel'+it.id);sel.disabled=running;$('x'+it.id).disabled=running;
  $('pg'+it.id).hidden=it.state!=='run';
}
function addFiles(list,preset){
  for(const f of list){
    const ext=extOf(f.name),g=groupOf(ext),it={id:++seq,file:f,ext,g,state:'',res:[],to:''};
    it.targets=targets(ext,g);
    if(preset&&it.targets.includes(preset))it.to=preset;else{const d=DEF[normExt(ext)]||DEF[ext];it.to=d&&it.targets.includes(d)?d:(it.targets[0]||'')}
    items.push(it);
    const d=document.createElement('div');d.className='row';d.id='row'+it.id;
    d.innerHTML='<div class="nm"><b>'+esc(f.name)+'</b> <span class="small">· '+GN[g]+' · '+fmtSize(f.size)+'</span></div><div class="to"><span class="small">→</span><select id="sel'+it.id+'">'+targetOptions(it,it.to)+'</select><button type="button" class="x" id="x'+it.id+'" title="Bỏ tệp này">✖</button></div><div class="full"><progress id="pg'+it.id+'" max="100" value="0" hidden></progress><span id="st'+it.id+'"></span><div id="rs'+it.id+'"></div></div>';
    $('list').appendChild(d);
    $('sel'+it.id).onchange=e=>{it.to=e.target.value;it.state='';it.res=[];revoke(it);paint(it);refresh()};
    $('x'+it.id).onclick=()=>{revoke(it);items=items.filter(x=>x!==it);d.remove();refresh()};
    paint(it);
  }
  refresh();
}
function revoke(it){for(const r of it.res||[])if(r.url)URL.revokeObjectURL(r.url);it.res=[]}
function refresh(){
  $('listbox').hidden=!items.length;$('cnt').textContent=items.length?items.length+' tệp':'';
  const cnt={};for(const it of items)for(const t of it.targets)cnt[t]=(cnt[t]||0)+1;
  const keep=$('all').value;let h='<option value="">— chọn —</option>';
  for(const gk of Object.keys(GN)){const ts=Object.keys(cnt).filter(t=>TG[t]===gk);if(!ts.length)continue;h+='<optgroup label="'+GN[gk]+'">'+ts.map(t=>'<option value="'+t+'">'+esc(LBL[t]||t)+' ('+cnt[t]+' tệp)</option>').join('')+'</optgroup>'}
  $('all').innerHTML=h;$('all').value=cnt[keep]?keep:'';
  const ok=items.filter(i=>i.to).length;$('go').disabled=running||!ok;$('all').disabled=running;$('clear').disabled=running;
  if(items.filter(i=>i.g==='img'&&i.to==='pdf').length>1){const d=document.querySelector('#listbox details');if(d&&!d.dataset.auto){d.open=true;d.dataset.auto='1'}}
  const nres=items.reduce((a,i)=>a+(i.res?i.res.length:0),0);$('zipall').hidden=nres<2;
}
$('all').onchange=()=>{const t=$('all').value;if(!t)return;for(const it of items)if(it.targets.includes(t)){it.to=t;it.state='';revoke(it);const s=$('sel'+it.id);s.innerHTML=targetOptions(it,t);paint(it)}refresh()};
$('q').oninput=()=>$('qv').textContent=$('q').value;
$('clear').onclick=()=>{for(const it of items)revoke(it);items=[];$('list').innerHTML='';refresh();say('Chọn tệp để bắt đầu.')};
$('stop').onclick=()=>{stopFlag=true;if(ffmpeg){try{ffmpeg.terminate()}catch(_){}ffmpeg=null}say('Đang dừng…')};
async function go(){
  if(running)return;running=true;stopFlag=false;$('go').hidden=true;$('stop').hidden=false;$('bar').hidden=false;
  for(const it of items){const s=$('sel'+it.id);if(s)s.disabled=true}
  const todo=items.filter(i=>i.to&&i.state!=='done');let n=0,bad=0,merged=null;
  const mergeGrp=opt('merge')==='all'?todo.filter(i=>i.g==='img'&&i.to==='pdf'):[];
  for(const it of todo){
    if(stopFlag)break;n++;$('bar').value=100*(n-1)/todo.length;it.state='run';it.err='';it.note='';curItem=it;paint(it);say('Đang làm tệp '+n+'/'+todo.length+': '+it.file.name);
    try{
      let res;
      if(mergeGrp.length>1&&mergeGrp.includes(it)){
        if(!merged){const blob=await mergeImagesPdf(mergeGrp);merged=[{blob,name:'gop-'+mergeGrp.length+'-anh.pdf'}];res=merged;it.note='(đã gộp '+mergeGrp.length+' ảnh vào file này)'}
        else{res=[];it.note='(đã gộp vào file PDF chung ở trên)'}
      }else res=await convertOne(it);
      if(stopFlag)throw new Error('stop');
      const used=new Set();for(const r of res){let nm=r.name,k=1;while(used.has(nm)){nm=r.name.replace(/(\.[^.]*)?$/,'-'+(++k)+'$1')}used.add(nm);r.name=nm;r.url=URL.createObjectURL(r.blob);urls.push(r.url)}
      it.res=res;it.state='done';if(res.note&&!it.note)it.note=res.note;
    }catch(e){if(stopFlag||e.message==='stop'){it.state='';}else{it.state='err';it.err=e.message||String(e);bad++;
      if(ffmpeg&&(it.g==='aud'||it.g==='vid')){try{ffmpeg.terminate()}catch(_){}ffmpeg=null}}}
    curItem=null;paint(it);
  }
  running=false;$('go').hidden=false;$('stop').hidden=true;$('bar').value=100;setTimeout(()=>{if(!running)$('bar').hidden=true},800);
  for(const it of items){const s=$('sel'+it.id);if(s){s.disabled=false;$('x'+it.id).disabled=false}}
  refresh();
  const done=items.filter(i=>i.state==='done').length;
  say(stopFlag?'Đã dừng. Các tệp đã xong vẫn tải được.':(bad?'Xong '+(todo.length-bad)+' tệp, '+bad+' tệp lỗi (xem dòng đỏ bên trên).':'Xong '+done+' tệp. Ông bấm tải ở từng tệp'+(done>1?', hoặc "Tải tất cả (zip)"':'')+'.'));
}
$('go').onclick=go;
$('zipall').onclick=async()=>{
  await need('zip');const z=new JSZip(),used=new Set();$('zipall').disabled=true;say('Đang gói tất cả vào file zip…');
  try{for(const it of items)for(const r of it.res||[]){let nm=r.name,k=1;while(used.has(nm))nm=r.name.replace(/(\.[^.]*)?$/,'-'+(++k)+'$1');used.add(nm);z.file(nm,r.blob)}
    const b=await z.generateAsync({type:'blob',compression:'STORE'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='chuyen-doi-tep.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('Đã tải file zip.')}
  finally{$('zipall').disabled=false}
};
/* chọn và kéo thả tệp */
let presetT='';
const fi=$('file');
$('drop').onclick=()=>{presetT='';fi.accept='';fi.click()};
$('drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();presetT='';fi.accept='';fi.click()}};
fi.onchange=()=>{if(fi.files.length)addFiles([...fi.files],presetT);fi.value=''};
['dragenter','dragover'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.add('on')}));
['dragleave','drop'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.remove('on')}));
$('drop').addEventListener('drop',e=>{const fl=[...(e.dataTransfer.files||[])];if(fl.length)addFiles(fl,'')});
addEventListener('paste',e=>{const fl=[...(e.clipboardData&&e.clipboardData.files||[])];if(fl.length)addFiles(fl,'')});
/* nút đổi nhanh và bảng giới thiệu */
for(const [a,b] of CHIPS){const c=document.createElement('button');c.type='button';c.className='chip';c.textContent=a.toUpperCase()+' → '+b.toUpperCase();
  c.onclick=()=>{presetT=b;fi.accept='.'+a+(a==='jpg'?',.jpeg':a==='tiff'?',.tif':a==='html'?',.htm':a==='yaml'?',.yml':'');fi.click()};$('chips').appendChild(c)}
const CATS=[['Ảnh','PNG, JPG, WebP, BMP, GIF, ICO, TIFF, AVIF, HEIC, SVG, PSD; ảnh sang PDF, PowerPoint, SVG vector; nhận chữ trong ảnh (OCR)'],['Âm thanh','MP3, WAV, OGG, OPUS, M4A, AAC, FLAC, WMA, AIFF, AC3 và nhiều loại khác qua lại với nhau'],
  ['Video','MP4, WebM, MKV, MOV, AVI, FLV, WMV, 3GP, GIF; tách tiếng ra MP3, WAV…; đổi độ phân giải'],['Tài liệu','DOCX, DOC, ODT, RTF, PPTX, PPT, HTML, TXT, Markdown, EPUB, MOBI, AZW, PDF qua lại; PDF sang Word giữ bố cục; PDF chọn được chữ'],
  ['Bảng tính','XLSX, XLS, ODS, CSV, TSV sang nhau, sang JSON, YAML, XML, HTML, PDF'],['Dữ liệu','JSON, YAML, XML qua lại, và sang bảng tính CSV, Excel'],
  ['Thiết kế','PSD, AI, EPS, DXF, DWG sang PNG, JPG, PDF, SVG; DWG sang DXF'],['Phông chữ','TTF, OTF, WOFF, WOFF2 qua lại'],
  ['Nén','ZIP, 7Z, TAR, TGZ, GZ, BZ2, XZ nén và giải nén; mở RAR, ISO; có mật khẩu']];
$('cats').innerHTML=CATS.map(c=>'<div class="cat"><b>'+c[0]+'</b><span>'+c[1]+'</span></div>').join('');
(async()=>{try{const b=await toBlob(mkCanvas(2,2),'image/avif');avifOK=!!b&&b.type==='image/avif'}catch(_){}})();
window.__cd={addFiles,go,get items(){return items},convertOne,targets,groupOf,htmlToText,dataToXml,xmlToObj,htmlToPdf};
window.__cdReady=true;
