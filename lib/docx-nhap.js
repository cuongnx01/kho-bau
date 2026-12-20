/* Doc file .docx -> HTML cho trang Soan van ban (giu can le, mau, co chu, bang, danh sach, anh).
   Tu viet, dung JSZip + DOMParser. Neu loi thi trang se quay ve mammoth. */
(function(g){
const NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const RNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const kids=(n,t)=>[...n.childNodes].filter(c=>c.nodeType===1&&c.localName===t&&c.namespaceURI===NS);
const kid=(n,t)=>n?kids(n,t)[0]:null;
const wa=(n,a)=>n?(n.getAttributeNS(NS,a)??n.getAttribute('w:'+a)):null;
const onOff=n=>{if(!n)return null;const v=wa(n,'val');return !(v==='0'||v==='false'||v==='off')};
const MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',bmp:'image/bmp',svg:'image/svg+xml'};
const HL={yellow:'#ffff00',green:'#00ff00',cyan:'#00ffff',magenta:'#ff00ff',blue:'#0000ff',red:'#ff0000',darkBlue:'#000080',darkCyan:'#008080',darkGreen:'#008000',darkMagenta:'#800080',darkRed:'#800000',darkYellow:'#808000',darkGray:'#808080',lightGray:'#c0c0c0',black:'#000000',white:'#ffffff'};

async function parse(buf){
  const zip=await JSZip.loadAsync(buf);
  const rd=async p=>{const f=zip.file(p);return f?await f.async('string'):null};
  const dp=s=>s?new DOMParser().parseFromString(s,'application/xml'):null;
  const doc=dp(await rd('word/document.xml'));
  if(!doc||doc.getElementsByTagName('parsererror').length)throw new Error('document.xml loi');
  const sty=dp(await rd('word/styles.xml'));
  const num=dp(await rd('word/numbering.xml'));
  const relsX=dp(await rd('word/_rels/document.xml.rels'));
  const rels={};if(relsX)for(const r of relsX.getElementsByTagName('Relationship'))rels[r.getAttribute('Id')]={t:r.getAttribute('Target'),m:r.getAttribute('TargetMode'),y:r.getAttribute('Type')};

  // ---- styles
  const S={};let defR=null,defP=null;
  if(sty){
    const dd=sty.getElementsByTagNameNS(NS,'docDefaults')[0];
    if(dd){defR=kid(kid(dd,'rPrDefault'),'rPr');defP=kid(kid(dd,'pPrDefault'),'pPr')}
    for(const s of sty.getElementsByTagNameNS(NS,'style')){
      S[wa(s,'styleId')]={type:wa(s,'type'),name:(wa(kid(s,'name'),'val')||''),based:wa(kid(s,'basedOn'),'val'),pPr:kid(s,'pPr'),rPr:kid(s,'rPr')};
    }
  }
  const chain=id=>{const out=[];let c=id,n=0;while(c&&S[c]&&n++<20){out.unshift(S[c]);c=S[c].based}return out};

  // ---- thuoc tinh chu (rPr) gop theo thu tu uu tien
  function rprToObj(rPr,o){
    if(!rPr)return o;
    const b=kid(rPr,'b');if(b)o.b=onOff(b);
    const i=kid(rPr,'i');if(i)o.i=onOff(i);
    const u=kid(rPr,'u');if(u){const v=wa(u,'val');o.u=!(v==='none')}
    const st=kid(rPr,'strike');if(st)o.s=onOff(st);
    const c=kid(rPr,'color');if(c){const v=wa(c,'val');o.color=(v&&v!=='auto')?'#'+v:null}
    const sz=kid(rPr,'sz');if(sz)o.sz=parseInt(wa(sz,'val'))/2;
    const f=kid(rPr,'rFonts');if(f){const v=wa(f,'ascii')||wa(f,'hAnsi')||wa(f,'cs');if(v)o.font=v}
    const h=kid(rPr,'highlight');if(h){const v=wa(h,'val');o.hl=(v&&v!=='none')?(HL[v]||null):null}
    const sh=kid(rPr,'shd');if(sh&&!kid(rPr,'highlight')){const v=wa(sh,'fill');if(v&&v!=='auto'&&v!=='FFFFFF')o.hl='#'+v}
    const va=kid(rPr,'vertAlign');if(va){const v=wa(va,'val');o.va=v==='superscript'?'sup':v==='subscript'?'sub':null}
    const cp=kid(rPr,'caps');if(cp)o.caps=onOff(cp);
    return o;
  }
  const baseR=rprToObj(defR,{});
  function pprToObj(pPr,o){
    if(!pPr)return o;
    const jc=kid(pPr,'jc');if(jc)o.jc=wa(jc,'val');
    const ind=kid(pPr,'ind');if(ind){
      const l=wa(ind,'left')??wa(ind,'start'),r=wa(ind,'right')??wa(ind,'end'),fl=wa(ind,'firstLine'),h=wa(ind,'hanging');
      if(l!=null)o.left=+l;if(r!=null)o.right=+r;if(fl!=null){o.first=+fl}if(h!=null){o.first=-h}
    }
    const sp=kid(pPr,'spacing');if(sp){const bf=wa(sp,'before'),af=wa(sp,'after'),ln=wa(sp,'line'),lr=wa(sp,'lineRule');
      if(bf!=null)o.before=+bf;if(af!=null)o.after=+af;if(ln!=null&&(!lr||lr==='auto'))o.line=+ln/240}
    return o;
  }
  const baseP=pprToObj(defP,{});
  function styleP(id){const o={...baseP};let r={...baseR};for(const s of chain(id)){pprToObj(s.pPr,o);rprToObj(s.rPr,r)}o.r=r;return o}
  function styleR(id,base){const r={...base};for(const s of chain(id))rprToObj(s.rPr,r);return r}

  // ---- danh sach
  const NUM={};
  if(num){
    const abs={};
    for(const a of num.getElementsByTagNameNS(NS,'abstractNum')){
      const lv={};for(const l of kids(a,'lvl')){lv[wa(l,'ilvl')]={fmt:wa(kid(l,'numFmt'),'val'),start:+(wa(kid(l,'start'),'val')||1)}}
      abs[wa(a,'abstractNumId')]=lv;
    }
    for(const n of num.getElementsByTagNameNS(NS,'num')){
      const a=wa(kid(n,'abstractNumId'),'val');NUM[wa(n,'numId')]={lv:abs[a]||{},ov:{}};
      for(const o of kids(n,'lvlOverride')){const so=kid(o,'startOverride');if(so)NUM[wa(n,'numId')].ov[wa(o,'ilvl')]=+wa(so,'val')}
    }
  }

  // ---- anh
  const imgCache={};
  async function imgData(rid){
    if(imgCache[rid]!==undefined)return imgCache[rid];
    const r=rels[rid];let out='';
    if(r&&r.t){let p=r.t.replace(/^\//,'');p=p.startsWith('word/')?p:'word/'+p;p=p.replace(/\/\.\//g,'/');
      const f=zip.file(p);if(f){const ext=(p.split('.').pop()||'').toLowerCase();const b64=await f.async('base64');out='data:'+(MIME[ext]||'image/'+ext)+';base64,'+b64}}
    return imgCache[rid]=out;
  }

  // ---- chay (run)
  function rStyle(r){
    const st=[];
    if(r.font)st.push('font-family:\''+r.font+'\'');
    if(r.sz)st.push('font-size:'+r.sz+'pt');
    if(r.color)st.push('color:'+r.color);
    if(r.hl)st.push('background-color:'+r.hl);
    if(r.caps)st.push('text-transform:uppercase');
    return st.join(';');
  }
  function wrap(text,r){
    let h=esc(text);
    const s=rStyle(r);
    if(s)h='<span style="'+s+'">'+h+'</span>';
    if(r.va==='sup')h='<sup>'+h+'</sup>';else if(r.va==='sub')h='<sub>'+h+'</sub>';
    if(r.s)h='<s>'+h+'</s>';
    if(r.u)h='<u>'+h+'</u>';
    if(r.i)h='<i>'+h+'</i>';
    if(r.b)h='<b>'+h+'</b>';
    return h;
  }
  async function runHtml(run,pr){
    const rPr=kid(run,'rPr');
    let r={...pr};const rs=kid(rPr,'rStyle');if(rs)r=styleR(wa(rs,'val'),r);
    r=rprToObj(rPr,r);
    let h='';
    for(const c of run.childNodes){
      if(c.nodeType!==1)continue;
      const t=c.localName;
      if(t==='t')h+=wrap(c.textContent,r);
      else if(t==='tab')h+=wrap('\u00a0\u00a0\u00a0\u00a0',r);
      else if(t==='br'){h+=wa(c,'type')==='page'?'<hr>':'<br>'}
      else if(t==='noBreakHyphen')h+='-';
      else if(t==='drawing'||t==='pict'){
        const bl=c.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main','blip')[0];
        if(bl){const rid=bl.getAttributeNS(RNS,'embed');const d=await imgData(rid);
          if(d){let w='',ex=c.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','extent')[0];
            if(ex){const cx=+ex.getAttribute('cx');if(cx)w=' width="'+Math.round(cx/9525)+'"'}
            h+='<img src="'+d+'"'+w+'>'}}
      }
    }
    return h;
  }
  async function inlineHtml(p,pr){
    let h='';
    for(const c of p.childNodes){
      if(c.nodeType!==1)continue;
      const t=c.localName;
      if(t==='r')h+=await runHtml(c,pr);
      else if(t==='hyperlink'){
        let inner='';for(const r of kids(c,'r'))inner+=await runHtml(r,pr);
        const rid=c.getAttributeNS(RNS,'id');const an=wa(c,'anchor');
        const href=rid&&rels[rid]?rels[rid].t:(an?'#'+an:'');
        h+=href&&/^(https?:|mailto:|tel:|#)/i.test(href)?'<a href="'+esc(href)+'">'+inner+'</a>':inner;
      }
      else if(t==='sdt'||t==='smartTag'||t==='ins'||t==='fldSimple'){const cnt=kid(c,'sdtContent')||c;for(const r of kids(cnt,'r'))h+=await runHtml(r,pr)}
    }
    return h;
  }

  // ---- doan van
  function pCss(o){
    const st=[];
    const jc={center:'center',right:'right',end:'right',both:'justify',distribute:'justify',left:'left',start:'left'}[o.jc];
    if(jc&&jc!=='left')st.push('text-align:'+jc);
    if(o.left>0)st.push('margin-left:'+(+(o.left/15).toFixed(1))+'px');
    if(o.right>0)st.push('margin-right:'+(+(o.right/15).toFixed(1))+'px');
    if(o.first)st.push('text-indent:'+(+(o.first/15).toFixed(1))+'px');
    if(o.line&&o.line>1.05&&o.line<4)st.push('line-height:'+(+o.line.toFixed(2)));
    if(o.before!=null)st.push('margin-top:'+(+(o.before/15).toFixed(1))+'px');
    if(o.after!=null)st.push('margin-bottom:'+(+(o.after/15).toFixed(1))+'px');
    return st.join(';');
  }
  function headingLevel(id){
    for(const s of chain(id)){
      const m=/^heading\s*([1-6])$/i.exec(s.name||'');if(m)return +m[1];
      if(/^title$/i.test(s.name||''))return 1;
    }
    return 0;
  }
  async function paraHtml(p){
    const pPr=kid(p,'pPr');
    const sid=wa(kid(pPr,'pStyle'),'val');
    const o=pprToObj(pPr,styleP(sid));
    const lv=headingLevel(sid);
    let inner=await inlineHtml(p,o.r);
    // dau xuong dong cuoi vo nghia
    const empty=!inner.replace(/<br>/g,'').trim();
    if(empty)inner='<br>';
    if(lv){
      // tieu de: bo mau, co chu, dam mac dinh cua style de dung kieu tieu de cua trang
      const st=pCss({jc:o.jc,left:o.left,right:o.right});
      return '<h'+lv+(st?' style="'+st+'"':'')+'>'+inner+'</h'+lv+'>';
    }
    const st=pCss(o);
    return '<p'+(st?' style="'+st+'"':'')+'>'+inner+'</p>';
  }

  // ---- bang
  async function tableHtml(tbl){
    const rows=kids(tbl,'tr');
    const grid=[];// theo doi vMerge
    let h='<table>';
    const vm=[];// vm[col]={cell,count}
    const trs=[];
    for(let ri=0;ri<rows.length;ri++){
      const cells=[];let col=0;
      for(const tc of kids(rows[ri],'tc')){
        const pr=kid(tc,'tcPr');
        const span=+(wa(kid(pr,'gridSpan'),'val')||1);
        const vmN=kid(pr,'vMerge');const vmv=vmN?(wa(vmN,'val')||'continue'):null;
        const shd=kid(pr,'shd');let bg=shd?wa(shd,'fill'):null;if(bg==='auto'||bg==='FFFFFF')bg=null;
        const cell={span,bg,tc,rowspan:1,skip:false};
        if(vmv==='continue'&&vm[col]){vm[col].cell.rowspan++;cell.skip=true}
        else if(vmv==='restart'||vmv==='continue'){vm[col]={cell}}
        else vm[col]=null;
        cells.push(cell);col+=span;
      }
      trs.push(cells);
    }
    for(const cells of trs){
      h+='<tr>';
      for(const c of cells){
        if(c.skip)continue;
        let inner='';
        for(const ch of c.tc.childNodes){
          if(ch.nodeType!==1)continue;
          if(ch.localName==='p')inner+=await paraHtml(ch);
          else if(ch.localName==='tbl')inner+=await tableHtml(ch);
        }
        h+='<td'+(c.span>1?' colspan="'+c.span+'"':'')+(c.rowspan>1?' rowspan="'+c.rowspan+'"':'')+(c.bg?' style="background-color:#'+c.bg+'"':'')+'>'+(inner||'<p><br></p>')+'</td>';
      }
      h+='</tr>';
    }
    return h+'</table><p><br></p>';
  }

  // ---- than van ban (gom danh sach)
  const body=doc.getElementsByTagNameNS(NS,'body')[0];
  let out='';
  let stack=[];// {tag, lvl}
  const closeTo=n=>{while(stack.length>n){out+='</li></'+stack.pop().tag+'>'}};
  const counters={};
  async function walk(parent){
    for(const c of parent.childNodes){
      if(c.nodeType!==1)continue;
      const t=c.localName;
      if(t==='p'){
        const pPr=kid(c,'pPr');const np=kid(pPr,'numPr');
        let nid=np?wa(kid(np,'numId'),'val'):null;
        let il=np?+(wa(kid(np,'ilvl'),'val')||0):0;
        if(!np){const sid=wa(kid(pPr,'pStyle'),'val');for(const s of chain(sid)){const sn=kid(s.pPr,'numPr');if(sn){nid=wa(kid(sn,'numId'),'val');const i2=kid(sn,'ilvl');il=i2?+wa(i2,'val'):0}}}
        if(nid&&nid!=='0'&&NUM[nid]){
          const lvd=NUM[nid].lv[il]||{};const ordered=!/^(bullet|none)$/.test(lvd.fmt||'bullet');
          const tag=ordered?'ol':'ul';
          const depth=il+1;
          // dong cac cap sau hon
          closeTo(depth);
          if(stack.length===depth){ // cung cap: neu khac loai thi dong
            if(stack[depth-1].tag!==tag||stack[depth-1].nid!==nid){closeTo(depth-1)}
            else out+='</li>';
          }
          while(stack.length<depth){
            const l=stack.length;const lv2=NUM[nid].lv[l]||{};
            const ord=!/^(bullet|none)$/.test(lv2.fmt||'bullet');
            const st=(ord?(NUM[nid].ov[l]??lv2.start):1);
            out+='<'+(ord?'ol':'ul')+(ord&&st>1?' start="'+st+'"':'')+(ord&&lv2.fmt&&lv2.fmt!=='decimal'?' type="'+({lowerLetter:'a',upperLetter:'A',lowerRoman:'i',upperRoman:'I'}[lv2.fmt]||'1')+'"':'')+'>';
            out+=(stack.length<depth-1?'<li style="list-style:none">':'');
            stack.push({tag:ord?'ol':'ul',nid});
            if(stack.length<depth)out+='';
          }
          const o=pprToObj(pPr,styleP(wa(kid(pPr,'pStyle'),'val')));
          const inner=await inlineHtml(c,o.r);
          out+='<li>'+(inner||'<br>');
          continue;
        }
        closeTo(0);
        out+=await paraHtml(c);
      }else if(t==='tbl'){closeTo(0);out+=await tableHtml(c)}
      else if(t==='sdt'){const cnt=kid(c,'sdtContent');if(cnt)await walk(cnt)}
    }
  }
  await walk(body);
  closeTo(0);
  return out;
}
g.KBDocxIn={parse};
})(window);
