'use strict';
/* Đọc PPTX (vẽ lại từng slide, lấy chữ, ảnh) và tạo PPTX từ HTML, ảnh, PDF. */
(function(){
const A='http://schemas.openxmlformats.org/drawingml/2006/main',P='http://schemas.openxmlformats.org/presentationml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const q=(n,ns,ln)=>n?[...n.children].filter(c=>c.localName===ln&&(!ns||c.namespaceURI===ns)):[];
const q1=(n,ns,ln)=>q(n,ns,ln)[0]||null;
const dig=(n,ns,path)=>{let c=n;for(const p of path){c=c&&q1(c,ns,p);if(!c)return null}return c};
const xml=async(z,p)=>{const f=z.file(p);return f?new DOMParser().parseFromString(await f.async('string'),'application/xml'):null};
function relsOf(path){const i=path.lastIndexOf('/');return path.slice(0,i+1)+'_rels/'+path.slice(i+1)+'.rels'}
function resolve(base,t){if(t.startsWith('/'))return t.slice(1);const parts=(base.slice(0,base.lastIndexOf('/')+1)+t).split('/'),o=[];for(const x of parts){if(x==='..')o.pop();else if(x&&x!=='.')o.push(x)}return o.join('/')}
async function relMap(z,path){const d=await xml(z,relsOf(path)),m={};if(d)for(const r of d.getElementsByTagName('Relationship'))m[r.getAttribute('Id')]={type:r.getAttribute('Type'),target:resolve(path,r.getAttribute('Target')),mode:r.getAttribute('TargetMode')};return m}

/* màu */
function hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,s,l]}
function rgb(h,s,l){if(s===0){const v=Math.round(l*255);return[v,v,v]}const f=(p,q2,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q2-p)*6*t:t<1/2?q2:t<2/3?p+(q2-p)*(2/3-t)*6:p};const q2=l<.5?l*(1+s):l+s-l*s,p=2*l-q2;return[f(p,q2,h+1/3),f(p,q2,h),f(p,q2,h-1/3)].map(v=>Math.round(v*255))}
function colorOf(fillNode,theme){
  if(!fillNode)return null;let c=q1(fillNode,A,'srgbClr')||q1(fillNode,A,'schemeClr')||q1(fillNode,A,'sysClr')||q1(fillNode,A,'prstClr');if(!c)return null;
  let hex;
  if(c.localName==='srgbClr')hex=c.getAttribute('val');
  else if(c.localName==='sysClr')hex=c.getAttribute('lastClr')||'000000';
  else if(c.localName==='prstClr')hex=({black:'000000',white:'FFFFFF',red:'FF0000',blue:'0000FF',green:'008000',yellow:'FFFF00'})[c.getAttribute('val')]||'000000';
  else{const v=c.getAttribute('val');const map={tx1:'dk1',bg1:'lt1',tx2:'dk2',bg2:'lt2',phClr:'accent1'};hex=theme[map[v]||v]||'000000'}
  let [r,g,b]=[0,2,4].map(i=>parseInt(hex.substr(i,2),16));let alpha=1;
  for(const m of c.children){const val=+m.getAttribute('val')/100000;
    if(m.localName==='lumMod'||m.localName==='lumOff'||m.localName==='tint'||m.localName==='shade'){let[h,s,l]=hsl(r,g,b);
      if(m.localName==='lumMod')l*=val;else if(m.localName==='lumOff')l+=val;else if(m.localName==='tint')l=l+(1-l)*(1-val);else l*=val;l=Math.max(0,Math.min(1,l));[r,g,b]=rgb(h,s,l)}
    else if(m.localName==='alpha')alpha=val}
  return 'rgba('+r+','+g+','+b+','+alpha+')';
}
async function loadTheme(z){const d=await xml(z,'ppt/theme/theme1.xml');const t={};if(!d)return {dk1:'000000',lt1:'FFFFFF',dk2:'44546A',lt2:'E7E6E6',accent1:'4472C4',accent2:'ED7D31',accent3:'A5A5A5',accent4:'FFC000',accent5:'5B9BD5',accent6:'70AD47',hlink:'0563C1'};
  const cs=d.getElementsByTagNameNS(A,'clrScheme')[0];if(cs)for(const c of cs.children){const k=c.localName,x=c.firstElementChild;if(!x)continue;t[k]=x.getAttribute('val')||x.getAttribute('lastClr')||'000000'}return t}

