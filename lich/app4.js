'use strict';
/* Hôm nay của bạn, Hợp nhau, Vận năm, Cúng lễ, ảnh chia sẻ. Tính hết trên máy, không cần mạng */
const kep=(n,a,b)=>Math.max(a,Math.min(b,n)),bam=(...x)=>{let h=2166136261;for(const c of x.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const mucDiem=d=>d>=78?3:d>=66?2:d>=54?1:0;
const theDiem=d=>tao('span',{class:'the '+['xau','','vua','tot'][mucDiem(d)]},ND_MOI.nhan[mucDiem(d)]);
/* nhóm tuổi: nho dưới 18, tre 18–30, trung 31–50, lon từ 51 */
const nhomTuoi=p=>{const t=tuoiCua(p);return t<18?'nho':t<=30?'tre':t<=50?'trung':'lon'};
const MATNHOM={nho:['hoc','gd','sk'],tre:['tc','gd','cv','tt','sk'],trung:['cv','sk','tt','gd','tc'],lon:['sk','gd','tt','cv']};
const CACMAT=p=>{const n=nhomTuoi(p),nghi=(p.toi&&p.v.viec==='nh')||tuoiCua(p)>=65;return MATNHOM[n].filter(k=>!(k==='cv'&&nghi))};
/* Mặt Trăng ở nhà thứ mấy thì thêm bớt cho từng mặt */
const TRANGDIEM={tc:[3,0,2,2,6,-1,6,3,1,-1,3,-4],gd:[0,0,3,6,3,0,2,0,1,-2,6,-2],cv:[3,1,2,-3,0,5,2,0,2,7,2,-5],hoc:[3,0,6,0,2,4,1,2,6,3,2,-3],tt:[1,6,0,1,-3,2,1,2,0,4,1,-3],sk:[1,0,0,2,3,6,0,-2,2,-2,0,1]};
const VIECMAT={tc:'cuoi',cv:'nhanviec',tt:'khaitruong',hoc:'nhaphoc'};
const hanhNgay=c=>['Thủy','Thổ','Mộc','Mộc','Thổ','Hỏa','Hỏa','Thổ','Kim','Kim','Thổ','Thủy'][c];
/* a so với b: 'cung' | 'duoc' (b sinh a) | 'cho' (a sinh b) | 'thang' (a khắc b) | 'thua' (b khắc a) */
const quanHanh=(a,b)=>{const [x,y,z]=ND_PT.sinh[a];return a===b?'cung':b===x?'duoc':b===y?'cho':b===z?'thang':'thua'};
const nhoLap=new Map();
function laSo(p){const g=gioCua(p);if(g===null)return null;const k=[p.d,p.m,p.y,p.gt,g].join();if(!nhoLap.has(k)){if(nhoLap.size>12)nhoLap.clear();nhoLap.set(k,TUVI.lap(p,g))}return nhoLap.get(k)}
/** Điểm và lời ngắn cho một ngày của một người. Có giờ sinh thì dựa vào lá số, không có thì dựa vào tuổi, mệnh và Mặt Trăng. */
function ngayCua(p,j){
 const s=laSo(p),nam=namAm(p),x=NGAYTOT.xem(j),tt=NGAYTOT.tuoi(x,nam),lon=NGAYTOT.phamLon(x).length,nha=(HOANGDAO.cung(HOANGDAO.trang(j,12))-HOANGDAO.cua(p).c+12)%12,ds=CACMAT(p),tr=L.TRUC.indexOf(x.n.truc),nho=conNho(p);
 const qh={cung:3,duoc:7,cho:-2,thang:3,thua:-6}[quanHanh(L.napAm(nam).hanh,hanhNgay(x.chi))],chung=(tt===2?7:tt===1?5:tt<0?-11:0)+(x.hoang?3:-3)+(s?qh*.4:qh),c=s&&s.o[cungNgay(s,p.gt,j)],lay=i=>diemCung(s,s.o[o12(c.chi+i)]);
 const d={};for(const k of ds){let v=61+chung+TRANGDIEM[k][nha]*1.4+(((bam(j,k,nam)%7)-3));const q=VIECMAT[k]&&ND_NGAY.viec.find(z=>z.id===VIECMAT[k]);if(q)v+=q.d[tr]*2.5;if(lon&&(k==='cv'||k==='tt'))v-=4;if(k==='sk'&&x.n.truc==='Trừ')v+=4;
  if(s)v+=kep((k==='gd'?(lay(1)+lay(11))/2:lay({tc:10,cv:4,hoc:4,tt:8,sk:7}[k]))*7-3,-14,18);d[k]=v}
 const tb=ds.reduce((a,k)=>a+d[k],0)/ds.length,tong=kep(Math.round(s?55.35+13.33*diemNgay(s,p.gt,j,x,tt,lon):tb),36,96);
 for(const k of ds)d[k]=kep(Math.round(d[k]+(tong-tb)*.6),32,97);
 const loi={};for(const k of ds){const m=(k==='tc'&&p.toi&&['docthan','lyhon','goa'].includes(p.v.hn)?ND_MOI.mat.tc1:ND_MOI.mat[k])[1][mucDiem(d[k])];loi[k]=m[bam(j,k,p.d,p.m)%m.length]}
 const ct=L.chiNam(nam),gio=gioCon(j,x.n.gio).filter(g=>o12(g-ct)!==6).map(g=>[g,(NGAYTOT.tamhop(g,ct)?3:NGAYTOT.luchop(g,ct)?2:0)+(g>=4&&g<=9?2:g===3||g===10?1:-3)]).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];
 const lt=t=>nho?locTre(t):t,sd=s?saoDoc(s,c).ds.map(([t])=>ND_LS.ngay[t]):[],nen=[...sd.map(z=>z.nen),ND_HD.nha[nha][6]].map(lt).filter(Boolean),tranh=[...(tt<0&&!nho?['Khởi sự việc lớn, vì ngày xung tuổi']:[]),...sd.map(z=>z.tranh),ND_HD.nha[nha][7]].map(lt).filter(Boolean),mo_=ND_MOI.mo[mucDiem(tong)];
 const mau=ND_PT.mau[L.napAm(nam).hanh][0].split(', ');
 return {j,x,tong,ds,d,loi,mo:mo_[bam(j,p.d,p.y)%mo_.length],gio:gio?gio[0]:null,xung:gioCon(j,[o12(ct+6)])[0],nen:nen[0]||'Làm xong việc nhỏ trước',tranh:tranh[0]||'Thức khuya',mau:mau[bam(j,'mau')%mau.length],nha,tt}}

/* ---- Hình vẽ nhỏ ---- */
const svg=(t,p={},...c)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in p)e.setAttribute(k,p[k]);e.append(...c);return e};
const vong=(d,co=92)=>{const r=40,c=2*Math.PI*r,t=svg('text',{x:50,y:51,'text-anchor':'middle','dominant-baseline':'central',class:'vs'});t.textContent=d;return svg('svg',{viewBox:'0 0 100 100',width:co,height:co,class:'vong m'+mucDiem(d),role:'img','aria-label':d+' trên 100'},svg('circle',{cx:50,cy:50,r,class:'vn'}),svg('circle',{cx:50,cy:50,r,class:'vd','stroke-dasharray':`${c*d/100} ${c}`,transform:'rotate(-90 50 50)'}),t)};
const hinh=d=>svg('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},svg('path',{d}));
const HINH={tc:'M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z',gd:'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6',cv:'M4 8h16v11H4zM9 8V5h6v3M4 13h16',hoc:'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',tt:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9c-.6-1-1.700-1.500-3-1.500-1.700 0-3 .9-3 2.200 0 3 6 1.600 6 4.600 0 1.300-1.300 2.200-3 2.200-1.400 0-2.500-.6-3-1.600M12 6v12',sk:'M3 12h4l2-6 4 12 2.500-6H21',
 lich:'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',nen:'M12 3c2 2.500 2 4 0 6-2-2-2-3.500 0-6zM10 9h4v8h-4zM6 21h12M8 17h8v4H8z',nam:'M12 3l2.600 5.600 6 .7-4.500 4.100 1.200 6L12 16.400 6.700 19.400l1.200-6L3.400 9.300l6-.7z',tv:MUCLUAN[0][3],hd:MUCLUAN[1][3],bai:MUCLUAN[2][3],ban:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.500 8.500l-2 5-5 2 2-5z',chiase:'M12 15V4M8 7.500 12 4l4 3.500M6 11H5v9h14v-9h-1'};

/* ---- Thẻ Hôm nay của bạn ---- */
const chao=()=>{const h=L.bayGio().h;return h<11?'Chào buổi sáng':h<13?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối'};
const docKy=j=>{const p=hs();lgMuc=gioCua(p)===null?'hd':'tv';AI.luan={p:{...p,toi:true}};lgTab='ngay';lgNg=kep(j-L.bayGio().j,0,30);sang('luan')};
function theCuaBan(j){
 const nay=L.bayGio().j;if(j<nay)return null;const p=hs();
 if(!p)return tao('div',{class:'khoi cuaban'},tao('h2',{},'Hôm nay của riêng bạn'),tao('p',{style:'margin:0 0 13px'},'Nhập hồ sơ một lần, mỗi sáng app chấm điểm ngày cho tình cảm, công việc, tiền bạc, sức khỏe và chỉ giờ tốt nhất.'),tao('button',{class:'nut',onclick:()=>{if(!D.nhap)batDau();sang('ho')}},D.nhap?'Nhập tiếp hồ sơ':'Nhập hồ sơ'));
 const q={...p,toi:true},r=ngayCua(q,j),hn=j===nay;
 return tao('div',{class:'khoi cuaban'},tao('div',{class:'cbd'},vong(r.tong),tao('div',{},tao('span',{class:'nhat'},hn?`${chao()}, ${p.goi}`:`Ngày này với ${p.goi}`),tao('h2',{},hn?r.mo:ND_MOI.nhan[mucDiem(r.tong)]),theDiem(r.tong))),
  tao('div',{class:'mat5'},r.ds.map(k=>tao('div',{class:'mm m'+mucDiem(r.d[k])},hinh(HINH[k]),tao('div',{},tao('div',{class:'mt5'},tao('b',{},ND_MOI.mat[k][0]),tao('i',{},tao('u',{style:`width:${r.d[k]}%`})),tao('em',{},String(r.d[k]))),tao('p',{},r.loi[k]))))),
  tao('div',{class:'nt'},tao('p',{},tao('b',{},'Nên: '),r.nen),tao('p',{},tao('b',{class:'do'},'Tránh: '),r.tranh),tao('p',{},tao('b',{},'Giờ tốt nhất: '),r.gio===null?'hết giờ tốt trong ngày, việc quan trọng để mai':`${L.khungGio(r.gio)}, giờ ${L.CHI[r.gio]}`),tao('p',{},tao('b',{},'Màu hợp: '),r.mau)),
  j-nay<=30?tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut',onclick:()=>docKy(j)},'Đọc kỹ ngày này'),tao('button',{class:'nut phu vuongn','aria-label':'Chia sẻ',onclick:()=>anhNgay(q,r)},hinh(HINH.chiase),'Khoe')):null)}

/* ---- Lối tắt theo tuổi ---- */
function choCon(){lgViec='cuoi';AI.ngay={f:{v:{ten:'',gt:'',ngay:nMoi(),gio:'khong',gp:''},nhac:'Nhập thông tin con, cháu sắp cưới. Năm sinh của người kia nhập ở bước sau.'}};sang('ngay')}
const vaoLuan=k=>{lgMuc=k;AI.luan=hs()&&k!=='hop'?{p:{...hs(),toi:true}}:{};lgTab='ngay';lgNg=0;sang('luan')};
const namVan=()=>{const a=L.am(L.bayGio().j);return Math.min(a.m>=10?a.y+1:a.y,L.NAM_CUOI)};
const LOITAT={hop:()=>['Hợp nhau không?','Tình yêu, bạn bè, làm ăn','tc',()=>vaoLuan('hop')],hd:()=>['Cung hoàng đạo','Xem riêng hôm nay','hd',()=>vaoLuan('hd')],bai:()=>['Lá bài hôm nay','Lật một lá','bai',()=>vaoLuan('bai')],nam:()=>['Vận năm '+namVan(),'Đủ 12 tháng','nam',()=>vaoLuan('nam')],tv:()=>['Lá số tử vi','12 cung, các giai đoạn','tv',()=>vaoLuan('tv')],
 ngay:()=>['Chọn ngày','Khai trương, ký kết, xây sửa','lich',()=>{AI.ngay=hs()?{p:{...hs(),toi:true}}:{};sang('ngay')}],con:()=>['Cưới cho con cháu','Chọn ngày hợp hai tuổi','lich',choCon],khan:()=>['Rằm, mùng 1','Sắm lễ và văn khấn','nen',()=>sang('khan')],ban:()=>['Hướng nhà, bàn làm việc','La bàn phong thủy','ban',()=>sang('ban')]};
const TATNHOM={nho:['hop','hd','bai','khan'],tre:['hop','hd','bai','nam'],trung:['ngay','nam','ban','tv'],lon:['con','khan','nam','tv']};
const loiTat=()=>{const p=hs();return tao('div',{class:'tat'},(p?TATNHOM[nhomTuoi(p)]:['hop','khan','ngay','hd']).map(k=>{const [t,m,h,f]=LOITAT[k]();return tao('button',{onclick:f},hinh(HINH[h]),tao('b',{},t),tao('span',{},m))}))};

/* ---- Sắp tới ---- */
const conNgay=n=>n===0?'hôm nay':n===1?'ngày mai':`còn ${n} ngày`;
function dipToi(){const j=L.bayGio().j,r=[];for(let i=0;i<400&&L.trong(j+i);i++){const a=L.am(j+i);if((a.d===1||a.d===15)&&!r.some(x=>x[0]===(a.d===1?'mung1':'ram')))r.push([a.d===1?'mung1':'ram',j+i]);if(!a.nhuan){const k={'23-12':'tao','1-1':'mung1tet','3-1':'hoavang','15-1':'ramgieng','15-7':'vulan'}[a.d+'-'+a.m];if(k&&!r.some(x=>x[0]===k)){r.push([k,j+i])}if(k==='mung1tet'&&i>0&&!r.some(x=>x[0]==='giaothua'))r.push(['tatnien',j+i-1],['giaothua',j+i-1])}}return r.sort((a,b)=>a[1]-b[1])}
function sapToi(){
 const j=L.bayGio().j,ds=dipToi(),r=[],hang=(n,t,m,f)=>r.push([n,tao('button',{class:'muc',onclick:f},tao('div',{class:'lichnho'},tao('b',{},String(L.duong(n).d)),tao('span',{},'Th '+L.duong(n).m)),tao('div',{},tao('b',{},t),tao('span',{class:'nhat'},m)),tao('span',{class:'the vua'},T1(conNgay(n-j))))]);
 const c=ds.find(x=>['mung1','ram'].includes(x[0]));if(c){const a=L.am(c[1]);hang(c[1],c[0]==='ram'?`Rằm tháng ${L.THANG[a.m]}`:`Mùng 1 tháng ${L.THANG[a.m]}`,'Sắm lễ, văn khấn',()=>{khanMuc=c[0];sang('khan')})}
 for(let i=1;i<=45&&L.trong(j+i);i++){const l=L.le(j+i).filter(t=>!t.startsWith('Mùng 1 Tết')&&!(c&&c[1]===j+i));if(l.length){hang(j+i,l[0],L.THU[L.ngay(j+i).w],()=>{J=j+i;sang('nay')});break}}
 const t=ds.find(x=>x[0]==='mung1tet');if(t&&t[1]-j<=120&&t[1]>j){const y=L.am(t[1]).y;hang(t[1],`Tết ${L.cc(L.canNam(y),L.chiNam(y))}`,`Vận năm ${y} đã xem được`,()=>vaoLuan('nam'))}
 const p=hs();if(p&&nhomTuoi(p)==='trung'){const v=ND_NGAY.viec.find(x=>x.id==='kyket');for(let i=1;i<=40&&L.trong(j+i);i++)if(NGAYTOT.cham(j+i,v,[{ten:'',nam:namAm(p)}]).muc===3){hang(j+i,'Ngày đẹp cho việc lớn','Ký kết, giao dịch, hợp tuổi',()=>{J=j+i;sang('nay')});break}}
 return tao('div',{class:'khoi'},tao('h2',{},'Sắp tới'),tao('div',{class:'ds'},r.sort((a,b)=>a[0]-b[0]).map(x=>x[1])))}

/* ---- Cúng lễ ---- */
let khanMuc='',khanAi='than';
function vanKhan(k,ai,a){const c=ND_MOI.cung[k],q=D.khan||{},ng=a?`Hôm nay là ngày ${a.d} tháng ${L.THANG[a.m]}${a.nhuan?' nhuận':''} năm ${L.cc(L.canNam(a.y),L.chiNam(a.y))}`:'Hôm nay là ngày …… tháng …… năm ……';
 return ['Nam mô A Di Đà Phật! (3 lần)','Con lạy chín phương Trời, mười phương chư Phật, chư Phật mười phương.',
  ai==='than'?'Con kính lạy ngài Hoàng Thiên Hậu Thổ, chư vị Tôn thần. Con kính lạy ngài Bản cảnh Thành Hoàng, ngài Bản gia Thổ Địa, ngài Bản gia Táo Quân cùng chư vị thần linh cai quản nơi này.':`Con kính lạy tổ tiên nội ngoại họ ${q.ho||'……'}, các cụ, ông bà, chú bác, cô dì, anh chị em đã khuất.`,
  `Tín chủ con là ${q.ten||'……'}, ngụ tại ${q.cho||'……'}.`,`${ng}, ${c.dip}. Tín chủ con thành tâm sắm hương hoa, lễ vật, thắp nén tâm hương dâng lên trước án.`,
  ai==='than'?(c.than?c.xin:'Chúng con kính mời chư vị Tôn thần thương xót tín chủ, giáng lâm trước án, chứng giám lòng thành. '+c.xin):'Chúng con kính mời các cụ, ông bà và hương linh nội ngoại cúi xin thương xót con cháu, về chứng giám lòng thành, thụ hưởng lễ vật. '+c.xin,
  'Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.','Nam mô A Di Đà Phật! (3 lần)']}
function veKhan(){
 const j=L.bayGio().j,toi=dipToi(),ngay=k=>{const x=toi.find(z=>z[0]===k);return x?x[1]:null};if(!khanMuc)khanMuc=toi.find(x=>['mung1','ram'].includes(x[0]))?.[0]||'ram';
 const c=ND_MOI.cung[khanMuc],n=ngay(khanMuc),a=n?L.am(n):null,thu=[...toi.map(x=>x[0]),'gio','nhamoi'];if(c.than&&khanAi!=='than')khanAi='than';
 const q=D.khan||(D.khan={ten:'',ho:'',cho:''}),bai=tao('div',{class:'bai'+(D.chuto?' to_':'')}),ve=()=>bai.replaceChildren(...vanKhan(khanMuc,khanAi,a).map(t=>tao('p',{},t)));ve();
 const o=(k,t,ph)=>{const e=so(ph,q[k],80);e.inputMode='text';e.oninput=()=>{q[k]=e.value.trim();luu();ve()};return tao('label',{class:'o1'},tao('span',{},t),e)};
 $('#khan').replaceChildren(tao('label',{class:'o1',style:'margin-top:14px'},tao('span',{},'Cúng dịp nào'),tao('select',{'aria-label':'Cúng dịp nào',onchange:e=>{khanMuc=e.target.value;veKhan()}},thu.map(k=>tao('option',{value:k,selected:k===khanMuc},ND_MOI.cung[k].ten+(ngay(k)?`, ${ngayChu(L.duong(ngay(k)))}`:''))))),
  n?tao('div',{class:'khoi'},tao('div',{class:'dau2',style:'margin:0'},tao('div',{},tao('h2',{},`${L.ngay(n).thu}, ${ngayChu(L.duong(n))}`),tao('span',{class:'nhat'},`${a.d}/${a.m}${a.nhuan?' nhuận':''} âm lịch`)),tao('span',{class:'the '+(n-j<=1?'tot':'vua')},T1(conNgay(n-j))))):'',
  tao('div',{class:'khoi noi'},tao('h2',{},'Cần sắm'),tao('ul',{class:'phu'},c.sam.map(t=>tao('li',{},t))),tao('p',{class:'nhat',style:'margin-top:8px'},'Có gì sắm nấy, cốt ở lòng thành. Mỗi vùng, mỗi nhà một khác.')),
  tao('div',{class:'khoi noi'},tao('h2',{},'Giờ và thứ tự'),tao('p',{},c.gio),n&&n>=j?tao('p',{},tao('b',{},'Giờ hoàng đạo: '),L.gioTot(n).filter(g=>g>=3&&g<=10).map(g=>`${L.khungGio(g)} (${L.CHI[g]})`).join(', ')+'.'):null,tao('ol',{class:'phu'},ND_MOI.thuTu.map(t=>tao('li',{},t)))),
  tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Văn khấn'),tao('button',{class:'x',onclick:()=>{D.chuto=!D.chuto;luu();const y=$('main').scrollTop;veKhan();$('main').scrollTop=y}},D.chuto?'Chữ vừa':'Chữ to')),
   c.than?null:tao('div',{class:'tabs',style:'background:var(--diu);margin:0 0 12px'},[['than','Thần linh'],['to','Gia tiên']].map(([k,t])=>tao('button',{'aria-pressed':String(k===khanAi),onclick:()=>{khanAi=k;const y=$('main').scrollTop;veKhan();$('main').scrollTop=y}},t))),bai,
   tao('details',{style:'margin-top:10px',open:!q.ten},tao('summary',{},tao('b',{},'Điền tên để đọc cho liền')),o('ten','Họ và tên người khấn','Nguyễn Văn A'),o('ho','Họ của nhà mình','Nguyễn'),o('cho','Địa chỉ nhà','Số nhà, phường, tỉnh'))),
  ghiChu('Thông tin điền ở đây chỉ nằm trong máy. Nhà theo đạo khác thì thay câu niệm cho hợp.'))}

/* ---- Hợp nhau ---- */
const HANCU={Khảm:'Bắc',Cấn:'Đông Bắc',Chấn:'Đông',Tốn:'Đông Nam',Ly:'Nam',Khôn:'Tây Nam',Đoài:'Tây',Càn:'Tây Bắc'};
const TRONG={tc:{menh:.2,can:.15,chi:.25,phi:.2,hd:.2},ban:{menh:.15,can:.15,chi:.3,phi:0,hd:.4},lam:{menh:.3,can:.2,chi:.3,phi:.1,hd:.1},gd:{menh:.25,can:.2,chi:.35,phi:0,hd:.2}};
/* a, b: {nam (âm), gt, cung (hoàng đạo hoặc null)} */
function tinhHop(a,b,loai){
 const N=ND_MOI,o=[],ha=L.napAm(a.nam).hanh,hb=L.napAm(b.nam).hanh,q=quanHanh(ha,hb),ca=L.canNam(a.nam),cb=L.canNam(b.nam),za=L.chiNam(a.nam),zb=L.chiNam(b.nam),dc=Math.abs(ca-cb),T=TRONG[loai];
 const m=q==='cung'?'cung':q==='duoc'||q==='cho'?'sinh':'khac';o.push(['menh',{sinh:92,cung:76,khac:46}[m],N.menh[m][0],`${ha} và ${hb}: ${N.menh[m][1]}`]);
 const c=dc===5?'hop':dc===6&&Math.min(ca,cb)<4?'xung':'thuong';o.push(['can',{hop:94,thuong:68,xung:44}[c],N.can[c][0],`${L.CAN[ca]} và ${L.CAN[cb]}. ${N.can[c][1]}`]);
 const z=za===zb?'cung':NGAYTOT.xung(za,zb)?'xung':NGAYTOT.tamhop(za,zb)?'tam':NGAYTOT.luchop(za,zb)?'luc':(za+zb)%12===7?'hai':'thuong';o.push(['chi',{tam:96,luc:93,cung:75,thuong:66,hai:48,xung:38}[z],N.chi[z][0],`Tuổi ${L.CHI[za]} và tuổi ${L.CHI[zb]}. ${N.chi[z][1]}`]);
 if(T.phi){const pa=BATTRACH.cung(a.nam,a.gt),pb=BATTRACH.cung(b.nam,b.gt),k=BATTRACH.sao(pa,HANCU[pb]);o.push(['phi',{'Sinh khí':96,'Diên niên':94,'Thiên y':89,'Phục vị':78,'Họa hại':56,'Lục sát':49,'Ngũ quỷ':43,'Tuyệt mệnh':37}[k],k,`Cung ${pa} và cung ${pb}. ${N.phi[k]}`])}
 if(a.cung!==null&&b.cung!==null){const d=Math.abs(a.cung-b.cung),e=Math.min(d,12-d),[t,x]=ND_HD.cap[e];o.push(['hd',[80,70,87,50,96,56,79][e],t,`${ND_HD.cung[a.cung].ten} và ${ND_HD.cung[b.cung].ten}. ${x}`])}
 const w=o.reduce((s,x)=>s+T[x[0]],0),tong=Math.round(o.reduce((s,x)=>s+x[1]*T[x[0]],0)/w),xep=[...o].sort((x,y)=>y[1]-x[1]);
 return {tong,muc:tong>=82?3:tong>=68?2:tong>=56?1:0,o,manh:xep[0],yeu:xep[xep.length-1]}}
let hopLoai='',hopB=null;
const cungHD=p=>p.d?HOANGDAO.cua(p).c:null;
const tre18=x=>x.d?tuoiThat(L.jd(x.d,x.m,x.y))<18:L.duong(L.bayGio().j).y-x.nam<18;
function veHop(p){
 const nho=conNho(p),ds=Object.keys(ND_MOI.loai).filter(k=>!nho||k==='ban'||k==='gd');if(!ds.includes(hopLoai))hopLoai=nho?'ban':({tre:'tc',trung:'tc',lon:'gd'})[nhomTuoi(p)];
 const chon=tao('div',{class:'khoi',style:'margin-top:8px'},tao('h2',{},'Hai người là gì của nhau?'),chonMot(ds.map(k=>[k,ND_MOI.loai[k][0]]),hopLoai,k=>{hopLoai=k;veLuan()}));
 if(!hopB)return [chon,...formB(p)];
 if(hopLoai==='tc'&&tre18(hopB))return [chon,tao('div',{class:'khoi'},tao('p',{style:'margin:0 0 12px'},`${hopB.goi} chưa đủ 18 tuổi nên không xem tình yêu, vợ chồng. Có thể xem bạn bè hoặc người trong nhà.`),tao('button',{class:'nut phu',onclick:()=>{hopB=null;veLuan();dauTrang()}},'Chọn người khác'))];
 const A={nam:namAm(p),gt:p.gt,cung:cungHD(p)},B={nam:hopB.nam,gt:hopB.gt,cung:cungHD(hopB)},r=tinhHop(A,B,hopLoai),N=ND_MOI,k=N.kqHop[r.muc],ta=p.goi==='Người này'?'Người thứ nhất':p.goi,tb=hopB.goi;
 return [chon,tao('div',{class:'khoi hopkq'},tao('div',{class:'hai2'},tao('div',{},tao('b',{},ta),tao('span',{class:'nhat'},L.CHI[L.chiNam(A.nam)]+(A.cung===null?'':', '+ND_HD.cung[A.cung].ten))),vong(r.tong,112),tao('div',{},tao('b',{},tb),tao('span',{class:'nhat'},L.CHI[L.chiNam(B.nam)]+(B.cung===null?'':', '+ND_HD.cung[B.cung].ten)))),tao('h2',{style:'text-align:center;font-size:22px;margin:8px 0 6px'},k[0]),tao('p',{style:'margin:0'},k[1]),
   tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut',onclick:()=>anhHop(ta,tb,A,B,r)},'Chia sẻ ảnh'),tao('button',{class:'nut phu',onclick:()=>{hopB=null;veLuan();dauTrang()}},'Người khác'))),
  tao('div',{class:'khoi noi'},tao('h2',{},'Hợp nhất ở đâu'),tao('p',{},N.manh[hopLoai][r.manh[0]]),tao('h2',{style:'margin-top:14px'},'Dễ vướng ở đâu'),tao('p',{},N.yeu[hopLoai][r.yeu[0]])),
  tao('div',{class:'khoi'},tao('h2',{},r.o.length+' lớp để nhìn'),r.o.map(([l,d,t,x])=>tao('details',{},tao('summary',{},tao('b',{},N.lop[l]),tao('span',{class:'the '+(d>=82?'tot':d>=66?'vua':d<50?'xau':'')},t)),tao('div',{class:'noi'},tao('p',{},x))))),
  tao('div',{class:'khoi noi'},tao('h2',{},'Hiểu tính từng người'),[[ta,A],[tb,B]].map(([t,x])=>{const h=x.cung===null?null:ND_HD.cung[x.cung],lt=z=>nho?locTre(z):z,q=h&&lt(({tc:h.tc,lam:h.cv})[hopLoai]||ND_HD.them[x.cung][0]);return [tao('h3',{},t),tao('p',{},N.giap[L.chiNam(x.nam)]),h?tao('p',{},`${h.ten}. ${lt(h.manh)} ${lt(h.yeu)}`):null,q?tao('p',{},tao('b',{},({tc:'Khi yêu. ',lam:'Khi làm việc. '})[hopLoai]||'Với người thân, bạn bè. '),q):null,h?tao('p',{},tao('b',{},'Khi căng thẳng. '),lt(ND_HD.them[x.cung][1])):null].filter(Boolean)}).flat()),
  A.cung!==null&&B.cung!==null?tao('div',{class:'khoi noi'},tao('h2',{},'Làm người kia vui'),tao('p',{},N.vui[B.cung]),A.cung!==B.cung?tao('p',{},N.vui[A.cung]):null):null,
  tao('div',{class:'khoi noi'},lietKe('Nên làm cùng nhau',N.cungLam[hopLoai])),ghiChu('Để tham khảo và giải trí. Hợp hay không vẫn do cách hai người đối xử với nhau.')]}
function formB(p){
 const v={ten:'',gt:hopLoai==='tc'?(p.gt==='nam'?'nu':'nam'):'',d:'',m:'',y:''},loi=tao('p',{class:'loi',role:'alert'}),o=(k,t,x)=>{const e=so(t,'',x);e.oninput=()=>{v[k]=e.value.trim();loi.textContent=''};return e},ten=so('Tên hoặc cách gọi','',40);ten.inputMode='text';ten.oninput=()=>v.ten=ten.value;
 const san=[...(p.toi?nguoiNha(p).map(x=>({goi:x.ten,nam:x.nam,gt:x.gt,l:x.id==='bc'||x.id==='ban'?'tc':'gd'})):[]),...(D.khac||[]).filter(k=>k!==p&&k.id!==p.id).map(k=>({...k,goi:k.ten,nam:namAm(k)})),...(!p.toi&&hs()?[{...hs(),goi:hs().ten,nam:namAm(hs())}]:[])];
 return [san.length?tao('div',{class:'khoi'},tao('h2',{},'Chọn nhanh'),tao('div',{class:'chip'},san.map(x=>tao('button',{onclick:()=>{hopB=x;if(x.l&&!(conNho(p)&&x.l==='tc'))hopLoai=x.l;veLuan();dauTrang();giuLui()}},x.goi)))):null,
  tao('div',{class:'khoi'},tao('h2',{},'Người kia'),tao('label',{class:'o1'},tao('span',{},'Tên'),ten),tao('div',{class:'o1',style:'margin-bottom:15px'},tao('span',{style:'display:block;font-weight:600;margin-bottom:5px'},'Giới tính'),chonMot([['nam','Nam'],['nu','Nữ']],v.gt,k=>{v.gt=k;loi.textContent=''},'nhom')),
   tao('div',{style:'margin-bottom:15px'},tao('span',{style:'display:block;font-weight:600;margin-bottom:5px'},'Ngày sinh dương lịch'),tao('div',{class:'ba'},o('d','Ngày',2),o('m','Tháng',2),o('y','Năm',4)),tao('p',{class:'nhat',style:'margin:7px 0 0'},'Chỉ biết năm sinh thì để trống ngày, tháng.')),loi,
   tao('button',{class:'nut',onclick:()=>{const y=nguyen(v.y),nay=L.bayGio().j,goi=v.ten.trim().replace(/\s+/g,' ')||'Người kia';if(!v.gt)return loi.textContent='Chọn giới tính.';if(!(y>=L.NAM_DAU&&y<=L.duong(nay).y))return loi.textContent='Nhập đủ 4 số của năm sinh.';
    if(!v.d&&!v.m)hopB={goi,nam:y,gt:v.gt};else{const d=nguyen(v.d),m=nguyen(v.m);if(!L.hopLe(d,m,y)||L.jd(d,m,y)>nay)return loi.textContent='Ngày sinh chưa đúng, kiểm tra lại.';hopB={goi,d,m,y,gt:v.gt,gio:'',nam:L.am(L.jd(d,m,y)).y}}veLuan();dauTrang();giuLui()}},'Xem hai người'))]}

/* ---- Vận năm ---- */
const SAONAM={nam:['Mộc Đức','La Hầu','Thổ Tú','Thủy Diệu','Thái Bạch','Thái Dương','Vân Hớn','Kế Đô','Thái Âm'],nu:['Thủy Diệu','Kế Đô','Vân Hớn','Mộc Đức','Thái Âm','Thổ Tú','La Hầu','Thái Dương','Thái Bạch']};
const saoNam=(nam,gt,y)=>SAONAM[gt][(y-nam+1)%9];
const quanChi=(a,b)=>a===b?'cung':NGAYTOT.xung(a,b)?'xung':NGAYTOT.tamhop(a,b)?'tam':NGAYTOT.luchop(a,b)?'luc':(a+b)%12===7?'hai':'thuong';
function tinhNam(p,y){
 const s=laSo(p),nam=namAm(p),tuoi=y-nam+1,ct=L.chiNam(nam),nho=conNho(p),j0=L.bayGio().j,sao=tuoi>=10?saoNam(nam,p.gt,y):null,qc=quanChi(ct,L.chiNam(y)),hn=quanHanh(L.napAm(nam).hanh,L.napAm(y).hanh),hd=HOANGDAO.cua(p).c,xk=ND_NGAY.viec.find(v=>v.id===(nho?'nhaphoc':'khaitruong')),dc={tam:9,luc:7,cung:-3,xung:-10,hai:-5,thuong:0};
 const goc=(sao?ND_MOI.saoNam[sao][0]*4:0)+dc[qc]*.6+{duoc:6,cho:-1,cung:4,thang:3,thua:-5}[hn],th=s?tieuHan(s,p.gt,y):null,dCung=c=>{const l=i=>s.o[o12(c+i)];return diemCung(s,l(0))*.5+diemCung(s,l(4))*.25+diemCung(s,l(8))*.25};
 const thang=L.cacThang(y).filter(t=>t.j+t.du>j0).map(t=>{const q=quanChi(ct,(t.m+1)%12),giua=t.j+14,nha=(HOANGDAO.cung(HOANGDAO.troi(giua))-hd+12)%12,c=s?o12(th-(s.thang-1)+s.h+(t.m-1)):null;
  const diem=kep(Math.round(62+goc*.5+dc[q]+[4,1,1,-1,4,1,2,-2,2,4,3,-4][nha]+(s?kep(dCung(c)*8-3,-14,18):0)+(bam(y,t.m,nam)%5-2)),34,95),dep=[];
  for(let j=Math.max(t.j,j0+1);j<t.j+t.du&&L.trong(j);j++){const z=NGAYTOT.cham(j,xk,[{ten:'',nam}]);if(z.muc>=2&&!NGAYTOT.phamLon(z.x).length)dep.push([z.s,j])}dep.sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
  return {...t,q,nha,c,diem,dep:dep.slice(0,3).map(x=>x[1]).sort((a,b)=>a-b)}});
 const tong=kep(Math.round(62+goc+(s?kep(dCung(th)*8-3,-14,18):0)),36,95);
 return {s,nam,tuoi,sao,qc,hn,th,thang,tong,nho,y,tt:NGAYTOT.namTuoi(nam,y).map(x=>x[0])}}
function loiThang(r,t){
 const o=[],N=ND_MOI,lt=x=>r.nho?locTre(x):x,ds=N.thangChi[t.q];o.push(tao('p',{},lt(ds[(t.m+r.y)%ds.length])||'Tháng nên giữ nếp đều đặn.'));
 if(r.s){const lay=i=>saoDoc(r.s,r.s.o[o12(t.c+i)]).ds,cau=(k,i)=>lay(i).slice(0,1).map(([z,sg])=>k==='sk'?ND_LS.sao[z].van.sk:ND_LS.sao[z].van[k][tot_(sg)]).join(' ');
  if(!r.nho||!['Phu Thê','Tử Tức','Tài Bạch'].includes(r.s.o[t.c].ten))o.push(tao('p',{},`Trọng tâm: ${ND_TV.cung[r.s.o[t.c].ten]}.`));if(!r.nho)o.push(tao('p',{},tao('b',{},'Công việc. '),cau('cv',4)),tao('p',{},tao('b',{},'Tiền bạc. '),cau('tt',8)),tao('p',{},tao('b',{},'Tình cảm. '),cau('tc',10)));o.push(tao('p',{},tao('b',{},'Sức khỏe. '),lt(cau('sk',7))||'Ngủ đủ, ăn đúng bữa, chơi ngoài trời mỗi ngày.'))}
 const x=lt(ND_HD.thang[t.nha][1]);if(x)o.push(tao('p',{},x));
 if(t.dep.length)o.push(tao('p',{},tao('b',{},r.nho?'Ngày hợp việc học: ':'Ngày đẹp nhất: '),t.dep.map(j=>{const d=L.duong(j);return `${d.d}/${d.m}`}).join(', ')+' (dương lịch).'));return o}
function veNam(p){
 const y=namVan(),nam=namAm(p);if(y<nam)return [tao('div',{class:'khoi'},'Chưa xem được cho người này.')];
 const r=tinhNam(p,y),N=ND_MOI,ccy=L.cc(L.canNam(y),L.chiNam(y)),na=L.napAm(y),t0=L.cacThang(y),het=t0[t0.length-1],a=L.duong(Math.max(t0[0].j,L.bayGio().j)),b=L.duong(het.j+het.du-1),ng=d=>`${d.d}/${d.m}/${d.y}`,xep=[...r.thang].sort((u,v)=>v.diem-u.diem),tn=t=>`tháng ${L.THANG[t.m]}${t.nhuan?' nhuận':''}`,cao=xep.slice(0,Math.min(3,Math.ceil(xep.length/3))),thap=xep.slice(-Math.min(2,Math.floor(xep.length/3))).filter(t=>!cao.includes(t)),coDoi=p.toi&&['kethon','goa'].includes(p.v.hn),dc={tam:1,luc:1,xung:-1,hai:-1};
 const cot=tao('div',{class:'cot12',role:'img','aria-label':'Mức thuận của từng tháng'},r.thang.map(t=>tao('div',{class:'m'+mucDiem(t.diem)},tao('i',{style:`height:${Math.round((t.diem-25)*1.25)}px`}),tao('span',{},t.nhuan?t.m+'n':String(t.m)))));
 return [tao('div',{class:'khoi cuaban',style:'margin-top:8px'},tao('div',{class:'cbd'},vong(r.tong),tao('div',{},tao('span',{class:'nhat'},`${ng(a)} đến ${ng(b)}`),tao('h2',{},`Năm ${ccy} ${y}`),theDiem(r.tong))),tao('h3',{class:'nh3'},'Nhịp từng tháng (âm lịch)'),cot,
   tao('div',{class:'nt'},cao.length?tao('p',{},tao('b',{},'Thuận nhất: '),cao.sort((u,v)=>u.j-v.j).map(tn).join(', ')+'.'):null,thap.length?tao('p',{},tao('b',{class:'do'},'Nên chậm: '),thap.sort((u,v)=>u.j-v.j).map(tn).join(', ')+'.'):null),tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut',onclick:()=>anhNam(p,r,cao,thap)},'Lưu bản đẹp, chia sẻ'))),
  tao('div',{class:'khoi noi'},tao('h2',{},`${p.goi} và năm ${ccy}`),tao('p',{},`Năm nay tính theo tuổi mụ là ${r.tuoi} tuổi. `.replace('Năm nay','Năm '+ccy),tao('b',{},N.chiNam[r.qc][0]+'. '),r.nho?locTre(N.chiNam[r.qc][1])||'Trong năm có thầy cô, bạn bè giúp.':N.chiNam[r.qc][1]),tao('p',{},`${ccy} là năm ${na.ten}, hành ${na.hanh}. ${N.hanhNam[r.hn]}`),r.sao&&!r.nho?tao('p',{},tao('b',{},`Sao chiếu mệnh ${r.sao}. `),N.saoNam[r.sao][1]):null,r.tt.includes('Tam tai')&&!r.nho?tao('p',{},tao('b',{},'Tam tai. '),'Dân gian xếp ba năm liền là nhóm nên đi chậm. Việc thật lớn như xây nhà thì tính kỹ, còn lại vẫn làm bình thường.'):null,(r.tt.includes('Kim lâu')||r.tt.includes('Hoang ốc'))&&!r.nho?tao('p',{},tao('b',{},'Làm nhà, cưới hỏi. '),`Tuổi này phạm ${r.tt.filter(x=>x!=='Tam tai').join(' và ')} theo tục xem tuổi. Nhiều nhà vẫn làm bằng cách mượn tuổi hoặc chọn năm khác.`):null),
  r.s?(()=>{const x=luanChang(r.s,r.th,r.tuoi,r.tuoi,true,coDoi),g=x.g.filter(e=>!r.nho||e.tagName!=='P'||locTre(e.textContent)===e.textContent);return tao('div',{class:'khoi noi'},tao('h2',{},'Cả năm, từng mặt'),g)})():tao('div',{class:'khoi noi'},tao('h2',{},'Cả năm, từng mặt'),HOANGDAO.chang('moc',HOANGDAO.cua(p).c,Math.max(t0[0].j,L.bayGio().j),2).map(([,,i])=>r.nho?locTre(ND_HD.moc[i]):ND_HD.moc[i]).concat(HOANGDAO.chang('tho',HOANGDAO.cua(p).c,Math.max(t0[0].j,L.bayGio().j),1).map(([,,i])=>r.nho?locTre(ND_HD.tho[i]):ND_HD.tho[i])).filter(Boolean).map(t=>tao('p',{},t)),tao('p',{class:'nhat'},'Có giờ sinh thì phần này đọc được theo lá số, đủ công việc, tiền bạc, tình cảm, sức khỏe.')),
  tao('div',{class:'khoi'},tao('h2',{},'Từng tháng'),tao('p',{class:'nhat',style:'margin:0 0 6px'},'Tháng âm lịch. Bấm để đọc.'),r.thang.map((t,i)=>{const u=L.duong(t.j),v=L.duong(t.j+t.du-1);return tao('details',{open:i===0},tao('summary',{},tao('b',{},T1(tn(t)),tao('span',{class:'nhat',style:'display:block;text-align:left;font-weight:400'},`${u.d}/${u.m} đến ${v.d}/${v.m}/${v.y}`)),theDiem(t.diem)),tao('div',{class:'noi'},loiThang(r,t)))})),
  ghiChu('Để tham khảo và giải trí. Việc lớn hãy dựa vào hoàn cảnh thật và người có chuyên môn.')]}

/* ---- Ảnh để lưu, chia sẻ ---- */
const TENAPP=()=>document.title;
async function veAnh(f,ten,loi){
 try{await Promise.all(['400 60px So','400 40px BV','600 40px BV','800 40px BV'].map(x=>document.fonts.load(x,'Ăắ12')));}catch(e){/* dùng chữ của máy */}
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),W=1080;
 g.fillStyle='#0a6b53';g.fillRect(0,0,W,1350);g.globalAlpha=.1;g.strokeStyle='#fff';g.lineWidth=3;for(let r=140;r<1500;r+=90){g.beginPath();g.arc(W,0,r,0,7);g.stroke()}g.globalAlpha=1;g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(56,176,968,1010,44):g.rect(56,176,968,1010);g.fill();
 const v={g,chu(t,x,y,co,dam,mau,can='left',rong){g.font=`${dam} ${co}px BV,system-ui,sans-serif`;g.fillStyle=mau;g.textAlign=can;g.textBaseline='alphabetic';if(!rong){g.fillText(t,x,y);return y}let d='';for(const w of t.split(' ')){const z=d?d+' '+w:w;if(g.measureText(z).width>rong&&d){g.fillText(d,x,y);y+=co*1.36;d=w}else d=z}g.fillText(d,x,y);return y},
  vua(t,x,y,co,dam,mau,can,rong){g.font=`${dam} ${co}px BV,system-ui,sans-serif`;while(g.measureText(t).width>rong&&co>26){co-=2;g.font=`${dam} ${co}px BV,system-ui,sans-serif`}v.chu(t,x,y,co,dam,mau,can)},
  tron(d,x,y,r){const mau=['#c4231c','#a8770a','#0a6b53','#0a6b53'][mucDiem(d)];g.lineWidth=r*.17;g.strokeStyle='#e3ebe7';g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.strokeStyle=mau;g.lineCap='round';g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*d/100);g.stroke();g.font=`400 ${r*.92}px So,Impact,sans-serif`;g.fillStyle=mau;g.textAlign='center';g.textBaseline='middle';g.fillText(d,x,y+r*.04);g.textBaseline='alphabetic'},
  thanh(d,x,y,w){g.fillStyle='#e3ebe7';g.fillRect(x,y,w,16);g.fillStyle=['#c4231c','#a8770a','#0a6b53','#0a6b53'][mucDiem(d)];g.fillRect(x,y,w*d/100,16)}};
 f(v);v.chu(TENAPP(),540,1268,46,800,'#fff','center');v.chu('Để tham khảo và giải trí',540,1314,28,400,'#cfe5dd','center');
 const u=c.toDataURL('image/png');mo(tao('h1',{},'Ảnh để chia sẻ'),tao('img',{src:u,alt:loi,style:'width:100%;border-radius:12px;display:block'}),tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut',onclick:()=>guiAnh(u,ten,loi)},'Chia sẻ'),tao('button',{class:'nut phu',onclick:()=>luuAnh(u,ten)},'Lưu ảnh')),tao('button',{class:'nut phu',style:'margin-top:9px',onclick:dong},'Đóng'))}
const tepAnh=u=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:'image/png'})};
function luuAnh(u,ten){if(MAY&&MAY.luuAnh){MAY.luuAnh(u.split(',')[1],ten+'.png');return}const a=tao('a',{href:URL.createObjectURL(tepAnh(u)),download:ten+'.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000);bao('Đã lưu ảnh vào mục Tải xuống.')}
async function guiAnh(u,ten,loi){if(MAY&&MAY.chiaSe)return MAY.chiaSe(u.split(',')[1],loi);const f=new File([tepAnh(u)],ten+'.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f],text:loi})}catch(e){if(e.name==='AbortError')return}luuAnh(u,ten)}
window.daLuuAnh=ok=>bao(ok?'Đã lưu vào thư viện ảnh.':'Máy không lưu được ảnh. Thử nút Chia sẻ.');
function anhNgay(p,r){const n=r.x.n;veAnh(v=>{v.chu(`${n.thu}, ${n.d}/${n.m}/${n.y}`,540,112,48,800,'#fff','center');v.vua(p.goi,540,262,58,800,'#13312a','center',860);v.tron(r.tong,540,436,122);v.chu(r.mo,540,636,44,800,'#13312a','center',840);r.ds.slice(0,5).forEach((k,i)=>{const y=766+i*74;v.chu(ND_MOI.mat[k][0],120,y,34,600,'#13312a');v.thanh(r.d[k],470,y-20,400);v.chu(String(r.d[k]),960,y,36,800,'#13312a','right')});if(r.gio!==null)v.chu(`Giờ tốt nhất: ${L.khungGio(r.gio)}`,540,1146,34,600,'#0a6b53','center')},'hom-nay-cua-toi',`Ngày ${n.d}/${n.m} của ${p.goi}: ${r.tong} điểm`)}
function anhHop(ta,tb,A,B,r){veAnh(v=>{const N=ND_MOI;v.chu(N.loai[hopLoai][0],540,112,48,800,'#fff','center');v.vua(ta,290,300,54,800,'#13312a','center',400);v.vua(tb,790,300,54,800,'#13312a','center',400);const p=(x,X)=>{v.vua('Tuổi '+L.CHI[L.chiNam(x.nam)]+(x.cung===null?'':', '+ND_HD.cung[x.cung].ten),X,352,32,400,'#50675f','center',400)};p(A,290);p(B,790);v.tron(r.tong,540,540,136);v.chu(N.kqHop[r.muc][0],540,764,62,800,'#0a6b53','center');let y=v.chu('Hợp nhất: '+N.manh[hopLoai][r.manh[0]],540,846,36,600,'#13312a','center',840);y=v.chu('Nhớ nhau: '+N.yeu[hopLoai][r.yeu[0]],540,y+74,36,400,'#13312a','center',840);if(y<1050)v.chu(N.cungLam[hopLoai][r.tong%4],540,y+78,34,400,'#50675f','center',840)},'hop-nhau',`${ta} và ${tb}: ${r.tong} điểm`)}
function anhNam(p,r,cao,thap){veAnh(v=>{const cc=L.cc(L.canNam(r.y),L.chiNam(r.y)),N=ND_MOI;v.chu(`Vận năm ${cc} ${r.y}`,540,112,52,800,'#fff','center');v.vua(p.goi,330,300,58,800,'#13312a','center',460);v.chu(`${r.tuoi} tuổi mụ`,330,352,34,400,'#50675f','center');v.chu(N.chiNam[r.qc][0],330,410,38,600,'#0a6b53','center');v.tron(r.tong,780,336,110);v.chu('Nhịp từng tháng âm lịch',112,560,34,600,'#13312a');const w=856/r.thang.length;r.thang.forEach((t,i)=>{const h=(t.diem-25)*3.4,x=112+i*w;v.g.fillStyle=['#c4231c','#d9a62e','#5fae97','#0a6b53'][mucDiem(t.diem)];v.g.fillRect(x+5,840-h,w-10,h);v.chu(t.nhuan?t.m+'n':String(t.m),x+w/2,882,30,600,'#50675f','center')});let y=v.chu('Thuận nhất: '+cao.map(t=>'tháng '+L.THANG[t.m]).join(', '),112,956,36,600,'#13312a','left',850);if(thap.length)y=v.chu('Nên chậm: '+thap.map(t=>'tháng '+L.THANG[t.m]).join(', '),112,y+58,36,600,'#c4231c','left',850);v.chu(N.hanhNam[r.hn],112,y+62,32,400,'#50675f','left',850)},'van-nam-'+r.y,`Vận năm ${r.y} của ${p.goi}`)}

/* ---- Thông báo sáng và ô lịch ngoài màn hình ---- */
const nhacLe=j=>{const a=L.am(j),b=L.trong(j+1)?L.am(j+1):null;return a.d===1?'Hôm nay mùng 1.':a.d===15?'Hôm nay Rằm.':b&&b.d===1?'Mai là mùng 1, chiều nay sắm lễ được.':b&&b.d===15?'Mai là Rằm, chiều nay sắm lễ được.':''};
function loiRieng(p,j){const r=ngayCua(p,j),k=[...r.ds].sort((a,b)=>r.d[b]-r.d[a])[0];return {r,k,cau:`${r.tong} điểm. ${r.mo}. ${ND_MOI.mat[k][0]}: ${r.loi[k]} Tránh: ${r.tranh[0].toLowerCase()+r.tranh.slice(1)}.`+(r.gio===null?'':` Giờ tốt nhất ${L.khungGio(r.gio)}.`)}}
function duLieuO(){const p=hs()&&{...hs(),toi:true},j=L.bayGio().j,o={};for(let i=0;i<400&&L.trong(j+i);i++){const n=L.ngay(j+i),x=i<45&&p?ngayCua(p,j+i):null;o[j+i]=[n.thu+(n.m<10?`, tháng ${n.m}`:`, th. ${n.m}`),String(n.d),`${n.am.d}/${n.am.m}${n.am.nhuan?' nhuận':''} âm, ${n.ccNgay}`,x?`${x.tong} điểm. ${x.mo}`:n.le[0]||nhacLe(j+i)||`Trực ${n.truc}`,'Giờ tốt '+(x&&x.gio!==null?L.khungGio(x.gio):n.gio.filter(c=>c>=4&&c<=9).slice(0,2).map(L.khungGio).join(', '))]}return o}
const capO=()=>{if(MAY&&MAY.datO)setTimeout(()=>{try{MAY.datO(JSON.stringify(duLieuO()))}catch(e){/* ô lịch giữ dữ liệu cũ */}},700)};
