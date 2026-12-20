/* Xuất vùng soạn thảo (HTML) ra file .docx thật. Cần JSZip. Dùng: await KBDocx.build(element) -> Blob */
window.KBDocx=(()=>{
const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const BLOCK=new Set(['P','H1','H2','H3','H4','H5','H6','DIV','UL','OL','LI','TABLE','TBODY','THEAD','TR','TD','TH','BLOCKQUOTE','PRE','HR','SECTION','ARTICLE','FIGURE']);
const hex=c=>{const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c||'');if(!m)return null;if(m[4]!==undefined&&parseFloat(m[4])===0)return null;return[1,2,3].map(i=>('0'+(+m[i]).toString(16)).slice(-2)).join('').toUpperCase()};

async function toPng(src){return new Promise(res=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth||1;c.height=im.naturalHeight||1;c.getContext('2d').drawImage(im,0,0);res(c.toDataURL('image/png'))};im.onerror=()=>res(null);im.src=src})}

async function build(root){
  const zip=new JSZip();
  const rels=[];let rid=10;const media=[];const exts=new Set();let imgN=0;let docPr=1;
  const numbering=[];let numId=2;
  // 1) chuẩn bị ảnh
  const imgs=new Map();
  for(const im of root.querySelectorAll('img')){
    let src=im.currentSrc||im.src;if(!src)continue;
    let m=/^data:(image\/[a-z+.-]+);base64,(.*)$/i.exec(src);
    if(!m||!/^image\/(png|jpeg|gif)$/i.test(m[1])){const p=await toPng(src);if(!p)continue;m=/^data:(image\/png);base64,(.*)$/.exec(p);if(!m)continue}
    const ext=m[1].toLowerCase()==='image/jpeg'?'jpeg':m[1].toLowerCase().split('/')[1];
    imgN++;const name='image'+imgN+'.'+ext;zip.file('word/media/'+name,m[2],{base64:true});exts.add(ext);
    const id='rId'+(rid++);rels.push('<Relationship Id="'+id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+name+'"/>');
    let w=im.width||im.naturalWidth||200,h=im.height||im.naturalHeight||150;if(w>620){h=h*620/w;w=620}
    imgs.set(im,{id,w,h});
  }
  // 2) thuộc tính chữ
  function rPr(node,extra){
    const el=node.nodeType===1?node:node.parentElement;const cs=getComputedStyle(el);
    let b=parseInt(cs.fontWeight)>=600||cs.fontWeight==='bold',i=cs.fontStyle==='italic',u=false,s=false,bg=null,va=null;
    for(let e=el;e&&e!==root.parentElement;e=e.parentElement){
      const d=getComputedStyle(e).textDecorationLine||'';if(/underline/.test(d))u=true;if(/line-through/.test(d))s=true;
      if(!bg){const x=hex(getComputedStyle(e).backgroundColor);if(x&&e!==root)bg=x}
      if(!va&&e.tagName==='SUP')va='superscript';if(!va&&e.tagName==='SUB')va='subscript';
      if(e===root)break;
    }
    let x='';
    const fam=(cs.fontFamily.split(',')[0]||'').replace(/["']/g,'').trim();
    if(fam&&!/^(system-ui|sans-serif|serif|-apple-system)$/i.test(fam))x+='<w:rFonts w:ascii="'+esc(fam)+'" w:hAnsi="'+esc(fam)+'" w:cs="'+esc(fam)+'" w:eastAsia="'+esc(fam)+'"/>';
    if(b)x+='<w:b/>';if(i)x+='<w:i/>';if(s)x+='<w:strike/>';
    const col=(extra&&extra.color)||hex(cs.color);if(col&&col!=='000000')x+='<w:color w:val="'+col+'"/>';
    const sz=Math.max(2,Math.round(parseFloat(cs.fontSize)*1.5));x+='<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/>';
    if(u||(extra&&extra.u))x+='<w:u w:val="single"/>';
    if(bg)x+='<w:shd w:val="clear" w:color="auto" w:fill="'+bg+'"/>';
    if(va)x+='<w:vertAlign w:val="'+va+'"/>';
    return x?'<w:rPr>'+x+'</w:rPr>':'';
  }
  const run=(t,node,extra)=>'<w:r>'+rPr(node,extra)+'<w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>';
  function imgRun(im){
    const d=imgs.get(im);if(!d)return'';const cx=Math.round(d.w*9525),cy=Math.round(d.h*9525),id=docPr++;
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+id+'" name="Hinh '+id+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+id+'" name="Hinh '+id+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+d.id+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  function inl(node,out){
    for(const c of node.childNodes){
      if(c.nodeType===3){const t=c.nodeValue.replace(/\u00a0/g,' ').replace(/[\r\n\t]+/g,' ');if(t)out.push(run(t,c))}
      else if(c.nodeType===1){
        const tg=c.tagName;
        if(tg==='BR'){if(c.nextSibling)out.push('<w:r><w:br/></w:r>')}
        else if(tg==='IMG')out.push(imgRun(c));
        else if(tg==='A'&&c.getAttribute('href')){
          const id='rId'+(rid++);rels.push('<Relationship Id="'+id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="'+esc(c.getAttribute('href'))+'" TargetMode="External"/>');
          const inner=[];for(const t of c.childNodes){if(t.nodeType===3){const s=t.nodeValue.replace(/\u00a0/g,' ');if(s)inner.push(run(s,t,{color:'0563C1',u:true}))}else if(t.nodeType===1){const tmp=[];inl({childNodes:[t]},tmp);inner.push(tmp.join(''))}}
          out.push('<w:hyperlink r:id="'+id+'">'+inner.join('')+'</w:hyperlink>');
        } else if(!BLOCK.has(tg))inl(c,out);
      }
    }
  }
  function pProps(el,o){
    o=o||{};const cs=getComputedStyle(el);let pst='',pnum='',pbd='',psp='',pind='',pjc='';
    if(o.style)pst='<w:pStyle w:val="'+o.style+'"/>';
    if(o.num)pnum='<w:numPr><w:ilvl w:val="'+o.num.lvl+'"/><w:numId w:val="'+o.num.id+'"/></w:numPr>';
    const al=cs.textAlign;if(al==='center')pjc='<w:jc w:val="center"/>';else if(al==='right'||al==='end')pjc='<w:jc w:val="right"/>';else if(al==='justify')pjc='<w:jc w:val="both"/>';
    let ind=0;
    if(!o.num){for(let n=el;n&&n!==root&&n.nodeType===1;n=n.parentElement){if(/^(TD|TH|TABLE|LI|UL|OL)$/.test(n.tagName)&&n!==el)break;const c=n===el?cs:getComputedStyle(n);const m=parseFloat(c.marginLeft)||0,pd=parseFloat(c.paddingLeft)||0;if(n.tagName==='TD'||n.tagName==='TH')break;ind+=Math.max(0,m)+pd}}
    ind=Math.min(Math.round(ind*15),6000);
    if(!o.num){const ti=Math.round((parseFloat(cs.textIndent)||0)*15);if(ind>0||ti){pind='<w:ind w:left="'+ind+'"'+(ti>0?' w:firstLine="'+ti+'"':ti<0?' w:hanging="'+(-ti)+'"':'')+'/>'}}
    const lh=parseFloat(cs.lineHeight),fs=parseFloat(cs.fontSize);if(lh&&fs&&!o.num){const r=lh/fs;if(r>1.05&&r<4)psp='<w:spacing w:line="'+Math.round(r*240)+'" w:lineRule="auto"/>'}
    if(o.border)pbd='<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="808080"/></w:pBdr>';
    const pbr=(cs.breakBefore==='page'||cs.pageBreakBefore==='always')?'<w:pageBreakBefore/>':'';
    const x=pst+pnum+pbr+pbd+psp+pind+pjc;
    return x?'<w:pPr>'+x+'</w:pPr>':'';
  }
  const para=(el,runs,o)=>'<w:p>'+pProps(el,o)+runs.join('')+'</w:p>';
  function flow(parent,o){
    // gom các nút inline liên tiếp thành 1 đoạn, nút block thì xử lý riêng
    let out='';let buf=[];let bufHas=false;
    const flush=()=>{if(buf.length&&bufHas)out+=para(parent,buf,o);buf=[];bufHas=false};
    for(const c of parent.childNodes){
      if(c.nodeType===1&&BLOCK.has(c.tagName)){flush();out+=block(c,o)}
      else if(c.nodeType===3){const t=c.nodeValue.replace(/\u00a0/g,' ').replace(/[\r\n\t]+/g,' ');if(t.trim()||buf.length){buf.push(run(t,c));bufHas=bufHas||!!t.trim()}}
      else if(c.nodeType===1){const tmp=[];inl({childNodes:[c]},tmp);if(tmp.length){buf.push(...tmp);bufHas=true}}
    }
    flush();return out;
  }
  function list(el,depth){
    const ordered=el.tagName==='OL';let id=1;
    if(ordered){id=numId++;numbering.push(id)}
    let out='';
    for(const li of el.children){
      if(li.tagName!=='LI')continue;
      const runs=[];let nested='';
      for(const c of li.childNodes){
        if(c.nodeType===1&&(c.tagName==='UL'||c.tagName==='OL'))nested+=list(c,depth+1);
        else if(c.nodeType===1&&BLOCK.has(c.tagName)){const t=[];inl(c,t);runs.push(...t)}
        else{const t=[];inl({childNodes:[c]},t);if(c.nodeType===3){const s=c.nodeValue.replace(/\u00a0/g,' ').replace(/[\r\n\t]+/g,' ');if(s.trim()||runs.length)runs.push(run(s,c))}else runs.push(...t)}
      }
      out+='<w:p>'+pProps(li,{num:{lvl:Math.min(depth,3),id}})+runs.join('')+'</w:p>'+nested;
    }
    return out;
  }
  function table(el){
    const rows=[...el.querySelectorAll(':scope>tr,:scope>thead>tr,:scope>tbody>tr,:scope>tfoot>tr')];
    const ncol=Math.max(1,...rows.map(r=>[...r.children].reduce((n,c)=>n+(parseInt(c.getAttribute('colspan'))||1),0)));
    const W=9638,gw=Math.floor(W/ncol);
    let x='<w:tbl><w:tblPr><w:tblW w:w="'+W+'" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="4" w:space="0" w:color="808080"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+Array(ncol).fill('<w:gridCol w:w="'+gw+'"/>').join('')+'</w:tblGrid>';
    const vm=[];// vm[col]={n,span}
    const tcx=(span,extra,inner)=>'<w:tc><w:tcPr><w:tcW w:w="'+gw*span+'" w:type="dxa"/>'+(span>1?'<w:gridSpan w:val="'+span+'"/>':'')+extra+'</w:tcPr>'+inner+'</w:tc>';
    for(const r of rows){
      x+='<w:tr>';let col=0;
      const cont=()=>{while(vm[col]&&vm[col].n>0){const v=vm[col];x+=tcx(v.span,'<w:vMerge/>','<w:p/>');v.n--;col+=v.span}};
      for(const c of r.children){
        if(c.tagName!=='TD'&&c.tagName!=='TH')continue;
        cont();
        const span=parseInt(c.getAttribute('colspan'))||1,rsp=parseInt(c.getAttribute('rowspan'))||1;
        const bg=hex(getComputedStyle(c).backgroundColor);
        let inner=flow(c);if(!inner)inner='<w:p/>';
        x+=tcx(span,(rsp>1?'<w:vMerge w:val="restart"/>':'')+(bg?'<w:shd w:val="clear" w:color="auto" w:fill="'+bg+'"/>':''),inner);
        if(rsp>1)vm[col]={n:rsp-1,span};else vm[col]=null;
        col+=span;
      }
      cont();
      x+='</w:tr>';
    }
    return x+'</w:tbl><w:p/>';
  }
  function block(el,o){
    const tg=el.tagName;
    if(tg==='UL'||tg==='OL')return list(el,0);
    if(tg==='TABLE')return table(el);
    if(tg==='HR')return '<w:p>'+pProps(el,{border:1})+'</w:p>';
    if(/^H[1-6]$/.test(tg)){const r=[];inl(el,r);return para(el,r,{style:'Heading'+tg[1]})}
    if([...el.children].some(c=>BLOCK.has(c.tagName)))return flow(el,o);
    if(tg==='P'||tg==='PRE'||tg==='BLOCKQUOTE'){
      const r=[];inl(el,r);return para(el,r,o)||'';
    }
    const r=[];inl(el,r);return para(el,r,o);
  }
  const body=flow(root)||'<w:p/>';
  const sect='<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>';
  zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[...exts].map(e=>'<Default Extension="'+e+'" ContentType="image/'+e+'"/>').join('')+'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>');
  zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>'+rels.join('')+'</Relationships>');
  zip.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'><w:body>'+body+sect+'</w:body></w:document>');
  const hs=[[1,32],[2,28],[3,26],[4,24],[5,22],[6,22]].map(([n,s])=>'<w:style w:type="paragraph" w:styleId="Heading'+n+'"><w:name w:val="heading '+n+'"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="'+(n-1)+'"/></w:pPr><w:rPr><w:b/><w:sz w:val="'+s+'"/><w:szCs w:val="'+s+'"/></w:rPr></w:style>').join('');
  zip.file('word/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+hs+'</w:styles>');
  const lvls=(fmt,chars)=>[0,1,2,3].map(l=>'<w:lvl w:ilvl="'+l+'"><w:start w:val="1"/><w:numFmt w:val="'+fmt+'"/><w:lvlText w:val="'+(fmt==='bullet'?chars[l%chars.length]:'%'+(l+1)+'.')+'"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="'+(720*(l+1))+'" w:hanging="360"/></w:pPr>'+'</w:lvl>').join('');
  zip.file('word/numbering.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>'+lvls('bullet',['\u2022','\u2013','\u25AA','\u2022'])+'</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>'+lvls('decimal')+'</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>'+numbering.map(id=>'<w:num w:numId="'+id+'"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>').join('')+'</w:numbering>');
  return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
return{build};
})();