async function readPptx(JSZipRef,file){
  const z=await JSZipRef.loadAsync(file);
  const pres=await xml(z,'ppt/presentation.xml');if(!pres)throw new Error('Đây không phải file PPTX hợp lệ');
  const sz=pres.getElementsByTagNameNS(P,'sldSz')[0];const W=+sz.getAttribute('cx')||9144000,H=+sz.getAttribute('cy')||6858000;
  const prel=await relMap(z,'ppt/presentation.xml');const theme=await loadTheme(z);
  const ids=[...pres.getElementsByTagNameNS(P,'sldId')].map(n=>n.getAttributeNS(R,'id'));
  const mediaCache={};
  const media=async p=>{if(mediaCache[p])return mediaCache[p];const f=z.file(p);if(!f)return null;const b=await f.async('blob');const ext=p.split('.').pop().toLowerCase();return mediaCache[p]={blob:new Blob([b],{type:{png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',webp:'image/webp',bmp:'image/bmp'}[ext]||'application/octet-stream'}),ext}};
  const slides=[];
  const layoutCache={};
  async function placeholders(path,rels){ /* xfrm của vị trí giữ chỗ trong bố cục và mẫu */
    const out=[];const d=await xml(z,path);if(!d)return out;
    for(const sp of d.getElementsByTagNameNS(P,'sp')){const ph=sp.getElementsByTagNameNS(P,'ph')[0];if(!ph)continue;const x=sp.getElementsByTagNameNS(A,'xfrm')[0];
      let box=null;if(x){const o=q1(x,A,'off'),e=q1(x,A,'ext');if(o&&e)box={x:+o.getAttribute('x'),y:+o.getAttribute('y'),w:+e.getAttribute('cx'),h:+e.getAttribute('cy')}}
      out.push({type:ph.getAttribute('type')||'body',idx:ph.getAttribute('idx'),box})}
    let styles=null;const tx=d.getElementsByTagNameNS(P,'txStyles')[0];if(tx){styles={};for(const k of ['titleStyle','bodyStyle','otherStyle']){const s=q1(tx,P,k);const l1=s&&q1(s,A,'lvl1pPr');const dr=l1&&q1(l1,A,'defRPr');styles[k]=dr&&dr.getAttribute('sz')?+dr.getAttribute('sz'):null}}
    return {list:out,styles,bg:d.getElementsByTagNameNS(P,'bg')[0]||null};
  }
  for(const rid of ids){
    const rel=prel[rid];if(!rel)continue;const sp=rel.target;const sd=await xml(z,sp);if(!sd)continue;const srels=await relMap(z,sp);
    let layout=null,master=null;
    const lr=Object.values(srels).find(r=>/slideLayout$/.test(r.type));
    if(lr){layout=layoutCache[lr.target]||(layoutCache[lr.target]=await placeholders(lr.target));const lrels=await relMap(z,lr.target);const mr=Object.values(lrels).find(r=>/slideMaster$/.test(r.type));if(mr)master=layoutCache[mr.target]||(layoutCache[mr.target]=await placeholders(mr.target))}
    const bgNode=sd.getElementsByTagNameNS(P,'bg')[0]||(layout&&layout.bg)||(master&&master.bg);
    let bg='#ffffff';if(bgNode){const pr=q1(bgNode,P,'bgPr');const sf=pr&&q1(pr,A,'solidFill');const c=sf&&colorOf(sf,theme);if(c)bg=c}
    const shapes=[];
    const findPh=(ph,key)=>{if(!ph)return null;for(const src of [layout,master]){if(!src||!src.list)continue;
      let m=src.list.find(p=>p.box&&p.type===ph.type&&(ph.idx==null||p.idx===ph.idx))||src.list.find(p=>p.box&&p.type===ph.type)||(ph.type==='body'||!ph.type?src.list.find(p=>p.box&&p.type==='body'):null)||(ph.type==='ctrTitle'?src.list.find(p=>p.box&&/title/i.test(p.type)):null);if(m)return m.box}return null};
    const defaultSz=ph=>{const t=ph&&ph.type||'';const ms=master&&master.styles;if(/title/i.test(t))return (ms&&ms.titleStyle)||4400;if(t==='body'||ph)return (ms&&ms.bodyStyle)||2800;return (ms&&ms.otherStyle)||1800};
    async function walk(node,tf){
      for(const c of node.children){
        const ln=c.localName;
        if(ln==='sp'||ln==='pic'||ln==='cxnSp'||ln==='graphicFrame'){
          const nv=c.getElementsByTagNameNS(P,'ph')[0];const ph=nv?{type:nv.getAttribute('type')||(nv.getAttribute('idx')?'body':'body'),idx:nv.getAttribute('idx')}:null;
          let xf=ln==='graphicFrame'?q1(c,P,'xfrm'):(q1(q1(c,P,'spPr')||c,A,'xfrm'));
          let box=null;if(xf){const o=q1(xf,A,'off'),e=q1(xf,A,'ext');if(o&&e)box={x:+o.getAttribute('x'),y:+o.getAttribute('y'),w:+e.getAttribute('cx'),h:+e.getAttribute('cy')}}
          if(!box&&ph)box=findPh(ph);
          if(!box)continue;
          box={x:box.x*tf.sx+tf.tx,y:box.y*tf.sy+tf.ty,w:box.w*tf.sx,h:box.h*tf.sy};
          const spPr=q1(c,P,'spPr');const o={box,ph,kind:ln};
          if(ln==='pic'){const bl=c.getElementsByTagNameNS(A,'blip')[0];const rid=bl&&bl.getAttributeNS(R,'embed');if(rid&&srels[rid]){const m=await media(srels[rid].target);if(m)o.img=m}o.kind='pic'}
          else if(ln==='graphicFrame'){const tbl=c.getElementsByTagNameNS(A,'tbl')[0];if(tbl){o.kind='table';o.rows=[...tbl.getElementsByTagNameNS(A,'tr')].map(tr=>[...tr.children].filter(x=>x.localName==='tc').map(tc=>[...tc.getElementsByTagNameNS(A,'p')].map(p=>[...p.getElementsByTagNameNS(A,'t')].map(t=>t.textContent).join('')).join('\n')));o.colW=[...tbl.getElementsByTagNameNS(A,'gridCol')].map(g=>+g.getAttribute('w'))}else continue}
          else{
            if(spPr){const sf=q1(spPr,A,'solidFill');if(sf)o.fill=colorOf(sf,theme);const ln2=q1(spPr,A,'ln');if(ln2){const lf=q1(ln2,A,'solidFill');if(lf){o.line=colorOf(lf,theme);o.lw=+ln2.getAttribute('w')||12700}}
              const pg=q1(spPr,A,'prstGeom');o.geom=pg?pg.getAttribute('prst'):'rect'}
            const tb=q1(c,P,'txBody');if(tb){
              const bp=q1(tb,A,'bodyPr');o.anchor=bp?bp.getAttribute('anchor')||'t':'t';
              if(bp){o.ins=[bp.getAttribute('lIns'),bp.getAttribute('tIns'),bp.getAttribute('rIns'),bp.getAttribute('bIns')].map((v,i)=>v!=null?+v:[91440,45720,91440,45720][i]);const na=q1(bp,A,'normAutofit');o.fontScale=na&&na.getAttribute('fontScale')?+na.getAttribute('fontScale')/100000:1}
              if(!o.ins)o.ins=[91440,45720,91440,45720];
              const lst=q1(tb,A,'lstStyle');const l1=lst&&q1(lst,A,'lvl1pPr');const lstDef=l1&&q1(l1,A,'defRPr');const lstSz=lstDef&&lstDef.getAttribute('sz')?+lstDef.getAttribute('sz'):null;
              o.paras=[];
              for(const p of q(tb,A,'p')){
                const pPr=q1(p,A,'pPr');const para={al:pPr?pPr.getAttribute('algn')||'l':'l',lvl:pPr?+pPr.getAttribute('lvl')||0:0,bullet:false,runs:[]};
                if(pPr){const bc=q1(pPr,A,'buChar');if(bc){para.bullet=bc.getAttribute('char')||'•'}else if(q1(pPr,A,'buAutoNum'))para.bullet='#';
                  if(!q1(pPr,A,'buNone')&&!bc&&ph&&ph.type==='body'&&!ph.idx?false:false){}}
                if(!para.bullet&&ph&&(ph.type==='body'||(ph.idx&&ph.type!=='title'&&!/title|ctrTitle|subTitle|dt|sldNum|ftr/.test(ph.type)))&&!(pPr&&q1(pPr,A,'buNone')))para.bullet='•';
                const dRPr=pPr&&q1(pPr,A,'defRPr');
                for(const r of p.children){
                  if(r.localName==='br'){para.runs.push({t:'\n'});continue}
                  if(r.localName!=='r'&&r.localName!=='fld')continue;
                  const rp=q1(r,A,'rPr'),t=q1(r,A,'t');if(!t)continue;
                  const run={t:t.textContent,b:rp&&rp.getAttribute('b')==='1',i:rp&&rp.getAttribute('i')==='1',u:rp&&rp.getAttribute('u')&&rp.getAttribute('u')!=='none',sz:rp&&rp.getAttribute('sz')?+rp.getAttribute('sz'):(dRPr&&dRPr.getAttribute('sz')?+dRPr.getAttribute('sz'):lstSz||defaultSz(ph))};
                  const sfc=rp&&q1(rp,A,'solidFill');if(sfc)run.color=colorOf(sfc,theme);
                  para.runs.push(run)}
                if(!para.runs.length){const ep=q1(p,A,'endParaRPr');para.runs.push({t:'',sz:ep&&ep.getAttribute('sz')?+ep.getAttribute('sz'):lstSz||defaultSz(ph)})}
                o.paras.push(para)}
              if(!o.paras.some(p=>p.runs.some(r=>r.t.trim()))&&!o.fill&&!o.line)o.paras=null;
              if(o.paras&&/title|ctrTitle/i.test(ph&&ph.type||'')){o.isTitle=true;o.paras.forEach(p=>p.bullet=false)}
              if(o.paras&&ph&&/ctrTitle|subTitle/.test(ph.type)&&o.paras.every(p=>p.al==='l')){/* tiêu đề giữa trang thường căn giữa theo mẫu */ if(ph.type==='ctrTitle'||ph.type==='subTitle')o.paras.forEach(p=>{if(p.al==='l')p.al='ctr'})}
            }
            if(!o.fill&&!o.line&&!o.paras)continue;
          }
          shapes.push(o);
        }else if(ln==='grpSp'){
          const gp=q1(c,P,'grpSpPr'),xf=gp&&q1(gp,A,'xfrm');
          if(xf){const o=q1(xf,A,'off'),e=q1(xf,A,'ext'),co=q1(xf,A,'chOff'),ce=q1(xf,A,'chExt');
            if(o&&e&&co&&ce&&+ce.getAttribute('cx')&&+ce.getAttribute('cy')){const gx=+e.getAttribute('cx')/ +ce.getAttribute('cx'),gy=+e.getAttribute('cy')/ +ce.getAttribute('cy');
              const ntf={sx:tf.sx*gx,sy:tf.sy*gy,tx:tf.tx+tf.sx*(+o.getAttribute('x')-gx*+co.getAttribute('x')),ty:tf.ty+tf.sy*(+o.getAttribute('y')-gy*+co.getAttribute('y'))};await walk(c,ntf);continue}}
          await walk(c,tf);
        }
      }
    }
    const tree=sd.getElementsByTagNameNS(P,'spTree')[0];if(tree)await walk(tree,{sx:1,sy:1,tx:0,ty:0});
    /* ghi chú */
    let notes='';const nr=Object.values(srels).find(r=>/notesSlide$/.test(r.type));if(nr){const nd=await xml(z,nr.target);if(nd){const parts=[];for(const s of nd.getElementsByTagNameNS(P,'sp')){const ph=s.getElementsByTagNameNS(P,'ph')[0];if(ph&&ph.getAttribute('type')==='body')parts.push([...s.getElementsByTagNameNS(A,'p')].map(p=>[...p.getElementsByTagNameNS(A,'t')].map(t=>t.textContent).join('')).join('\n'))}notes=parts.join('\n').trim()}}
    slides.push({shapes,bg,notes});
  }
  return {W,H,slides};
}

/* chữ của slide theo thứ tự đọc */
function slideText(sl){
  const its=sl.shapes.filter(s=>s.paras||s.rows).sort((a,b)=>Math.abs(a.box.y-b.box.y)>200000?a.box.y-b.box.y:a.box.x-b.box.x);
  const out=[];for(const s of its){if(s.rows){out.push({table:s.rows})}else{const lines=s.paras.map(p=>({t:p.runs.map(r=>r.t).join(''),bullet:p.bullet,lvl:p.lvl,title:s.isTitle})).filter(l=>l.t.trim());if(lines.length)out.push({lines,title:s.isTitle})}}
  return out;
}
async function slideImages(sl){const its=sl.shapes.filter(s=>s.img).sort((a,b)=>a.box.y-b.box.y);const out=[];for(const s of its){if(/^image\/(png|jpeg|gif|webp|bmp)/.test(s.img.blob.type)){const b64=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(s.img.blob)});out.push({src:b64,w:s.box.w})}}return out}
const esc2=esc;
async function pptxToHtml(JSZipRef,file){
  const doc=await readPptx(JSZipRef,file);let html='';let n=0;
  for(const sl of doc.slides){n++;const items=slideText(sl);let titled=false;let part='';
    for(const it of items){
      if(it.table){part+='<table>'+it.table.map(r=>'<tr>'+r.map(c=>'<td>'+esc2(c).replace(/\n/g,'<br>')+'</td>').join('')+'</tr>').join('')+'</table>';continue}
      if(it.title&&!titled){part+='<h2>'+esc2(it.lines.map(l=>l.t).join(' '))+'</h2>';titled=true;continue}
      let li=[];const flush=()=>{if(li.length){part+='<ul>'+li.join('')+'</ul>';li=[]}};
      for(const l of it.lines){if(l.bullet)li.push('<li>'+esc2(l.t)+'</li>');else{flush();part+='<p>'+esc2(l.t)+'</p>'}}flush();
    }
    for(const im of await slideImages(sl))part+='<p><img src="'+im.src+'" width="'+Math.max(120,Math.min(620,Math.round(im.w/doc.W*700)))+'"></p>';
    if(sl.notes)part+='<p><i>Ghi chú: '+esc2(sl.notes)+'</i></p>';
    if(!titled)part='<h2>Slide '+n+'</h2>'+part;
    html+=(n>1?'<div style="page-break-before:always;break-before:page;height:0"></div>':'')+part;
  }
  return html;
}
async function pptxToText(JSZipRef,file){
  const doc=await readPptx(JSZipRef,file);let n=0,out=[];
  for(const sl of doc.slides){n++;out.push('=== Slide '+n+' ===');
    for(const it of slideText(sl)){if(it.table)it.table.forEach(r=>out.push(r.join('\t')));else it.lines.forEach(l=>out.push((l.bullet?'  '.repeat(l.lvl||0)+'• ':'')+l.t))}
    if(sl.notes)out.push('(Ghi chú: '+sl.notes.replace(/\n/g,' ')+')');out.push('')}
  return out.join('\n');
}

/* vẽ slide lên canvas */
const FONT='"Segoe UI",Arial,"Helvetica Neue",Helvetica,"DejaVu Sans",sans-serif';
async function renderPptx(JSZipRef,file,onSlide,widthPx){
  const doc=await readPptx(JSZipRef,file);const Wpx=widthPx||1280,sc=Wpx/doc.W,Hpx=Math.round(doc.H*sc);const out=[];let idx=0;
  for(const sl of doc.slides){
    idx++;if(onSlide)onSlide(idx,doc.slides.length);
    const cv=document.createElement('canvas');cv.width=Wpx;cv.height=Hpx;const g=cv.getContext('2d');g.fillStyle=sl.bg||'#fff';g.fillRect(0,0,Wpx,Hpx);
    const words=[];
    for(const s of sl.shapes){
      const x=s.box.x*sc,y=s.box.y*sc,w=s.box.w*sc,h=s.box.h*sc;
      if(s.kind==='pic'){if(s.img&&/^image\/(png|jpeg|gif|webp|bmp|svg)/.test(s.img.blob.type)){try{const bm=await createImageBitmap(s.img.blob);g.drawImage(bm,x,y,w,h)}catch(_){try{const u=URL.createObjectURL(s.img.blob);const im=new Image();await new Promise(r=>{im.onload=im.onerror=r;im.src=u});g.drawImage(im,x,y,w,h);URL.revokeObjectURL(u)}catch(__){}}}continue}
      if(s.kind==='table'){
        const tw=s.colW&&s.colW.length?s.colW.reduce((a,b)=>a+b,0):0;const nr=s.rows.length||1;const rh=h/nr;g.strokeStyle='#888';g.lineWidth=1;g.fillStyle='#000';g.textBaseline='top';g.font='14px '+FONT;
        s.rows.forEach((row,ri)=>{let cx=x;row.forEach((cell,ci)=>{const cw=tw?s.colW[ci]*sc*(s.box.w/tw):w/row.length;g.strokeRect(cx,y+ri*rh,cw,rh);
          const fs=Math.max(9,Math.min(18,rh*0.4));g.font=fs+'px '+FONT;let ty=y+ri*rh+4;for(const ln of String(cell).split('\n')){g.fillText(ln,cx+5,ty,cw-8);words.push(...String(ln).split(/\s+/).filter(Boolean).map((t,wi,arr)=>({t,x0:cx+5+wi*(cw-10)/arr.length,y0:ty,x1:cx+5+(wi+1)*(cw-10)/arr.length-2,y1:ty+fs})));ty+=fs*1.2}cx+=cw})});continue}
      /* hình khối */
      if(s.fill||s.line){
        g.beginPath();
        if(s.geom==='ellipse'){g.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2)}
        else if(/roundRect/.test(s.geom||'')){const r=Math.min(w,h)*0.16;g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
        else if(s.geom==='triangle'){g.moveTo(x+w/2,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath()}
        else g.rect(x,y,w,h);
        if(s.fill){g.fillStyle=s.fill;g.fill()}
        if(s.line){g.strokeStyle=s.line;g.lineWidth=Math.max(1,(s.lw||12700)*sc);g.stroke()}
      }
      if(!s.paras)continue;
      /* chữ */
      const [li,ti,ri,bi]=s.ins.map(v=>v*sc);const bx=x+li,bw=Math.max(10,w-li-ri);
      let lines=[];let totalH=0;
      const fsScale=s.fontScale||1;
      for(const p of s.paras){
        const ind=p.bullet?(p.lvl+1)*0.32*914400*sc*0.8:p.lvl*0.3*914400*sc;const avail=bw-ind;
        const maxsz=Math.max(...p.runs.map(r=>r.sz||1800));const fsz=maxsz/100*12700*sc*fsScale;
        const toks=[];for(const r of p.runs){if(r.t==='\n'){toks.push({br:1});continue}const parts=r.t.split(/(\s+)/).filter(x=>x!=='');for(const t of parts)toks.push({t,r})}
        const L=[];let cur={items:[],w:0,fs:fsz};
        const fontOf=(r,fs)=>(r.i?'italic ':'')+(r.b||s.isTitle&&false?'bold ':'')+fs+'px '+FONT;
        for(const tk of toks){
          if(tk.br){L.push(cur);cur={items:[],w:0,fs:fsz};continue}
          const fs=(tk.r.sz||1800)/100*12700*sc*fsScale;g.font=fontOf(tk.r,fs);const tw=g.measureText(tk.t).width;
          if(cur.w+tw>avail&&cur.items.length&&tk.t.trim()){L.push(cur);cur={items:[],w:0,fs:fsz}}
          if(!(cur.items.length===0&&!tk.t.trim())){cur.items.push({t:tk.t,r:tk.r,fs,w:tw});cur.w+=tw}
        }
        L.push(cur);
        L.forEach((ln,k)=>{ln.p=p;ln.first=k===0;ln.ind=ind;ln.h=Math.max(ln.fs,fsz)*1.2;totalH+=ln.h});
        lines.push(...L);totalH+=fsz*0.25;
      }
      let ty=y+ti;const inner=h-ti-bi;if(s.anchor==='ctr')ty=y+ti+(inner-totalH)/2;else if(s.anchor==='b')ty=y+h-bi-totalH;
      g.textBaseline='alphabetic';
      for(const ln of lines){
        const p=ln.p;let lx=bx+ln.ind;const free=bw-ln.ind-ln.w;if(p.al==='ctr')lx+=free/2;else if(p.al==='r')lx+=free;
        const base=ty+ln.fs*0.95;
        if(ln.first&&p.bullet&&ln.items.length){const r0=ln.items[0].r;g.font=ln.fs+'px '+FONT;g.fillStyle=r0.color||'#000';g.fillText(p.bullet==='#'?'•':p.bullet,bx+ln.ind-ln.fs*0.8,base)}
        for(const it of ln.items){g.font=((it.r.i?'italic ':'')+(it.r.b?'bold ':'')+it.fs+'px '+FONT);g.fillStyle=it.r.color||(s.fill&&/rgba\((\d+),(\d+),(\d+)/.test(s.fill)&&(()=>{const m=/rgba\((\d+),(\d+),(\d+)/.exec(s.fill);return (+m[1]*0.3+ +m[2]*0.59+ +m[3]*0.11)<110})()?'#fff':'#000');
          g.fillText(it.t,lx,base);
          if(it.r.u){g.fillRect(lx,base+2,it.w,Math.max(1,it.fs/16))}
          if(it.t.trim())words.push({t:it.t.trim(),x0:lx,y0:ty,x1:lx+it.w,y1:ty+ln.fs*1.1});
          lx+=it.w}
        ty+=ln.h;
      }
    }
    out.push({cv,words,k:(doc.W/12700)/Wpx,notes:sl.notes});
  }
  return out;
}

/* ---------------- HTML → PPTX ---------------- */
async function htmlToPptx(html,title){
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');
  const pptx=new PptxGenJS();pptx.layout='LAYOUT_16x9';pptx.title=title||'';
  const slides=[];let cur=null;const mk=t=>{cur={title:t||'',items:[]};slides.push(cur);return cur};
  const text=n=>n.textContent.replace(/\s+/g,' ').trim();
  function walk(n){
    for(const c of n.children){const tg=c.tagName;
      if(/^H[12]$/.test(tg)){mk(text(c))}
      else if(/^H[3-6]$/.test(tg)){if(!cur)mk('');cur.items.push({t:text(c),b:1})}
      else if(tg==='HR'||/page-break|break-before/.test(c.getAttribute('style')||'')){mk(cur?'':'')}
      else if(tg==='P'||tg==='BLOCKQUOTE'||tg==='PRE'){const im=c.querySelector('img');if(im&&!text(c)){if(!cur)mk('');cur.items.push({img:im.getAttribute('src'),w:+im.getAttribute('width')||0})}else if(text(c)){if(!cur)mk('');cur.items.push({t:text(c)})}}
      else if(tg==='UL'||tg==='OL'){if(!cur)mk('');for(const li of c.querySelectorAll('li'))if(text(li))cur.items.push({t:text(li),bullet:1})}
      else if(tg==='TABLE'){if(!cur)mk('');cur.items.push({table:[...c.querySelectorAll('tr')].map(tr=>[...tr.children].map(td=>({text:text(td),options:td.tagName==='TH'?{bold:true}:{}})))})}
      else if(tg==='IMG'){if(!cur)mk('');cur.items.push({img:c.getAttribute('src'),w:+c.getAttribute('width')||0})}
      else if(c.children.length)walk(c);
      else if(text(c)){if(!cur)mk('');cur.items.push({t:text(c)})}
    }
  }
  walk(d.body);
  if(!slides.length)throw new Error('Không có nội dung để tạo trình chiếu');
  const imgSize=async(src)=>{try{const t=new Image();await new Promise(r=>{t.onload=t.onerror=r;t.src=src});return [t.naturalWidth||4,t.naturalHeight||3]}catch(_){return [4,3]}};
  const isFirst=slides[0];
  for(const sd of slides){
    /* chia nhỏ: tối đa khoảng 11 dòng mỗi slide */
    const chunks=[];let ch=[],lines=0;const flush=()=>{if(ch.length)chunks.push(ch);ch=[];lines=0};
    for(const it of sd.items){
      if(it.img||it.table){flush();chunks.push([it]);continue}
      const l=Math.max(1,Math.ceil((it.t||'').length/78));if(lines+l>11)flush();ch.push(it);lines+=l+0.3}
    flush();if(!chunks.length)chunks.push([]);
    for(let ci=0;ci<chunks.length;ci++){
      const s=pptx.addSlide();const tt=sd.title?(ci?sd.title+' (tiếp)':sd.title):(ci?'':'');
      if(tt)s.addText(tt,{x:0.5,y:0.3,w:9,h:0.9,fontSize:30,bold:true,color:'1F3864',fontFace:'Arial',fit:'shrink',valign:'middle'});
      const items=chunks[ci],top=tt?1.3:0.5;
      if(items.length===1&&items[0].img){const [iw,ih]=await imgSize(items[0].img);const mw=9,mh=5.625-top-0.3;let w=mw,h=w*ih/iw;if(h>mh){h=mh;w=h*iw/ih}
        try{s.addImage({data:items[0].img,x:(10-w)/2,y:top+(mh-h)/2,w,h})}catch(_){}}
      else if(items.length===1&&items[0].table){const rows=items[0].table.slice(0,14);s.addTable(rows,{x:0.5,y:top,w:9,fontSize:14,border:{type:'solid',pt:0.75,color:'888888'},fontFace:'Arial'})}
      else if(items.length){
        const runs=items.map(it=>({text:it.t,options:{bullet:it.bullet?true:false,bold:!!it.b,breakLine:true,paraSpaceAfter:8}}));
        s.addText(runs,{x:0.6,y:top,w:8.8,h:5.625-top-0.3,fontSize:20,fontFace:'Arial',color:'222222',valign:'top',fit:'shrink'})}
    }
  }
  return await pptx.write({outputType:'blob'});
}
async function imagesToPptx(pages,notesArr){ /* pages: [{src(dataURL),w,h}] */
  const pptx=new PptxGenJS();const p0=pages[0];const wIn=10,hIn=Math.max(2,Math.min(14,10*p0.h/p0.w));pptx.defineLayout({name:'KB',width:wIn,height:hIn});pptx.layout='KB';
  pages.forEach((p,i)=>{const s=pptx.addSlide();let w=wIn,h=w*p.h/p.w;if(h>hIn){h=hIn;w=h*p.w/p.h}s.addImage({data:p.src,x:(wIn-w)/2,y:(hIn-h)/2,w,h});if(notesArr&&notesArr[i])s.addNotes(notesArr[i])});
  return await pptx.write({outputType:'blob'});
}
window.CDP={readPptx,slideText,pptxToHtml,pptxToText,renderPptx,htmlToPptx,imagesToPptx};

/* PPT cũ (nhị phân): chỉ lấy chữ theo từng slide */
function pptToSlides(u8){
  const cfb=XLSX.CFB.read(u8,{type:'array'});
  const e=XLSX.CFB.find(cfb,'/PowerPoint Document');if(!e)throw new Error('Không thấy nội dung trình chiếu trong file PPT');
  const d=Uint8Array.from(e.content),dv=new DataView(d.buffer);
  const slides=[];let cur=null;
  const dec16=(a,b)=>{let o='';for(let i=a;i+1<b;i+=2)o+=String.fromCharCode(d[i]|(d[i+1]<<8));return o};
  const dec8=(a,b)=>{let o='';for(let i=a;i<b;i++)o+=String.fromCharCode(d[i]);return o};
  function walk(a,b){
    let p=a;
    while(p+8<=b){
      const ver=d[p]&15,type=dv.getUint16(p+2,true),len=dv.getUint32(p+4,true),st=p+8,en=Math.min(st+len,b);
      if(ver===15){ /* container */
        if(type===1006){cur={texts:[]};slides.push(cur)}  /* Slide */
        walk(st,en);
      }else if(type===4000||type===4008){
        const t=(type===4000?dec16(st,en):dec8(st,en)).replace(/\r\n?|\u000b/g,'\n').replace(/\u0000/g,'');
        if(cur&&t.trim())cur.texts.push(t.trim())
      }
      p=en;
    }
  }
  walk(0,d.length);
  return slides.filter(s=>s.texts.length);
}
function pptToHtml(u8){
  const sl=pptToSlides(u8);if(!sl.length)throw new Error('Không lấy được chữ nào trong file PPT này');
  return sl.map((s,i)=>{const lines=s.texts.join('\n').split('\n').map(x=>x.trim()).filter(Boolean);
    return (i?'<div style="page-break-before:always;break-before:page;height:0"></div>':'')+'<h2>'+esc(lines[0])+'</h2>'+lines.slice(1).map(x=>'<p>'+esc(x)+'</p>').join('')}).join('');
}
window.CDP.pptToHtml=pptToHtml;
})();
