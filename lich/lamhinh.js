'use strict';
/* Hình của nhóm Làm hộ: con vật, đèn, cảnh thả, đường đi chùa, mõ, cảnh tạ lỗi, cây phúc. Ghép từ ảnh 3D có sẵn trong app */
const LAMVE=(()=>{let dem_=0;const im=A3.im,nen=A3.nen;
 /* con vật quay sang phải. Loài biết bay có hai ảnh, cánh giơ và cánh hạ, đổi nhau thành vỗ cánh */
 const BAY=new Set(['se','ri','cau','cugay','en','chaomao','khuyen','sao','co','buom']);
 const con_=(k,s=66,vo=0)=>BAY.has(k)?(vo?`<g class="cv1">${im('con/'+k+'1',-s/2,-s/2,s)}</g><g class="cv2" opacity="0">${im('con/'+k+'2',-s/2,-s/2,s)}</g>`:im('con/'+k+'1',-s/2,-s/2,s)):im('con/'+k,-s/2,-s/2,s);
 const con=k=>`<svg viewBox="-34 -28 68 56" aria-hidden="true">${con_(k,60)}</svg>`;
 const vat=(k,x,y,s)=>`<ellipse cx="${x}" cy="${y+s*.36}" rx="${s*.42}" ry="${s*.09}" fill="#1a0a05" opacity=".28"/>`+im('vat/'+k,x-s/2,y-s/2,s);
 /* Cảnh thả. o: noi, con, so, dem */
 function tha(o){const L=ND_LAM.CON[o.con],lo=L[1],so=Math.min(o.so,14),i0=o.con.length*7,vt=[...Array(so)].map((_,i)=>{const a=(.5+i*.7549+i0*.01)%1,b=(.5+i*.5698)%1;return lo==='nuoc'?[60+a*250,226+b*110,.62+b*.42]:lo==='troi'?[56+a*250,70+b*170,.55+(1-b)*.45]:[120+a*200,270+b*96,.66+b*.52]}).sort((a,b)=>a[2]-b[2]);
  const x0=196,y0=lo==='nuoc'?392:396,ds=vt.map(([x,y,k],i)=>{const d=x<150&&i%2?-1:1;return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(d*k).toFixed(2)} ${k.toFixed(2)})"><g class="conv" style="--dx:${((x0-x)/k*d).toFixed(0)}px;--dy:${((y0-y)/k).toFixed(0)}px;--tre:${(i*.14).toFixed(2)}s">${lo==='nuoc'?`<ellipse cy="17" rx="27" ry="4.500" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.500"/>`:lo==='rung'?'<ellipse cy="24" rx="22" ry="4" fill="#1a0a05" opacity=".25"/>':''}<g class="${lo==='nuoc'?'boi':lo==='troi'?'bay':'chay'}" style="animation-delay:-${(i*.37).toFixed(2)}s">${con_(o.con,68,1)}</g></g></g>`}).join('');
  return `<svg class="canhtha" viewBox="0 0 360 460" role="img" aria-label="Thả ${L[0].toLowerCase()} ở ${ND_LAM.NOI[o.noi][0].toLowerCase()}">${nen(o.noi+(o.dem?'_d':'_n'))}${NGUOIVE.sau(84,446,1.08,'dung',0)}${lo==='nuoc'?vat('chau',206,418,74):lo==='troi'?vat('longmo',208,404,92):vat('cui',212,410,96)}${ds}</svg>`}
 /* ---- Đèn ---- */
 const denNho=(k,m)=>`<svg viewBox="-34 -34 68 68" aria-hidden="true">${im('den/'+k+'_'+m,-33,-33,66)}</svg>`;
 function den(o){const u='d'+(++dem_),D_=ND_LAM.DEN[o.den],nuocD=D_[1]==='nuoc',so=Math.min(o.so,16),ds=[...Array(so)].map((_,i)=>{const a=(.72+i*.618)%1,b=i/Math.max(1,so);return nuocD?[180+(a-.5)*300*(.35+(1-b)*.65),366-b*146,1.05-b*.74]:[180+(a-.5)*290,290-b*236,1.05-b*.68]}).reverse(),x0=210,y0=400;
  const d=ds.map(([x,y,k],i)=>{const m=i%4===3&&so>4?'vang':o.mau;return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k.toFixed(2)})"><g class="conv" style="--dx:${((x0-x)/k).toFixed(0)}px;--dy:${((y0-y)/k).toFixed(0)}px;--tre:${((so-i)*.16).toFixed(2)}s"><g class="${nuocD?'troi_':'bay_'}" style="animation-delay:-${(i*.5).toFixed(1)}s">${nuocD?`<ellipse cy="40" rx="17" ry="34" fill="url(#${u}s)"/>`:''}<circle r="46" fill="url(#${u}s)"/>${im('den/'+o.den+'_'+m,-34,-34,68)}</g></g></g>`}).join('');
  return `<svg class="canhtha" viewBox="0 0 360 460" role="img" aria-label="Thả ${D_[0].toLowerCase()} ở ${ND_LAM.NOIDEN[o.noi][0]}"><defs><radialGradient id="${u}s"><stop offset="0" stop-color="#ffd08a" stop-opacity=".55"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs>${nen('d'+o.noi+'_d')}${d}${NGUOIVE.sau(82,448,1.08,'dung',0)}</svg>`}
 /* ---- Đi lễ ---- */
 const la_=(v,x,y,s,g=0)=>`<g transform="translate(${x} ${y})${g?` rotate(${g})`:''}">${im('vat/la_'+v,-s/2,-s/2,s)}</g>`;
 function chua(o){const u='h'+(++dem_),C=o.c,n=k=>nen('v'+(['nui','song','bien','pho','que','hang'].includes(C.canh)?C.canh:'que')+(C.loai==='d'?'d':'c')+k+'_n');
  if(o.pha==='cong')return `<svg viewBox="0 0 360 460" role="img" aria-label="Qua cổng ${C.ten}">${n('cong')}${NGUOIVE.sau(180,440,1,'dung',0)}</svg>`;
  if(o.pha==='loc')return `<svg viewBox="0 0 360 460" role="img" aria-label="Nhận lá lộc"><defs><radialGradient id="${u}s"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs>${n('duong')}${NGUOIVE.sau(180,448,1.15,'dung',0)}<g class="laloc"><circle cx="180" cy="236" r="76" fill="url(#${u}s)"/>${la_('chua',180,236,96)}</g></svg>`;
  return `<svg viewBox="0 0 360 460" role="img" aria-label="Đường tới ${C.ten}">${n('duong')}<g class="buocdi">${NGUOIVE.sau(180,432,.95,'dung',0)}</g></svg>`}
 /* ---- Mõ, chuông ---- */
 const mo=()=>`<svg class="canhmo" viewBox="0 0 360 260" aria-hidden="true">${im('nen/nenmo_n',0,-126,360,460)}<ellipse cx="128" cy="222" rx="84" ry="13" fill="#000" opacity=".35"/><ellipse cx="292" cy="212" rx="52" ry="9" fill="#000" opacity=".35"/><g class="chuong">${im('vat/chuong',236,116,112)}</g><g class="thanmo">${im('vat/mo',38,64,180)}</g><g class="dui">${im('vat/dui',128,48,104)}</g></svg>`;
 /* ---- Tạ lỗi ---- */
 function sam(o){return o.huong==='hai'?`<svg viewBox="0 0 360 460" role="img" aria-label="Quỳ đọc bản kiểm điểm">${nen('samhai_n')}${im('vat/meo',226,140,140)}<g class="bua">${im('vat/bua',188,218,56)}</g>${im('vat/saurieng',-12,318,168)}${NGUOIVE.quyNgang(76,402,104)}<g class="giotle"><path d="M116 296c6 9 5 14 0 15-5-1-6-6 0-15z" fill="#8fd4f4"/><path d="M126 288c5 8 4 12 0 13-4-1-5-5 0-13z" fill="#8fd4f4"/></g></svg>`:`<svg viewBox="0 0 360 460" role="img" aria-label="Quỳ nói lời xin lỗi">${nen('samnghiem_d')}${NGUOIVE.quyNgang(96,404,104)}</svg>`}
 /* ---- Lá lộc, cây phúc ---- */
 const BAC=[0,8,24,60,130,260];const bacCay=n=>BAC.filter(x=>n>=x).length-1;
 function cayPhuc(la,tt='tuoi',o={}){const b=bacCay(la.length),chet=tt==='chet',heo=tt==='heo',cho=A3SO.cho[b]||[],k=[1.250,1.120,1,.9,.8,.72][b],so=Math.min(cho.length,la.length,520);
  /* rải lá đều khắp tán: bước nhảy cố định, không trùng chỗ */
  let buoc=Math.max(1,Math.round(cho.length*.618));const uoc=(a,c)=>c?uoc(c,a%c):a;while(cho.length>1&&uoc(buoc,cho.length)>1)buoc++;
  const thu=[...Array(so).keys()].map(i=>cho[(i*buoc)%cho.length]);
  const lv=la.slice(la.length-so).map((v,i)=>{const [x,y,h]=thu[i],xx=x+Math.cos(h)*8*k,yy=y+Math.sin(h)*8*k;return la_(heo?'ua':MAU.includes(v)?v:'phongsinh',xx.toFixed(1),yy.toFixed(1),+(27*k).toFixed(1),(heo?168+(i%5)*6:h*57.3+90).toFixed(0))}).join('');
  const than=im('cay/'+b,0,0,360,460);
  return `<svg class="cayphuc ${tt}" viewBox="0 0 360 460" role="img" aria-label="Cây phúc ${la.length} lá${heo?', đang héo':chet?', đã chết':''}">${nen('nencay'+(o.dem?'_d':'_n'))}<ellipse cx="184" cy="397" rx="58" ry="10" fill="#1a0a05" opacity=".25"/>${chet?`<g style="filter:grayscale(.85) brightness(.8)"><g transform="translate(-104 -6) rotate(80 180 392)">${than}</g></g>`:`<g class="lay">${than}${lv}</g>`}<g class="binhtuoi" opacity="0">${im('vat/binhtuoi',212,262,110)}</g></svg>`}
 const MAU=['phongsinh','chua','thaden','gomo','samhoi'];
 return {con,denNho,tha,den,chua,mo,sam,cayPhuc,bacCay,BAC,la:v=>`<svg viewBox="-12 -16 24 30" aria-hidden="true">${la_(MAU.includes(v)?v:'phongsinh',0,-1,29)}</svg>`,CONV:Object.keys(ND_LAM.CON)}})();
