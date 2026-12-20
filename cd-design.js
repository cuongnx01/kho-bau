/* Đọc/ghi file thiết kế: PSD, DXF, DWG, EPS, AI — chạy hoàn toàn trong trình duyệt */
(function(){
const CDD={};
function loadS(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Không tải được '+src));document.head.appendChild(s)})}

/* ---- PSD ---- */
CDD.psdToCanvas=async function(buf){
  if(!window.agPsd)await loadS('lib/cd/ag-psd.js');
  let psd;
  try{psd=agPsd.readPsd(new Uint8Array(buf),{skipLayerImageData:false,skipThumbnail:true,useImageData:false})}
  catch(e){throw new Error('Không đọc được file PSD này ('+(e.message||e)+')')}
  if(psd.canvas)return psd.canvas;
  /* PSD không có ảnh ghép sẵn: tự ghép các lớp */
  const cv=document.createElement('canvas');cv.width=psd.width;cv.height=psd.height;const g=cv.getContext('2d');
  (function walk(list,ox,oy){for(const l of list||[]){if(l.hidden)continue;if(l.children)walk(l.children,ox,oy);else if(l.canvas){g.globalAlpha=l.opacity==null?1:l.opacity;g.drawImage(l.canvas,l.left||0,l.top||0)}}})(psd.children,0,0);
  g.globalAlpha=1;return cv;
};
CDD.canvasToPsd=async function(cv){
  if(!window.agPsd)await loadS('lib/cd/ag-psd.js');
  const buf=agPsd.writePsd({width:cv.width,height:cv.height,canvas:cv,children:[{name:'Layer 1',canvas:cv,left:0,top:0}]},{generateThumbnail:false,noBackground:true});
  return new Blob([buf],{type:'image/vnd.adobe.photoshop'});
};

/* ---- DXF / DWG (LibreDWG, giấy phép GPL-3.0) ---- */
let lib=null;
async function dwgLib(){
  if(lib)return lib;
  if(!window.KBDwg)await loadS('lib/cd/dwg-lib.js');
  lib=await KBDwg.LibreDwg.create('lib/cd/dwg/');return lib;
}
function cadErr(e){return new Error('Không đọc được bản vẽ này ('+(e&&e.message||e)+'). Bản vẽ AutoCAD quá mới hoặc bị hỏng có thể không mở được; ông thử lưu lại dạng DXF phiên bản cũ hơn.')}
function fitView(svgText){
  try{
    const host=document.createElement('div');host.style.cssText='position:absolute;left:-99999px;top:0;width:800px;height:800px;visibility:hidden';
    host.innerHTML=svgText.replace(/^<\?xml[^>]*\?>/,'');document.body.appendChild(host);
    try{
      const sv=host.querySelector('svg');const g=sv.querySelector(':scope > g');
      const bb=g.getBBox();
      if(!(bb.width>0||bb.height>0))return svgText;
      const w=bb.width||bb.height*.01,h=bb.height||bb.width*.01,m=Math.max(w,h)*.03;
      const vb=(bb.x-m)+' '+(-(bb.y+h)-m)+' '+(w+2*m)+' '+(h+2*m);
      return svgText.replace(/viewBox="[^"]*"/,'viewBox="'+vb+'"');
    }finally{host.remove()}
  }catch(_){return svgText}
}
CDD.cadToSvg=async function(buf,kind){
  const L=await dwgLib();let dwg;
  try{
    dwg=L.dwg_read_data(buf,kind==='dxf'?KBDwg.Dwg_File_Type.DXF:KBDwg.Dwg_File_Type.DWG);
    if(!dwg)throw new Error('thư viện không mở được file');
    const db=L.convert(dwg);const svg=L.dwg_to_svg(db);
    if(!svg||svg.length<200)throw new Error('bản vẽ trống');
    /* màu trắng (số 7 của AutoCAD) vẽ lên nền trắng sẽ mất nét: đổi sang đen; chừa lề 3% quanh bản vẽ */
    let out=svg.replace(/rgb\(255,\s*255,\s*255\)/g,'#000000').replace(/#ffffff/gi,'#000000');
    /* khung nhìn: ôm sát nét vẽ thật (thư viện hay tính khung theo giới hạn bản vẽ, rất rộng) */
    out=fitView(out);
    /* nét luôn mảnh đều ~1,6 điểm ảnh dù bản vẽ to hay nhỏ */
    out=out.replace(/stroke-width="[^"]*"/,'stroke-width="1.6"').replace('<defs>','<style>*{vector-effect:non-scaling-stroke}</style><defs>');
    return out;
  }catch(e){throw cadErr(e)}
  finally{try{L.dwg_free(dwg)}catch(_){}}
};
CDD.dwgToDxf=async function(buf){
  const L=await dwgLib();
  try{const out=L.dwg_write_dxf(buf);if(!out||out.length<100)throw new Error('không xuất được DXF');
    return new Blob([out],{type:'application/dxf'})}
  catch(e){throw cadErr(e)}
};

/* ---- EPS / AI cũ (PostScript) qua Ghostscript WASM, giấy phép AGPL-3.0 ---- */
let gsFactory=null;
CDD.psToPdf=async function(u8,name){
  if(!gsFactory){await loadS('lib/cd/gs/gs.js');gsFactory=window.Module;if(typeof gsFactory!=='function')throw new Error('Không nạp được bộ đọc EPS')}
  let log='';
  const M=await gsFactory({locateFile:p=>'lib/cd/gs/'+p,print:t=>{log+=t+'\n'},printErr:t=>{log+=t+'\n'},noInitialRun:true});
  const inn='in.'+(name||'eps').split('.').pop().toLowerCase();
  M.FS.writeFile(inn,u8);
  let code=0;
  try{code=M.callMain(['-sDEVICE=pdfwrite','-dBATCH','-dNOPAUSE','-dSAFER','-dEPSCrop','-dQUIET','-dAutoRotatePages=/None','-sOutputFile=out.pdf',inn])}
  catch(e){code=typeof e==='number'?e:-1}
  let out=null;try{out=M.FS.readFile('out.pdf')}catch(_){}
  if(!out||out.length<100)throw new Error('Không đọc được file EPS/AI này'+(log?' ('+log.trim().split('\n').slice(-1)[0].slice(0,120)+')':''));
  return out;
};
window.CDD=CDD;
})();
