'use strict';
/* Nền Tranh Việt và Đêm trăng, đầu trang, vòng điểm, luận theo tháng và theo năm, phong thủy theo từng loại hướng */
const laToi=()=>document.documentElement.dataset.nen==='toi';
const maySang=matchMedia('(prefers-color-scheme:dark)');
function datNen(){const k=D.nen||'sang',t=k==='toi'||(k==='may'&&maySang.matches);document.documentElement.dataset.nen=t?'toi':'sang';if(MAY&&MAY.datNen)MAY.datNen(t);document.querySelectorAll('.dt2').forEach(e=>{const c=e.querySelector('.dtn');if(c)c.remove();e.prepend(nenDai())})}
const veLaiMuc=()=>{const y=$('main').scrollTop;({nay:()=>veNay(),thang:veThang,khan:veKhan,cungho:veHoLe,lam:veLam,tu:veTu,cay:veCay,xem:veXem,hopthu:veHopThu,luan:veLuan,ngay:veNgay,ban:vePt,ho:veHo})[muc]();$('main').scrollTop=y};
const tranh=(h,co=64)=>HV.dom(HV.muc(h,co));
/* Dải tranh đầu trang: tên mục, nút quay lại, hình */
const chiCua=p=>L.chiNam(namAm(p));

/* Điện thoại phóng chữ bao nhiêu lần. Chỗ chật dùng --g để chữ không lớn quá ô */
let coChu_=1;const coChu=()=>coChu_;function doCo(){const e=tao('span',{style:'position:absolute;visibility:hidden;font-size:100px'},'0');document.body.append(e);coChu_=Math.max(.7,parseFloat(getComputedStyle(e).fontSize)/100||1);e.remove();document.documentElement.style.setProperty('--g',(Math.min(coChu_,1.080)/coChu_).toFixed(4))}
addEventListener('resize',()=>{if(muc==='nay')veNay()});
/* Cảnh lớn của trang Lịch */
function canhNgay(n){
 const w=Math.max(300,$('main').clientWidth||390),mua=(n.am.m===1&&n.am.d<=20)||(n.am.m===12&&n.am.d>=15)?'dao':n.am.m===8||(n.am.m===7&&n.am.d>14)?'thu':'sen';
 /* đĩa lớn theo cỡ chữ của máy, chữ trong đĩa luôn vừa đĩa */
 const z=coChu(),s=Math.max(1,Math.min(z,(w-112)/204)),R=102*s,cy=42+R,k=x=>`font-size:${(x*s/z).toFixed(2)}px`,le=n.le.join(', '),tuLe=cy+R+7,dongLe=le?Math.ceil(le.length*7.900*z/(w*.86-30)):0,H=Math.max(tuLe+(le?12+dongLe*19.500*z:0)+44,cy+R+82),am=`${n.am.d}/${n.am.m}${n.am.nhuan?' nhuận':''} ${n.ccNam}`,th=`Tháng ${n.m}, ${n.y}`;
 return tao('div',{class:'canh'+(n.w===0||n.nghi?' hong':''),style:`height:${Math.round(H)}px`},HV.dom(`<svg viewBox="0 0 ${w} ${Math.round(H)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${HV.canh(w,Math.round(H),w/2,cy,R,laToi(),mua)}</svg>`),
  tao('button',{class:'mui',style:`top:${Math.round(cy-28)}px;font-size:${(40/z).toFixed(1)}px`,'aria-label':'Ngày trước',onclick:()=>doi(-1)},'‹'),tao('div',{class:'dia',style:`top:${Math.round(cy)}px;width:${Math.round(1.9*R)}px`},tao('span',{class:'th',style:k(14)},th),tao('div',{class:'so',style:k(92)},String(n.d)),tao('div',{class:'thu',style:k(18)},n.thu),tao('div',{class:'am2',style:k(am.length>17?13:am.length>14?14.500:16)},am)),tao('button',{class:'mui p',style:`top:${Math.round(cy-28)}px;font-size:${(40/z).toFixed(1)}px`,'aria-label':'Ngày sau',onclick:()=>doi(1)},'›'),
  le?tao('div',{class:'le',style:`top:${Math.round(tuLe)}px`},le):null)}

const tenMat=k=>k==='gd'?'Gia đình':ND_MOI.mat[k][0];
/* Hàng vòng tròn nhỏ, chạm vào thì hiện một câu */
const vongMat=(k,d)=>{const r=24,c=2*Math.PI*r;return svg('svg',{viewBox:'0 0 60 60','aria-hidden':'true'},svg('circle',{cx:30,cy:30,r,class:'vn'}),svg('circle',{cx:30,cy:30,r,class:'vd','stroke-dasharray':`${c*d/100} ${c}`,transform:'rotate(-90 30 30)'}),svg('path',{d:HINH[k],transform:'translate(17 17) scale(1.08)',class:'vi'}))};
function namVong(ds,d,loi){const cau=tao('div',{class:'caumat',hidden:true}),g=tao('div',{class:'nam5'},ds.map(k=>tao('button',{class:'f-'+k,'aria-pressed':'false','aria-label':`${ND_MOI.mat[k][0]} ${d[k]} điểm`,onclick:e=>{const b=e.currentTarget,mo_=b.getAttribute('aria-pressed')==='true';g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));cau.hidden=mo_;if(mo_)return;b.setAttribute('aria-pressed','true');cau.className='caumat f-'+k;cau.replaceChildren(tao('b',{},`${ND_MOI.mat[k][0]} ${d[k]}`),' '+loi[k])}},vongMat(k,d[k]),tao('span',{},tenMat(k)))));return [g,cau]}

