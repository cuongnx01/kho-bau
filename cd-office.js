'use strict';
/* Đọc, ghi RTF, ODT; đọc DOC cũ. Dùng cho trang Chuyển đổi tệp. */
(function(){
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ---------------- RTF → HTML ---------------- */
function rtfToHtml(bytes){
  let src='';for(let i=0;i<bytes.length;i+=0x8000)src+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
  let cp=1252;const mcp=/\\ansicpg(\d+)/.exec(src.slice(0,2000));if(mcp)cp=+mcp[1];
  const dec=new Map();const decByte=b=>{const k=cp+':'+b;if(dec.has(k))return dec.get(k);let ch;try{ch=new TextDecoder('windows-'+cp).decode(new Uint8Array([b]))}catch(_){ch=String.fromCharCode(b)}dec.set(k,ch);return ch};
  const SKIP=new Set(['fonttbl','colortbl','stylesheet','info','pict','header','footer','headerl','headerr','footerl','footerr','footnote','listtable','listoverridetable','rsidtbl','generator','themedata','colorschememapping','datastore','latentstyles','fldinst','xmlnstbl','revtbl','private','pgptbl','mmathPr','wgrffmtfilter','object','shpinst','nonshppict','bkmkstart','bkmkend']);
  const blocks=[];let runs=[],cur=null,cellRuns=[],rowCells=[],table=[],inTbl=false;
  let st={b:0,i:0,u:0,fs:0,al:'',skip:0,uc:1},stack=[],depthSkip=-1,ucSkip=0,colors=[],fieldInst=0;
  const run=(t)=>{if(!t)return;const r={t,b:st.b,i:st.i,u:st.u,fs:st.fs};(inTbl&&false?cellRuns:runs).push(r)};
  const fmt=rs=>rs.map(r=>{let h=esc(r.t);if(!h.trim())return h;if(r.b)h='<b>'+h+'</b>';if(r.i)h='<i>'+h+'</i>';if(r.u)h='<u>'+h+'</u>';return h}).join('');
  function endPara(){
    if(inTbl){return}
    if(table.length){blocks.push('<table>'+table.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>');table=[]}
    const rs=runs;runs=[];const html=fmt(rs);
    const al=st.al==='c'?' style="text-align:center"':st.al==='r'?' style="text-align:right"':st.al==='j'?' style="text-align:justify"':'';
    const maxfs=Math.max(0,...rs.map(r=>r.fs||0));
    if(!html.trim()){if(blocks.length&&blocks[blocks.length-1]!=='<p><br></p>')blocks.push('<p><br></p>');return}
    let tag='p';if(maxfs>=36)tag='h1';else if(maxfs>=30)tag='h2';else if(maxfs>=26&&rs.every(r=>r.b||!r.t.trim()))tag='h3';
    blocks.push('<'+tag+al+'>'+html+'</'+tag+'>');
  }
  const flushCell=()=>{rowCells.push(fmt(runs));runs=[]};
  let i=0,n=src.length,lastWasDest=false;
  while(i<n){
    const c=src[i];
    if(c==='{'){stack.push({...st});i++;
      /* điểm đến bỏ qua: {\*\xxx hoặc {\fonttbl ... */
      const m=/^\\(\*\\)?([a-zA-Z]+)/.exec(src.slice(i,i+40));
      if(m&&depthSkip<0&&(src[i+1]==='*'||SKIP.has(m[2])))depthSkip=stack.length;
      continue}
    if(c==='}'){const p=stack.pop();if(depthSkip>=0&&stack.length<depthSkip)depthSkip=-1;if(p)st=p;i++;continue}
    if(c==='\\'){
      const nx=src[i+1];
      if(nx==="'"){const hex=src.substr(i+2,2);i+=4;if(depthSkip<0){if(ucSkip>0){ucSkip--}else run(decByte(parseInt(hex,16)))}continue}
      if(/[a-zA-Z]/.test(nx)){
        const m=/^\\([a-zA-Z]+)(-?\d+)? ?/.exec(src.slice(i,i+40));const w=m[1],v=m[2]!==undefined?+m[2]:null;i+=m[0].length;
        if(depthSkip>=0)continue;
        switch(w){
          case 'b':st.b=v===0?0:1;break;case 'i':st.i=v===0?0:1;break;case 'ul':st.u=v===0?0:1;break;case 'ulnone':st.u=0;break;
          case 'fs':st.fs=(v||0)/2;break;case 'qc':st.al='c';break;case 'qr':st.al='r';break;case 'qj':st.al='j';break;case 'ql':st.al='';break;
          case 'pard':st.al='';inTbl=false;break;case 'plain':st.b=0;st.i=0;st.u=0;st.fs=0;break;
          case 'par':case 'sect':endPara();break;case 'line':run('\n');break;case 'tab':run('\t');break;
          case 'emdash':run('—');break;case 'endash':run('–');break;case 'bullet':run('•');break;case 'lquote':run('‘');break;case 'rquote':run('’');break;case 'ldblquote':run('“');break;case 'rdblquote':run('”');break;
          case 'uc':st.uc=v;break;
          case 'u':{let cp2=v<0?v+65536:v;run(String.fromCodePoint(cp2));ucSkip=st.uc;break}
          case 'trowd':inTbl=true;rowCells=[];break;
          case 'intbl':inTbl=true;break;
          case 'cell':flushCell();break;
          case 'row':{if(rowCells.length)table.push(rowCells);rowCells=[];break}
          default:break;
        }
        if(w==='row'||(w==='par'&&!inTbl)){} 
        continue}
      if(nx==='\\'||nx==='{'||nx==='}'){if(depthSkip<0){if(ucSkip>0)ucSkip--;else run(nx)}i+=2;continue}
      if(nx==='~'){if(depthSkip<0)run('\u00a0');i+=2;continue}
      if(nx==='-'||nx==='_'){if(depthSkip<0)run(nx==='_'?'‑':'');i+=2;continue}
      if(nx==='\n'||nx==='\r'){if(depthSkip<0)endPara();i+=2;continue}
      i+=2;continue}
    if(c==='\r'||c==='\n'){i++;continue}
    if(depthSkip<0){if(ucSkip>0){ucSkip--}else{let j=i;while(j<n&&src[j]!=='\\'&&src[j]!=='{'&&src[j]!=='}'&&src[j]!=='\n'&&src[j]!=='\r')j++;run(src.slice(i,j));i=j;continue}}
    i++;
    /* kết thúc bảng khi gặp đoạn thường sau hàng */
    if(inTbl&&table.length&&rowCells.length===0&&runs.length===0&&false){}
  }
  if(runs.length)endPara();
  let out=blocks.join('');
  if(table.length){const tb='<table>'+table.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';out+=tb}
  return out.replace(/\n/g,'<br>');
}

/* ---------------- HTML → RTF ---------------- */
function rtfText(s){let o='';for(const ch of s){const c=ch.codePointAt(0);if(ch==='\\')o+='\\\\';else if(ch==='{')o+='\\{';else if(ch==='}')o+='\\}';else if(c<128&&c>=32)o+=ch;else if(ch==='\n')o+='\\line ';else if(ch==='\t')o+='\\tab ';else if(c>=128){if(c>0xFFFF){const h=0xD800+((c-0x10000)>>10),l=0xDC00+((c-0x10000)&0x3FF);o+='\\u'+(h-65536)+'?\\u'+(l-65536)+'?'}else o+='\\u'+(c>32767?c-65536:c)+'?'}}return o}
async function htmlToRtf(html){
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');const out=[];
  const hex=u8=>{let s='';for(let i=0;i<u8.length;i++)s+=(u8[i]<16?'0':'')+u8[i].toString(16);return s};
  async function imgRtf(im){
    const src=im.getAttribute('src')||'';const m=/^data:image\/(png|jpe?g);base64,(.+)$/i.exec(src);if(!m)return '';
    const bin=atob(m[2]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    let w=+im.getAttribute('width')||0,h=0;try{const t=new Image();await new Promise(r=>{t.onload=t.onerror=r;t.src=src});h=t.naturalHeight;if(!w)w=t.naturalWidth;h=Math.round(h*(w/(t.naturalWidth||w)))}catch(_){}
    if(!w){w=300;h=200}if(w>600){h=Math.round(h*600/w);w=600}
    return '{\\pict\\'+(/png/i.test(m[1])?'pngblip':'jpegblip')+'\\picwgoal'+Math.round(w*15)+'\\pichgoal'+Math.round(h*15)+' '+hex(u8)+'}';
  }
  async function inl(n,st){
    let o='';
    for(const c of n.childNodes){
      if(c.nodeType===3){const t=c.nodeValue.replace(/\s+/g,' ');if(t)o+=(st.b?'\\b ':'')+(st.i?'\\i ':'')+(st.u?'\\ul ':'')+(st.fs?'\\fs'+st.fs+' ':'')+rtfText(t)+((st.b||st.i||st.u||st.fs)?'\\plain ':'')}
      else if(c.nodeType===1){const tg=c.tagName;
        if(tg==='BR'){o+='\\line '}
        else if(tg==='IMG'){o+=await imgRtf(c)}
        else o+=await inl(c,{b:st.b||/^(B|STRONG)$/.test(tg),i:st.i||/^(I|EM)$/.test(tg),u:st.u||tg==='U'||tg==='A',fs:st.fs})}
    }
    return o;
  }
  async function blk(n){
    for(const c of n.children){const tg=c.tagName;
      if(/^H[1-6]$/.test(tg)){const lv=+tg[1],fs=[0,40,34,28,26,24,22][lv];out.push('\\pard\\sb200\\sa100 '+await inl(c,{b:1,fs})+'\\par')}
      else if(tg==='P'||tg==='DIV'&&!c.querySelector('p,div,table,ul,ol,h1,h2,h3,h4,h5,h6')||tg==='BLOCKQUOTE'||tg==='PRE'){
        const al=(c.getAttribute('style')||'').match(/text-align:\s*(center|right|justify)/);
        out.push('\\pard\\sa120'+(al?(al[1]==='center'?'\\qc':al[1]==='right'?'\\qr':'\\qj'):'')+' '+await inl(c,{})+'\\par')}
      else if(tg==='UL'||tg==='OL'){let k=0;for(const li of c.children){if(li.tagName!=='LI')continue;k++;out.push('\\pard\\li360\\fi-240\\sa60 '+(tg==='OL'?k+'. ':'\\u8226? ')+await inl(li,{})+'\\par')}}
      else if(tg==='TABLE'){
        for(const tr of c.querySelectorAll('tr')){const cells=[...tr.children].filter(x=>/^T[DH]$/.test(x.tagName));if(!cells.length)continue;
          const wcell=Math.floor(9000/cells.length);let row='\\trowd\\trgaph80';cells.forEach((_,k)=>{row+='\\clbrdrt\\brdrs\\clbrdrl\\brdrs\\clbrdrb\\brdrs\\clbrdrr\\brdrs\\cellx'+(wcell*(k+1))});
          for(const td of cells)row+='\\pard\\intbl '+await inl(td,{b:td.tagName==='TH'})+'\\cell';
          out.push(row+'\\row')}
        out.push('\\pard\\par')}
      else if(tg==='HR'){out.push('\\pard\\brdrb\\brdrs\\brsp20 \\par')}
      else if(tg==='IMG'){out.push('\\pard '+await imgRtf(c)+'\\par')}
      else if(c.children.length)await blk(c);
      else if(c.textContent.trim())out.push('\\pard\\sa120 '+rtfText(c.textContent.trim())+'\\par');
    }
  }
  await blk(d.body);
  return '{\\rtf1\\ansi\\ansicpg1258\\deff0\\uc1{\\fonttbl{\\f0\\froman\\fcharset163 Times New Roman;}}\\f0\\fs24\\lang1066\n'+out.join('\n')+'\n}';
}

/* ---------------- ODT → HTML ---------------- */
async function odtToHtml(JSZipRef,file){
  const z=await JSZipRef.loadAsync(file);const cf=z.file('content.xml');if(!cf)throw new Error('Đây không phải file ODT hợp lệ');
  const doc=new DOMParser().parseFromString(await cf.async('string'),'application/xml');
  const NS={text:'urn:oasis:names:tc:opendocument:xmlns:text:1.0',style:'urn:oasis:names:tc:opendocument:xmlns:style:1.0',fo:'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',table:'urn:oasis:names:tc:opendocument:xmlns:table:1.0',draw:'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0',xlink:'http://www.w3.org/1999/xlink',svg:'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0'};
  const styles={};
  const collect=root=>{for(const s of root.getElementsByTagNameNS(NS.style,'style')){const nm=s.getAttributeNS(NS.style,'name');const tp=s.getElementsByTagNameNS(NS.style,'text-properties')[0],pp=s.getElementsByTagNameNS(NS.style,'paragraph-properties')[0];
    const o={};if(tp){o.b=/bold/.test(tp.getAttributeNS(NS.fo,'font-weight')||'');o.i=/italic|oblique/.test(tp.getAttributeNS(NS.fo,'font-style')||'');const u=tp.getAttributeNS(NS.style,'text-underline-style');o.u=!!u&&u!=='none';const fs=tp.getAttributeNS(NS.fo,'font-size');if(fs)o.fs=parseFloat(fs)}
    if(pp){o.al=pp.getAttributeNS(NS.fo,'text-align')||''}styles[nm]=o}};
  collect(doc);const sf=z.file('styles.xml');if(sf){collect(new DOMParser().parseFromString(await sf.async('string'),'application/xml'))}
  const imgCache={};
  async function img(href){if(imgCache[href])return imgCache[href];const f=z.file(href);if(!f)return '';const b64=await f.async('base64');const ext=(href.split('.').pop()||'png').toLowerCase();const m={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',webp:'image/webp'}[ext]||'image/png';return imgCache[href]='data:'+m+';base64,'+b64}
  async function inl(n){
    let o='';
    for(const c of n.childNodes){
      if(c.nodeType===3){o+=esc(c.nodeValue);continue}
      if(c.nodeType!==1)continue;const ln=c.localName;
      if(ln==='span'||ln==='a'){const s=styles[c.getAttributeNS(NS.text,'style-name')]||{};let h=await inl(c);if(ln==='a'){const hr=c.getAttributeNS(NS.xlink,'href');if(hr&&!/^javascript:/i.test(hr))h='<a href="'+esc(hr)+'">'+h+'</a>'}if(s.b)h='<b>'+h+'</b>';if(s.i)h='<i>'+h+'</i>';if(s.u)h='<u>'+h+'</u>';o+=h}
      else if(ln==='s'){o+='&nbsp;'.repeat(+c.getAttributeNS(NS.text,'c')||1)}
      else if(ln==='tab'){o+='&emsp;'}else if(ln==='line-break'){o+='<br>'}
      else if(ln==='frame'||ln==='image'){const im=ln==='image'?c:c.getElementsByTagNameNS(NS.draw,'image')[0];if(im){const u=await img(im.getAttributeNS(NS.xlink,'href'));if(u){const w=c.getAttributeNS(NS.svg,'width');let px=0;if(w){px=parseFloat(w)*(/cm/.test(w)?37.8:/mm/.test(w)?3.78:/in/.test(w)?96:1)}o+='<img src="'+u+'"'+(px?' width="'+Math.round(px)+'"':'')+'>'}}}
      else if(ln==='note'||ln==='bookmark'||ln==='bookmark-start'||ln==='bookmark-end'||ln==='annotation'){}
      else o+=await inl(c);
    }
    return o;
  }
  async function block(n){
    let o='';
    for(const c of n.children){
      const ln=c.localName;
      if(ln==='p'||ln==='h'){
        const s=styles[c.getAttributeNS(NS.text,'style-name')]||{};const al=s.al==='center'?' style="text-align:center"':s.al==='end'||s.al==='right'?' style="text-align:right"':s.al==='justify'?' style="text-align:justify"':'';
        let h=await inl(c);if(ln==='h'){const lv=Math.min(6,+c.getAttributeNS(NS.text,'outline-level')||1);o+='<h'+lv+al+'>'+h+'</h'+lv+'>'}
        else{if(s.b&&h&&!/<b>/.test(h))h='<b>'+h+'</b>';o+='<p'+al+'>'+(h||'<br>')+'</p>'}}
      else if(ln==='list'){const ord=false;let li='';for(const it of c.children){if(it.localName==='list-item'||it.localName==='list-header')li+='<li>'+await listItem(it)+'</li>'}o+='<ul>'+li+'</ul>'}
      else if(ln==='table'){let rows='';for(const r of c.getElementsByTagNameNS(NS.table,'table-row')){if(r.parentNode.parentNode!==c&&r.parentNode!==c&&!/table-(header-rows|row-group)/.test(r.parentNode.localName))continue;let cs='';for(const ce of r.children){if(ce.localName==='table-cell'){const sp=+ce.getAttributeNS(NS.table,'number-columns-spanned')||1;cs+='<td'+(sp>1?' colspan="'+sp+'"':'')+'>'+await block(ce)+'</td>'}}rows+='<tr>'+cs+'</tr>'}o+='<table>'+rows+'</table>'}
      else if(ln==='section'||ln==='table-of-content'||ln==='index-body'||ln==='text'||ln==='body'||ln==='office:text')o+=await block(c);
      else if(ln==='frame'){const im=c.getElementsByTagNameNS(NS.draw,'image')[0];if(im){const u=await img(im.getAttributeNS(NS.xlink,'href'));if(u)o+='<p><img src="'+u+'"></p>'}}
      else if(ln==='index-title'||ln==='soft-page-break'){o+=await block(c)}
    }
    return o;
  }
  async function listItem(it){let h='';for(const c of it.children){if(c.localName==='p'||c.localName==='h')h+=await inl(c);else if(c.localName==='list'){let li='';for(const x of c.children)li+='<li>'+await listItem(x)+'</li>';h+='<ul>'+li+'</ul>'}}return h}
  const body=doc.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0','text')[0];
  if(!body)throw new Error('Không thấy nội dung văn bản trong file ODT');
  return await block(body);
}

/* ---------------- HTML → ODT ---------------- */
async function htmlToOdt(JSZipRef,html,title){
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html');
  const spanStyles={},auto=[];let pics=[],pn=0;
  const spanName=(b,i,u,fs)=>{const k=[b?1:0,i?1:0,u?1:0,fs||0].join('');if(!spanStyles[k]){const nm='T'+(Object.keys(spanStyles).length+1);spanStyles[k]=nm;auto.push('<style:style style:name="'+nm+'" style:family="text"><style:text-properties'+(b?' fo:font-weight="bold" style:font-weight-asian="bold" style:font-weight-complex="bold"':'')+(i?' fo:font-style="italic"':'')+(u?' style:text-underline-style="solid" style:text-underline-width="auto" style:text-underline-color="font-color"':'')+(fs?' fo:font-size="'+fs+'pt"':'')+'/></style:style>')}return spanStyles[k]};
  const alignStyle={};const alName=al=>{if(!al)return null;if(!alignStyle[al]){const nm='PA'+al;alignStyle[al]=nm;auto.push('<style:style style:name="'+nm+'" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties fo:text-align="'+({center:'center',right:'end',justify:'justify'}[al])+'"/></style:style>')}return alignStyle[al]};
  async function image(im){
    const src=im.getAttribute('src')||'';const m=/^data:image\/(png|jpe?g|gif);base64,(.+)$/i.exec(src);if(!m)return '';
    let w=+im.getAttribute('width')||0,h=0;try{const t=new Image();await new Promise(r=>{t.onload=t.onerror=r;t.src=src});h=t.naturalHeight;if(!w)w=t.naturalWidth;h=Math.round(h*(w/(t.naturalWidth||w)))}catch(_){}
    if(!w){w=300;h=200}if(w>620){h=Math.round(h*620/w);w=620}
    const ext=m[1].toLowerCase().replace('jpeg','jpg'),name='Pictures/img'+(++pn)+'.'+ext;pics.push({name,b64:m[2],mime:'image/'+(ext==='jpg'?'jpeg':ext)});
    return '<draw:frame draw:name="img'+pn+'" text:anchor-type="as-char" svg:width="'+(w*0.02646).toFixed(3)+'cm" svg:height="'+(h*0.02646).toFixed(3)+'cm"><draw:image xlink:href="'+name+'" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame>';
  }
  async function inl(n,st){
    let o='';
    for(const c of n.childNodes){
      if(c.nodeType===3){const t=c.nodeValue.replace(/\s+/g,' ');if(!t)continue;const x=xesc(t).replace(/ {2,}/g,m=>' <text:s text:c="'+(m.length-1)+'"/>');o+=(st.b||st.i||st.u||st.fs)?'<text:span text:style-name="'+spanName(st.b,st.i,st.u,st.fs)+'">'+x+'</text:span>':x}
      else if(c.nodeType===1){const tg=c.tagName;if(tg==='BR')o+='<text:line-break/>';else if(tg==='IMG')o+=await image(c);
        else if(tg==='A'&&c.getAttribute('href')&&!/^javascript:/i.test(c.getAttribute('href')))o+='<text:a xlink:type="simple" xlink:href="'+xesc(c.getAttribute('href'))+'">'+await inl(c,{...st,u:1})+'</text:a>';
        else o+=await inl(c,{b:st.b||/^(B|STRONG)$/.test(tg),i:st.i||/^(I|EM)$/.test(tg),u:st.u||tg==='U',fs:st.fs})}
    }
    return o;
  }
  async function blk(n){
    let o='';
    for(const c of n.children){const tg=c.tagName;
      if(/^H[1-6]$/.test(tg))o+='<text:h text:style-name="Heading_20_'+tg[1]+'" text:outline-level="'+tg[1]+'">'+await inl(c,{})+'</text:h>';
      else if(tg==='P'||(tg==='DIV'&&!c.querySelector('p,div,table,ul,ol,h1,h2,h3,h4,h5,h6'))||tg==='BLOCKQUOTE'||tg==='PRE'){
        const al=(c.getAttribute('style')||'').match(/text-align:\s*(center|right|justify)/);const sn=al?alName(al[1]):null;
        o+='<text:p text:style-name="'+(sn||'Standard')+'">'+await inl(c,{})+'</text:p>'}
      else if(tg==='UL'||tg==='OL'){let li='';for(const x of c.children){if(x.tagName==='LI')li+='<text:list-item><text:p text:style-name="Standard">'+await inl(x,{})+'</text:p></text:list-item>'}o+='<text:list text:style-name="'+(tg==='OL'?'LNum':'LBul')+'">'+li+'</text:list>'}
      else if(tg==='TABLE'){
        const rows=[...c.querySelectorAll('tr')],nc=Math.max(1,...rows.map(r=>[...r.children].filter(x=>/^T[DH]$/.test(x.tagName)).length));
        let t='<table:table table:name="Tbl'+(++pn)+'" table:style-name="Tbl"><table:table-column table:number-columns-repeated="'+nc+'"/>';
        for(const r of rows){const cells=[...r.children].filter(x=>/^T[DH]$/.test(x.tagName));if(!cells.length)continue;t+='<table:table-row>';
          for(const td of cells)t+='<table:table-cell table:style-name="TblCell" office:value-type="string"><text:p text:style-name="Standard">'+await inl(td,{b:td.tagName==='TH'})+'</text:p></table:table-cell>';t+='</table:table-row>'}
        o+=t+'</table:table>'}
      else if(tg==='IMG')o+='<text:p text:style-name="Standard">'+await image(c)+'</text:p>';
      else if(tg==='HR')o+='<text:p text:style-name="Standard"/>';
      else if(c.children.length)o+=await blk(c);
      else if(c.textContent.trim())o+='<text:p text:style-name="Standard">'+xesc(c.textContent.trim())+'</text:p>';
    }
    return o;
  }
  const bodyXml=await blk(d.body);
  const NSDECL='xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"';
  const content='<?xml version="1.0" encoding="UTF-8"?><office:document-content '+NSDECL+' office:version="1.2"><office:automatic-styles>'+auto.join('')+'<style:style style:name="Tbl" style:family="table"><style:table-properties style:width="17cm" table:align="left"/></style:style><style:style style:name="TblCell" style:family="table-cell"><style:table-cell-properties fo:padding="0.1cm" fo:border="0.5pt solid #000000"/></style:style></office:automatic-styles><office:body><office:text>'+bodyXml+'</office:text></office:body></office:document-content>';
  const hs=[0,24,20,17,15,13,12].map((sz,k)=>k?'<style:style style:name="Heading_20_'+k+'" style:display-name="Heading '+k+'" style:family="paragraph" style:parent-style-name="Standard" style:default-outline-level="'+k+'"><style:text-properties fo:font-size="'+sz+'pt" fo:font-weight="bold" style:font-weight-asian="bold" style:font-weight-complex="bold"/><style:paragraph-properties fo:margin-top="0.3cm" fo:margin-bottom="0.15cm"/></style:style>':'').join('');
  const styles='<?xml version="1.0" encoding="UTF-8"?><office:document-styles '+NSDECL+' office:version="1.2"><office:font-face-decls><style:font-face style:name="Times New Roman" svg:font-family="\'Times New Roman\'"/></office:font-face-decls><office:styles><style:default-style style:family="paragraph"><style:text-properties style:font-name="Times New Roman" fo:font-size="12pt" fo:language="vi" fo:country="VN"/></style:default-style><style:style style:name="Standard" style:family="paragraph" style:class="text"><style:paragraph-properties fo:margin-bottom="0.2cm"/></style:style>'+hs+'<text:list-style style:name="LBul"><text:list-level-style-bullet text:level="1" text:bullet-char="•"><style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" text:list-tab-stop-position="0.9cm" fo:text-indent="-0.5cm" fo:margin-left="0.9cm"/></style:list-level-properties></text:list-level-style-bullet></text:list-style><text:list-style style:name="LNum"><text:list-level-style-number text:level="1" style:num-suffix="." style:num-format="1"><style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" text:list-tab-stop-position="0.9cm" fo:text-indent="-0.5cm" fo:margin-left="0.9cm"/></style:list-level-properties></text:list-level-style-number></text:list-style></office:styles></office:document-styles>';
  const man='<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>'+pics.map(p=>'<manifest:file-entry manifest:full-path="'+p.name+'" manifest:media-type="'+p.mime+'"/>').join('')+'</manifest:manifest>';
  const z=new JSZipRef();z.file('mimetype','application/vnd.oasis.opendocument.text',{compression:'STORE'});
  z.file('META-INF/manifest.xml',man);z.file('content.xml',content);z.file('styles.xml',styles);
  z.file('meta.xml','<?xml version="1.0" encoding="UTF-8"?><office:document-meta '+NSDECL+' office:version="1.2"><office:meta><dc:title>'+xesc(title||'')+'</dc:title></office:meta></office:document-meta>');
  pics.forEach(p=>z.file(p.name,p.b64,{base64:true}));
  return z.generateAsync({type:'blob',mimeType:'application/vnd.oasis.opendocument.text'});
}

/* ---------------- DOC cũ (chỉ lấy chữ) ---------------- */
async function docToHtml(bytes){
  const ex=new KBWordExtractor();const d=await ex.extract(window.Buffer.from(bytes));
  const body=d.getBody()||'';let html='';
  for(const p of body.split(/\r?\n/)){const t=p.replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g,'').trimEnd();html+=t.trim()?'<p>'+esc(t)+'</p>':'<p><br></p>'}
  return html.replace(/(<p><br><\/p>){2,}/g,'<p><br></p>');
}
window.CDO={rtfToHtml,htmlToRtf,odtToHtml,htmlToOdt,docToHtml};
})();
