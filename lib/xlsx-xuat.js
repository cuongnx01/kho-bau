/* Ghi file .xlsx thật (có định dạng: đậm, nghiêng, màu, căn lề, kiểu số, độ rộng cột). Cần JSZip.
   KBXlsx.build(sheets) với sheets=[{name,rows:[[{f:'SUM(A1:A2)'|null, v:<giá trị>, st:{b,i,u,col,bg,al,nf}}|null,...]],cw:{colIndex:px}}] -> Blob */
window.KBXlsx=(()=>{
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const colName=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
const NF={n0:3,n2:4,p:10};const CUSTOM={vnd:'#,##0\\ "₫"',d:'dd/mm/yyyy',p1:'0.0%'};
function build(sheets){
  const fonts=['<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>'],fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],xfs=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  const fk={},flk={},xk={},custom=[];
  const rgb=h=>'FF'+String(h).replace('#','').toUpperCase();
  function xf(st){
    if(!st)return 0;const key=JSON.stringify([st.b,st.i,st.u,st.col,st.bg,st.al,st.nf,st.sz,st.bd]);if(key in xk)return xk[key];
    let fid=0;const fkey=JSON.stringify([st.b,st.i,st.u,st.col,st.sz]);
    if(st.b||st.i||st.u||st.col||st.sz){if(!(fkey in fk)){fonts.push('<font>'+(st.b?'<b/>':'')+(st.i?'<i/>':'')+(st.u?'<u/>':'')+'<sz val="'+(st.sz||11)+'"/>'+(st.col?'<color rgb="'+rgb(st.col)+'"/>':'')+'<name val="Calibri"/><family val="2"/></font>');fk[fkey]=fonts.length-1}fid=fk[fkey]}
    let flid=0;if(st.bg){if(!(st.bg in flk)){fills.push('<fill><patternFill patternType="solid"><fgColor rgb="'+rgb(st.bg)+'"/><bgColor indexed="64"/></patternFill></fill>');flk[st.bg]=fills.length-1}flid=flk[st.bg]}
    let nid=0;if(st.nf&&st.nf!=='g'){if(NF[st.nf])nid=NF[st.nf];else if(CUSTOM[st.nf]){let i=custom.indexOf(st.nf);if(i<0){custom.push(st.nf);i=custom.length-1}nid=164+i}}
    const al=st.al&&st.al!=='auto'?'<alignment horizontal="'+(st.al==='l'?'left':st.al==='c'?'center':'right')+'"/>':'';
    xfs.push('<xf numFmtId="'+nid+'" fontId="'+fid+'" fillId="'+flid+'" borderId="'+(st.bd?1:0)+'" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"'+(st.bd?' applyBorder="1"':'')+''+(al?' applyAlignment="1">'+al+'</xf>':'/>'));
    return xk[key]=xfs.length-1;
  }
  const zip=new JSZip();
  const sheetXml=sheets.map(sh=>{
    let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
    x+='<sheetFormatPr defaultColWidth="12.14" defaultRowHeight="15"/>';
    const cws=Object.keys(sh.cw||{});
    if(cws.length)x+='<cols>'+cws.map(k=>'<col min="'+(+k+1)+'" max="'+(+k+1)+'" width="'+Math.max(2,(sh.cw[k]-5)/7).toFixed(2)+'" customWidth="1"/>').join('')+'</cols>';
    x+='<sheetData>';
    sh.rows.forEach((row,r)=>{
      if(!row)return;let cs='';
      row.forEach((c,ci)=>{
        if(!c)return;const ref=colName(ci)+(r+1),s=xf(c.st),sa=s?' s="'+s+'"':'';
        const v=c.v,f=c.f?'<f>'+esc(c.f)+'</f>':'';
        if(v===undefined||v===null||v===''){if(f||s)cs+='<c r="'+ref+'"'+sa+'>'+f+'</c>';return}
        if(typeof v==='number')cs+='<c r="'+ref+'"'+sa+'>'+f+'<v>'+v+'</v></c>';
        else if(typeof v==='boolean')cs+='<c r="'+ref+'"'+sa+' t="b">'+f+'<v>'+(v?1:0)+'</v></c>';
        else if(typeof v==='object'&&v.err)cs+='<c r="'+ref+'"'+sa+' t="e">'+f+'<v>'+esc(v.err)+'</v></c>';
        else if(f)cs+='<c r="'+ref+'"'+sa+' t="str">'+f+'<v>'+esc(v)+'</v></c>';
        else cs+='<c r="'+ref+'"'+sa+' t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
      });
      if(cs)x+='<row r="'+(r+1)+'">'+cs+'</row>';
    });
    x+='</sheetData>';
    if(sh.mg&&sh.mg.length)x+='<mergeCells count="'+sh.mg.length+'">'+sh.mg.map(m=>'<mergeCell ref="'+colName(m[1])+(m[0]+1)+':'+colName(m[3])+(m[2]+1)+'"/>').join('')+'</mergeCells>';
    return x+'</worksheet>';
  });
  sheetXml.forEach((x,i)=>zip.file('xl/worksheets/sheet'+(i+1)+'.xml',x));
  const nfx=custom.length?'<numFmts count="'+custom.length+'">'+custom.map((k,i)=>'<numFmt numFmtId="'+(164+i)+'" formatCode="'+esc(CUSTOM[k])+'"/>').join('')+'</numFmts>':'';
  zip.file('xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+nfx+'<fonts count="'+fonts.length+'">'+fonts.join('')+'</fonts><fills count="'+fills.length+'">'+fills.join('')+'</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+xfs.length+'">'+xfs.join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
  zip.file('xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+esc(s.name.replace(/[\[\]:*?\/\\]/g,'_').slice(0,31))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>');
  zip.file('xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((s,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((s,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>');
  return zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
return{build};
})();