/* Thẻ gập: hiện tên và câu đầu, chạm để đọc hết */
const HINHMUC=t=>/^Công việc|^Học hành|^Hướng học/.test(t)?'cv':/^Tiền/.test(t)?'tt':/^Tình cảm/.test(t)?'tc':/^Sức khỏe/.test(t)?'sk':/^Gia đình/.test(t)?'gd':'nam';
const muc_=(t,...x)=>{x=x.flat().filter(z=>z&&(typeof z!=='string'||z.trim()));let cau='';if(typeof x[0]==='string'){const s=x[0].trim().split(/(?<=[.!?])\s+/);cau=s.shift();if(s.length)x[0]=s.join(' ');else x.shift()}
 if(!cau&&!x.length)return null;
 const k=HINHMUC(t),dau_=[tao('i',{class:'cham f-'+k},hinh(HINH[k])),tao('div',{},tao('h2',{},t),cau?tao('p',{},cau):null)];
 return x.length?tao('details',{class:'khoi gap'},tao('summary',{},dau_),tao('div',{class:'noi'},x.map(z=>typeof z==='string'?tao('p',{},z):z))):tao('div',{class:'khoi gap'},tao('div',{class:'sum'},dau_))};
const gapNho=(t,the,...x)=>tao('details',{},tao('summary',{},tao('b',{},t),the||null),tao('div',{class:'noi'},x.flat().filter(z=>z!=null&&z!==false)));

/* ---- Theo tháng, theo năm ---- */
let lgY=0,lgT=0;
const nhoO=(p,y)=>conNho(p)&&y-p.y<=18;
const matKy=(p,y)=>{const t=y-p.y;return nhoO(p,y)?['hoc','gd','sk']:(p.toi&&p.v.viec==='nh')||t>=65?['sk','gd','tt','tc']:t>50?['sk','gd','cv','tt','tc']:t<=30?['tc','cv','tt','gd','sk']:['cv','tt','tc','gd','sk']};
const coDoiCua=p=>!!(p.toi&&p.v.hn==='kethon'),motMinh=p=>!!(p.toi&&['docthan','lyhon','goa'].includes(p.v.hn));
function loiKy(g,k,d,p,y,i){const m=mucDiem(d),a=ND_KY[g][k==='tc'&&motMinh(p)?'tc1':k][m],loc=k==='tc'&&(coDoiCua(p)||y-p.y>=60)?a.filter(t=>!/một mình|cưới hỏi|ra mắt/.test(t)):a,q=loc.length?loc:['Dành thời gian cho nhau, nói lời cảm ơn mỗi ngày.'],t=q[(i+bam(p.d,p.m,p.y,k))%q.length];return nhoO(p,y)?locTre(t)||(k==='sk'?'Ngủ đủ, ăn đúng bữa, chơi ngoài trời mỗi ngày.':'Dành thời gian cho người thân, bạn bè.'):t}
const canDiem=(ds,d,tong)=>{const tb=ds.reduce((a,k)=>a+d[k],0)/ds.length;for(const k of ds)d[k]=kep(Math.round(d[k]+(tong-tb)*.6),32,96);return d};
/* Điểm từng mặt theo lá số: đếm từ cung hạn (năm hoặc tháng) */
function diemMat(s,c,ds,nen,tong,...h){const lay=i=>diemCung(s,s.o[o12(c+i)]),d={};for(const k of ds)d[k]=61+nen+kep((k==='gd'?(lay(1)+lay(11))/2:lay({tc:10,cv:4,hoc:4,tt:8,sk:7}[k]))*7-3,-16,20)+(bam(...h,k)%7-3);return canDiem(ds,d,tong)}
const giuCuon=f=>{const y=$('main').scrollTop;f();$('main').scrollTop=y};
/* cac: [[tên, dòng nhỏ, điểm hoặc null, hàm bấm, đang chọn]] */
const daiKy=(nhan,cac)=>tao('div',{class:'dai',role:'group','aria-label':nhan},cac.map(([a,b,d,f,x])=>tao('button',{'aria-pressed':String(!!x),onclick:()=>giuCuon(f)},tao('b',{},a),tao('span',{},b),d==null?null:tao('u',{class:'m'+mucDiem(d),style:`width:${d}%`}))));
/* Thẻ mở đầu của một tháng, một năm */
const theKy=o=>tao('div',{class:'khoi cuaban ky'},tao('div',{class:'cbd'},vong(o.tong),tao('div',{},tao('span',{class:'nhat'},o.tren),tao('h2',{},o.ten),theDiem(o.tong)),tao('i',{class:'tron'},HV.dom(o.hinh))),tao('p',{class:'caulon'},o.cau),namVong(o.ds,o.d,o.loi),o.cot||null,
 tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut vuongn',style:'flex:1',onclick:()=>anhKy(o)},hinh(HINH.chiase),'Khoe')));
const cotThang=(ds,nhan)=>ds.length<2?null:[tao('h3',{class:'nh3'},nhan),tao('div',{class:'cot12'},ds.map(([t,d,f,ten])=>tao('button',{class:'m'+mucDiem(d),'aria-label':`${ten}, ${d} điểm`,onclick:f},tao('i',{style:`height:${Math.round((d-25)*1.1)}px`}),tao('span',{},t))))];
const ngayNut=(t,ds)=>ds.length?tao('div',{class:'khoi'},tao('h2',{},t),tao('div',{class:'chip'},ds.map(j=>{const n=L.ngay(j);return tao('button',{onclick:()=>{J=j;sang('nay')}},`${n.d}/${n.m}, ${n.thu}`)}))):null;
const nenTranh=(a,b,nho)=>{const l=ds=>[...new Set(ds.filter(Boolean))].filter(t=>!nho||locTre(t)).slice(0,5);a=l(a);b=l(b);return tao('div',{class:'khoi noi hainut'},a.length?lietKe('Nên làm',a):null,b.length?lietKe('Nên tránh',b,1):null)};
const cauDau=t=>(t||'').split(/(?<=[.!?])\s+/)[0];
const cacNam=(nay,f)=>Array.from({length:11},(_,i)=>nay+i).filter(y=>y<=L.NAM_CUOI).map(f);
const ccN=y=>L.cc(L.canNam(y),L.chiNam(y));
const tenT=t=>`Tháng ${L.THANG[t.m]}${t.nhuan?' nhuận':''}`;

/* Tử vi: tháng âm */
function tuViKy(p,s){
 const yn=L.am(L.bayGio().j).y;if(!(lgY>=yn&&lgY<=yn+10))lgY=yn;const y=lgY,nam=lgTab==='nam';
 const dai=daiKy('Chọn năm',cacNam(yn,v=>[String(v),ccN(v),tinhNam(p,v,true).tong,()=>{lgY=v;lgT=0;veLuan()},v===y]));
 if(nam)return [dai,...trangNam(p,y,true)];
 const r=tinhNam(p,y);if(!r.thang[lgT])lgT=0;const t=r.thang[lgT],ds=matKy(p,y),d=diemMat(s,t.c,ds,r.goc*.3+r.dc[t.q]*.7,t.diem,y,t.m),loi={};for(const k of ds)loi[k]=loiKy('thang',k,d[k],p,y,t.m);
 const u=L.duong(t.j),v=L.duong(t.j+t.du-1),nho=r.nho,lt=x=>nho?locTre(x):x,sao=(i,k)=>saoDoc(s,s.o[o12(t.c+i)]).ds.map(([z,g])=>k==='sk'?ND_LS.sao[z].van.sk:ND_LS.sao[z].van[k][tot_(g)]),c=s.o[t.c],q=saoDoc(s,c).ds,tc=ND_MOI.thangChi[t.q],mo_=lt(tc[(t.m+y)%tc.length])||'Tháng nên giữ nếp đều đặn.',IK={cv:4,hoc:4,tt:8,tc:10,sk:7};
 return [dai,daiKy('Chọn tháng',r.thang.map((x,i)=>[tenT(x),`từ ${L.duong(x.j).d}/${L.duong(x.j).m}`,x.diem,()=>{lgT=i;veLuan()},i===lgT])),
  theKy({tren:`${u.d}/${u.m} đến ${v.d}/${v.m}/${v.y}`,ten:`${tenT(t)} năm ${ccN(y)}`,tong:t.diem,hinh:HV.giap((t.m+1)%12,58),cau:mo_,ds,d,loi,ai:p.goi,tep:`thang-${t.m}-${y}`}),thangThang(p,r,t,y),
  muc_('Tổng quan',[`Trọng tâm tháng này là ${nho&&['Phu Thê','Tử Tức','Tài Bạch'].includes(c.ten)?'việc học và nếp sống':ND_TV.cung[c.ten]}.`,...q.map(([z,g])=>ND_LS.ngay[z].hom[tot_(g)].replace(/Hôm nay/g,'Tháng này').replace(/hôm nay/g,'tháng này').replace(/\bNgày\b/g,'Tháng').replace(/\bngày\b/g,'tháng'))].map(lt).filter(Boolean).join(' ')),
  ds.map(k=>muc_(ND_MOI.mat[k][0],loi[k]+(k==='gd'?'':' '+(lt(sao(IK[k],k==='hoc'?'cv':k).join(' ')))))),
  ngayNut(nho?'Ngày hợp việc học':'Ngày đẹp trong tháng',t.dep),nenTranh([...q.flatMap(([z])=>ND_LS.sao[z].nen),ND_LS.cung[c.ten].nen],[...q.flatMap(([z])=>ND_LS.sao[z].tranh),ND_LS.cung[c.ten].tranh],nho),ghiChu('Tháng âm lịch, tính từ tiểu hạn của năm. Để tham khảo và giải trí.')]}
/* Phần luận của luanChang thành từng thẻ gập */
function theTu(g,dauCau,nho){const o=[],tq=[],lk=[],co=new Set();for(const e of g){if(e.classList.contains('lk')){lk.push(e);continue}if(nho&&e.tagName==='P'&&locTre(e.textContent)!==e.textContent)continue;const b=e.firstElementChild;if(!b||b.tagName!=='B'){tq.push(e.textContent);continue}const t=b.textContent.replace(/\.\s*$/,''),x=e.textContent.slice(b.textContent.length).trim();if(t==='Tổng quan'){tq.push(x);continue}const k={'Công việc':'cv','Công việc, học hành':'cv','Tiền bạc':'tt','Tình cảm':'tc','Sức khỏe':'sk'}[t];if(k)co.add(k);o.push([k,muc_(t,(k&&dauCau[k]?dauCau[k]+' ':'')+x)])}
 const thieu=Object.keys(dauCau).filter(k=>!co.has(k)).map(k=>muc_(ND_MOI.mat[k][0],dauCau[k])),i=o.findIndex(([k])=>k==='sk');o.splice(i<0?o.length:i,0,...thieu.map(x=>['',x]));return [tq.length?muc_('Tổng quan',tq.join(' ')):null,...o.map(x=>x[1]),lk.length?tao('div',{class:'khoi noi hainut'},lk):null]}
/* Một năm trọn vẹn. trongLaSo: mở từ lá số tử vi, bấm cột tháng thì sang mục Theo tháng */
function trangNam(p,y,trongLaSo){
 const r=tinhNam(p,y),N=ND_MOI,na=L.napAm(y),t0=L.cacThang(y),het=t0[t0.length-1],j0=L.bayGio().j,tu=Math.max(t0[0].j,j0),a=L.duong(tu),b=L.duong(het.j+het.du-1),ng=d=>`${d.d}/${d.m}/${d.y}`,nho=r.nho,ds=matKy(p,y),hoP=HOANGDAO.cua(p).c;
 const xep=[...r.thang].sort((u,v)=>v.diem-u.diem),tn=t=>tenT(t).toLowerCase(),cao=xep.slice(0,Math.min(3,Math.ceil(xep.length/3))).sort((u,v)=>u.j-v.j),thap=xep.slice(-Math.min(2,Math.floor(xep.length/3))).filter(t=>!cao.includes(t)).sort((u,v)=>u.j-v.j);
 const d=r.s?diemMat(r.s,r.th,ds,r.goc*.4,r.tong,y):canDiem(ds,Object.fromEntries(ds.map(k=>[k,61+r.goc*.4+TRANGDIEM[k][(HOANGDAO.chang('moc',hoP,tu,1)[0]||[0,0,0])[2]]*1.6+(bam(p.d,p.m,y,k)%9-4)])),r.tong),loi={};for(const k of ds)loi[k]=loiKy('nam',k,d[k],p,y,y);
 const moT=i=>()=>{if(trongLaSo){lgT=i;lgTab='thang';veLuan();dauTrang()}else{const e=document.querySelectorAll('#lg .cacthang details')[i];e.open=true;e.scrollIntoView({block:'start'})}},pham=r.tt.filter(x=>x!=='Tam tai');
 const cn=nho?locTre(N.chiNam[r.qc][1])||'Trong năm có thầy cô, bạn bè giúp.':N.chiNam[r.qc][1];
 const o={tren:`${ng(a)} đến ${ng(b)}`,ten:`Năm ${ccN(y)} ${y}`,tong:r.tong,hinh:HV.giap(L.chiNam(y),58),cau:cauDau(cn),ds,d,loi,ai:p.goi,tep:'nam-'+y,cotA:r.thang.map(t=>[t.nhuan?t.m+'n':String(t.m),t.diem]),chan:cao.length?'Thuận nhất: '+cao.map(tn).join(', '):''};o.cot=cotThang(r.thang.map((t,i)=>[t.nhuan?t.m+'n':String(t.m),t.diem,moT(i),tenT(t)]),'Từng tháng âm lịch, chạm để xem');
 return [theKy(o),r.s?thangNam(p,r,y):thangHoang('Nói thẳng về năm này',d,(k,z)=>`Mộc tinh, Thổ tinh ${z?'nâng':'ép'} cung ${ND_HD.cung[hoP].ten} ở phần này`,nho,(g=>g)((()=>{const e=chiThang(L.chiNam(r.nam),L.chiNam(y),'Năm nay','Tránh khởi sự lớn, đi đường cẩn thận.');return e})())),tao('div',{class:'khoi'},tao('p',{class:'nen'},tao('b',{},'Thuận nhất: '),cao.map(tn).join(', ')+'.'),thap.length?tao('p',{class:'nen'},tao('b',{class:'do'},'Nên chậm: '),thap.map(tn).join(', ')+'.'):null),
  muc_(`Tuổi ${L.CHI[L.chiNam(r.nam)]} và năm ${ccN(y)}`,cn,`Tính theo tuổi mụ là ${r.tuoi} tuổi. ${ccN(y)} là năm ${na.ten}, hành ${na.hanh}. ${N.hanhNam[r.hn]}`,r.sao&&!nho?`Sao chiếu mệnh là ${r.sao}. ${N.saoNam[r.sao][1]}`:null,r.tt.includes('Tam tai')&&!nho?'Năm này là tam tai. Dân gian xếp ba năm liền là nhóm nên đi chậm. Việc thật lớn như xây nhà thì tính kỹ, còn lại vẫn làm bình thường.':null,pham.length&&!nho?`Làm nhà, cưới hỏi: tuổi này phạm ${pham.join(' và ')} theo tục xem tuổi. Nhiều nhà vẫn làm bằng cách mượn tuổi hoặc chọn năm khác.`:null),
  r.s?theTu(luanChang(r.s,r.th,r.tuoi,r.tuoi,y===L.am(j0).y?'nay':true,coDoiCua(p)).g,loi,nho):[...ds.map(k=>muc_(ND_MOI.mat[k][0],loi[k])),muc_('Cơ hội mở ra ở đâu',HOANGDAO.chang('moc',hoP,tu,2).map(([,,i])=>nho?locTre(ND_HD.moc[i]):ND_HD.moc[i])),muc_('Chỗ cần rèn và giữ',HOANGDAO.chang('tho',hoP,tu,1).map(([,,i])=>nho?locTre(ND_HD.tho[i]):ND_HD.tho[i])),nenTranh([ND_HD.nha[HOANGDAO.chang('moc',hoP,tu,1)[0][2]][6],...ND_HD.cung[hoP].nen],[ND_HD.nha[HOANGDAO.chang('tho',hoP,tu,1)[0][2]][7],...ND_HD.cung[hoP].tranh],nho),ghiChu('Có giờ sinh thì phần này đọc được theo lá số, kỹ hơn.')],
  trongLaSo?null:tao('div',{class:'khoi cacthang'},tao('h2',{},'Từng tháng'),r.thang.map(t=>{const u=L.duong(t.j),v=L.duong(t.j+t.du-1);return tao('details',{},tao('summary',{},tao('b',{},tenT(t),tao('span',{class:'nhat duoi'},`${u.d}/${u.m} đến ${v.d}/${v.m}/${v.y}`)),theDiem(t.diem)),tao('div',{class:'noi'},loiThang(r,t)))})),
  ghiChu('Để tham khảo và giải trí. Việc lớn hãy dựa vào hoàn cảnh thật và người có chuyên môn.')].flat()}
const veNam=p=>{const y=namVan();return y<namAm(p)?[tao('div',{class:'khoi'},'Chưa xem được cho người này.')]:trangNam(p,y,false)};

/* Cung hoàng đạo: tháng dương. Điểm theo nhà mà Mộc tinh, Thổ tinh, Mặt Trời đi qua */
const DIEMSAO={moc:{tc:[3,1,2,2,6,0,7,3,3,0,4,1],gd:[2,0,3,7,3,1,3,1,1,0,4,3],cv:[4,3,3,0,2,6,3,1,3,8,4,0],hoc:[4,1,6,1,3,4,2,1,8,4,3,0],tt:[3,8,1,3,0,3,1,5,1,5,4,-1],sk:[4,1,1,2,4,5,1,0,3,1,2,1]},tho:{tc:[-3,-1,0,-2,-5,0,-5,-3,0,0,-1,-2],gd:[-1,0,-1,-6,-2,-1,-1,-2,0,-1,-1,-2],cv:[-3,-1,0,-2,-1,-4,-1,-1,0,3,1,-4],hoc:[-2,0,-3,-1,-2,-1,0,-1,-2,1,0,-2],tt:[-2,-6,0,-2,-3,-1,-1,-6,0,1,-1,-3],sk:[-5,0,-1,-1,-1,-6,-1,-3,0,-2,0,-4]}};
function doan(b,c,a,z){const r=HOANGDAO.chang(b,c,a,5).filter(x=>x[0]<=z).map(([u,v,i])=>[u,Math.min(v,z),i]);return r.length?r:[[a,z,(HOANGDAO.chang(b,c,a,1)[0]||[0,0,0])[2]]]}
function saoHD(c,ds,a,z){const m=doan('moc',c,a,z),t=doan('tho',c,a,z),tb=(q,b,k)=>{let s=0,n=0;for(const [u,v,i] of q){s+=DIEMSAO[b][k][i]*(v-u+1);n+=v-u+1}return s/n};return {m,t,d:Object.fromEntries(ds.map(k=>[k,2.300*tb(m,'moc',k)+1.900*tb(t,'tho',k)]))}}
function namHD(p,c,y){const ds=matKy(p,y),a=Math.max(L.bayGio().j,L.jd(1,1,y)),z=L.jd(31,12,y),q=saoHD(c,ds,a,z),d={};for(const k of ds)d[k]=kep(Math.round(62+q.d[k]+(bam(c,y,k)%5-2)),34,95);return {ds,a,z,...q,d,tong:kep(Math.round(ds.reduce((s,k)=>s+d[k],0)/ds.length),36,94)}}
function thangHD(p,c,y,m){const ds=matKy(p,y),H=HOANGDAO,a=Math.max(L.bayGio().j,L.jd(1,m,y)),z=(m===12?L.jd(1,1,y+1):L.jd(1,m+1,y))-1,q=saoHD(c,ds,a,z),nha=[];for(let j=a;j<=z;j++){const n=(H.cung(H.troi(j))-c+12)%12;if(!nha.length||nha[nha.length-1][2]!==n)nha.push([j,j,n]);else nha[nha.length-1][1]=j}
 const chinh=[...nha].sort((u,v)=>(v[1]-v[0])-(u[1]-u[0]))[0],d={};for(const k of ds)d[k]=kep(Math.round(63+q.d[k]*.45+nha.reduce((s,[u,v,n])=>s+TRANGDIEM[k][n]*(v-u+1),0)/(z-a+1)*2.200+(bam(c,y,m,k)%7-3)),33,95);
 return {ds,a,z,nha,chinh,m:q.m,t:q.t,d,tong:kep(Math.round(ds.reduce((s,k)=>s+d[k],0)/ds.length),35,94)}}
function hoangDaoKy(p,c){
 const nay=L.duong(L.bayGio().j),yn=nay.y;if(!(lgY>=yn&&lgY<=yn+10))lgY=yn;const y=lgY,nho=nhoO(p,y),lt=x=>nho?locTre(x):x,k0=ND_HD.cung[c],dm=j=>{const d=L.duong(j);return `${d.d}/${d.m}`};
 const dai=daiKy('Chọn năm',cacNam(yn,v=>[String(v),v===yn?'từ hôm nay':'cả năm',namHD(p,c,v).tong,()=>{lgY=v;lgT=0;veLuan()},v===y])),dsT=Array.from({length:12},(_,i)=>i+1).filter(m=>y>yn||m>=nay.m),T=dsT.map(m=>[m,thangHD(p,c,y,m)]);if(!T[lgT])lgT=0;
 const doc=(q,b)=>q.map(([u,v,i])=>{const t=lt(ND_HD[b][i]);return t?(q.length>1?`Từ ${dm(u)} đến ${dm(v)}: `:'')+t:''}).filter(Boolean);
 if(lgTab==='nam'){const r=namHD(p,c,y),loi={};for(const k of r.ds)loi[k]=loiKy('nam',k,r.d[k],p,y,y+c);const h=r.m[0][2],cd=lt(ND_HD.moc[h]);
  return [dai,theKy({tren:`${dm(r.a)} đến ${dm(r.z)}/${y}`,ten:`${k0.ten} năm ${y}`,tong:r.tong,hinh:HV.cung(c,58),cau:(t=>t&&T1(t))(cauDau(cd).replace(/^Mộc tinh[^:]*: /,''))||'Năm nên giữ nếp học đều, chơi đủ.',ds:r.ds,d:r.d,loi,ai:p.goi,tep:`${c}-nam-${y}`,cotA:T.map(([m,t])=>[String(m),t.tong]),cot:cotThang(T.map(([m,t],i)=>[String(m),t.tong,()=>{lgT=i;lgTab='thang';veLuan();dauTrang()},'Tháng '+m]),'Từng tháng dương lịch, chạm để xem')}),thangHoang('Nói thẳng về năm này',r.d,(k,z)=>{const n=(z?r.m:r.t)[0][2]+1;return `${z?'Mộc tinh':'Thổ tinh'} đi qua nhà thứ ${n} tính từ cung ${k0.ten}`},nho),
   muc_('Cơ hội mở ra ở đâu',doc(r.m,'moc')),muc_('Chỗ cần rèn và giữ',doc(r.t,'tho')),r.ds.map(k=>muc_(ND_MOI.mat[k][0],loi[k]+' '+(nho?'':({cv:k0.cv,tc:k0.tc,tt:k0.tt})[k]||''))),nenTranh([ND_HD.nha[h][6],...k0.nen],[ND_HD.nha[r.t[0][2]][7],...k0.tranh],nho),ghiChu('Tính theo đường đi thật của Mộc tinh và Thổ tinh. Để tham khảo và giải trí.')].flat()}
 const [m,r]=T[lgT],loi={};for(const k of r.ds)loi[k]=loiKy('thang',k,r.d[k],p,y,m+c);const [,,h]=r.chinh,phu=r.nha.filter(x=>x!==r.chinh&&x[1]-x[0]>=4),trang=[],H=HOANGDAO,dep=[];
 for(let j=r.a;j<=r.z;j++){const n=(H.cung(H.trang(j,12))-c+12)%12,ad=L.am(j).d;if(ad===1)trang.push(`Trăng non ${dm(j)}: hợp ${nho&&!locTre(ND_KY.trangNon[n])?'bắt đầu một thói quen tốt':ND_KY.trangNon[n]}.`);if(ad===15)trang.push(`Trăng tròn ${dm(j)}: ${nho&&!locTre(ND_KY.trangTron[n])?'nên ngủ sớm, giữ bình tĩnh':ND_KY.trangTron[n]}.`);if(j>L.bayGio().j)dep.push([r.ds.reduce((s,k)=>s+TRANGDIEM[k][n],0),j])}
 dep.sort((u,v)=>v[0]-u[0]||u[1]-v[1]);const chon=[];for(const [,j] of dep)if(chon.length<3&&chon.every(x=>Math.abs(x-j)>3))chon.push(j);chon.sort((u,v)=>u-v);
 const [tt,tx]=ND_HD.thang[h],tenH=nho&&h===6?'Tháng của tình bạn':tt;
 return [dai,daiKy('Chọn tháng',T.map(([v,t],i)=>['Tháng '+v,i===0&&y===yn?'từ hôm nay':String(y),t.tong,()=>{lgT=i;veLuan()},i===lgT])),theKy({tren:`${dm(r.a)} đến ${dm(r.z)}/${y}`,ten:`${k0.ten} tháng ${m}/${y}`,tong:r.tong,hinh:HV.cung(c,58),cau:tenH+'.',ds:r.ds,d:r.d,loi,ai:p.goi,tep:`${c}-thang-${m}-${y}`}),thangHoang('Nói thẳng về tháng này',r.d,(k,z)=>`Mặt Trời ở nhà thứ ${h+1}, ${z?'Mộc tinh ở nhà thứ '+(r.m[0][2]+1):'Thổ tinh ở nhà thứ '+(r.t[0][2]+1)} tính từ cung ${k0.ten}`,nho),
  muc_('Tổng quan',lt(tx)||'Giữ nếp học đều, ngủ đủ và dành thời gian cho gia đình.',phu.map(([u,v,n])=>`Từ ${dm(u)} đến ${dm(v)}: ${ND_HD.thang[n][0].replace('Tháng của','chuyện').toLowerCase()} nổi lên hơn.`).map(lt)),
  r.ds.map(k=>muc_(ND_MOI.mat[k][0],loi[k]+' '+(({cv:lt(ND_HD.nha[h][2]),tt:ND_HD.nha[h][3],tc:ND_HD.nha[h][4],sk:ND_HD.nha[h][5],hoc:lt(ND_HD.nha[h][2])})[k]||''))),trang.length?muc_('Trăng trong tháng',trang.join(' ')):null,ngayNut('Ngày nhẹ nhàng nhất',chon),nenTranh([ND_HD.nha[h][6],...k0.nen],[ND_HD.nha[h][7],...k0.tranh],nho),ghiChu('Tháng dương lịch, tính theo Mặt Trời, Mặt Trăng, Mộc tinh và Thổ tinh. Để tham khảo và giải trí.')].flat()}

/* ---- Phong thủy theo từng loại hướng ---- */
let ptLoai='nha',ptO='';const ptCc={cua:'',bc:''},ptMo={y:'',gt:'nam',mat:'',xem:false};
const H9=['Tây Bắc','Bắc','Đông Bắc','Tây','','Đông','Tây Nam','Nam','Đông Nam'],BONTOT=['Sinh khí','Thiên y','Diên niên','Phục vị'],HOPNHAT={giuong:'Thiên y',tho:'Phục vị'};
const veLoai=()=>$('#ptloai').replaceChildren(tao('div',{class:'loai',role:'group','aria-label':'Xem hướng gì'},Object.keys(ND_HUONG.loai).filter(k=>k!=='mo').map(k=>tao('button',{'aria-pressed':String(k===ptLoai),onclick:()=>{ptLoai=k;ptO='';giuCuon(vePt)}},tranh(k,46),tao('span',{},ND_HUONG.loai[k][0])))));
/* Ô tám hướng: xanh là hợp. mau(h) trả về 1 hợp, -1 tránh, 0 thường */
const o8=(mau,chu,chon,f,giua)=>tao('div',{class:'o8'},H9.map(h=>h?tao('button',{class:['xau','','tot'][mau(h)+1],'aria-pressed':String(h===chon),onclick:()=>giuCuon(()=>f(h))},tao('b',{},h),tao('span',{},chu(h))):tao('div',{class:'g'},tranh(giua,64))));
/* Cách khắc phục cho một hướng chưa hợp */
function khacPhuc(loai,s,p,huong){
 const K=ND_KP.loai[loai],m=mienNay(),x=s?ND_KP.sao[s]:null,h=p?L.napAm(namAm(p)).hanh:'',c=p?cungPhi(p):null,bu=x&&c?H8.find(z=>BATTRACH.sao(c,z)===x[2]):'',ho={b:K.b,t:K.tr,n:K.n}[m],buoc=(n,t,ds)=>tao('div',{class:'kpb'},tao('i',{},String(n)),tao('div',{},tao('b',{},t),tao('ul',{class:'phu'},ds.filter(Boolean).map(z=>tao('li',{},z)))));
 return tao('div',{class:'khoi kp'},tao('div',{class:'dau2'},tao('h2',{},`Cách khắc phục: ${ND_HUONG.loai[loai][0].toLowerCase()} hướng ${huong}`),x?tao('span',{class:'the '+(x[0]==='Nhẹ'?'vua':'xau')},x[0]):null),x?tao('p',{style:'margin:0 0 12px'},x[1]):null,chonMien(vePt),
  buoc(1,'Làm ngay, không tốn tiền',[...K.l,bu&&!['mo'].includes(loai)?`Dùng hướng ${bu} (${x[2]}) để cân lại: quay ${loai==='bep'?'đầu giường':loai==='giuong'?'bàn làm việc':'đầu giường hoặc mặt bếp'} về phía này`:'']),
  buoc(2,'Sắp xếp thêm',K.s.map(z=>h&&/màu[^,]*hợp mệnh/.test(z)?`${z} ${h}: ${ND_KP.tham[h]}`:z)),buoc(3,'Cách làm quen thuộc ở '+mienT(m),ho),buoc(4,'Mua thêm nếu thích',K.m),tao('p',{class:'bao'},tao('b',{},'Tránh. '),K.t),tao('p',{class:'nhat',style:'margin:10px 0 0'},ND_KP.ghi))}
function theHuong(p){
 const c=cungPhi(p),k=ptLoai==='chungcu'?'nha':ptLoai,sao=h=>BATTRACH.sao(c,h),tot=h=>ND_PT.sao[sao(h)][0],nhat=HOPNHAT[ptLoai]||'Sinh khí';if(!ptO)ptO=H9.find(h=>h&&sao(h)===nhat);const s=sao(ptO),i=BONTOT.indexOf(s),[ten,cach]=ND_HUONG.loai[ptLoai],khi=['nha','chungcu','bancong','cua'].includes(ptLoai);
 const the=tao('div',{class:'khoi'},tao('h2',{},`Hướng ${ten.toLowerCase()} hợp với ${p.goi}`),tao('p',{class:'nhat',style:'margin:-4px 0 12px'},cach),o8(h=>tot(h)?1:-1,h=>sao(h),ptO,h=>{ptO=h;vePt()},ptLoai),
  tao('div',{class:'bao'},tao('p',{style:'margin:0'},tao('b',{},`${ptO}, ${s}. `),i>=0?ND_HUONG.tot[k][i]+' ':ND_PT.sao[s][2]+' ',i>=0?ND_PT.sao[s][2]:ND_HUONG.xau[ptLoai]),khi?tao('p',{style:'margin:8px 0 0'},tao('b',{},'Nắng gió: '),ND_HUONG.khi[ptO]):null,ptLoai==='bep'?tao('p',{style:'margin:8px 0 0'},tao('b',{},'Chỗ đặt bếp: '),`nên nằm ở phía ${H9.filter(h=>h&&!tot(h)).join(', ')} của nhà, mặt bếp quay về một hướng xanh.`):null));
 return i<0?tao('div',{},the,khacPhuc(ptLoai,s,p,ptO)):the}
function theChungCu(p){
 const c=cungPhi(p),ch=(k,t)=>tao('label',{class:'o1'},tao('span',{},t),tao('select',{'aria-label':t,onchange:e=>{ptCc[k]=e.target.value;giuCuon(vePt)}},tao('option',{value:''},'Chưa biết'),H8.map(h=>tao('option',{value:h,selected:ptCc[k]===h},h)))),d=h=>h?(q=>ND_PT.sao[q][0]?ND_PT.sao[q][1]:-ND_PT.sao[q][1])(BATTRACH.sao(c,h)):null,a=d(ptCc.cua),b=d(ptCc.bc),n=x=>`${x} (${BATTRACH.sao(c,x)})`;
 const kq=a===null&&b===null?'Chọn một hoặc cả hai hướng để xem.':a===null?`Ban công ${n(ptCc.bc)} ${b>0?'hợp tuổi.':'chưa hợp tuổi.'} Đo thêm hướng cửa để xem đủ.`:b===null?`Cửa căn hộ ${n(ptCc.cua)} ${a>0?'hợp tuổi.':'chưa hợp tuổi.'} Chọn thêm hướng ban công để xem đủ.`:a>0&&b>0?`Cả cửa ${n(ptCc.cua)} và ban công ${n(ptCc.bc)} đều hợp. Căn này rất được.`:a<0&&b<0?`Cửa ${n(ptCc.cua)} và ban công ${n(ptCc.bc)} đều chưa hợp. Vẫn ở được: ưu tiên xoay giường, bếp, bàn làm việc về hướng hợp. Nếu chưa mua thì xem thêm căn khác.`:b>0?`Ban công ${n(ptCc.bc)} hợp, cửa ${n(ptCc.cua)} chưa hợp. Căn có ban công rộng, đón gió sáng chính thì lấy ban công làm trọng, vậy là ổn. Trước cửa đặt thảm, giữ sáng.`:`Cửa ${n(ptCc.cua)} hợp, ban công ${n(ptCc.bc)} chưa hợp. Cửa là lối đi lại hằng ngày nên vẫn ổn. Ban công thì thêm rèm và cây.`;
 const xau=[[ptCc.cua,a,'chungcu'],[ptCc.bc,b,'bancong']].filter(z=>z[1]!==null&&z[1]<0),the=tao('div',{class:'khoi'},tao('h2',{},'Cửa căn hộ hay ban công?'),ch('cua','Cửa căn hộ nhìn ra hướng'),ch('bc','Ban công nhìn ra hướng'),tao('div',{class:'bao',style:'margin:0'},kq),ptCc.bc?tao('p',{class:'nhat',style:'margin:10px 0 0'},`Ban công ${ptCc.bc}: `+ND_HUONG.khi[ptCc.bc]):null);
 return tao('div',{},the,xau.map(([h,,l])=>khacPhuc(l,BATTRACH.sao(c,h),p,h)))}
/* Mộ: gộp hai cách tính. Cách 1 theo nhóm ba tuổi, cách 2 theo cung mệnh của người mất */
const MOTUOI=[[['Đông','Tây'],'Nam'],[['Nam','Bắc'],'Đông'],[['Đông','Tây'],'Bắc'],[['Nam','Bắc'],'Tây']];   // theo số dư khi chia 4 của chi: Tý Thìn Thân, Sửu Tỵ Dậu, Dần Ngọ Tuất, Mão Mùi Hợi
function huongMo(y,gt){const [t,tr]=MOTUOI[L.chiNam(y)%4],c=BATTRACH.cung(y,gt),cm=H8.filter(h=>ND_PT.sao[BATTRACH.sao(c,h)][0]),m={};for(const h of H8)m[h]=h===tr?-1:t.includes(h)&&cm.includes(h)?2:t.includes(h)||cm.includes(h)?1:0;return {t,tr,c,cm,m,hai:H8.filter(h=>m[h]===2)}}
function theMo(){
 const o=(k,ph)=>{const e=so(ph,ptMo[k],4);e.oninput=()=>{ptMo[k]=e.value.trim();loi.textContent=''};return e},loi=tao('p',{class:'loi',role:'alert'}),yn=L.duong(L.bayGio().j).y,y=nguyen(ptMo.y),mat=nguyen(ptMo.mat),form=tao('div',{class:'khoi'},tao('h2',{},'Hướng mộ cho người đã mất'),tao('p',{class:'nhat',style:'margin:-4px 0 12px'},ND_HUONG.loai.mo[1]),
   tao('label',{class:'o1'},tao('span',{},'Năm sinh của người mất (năm âm)'),o('y','Ví dụ: 1940')),tao('div',{style:'margin-bottom:15px'},tao('span',{style:'display:block;font-weight:600;margin-bottom:5px'},'Giới tính'),chonMot([['nam','Nam'],['nu','Nữ']],ptMo.gt,k=>{ptMo.gt=k;if(ptMo.xem)giuCuon(vePt)},'nhom')),tao('label',{class:'o1'},tao('span',{},'Năm mất, nếu nhớ'),o('mat','Có thể bỏ trống')),loi,
   tao('button',{class:'nut',onclick:()=>{const a=nguyen(ptMo.y),b=nguyen(ptMo.mat);if(!(a>=1800&&a<=yn))return loi.textContent='Nhập đủ 4 số của năm sinh.';if(ptMo.mat&&!(b>=a&&b<=yn))return loi.textContent='Năm mất phải từ năm sinh đến nay.';ptMo.xem=true;ptO='';giuCuon(vePt)}},'Xem hướng'));
 if(!ptMo.xem||!(y>=1800&&y<=yn))return [form];
 const r=huongMo(y,ptMo.gt);if(!ptO||r.m[ptO]===undefined)ptO=r.hai[0]||r.t[0];const m=r.m[ptO],q=mat>=y&&mat<=yn?MOTUOI[L.chiNam(mat)%4]:null;
 return [form,tao('div',{class:'khoi'},tao('h2',{},`Sinh năm ${ccN(y)} ${y}, cung ${r.c}`),o8(h=>Math.sign(r.m[h]),h=>r.m[h]===2?'Hợp cả hai':r.m[h]===1?'Hợp một cách':r.m[h]<0?'Nên tránh':'Bình thường',ptO,h=>{ptO=h;vePt()},'mo'),
   tao('div',{class:'bao'},tao('b',{},ptO+'. '),m===2?'Hợp cả theo tuổi lẫn theo cung mệnh. Nên ưu tiên.':m===1?(r.t.includes(ptO)?'Hợp theo tuổi, chưa hợp theo cung mệnh. Dùng được.':'Hợp theo cung mệnh, chưa thuộc hướng tốt của tuổi. Dùng được.'):m<0?`Tuổi ${L.CHI[L.chiNam(y)]} được khuyên tránh hướng này.`:'Không thuộc hướng hợp, cũng không phải hướng kiêng.'),
   tao('p',{style:'margin:12px 0 0'},r.hai.length?`Nên chọn: ${r.hai.join(', ')}. Tránh: ${r.tr}.`:`Hai cách xem không trùng hướng nào. Theo tuổi: ${r.t.join(', ')}. Theo cung mệnh: ${r.cm.filter(h=>h!==r.tr).join(', ')}. Tránh: ${r.tr}. Trường hợp này càng nên hỏi người am hiểu.`),
   q?tao('p',{style:'margin:8px 0 0'},`Có nơi xem theo năm mất (${ccN(mat)}): hợp ${q[0].join(', ')}, tránh ${q[1]}.`):null),
  m<=0?khacPhuc('mo','',null,ptO):null,tao('div',{class:'khoi noi'},lietKe('Cần để ý khi chọn chỗ',ND_HUONG.mo.luuy)),tao('div',{class:'khoi'},tao('p',{style:'margin:0'},ND_HUONG.mo.ghi))]}
