'use strict';
/* Cúng hộ: chọn lễ, nơi cúng, sắm lễ và trang trí, bài khấn và giọng đọc, rồi app làm lễ thay */
const CH={b:0,le:'',noi:'nha',ten:'',dem:false,do:new Set(),tt:new Set(),tuSam:false,bai:'hai',baiCho:'',ngay:0,sua:null,pha:''};
const BUOC=['Chọn lễ','Nơi cúng','Sắm lễ','Bài khấn','Làm lễ'];
const NOICHAY=['chua','phat'],dHo=()=>ND_CUNG.D[CH.le],laChay=()=>NOICHAY.includes(CH.noi);
const doHo=()=>new Set(DOLE.sam(dHo(),mienNay(),laChay())),ttHo=()=>new Set(DOLE.trangTri(dHo(),CH.noi,mienNay()));
const ngayHo=()=>CH.ngay||(dipToi().find(x=>x[0]===CH.le)||[])[1]||(dHo().sao&&saoGiaiHan().ng)||L.bayGio().j;
const saoHo=()=>dHo().sao?saoGiaiHan().sao:'';
function chonLe(id){const d=ND_CUNG.D[id];Object.assign(CH,{le:id,noi:ND_HO.hop(id)[0],ten:'',dem:ND_HO.DEM.includes(id),tuSam:false,bai:CH.baiCho?'r-'+CH.baiCho:d.ai==='hai'?'hai':d.ai==='to'?'to':'than',baiCho:'',ngay:0,pha:''});CH.do=doHo();CH.tt=ttHo()}
function nhoCung(id,rid=''){CH.baiCho=rid;CH.sua=null;if(id&&ND_CUNG.D[id]){chonLe(id);CH.b=1}else CH.b=0;sang('cungho')}
const toiBuoc=b=>{thoiLe();CH.b=b;CH.sua=null;veHoLe();dauTrang();giuLui()};
function luiHo(){if(CH.sua){CH.sua=null;veHoLe();dauTrang();return true}if(CH.b>0){toiBuoc(CH.b-1);return true}return false}
/* nơi đổi thì sắm lại cho hợp, trừ khi người dùng đã tự chọn */
function doiNoi(k){CH.noi=k;if(!CH.tuSam)CH.do=doHo();else if(laChay())CH.do=new Set([...CH.do].filter(x=>!DOLE.M[x][3]));if(!CH.tuTri)CH.tt=ttHo()}
const tenNoi=()=>gonChu(CH.ten)||ND_HO.NOI[CH.noi][0];
const canhHo=(o={})=>{const s=saoHo();return HV.dom(CANHLE.ve({noi:CH.noi,dem:CH.dem,do:[...CH.do],tt:[...CH.tt],nen_:s?ND_CUNG.SAO[s][2]:9,nhan:`${dHo().ten}, ${tenNoi()}, ${CH.do.size} món lễ`,...o}))};

/* ---- Lời khấn: thêm câu đọc thay và câu báo nơi bày lễ ---- */
function cauHo(){
 const d=dHo(),q=D.khan,a=L.am(ngayHo()),s=saoHo(),noi=gonChu(CH.ten)?{t:`Lễ xin được bày tại ${gonChu(CH.ten)}.`,r:1}:{t:ND_HO.NOI[CH.noi][1]},thay={t:ND_HO.THAY};
 const r=CH.bai.startsWith('r-')&&(D.khanrieng||[]).find(x=>'r-'+x.id===CH.bai);if(r)return [thay,noi,...cauRieng(r)];
 const chen=c=>{c.splice(2,0,thay);const i=c.findIndex(x=>x.t===cauDip(d));c.splice(i+1,0,noi);return c},ai=d.ai==='to'?'to':CH.bai==='to'?'to':'than';
 return d.ai==='hai'&&CH.bai!=='than'&&CH.bai!=='to'?[...chen(baiKhan(d,'than',a,q,s)),...baiKhan(d,'to',a,q,s)]:chen(baiKhan(d,ai,a,q,s))}

/* ---- Năm bước ---- */
const thanhBuoc=()=>tao('div',{class:'buoc',role:'group','aria-label':`Bước ${CH.b+1} trên 5`},BUOC.map((t,i)=>tao('button',{class:i<CH.b?'daqua':'','aria-current':i===CH.b?'step':null,'aria-label':`Bước ${i+1}: ${t}`,disabled:i>CH.b||i===CH.b,onclick:()=>toiBuoc(i)})));
const dauHo=()=>tao('div',{},tao('div',{class:'dautrang'},CH.b?tao('button',{'aria-label':'Quay lại',onclick:luiHo},'‹'):null,tao('div',{},tao('h1',{},BUOC[CH.b]),CH.b?tao('span',{class:'nhat'},dHo().ten):null)),thanhBuoc());
const nutTiep=(t,f)=>tao('div',{class:'tiep'},tao('button',{class:'nut',onclick:f||(()=>toiBuoc(CH.b+1))},t));

function buocLe(){
 const cu=D.daho||[];return [...dsDip(id=>{chonLe(id);toiBuoc(1)},[cu.length?tao('details',{class:'khoi chinh'},tao('summary',{},tao('b',{},'Đã cúng hộ'),tao('span',{class:'the'},cu.length+' lần')),tao('div',{class:'ds'},cu.map(x=>ND_CUNG.D[x.le]&&tao('button',{class:'muc',onclick:()=>{chonLe(x.le);Object.assign(CH,{noi:ND_HO.NOI[x.noi]?x.noi:CH.noi,ten:x.ten||'',dem:!!x.dem,do:new Set(x.do.filter(k=>DOLE.M[k])),tt:new Set(x.tt.filter(k=>DOLE.TT[k])),tuSam:true,tuTri:true});toiBuoc(2)}},tao('div',{},tao('b',{},ND_CUNG.D[x.le].ten),tao('span',{class:'nhat'},`${ngayChu(L.duong(x.j))}, ${x.ten||ND_HO.NOI[x.noi]?.[0]||''}`)))))):null,
  ghiChu('Cúng hộ làm lễ bằng hình 3D và giọng đọc ngay trong app, để tham khảo và giải trí. Đồ lễ không mất tiền.')])]}

function buocNoi(){
 const hop=ND_HO.hop(CH.le),ds=[...hop,...Object.keys(ND_HO.NOI).filter(k=>!hop.includes(k))],k=so('Ví dụ: Nhà thờ họ Nguyễn',CH.ten,80);k.inputMode='text';k.oninput=()=>CH.ten=k.value;
 return [khoiNguoi(()=>giuCuon(veHoLe),{dang:1,ten:'Người cúng hộ'}),khoiL('Nơi cúng',tao('div',{class:'noids'},ds.map((n,i)=>tao('button',{'aria-pressed':String(n===CH.noi),onclick:()=>{doiNoi(n);giuCuon(veHoLe)}},HV.dom(CANHLE.ve({noi:n,dem:CH.dem,gon:1,do:['huong','nen','hoa','qua'],nhan:ND_HO.NOI[n][0]})),tao('span',{},ND_HO.NOI[n][0]),i<hop.length?tao('small',{},'Hợp lễ này'):null)))),
  tao('div',{class:'khoi'},tao('h2',{},'Trời lúc làm lễ'),chonMot([['ngay','Ban ngày'],['dem','Ban đêm']],CH.dem?'dem':'ngay',v=>{CH.dem=v==='dem';giuCuon(veHoLe)},'nhom')),
  tao('div',{class:'khoi'},tao('label',{class:'o1',style:'margin:0'},tao('span',{},'Tên nơi khác, nếu muốn đọc đúng tên'),k),tao('p',{class:'nhat',style:'margin:8px 0 0'},'Để trống thì đọc theo nơi đã chọn ở trên.')),nutTiep('Tiếp: sắm lễ')]}

function buocSam(){
 const xem=tao('div',{class:'xemle'}),dem=tao('span',{class:'the tot'}),ve=()=>{xem.replaceChildren(canhHo({gon:2}));dem.textContent=CH.do.size+' món'},
  o=(k,ten,hinh,tap,sau)=>{const b=tao('button',{'aria-pressed':String(tap.has(k)),onclick:()=>{tap.has(k)?tap.delete(k):tap.add(k);sau();b.setAttribute('aria-pressed',String(tap.has(k)));ve()}},hinh,tao('span',{},ten));return b},
  nhom=Object.entries(DOLE.NHOM).map(([n,t])=>{const ds=Object.keys(DOLE.M).filter(k=>DOLE.M[k][1]===n&&!(n==='man'&&laChay())&&(k!=='nensao'&&k!=='sao'||dHo().sao));if(!ds.length)return tao('div',{class:'khoi'},tao('b',{},t),tao('p',{class:'nhat',style:'margin:4px 0 0'},'Nơi thờ Phật chỉ dâng đồ chay.'));
   return tao('div',{class:'khoi'},tao('h2',{},t),tao('div',{class:'cho'},ds.map(k=>o(k,DOLE.M[k][0],HV.dom(`<svg viewBox="0 0 48 48" aria-hidden="true">${VEMON[k]}</svg>`),CH.do,()=>{CH.tuSam=true}))))});
 ve();return [xem,tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Lễ đã sắm'),dem),chonMien(()=>{CH.tuSam=CH.tuTri=false;CH.do=doHo();CH.tt=ttHo();veHoLe()}),tao('p',{class:'nhat',style:'margin:0 0 12px'},'App đã sắm sẵn theo lễ và theo miền. Bấm vào món để thêm hoặc bớt.'),tao('div',{class:'hang'},tao('button',{class:'nut phu',onclick:()=>{CH.tuSam=false;CH.do=doHo();giuCuon(veHoLe)}},'Sắm đủ lại'),tao('button',{class:'nut phu',onclick:()=>{CH.tuSam=true;CH.do=new Set(['huong']);giuCuon(veHoLe)}},'Bỏ hết'))),
  ...nhom,tao('div',{class:'khoi'},tao('h2',{},'Trang trí'),tao('div',{class:'chip2'},Object.entries(DOLE.TT).map(([k,t])=>o(k,t,null,CH.tt,()=>{CH.tuTri=true}))),tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>{CH.tuTri=false;CH.tt=ttHo();giuCuon(veHoLe);bao('Đã trang trí lại cho hợp lễ.')}},'Trang trí hộ')),
  nutTiep('Tiếp: bài khấn',()=>CH.do.size?toiBuoc(3):bao('Chọn ít nhất một món lễ.'))]}

function buocBai(){
 const d=dHo(),q=D.khan,r=(D.khanrieng||[]).slice().sort((a,b)=>(b.le===d.id)-(a.le===d.id)),bai=tao('div',{class:'bai'+(D.chuto?' to_':'')}),veB=()=>bai.replaceChildren(...veLoiKhan(cauHo()).childNodes);
 if(CH.bai.startsWith('r-')&&!r.some(x=>'r-'+x.id===CH.bai))CH.bai=d.ai==='hai'?'hai':'than';veB();
 const o=(k,t,ph)=>{const e=so(ph,q[k],120);e.inputMode='text';e.oninput=()=>{q[k]=e.value;luu();veB();NGHE.doi()};return tao('label',{class:'o1'},tao('span',{},t),e)},dt=L.duong(ngayHo()),nd=tao('input',{type:'date',value:`${dt.y}-${s2(dt.m)}-${s2(dt.d)}`,'aria-label':'Ngày làm lễ',onchange:()=>{const [y,mm,dd]=nd.value.split('-').map(Number),x=L.hopLe(dd,mm,y)?L.jd(dd,mm,y):0;if(!x||!L.trong(x))return bao('Ngày này ngoài phạm vi của lịch.');CH.ngay=x;giuCuon(veHoLe)}}),
  mau=d.ai==='hai'?[['hai','Thần linh và gia tiên'],['than','Chỉ thần linh'],['to','Chỉ gia tiên']]:[[d.ai==='to'?'to':'than','Bài mẫu của lễ']];
 return [d.sao?theSaoHan():null,tao('div',{class:'khoi'},tao('h2',{},'Chọn bài khấn'),tao('div',{class:'chonbai',role:'radiogroup','aria-label':'Chọn bài khấn'},[...mau,...r.map(x=>['r-'+x.id,x.ten])].map(([k,t])=>tao('button',{role:'radio','aria-checked':String(k===CH.bai),onclick:()=>{CH.bai=k;giuCuon(veHoLe)}},tao('b',{},t),k.startsWith('r-')?tao('span',{class:'nhat'},'Tự viết'):null))),tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>{NGHE.dung();CH.sua={id:'',ten:d.ten,loi:'',le:d.id};veHoLe();dauTrang();giuLui()}},'Tự viết bài khác')),
  tao('div',{class:'khoi'},nutChu('Lời sẽ đọc'),bai),
  tao('div',{class:'khoi'},tao('h2',{},'Lễ cho ai'),o('ten','Họ và tên gia chủ','Nguyễn Văn An'),o('ho','Họ của nhà mình','Nguyễn'),o('cho','Địa chỉ','Số nhà, phường, tỉnh'),(d.them||[]).map(([k,t,ph])=>o(k,t,ph)),tao('label',{class:'o1'},tao('span',{},'Ngày làm lễ'),nd),tao('p',{class:'nhat',style:'margin:0'},'Để trống thì đọc bài mẫu. Thông tin chỉ nằm trong máy.')),
  NGHE.khung(cauHo,bai),nutTiep('Tiếp: làm lễ')]}

/* ---- Làm lễ ---- */
let henLe=0;
function thoiLe(){clearTimeout(henLe);henLe=0;QUAY.huy();NGHE.dung();TDONG.dung();CH.pha=''}
const coVang=()=>['vang','thoivang','quanao','ngua','nhagiay','mu'].some(k=>CH.do.has(k))&&!laChay();
const LOIPHA={'':'Lễ đã bày xong, chờ thắp hương.',bay:'Đang bày lễ lên bàn…',thap:'Đang thắp đèn, thắp hương…',vai:'Nâng tay, cúi đầu, vái ba vái…',doc:'Đang đọc văn khấn',ta:'Khấn xong, vái tạ ba vái…',hoa:'Đang hóa vàng…',xong:'Lễ đã xong.'};
function buocLam(){
 const d=dHo(),cau=cauHo(),n=(ND_NGUOI.xem(d.id).hang[0]||[])[1]||'dung',quy=(D.dangle||n)==='quy',canh=tao('div',{class:'lecanh','data-pha':CH.pha},canhHo({nguoi:n,dot:coVang()})),loi=tao('p',{class:'loile','aria-live':'polite'},LOIPHA['']),duoi=tao('div',{}),nghe=NGHE.khung(cauHo,null,{gon:true,khi:(e,s)=>{if(CH.pha!=='doc')return;if(e==='cau')loi.textContent=cau[s]?cau[s].t:'';if(e==='xong')sangPha('ta')}});
 let video=null,laHo=null;
 const tiep={bay:['thap',1800],thap:['vai',2600],vai:['doc',quy?7600:4400],ta:[coVang()?'hoa':'xong',quy?7600:4400],hoa:['xong',5200]};
 function sangPha(p){clearTimeout(henLe);CH.pha=p;if(!canh.isConnected)return;canh.dataset.pha=p;TCANH.pha('cungho',p,CH);if(p==='xong')TCANH.xong();loi.textContent=LOIPHA[p];if(p==='xong')video=QUAY.dung([`${d.ten} đã xong`,gonChu(D.khan.ten)?'Gia chủ: '+gonChu(D.khan.ten):'Cầu cho cả nhà bình an']);veDuoi();
  if(p==='doc'){if(NGHE.docDuoc())NGHE.bat();else chayChu(0)}else if(tiep[p])henLe=setTimeout(()=>sangPha(tiep[p][0]),tiep[p][1]);
  if(p==='xong'){D.daho=[{le:d.id,noi:CH.noi,ten:gonChu(CH.ten),dem:CH.dem?1:0,do:[...CH.do],tt:[...CH.tt],j:L.bayGio().j},...(D.daho||[])].slice(0,20);luu();laHo=themLa('cungho')}}
 const chayChu=k=>{if(CH.pha!=='doc'||!canh.isConnected||NGHE.dangDoc())return;if(k>=cau.length)return sangPha('ta');loi.textContent=cau[k].t;henLe=setTimeout(()=>chayChu(k+1),Math.max(1700,cau[k].t.length*62))};
 const anh=()=>moAnh({le:1,ten:d.ten,noi:tenNoi(),gc:gonChu(D.khan.ten),j:ngayHo(),canh:CANHLE.ve({noi:CH.noi,dem:CH.dem,do:[...CH.do],tt:[...CH.tt],nen_:saoHo()?ND_CUNG.SAO[saoHo()][2]:9,nguoi:n})},'cung-ho-'+tepTen(d.ten),`Bàn lễ ${d.ten}`);
 function veDuoi(){const p=CH.pha,o=[];nghe.hidden=p!=='doc';
  if(!p)o.push(tao('button',{class:'nut',onclick:()=>{QUAY.bat({ten:d.ten,canh,lay:()=>loi.textContent});NGHE.mo();TCANH.vao('cungho');dauTrang();sangPha('bay')}},'Bắt đầu làm lễ'),tao('button',{class:'nut phu',style:'margin-top:9px',onclick:anh},'Lưu ảnh bàn lễ'));
  else if(p==='doc')o.push(tao('div',{class:'hang',style:'margin-top:12px'},tao('button',{class:'nut phu',onclick:()=>{thoiLe();veHoLe()}},'Dừng lễ'),tao('button',{class:'nut phu',onclick:()=>{CH.pha='';NGHE.dung();sangPha('ta')}},'Bỏ qua, vái tạ')));
  else if(p==='xong')o.push(tao('div',{class:'khoi noi'},tao('h2',{},'Đã cúng hộ xong'),tao('p',{style:'margin:0'},`${d.ten}, ${tenNoi()}.`+(gonChu(D.khan.ten)?` Gia chủ: ${gonChu(D.khan.ten)}.`:'')+' Cầu cho cả nhà bình an.')),laHo?theLa('cungho',laHo):'',tao('div',{style:'margin-top:14px'},cumChia({anh,video,ten:'cung-ho-'+tepTen(d.ten),loi:`Cúng ${d.ten} #LichCatDuyen`,link:()=>taoLink('l',{v:'cungho',le:CH.le,noi:CH.noi,ten:gonChu(D.khan.ten),dem:CH.dem?1:0,do:[...CH.do],tt:[...CH.tt],t:cau.map(x=>x.t).join(' ').slice(0,500)})})),tao('div',{class:'hang',style:'margin-top:9px'},tao('button',{class:'nut phu',onclick:()=>{thoiLe();veHoLe();dauTrang()}},'Làm lại lễ này'),tao('button',{class:'nut phu',onclick:()=>toiBuoc(0)},'Cúng lễ khác')));
  duoi.replaceChildren(...o)}
 veDuoi();TCANH.nap('cungho');return [tao('div',{class:'hangloa'},TDONG.nut()),canh,loi,nghe,duoi]}

function veHoLe(){
 const g=$('#cungho');if(muc==='cungho')capTren();if(!D.khan)D.khan={ten:'',ho:'',cho:''};if(CH.b&&!dHo())CH.b=0;if(!coMang())return g.replaceChildren(thieuMang());
 if(CH.sua)return g.replaceChildren(...trangViet(CH.sua,tao('div',{class:'dautrang'},tao('button',{'aria-label':'Quay lại',onclick:luiHo},'‹'),tao('h1',{},'Văn khấn mới')),id=>{CH.sua=null;CH.bai='r-'+id;veHoLe();dauTrang()}));
 g.replaceChildren(...[dauHo(),...[buocLe,buocNoi,buocSam,buocBai,buocLam][CH.b]()].flat().filter(Boolean))}

/* ---- Ảnh lưu lại ---- */
async function veAnhLe(o,vuong){
 try{await Promise.all(['400 40px BV','600 40px BV','800 40px BV'].map(x=>document.fonts.load(x,'Ăắ12')))}catch(e){/* dùng chữ của máy */}
 const W=1080,H=vuong?1080:1920,S=vuong?756:1380,M=MAUANH(),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle=M.nen;g.fillRect(0,0,W,H);
 const canh_=await A3.nhung(o.canh);await new Promise(ok=>{const i=new Image();i.onload=()=>{g.drawImage(i,0,0,W,S);ok()};i.onerror=()=>ok();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(canh_.replace(/^<svg [^>]*>/,`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${S}" viewBox="${vuong?o.cat||'0 84 360 252':'0 0 360 460'}">`))});
 g.fillStyle=M.vien;g.fillRect(0,S,W,8);g.textAlign='center';const chu=(t,y,co,dam,m)=>{g.font=`${dam} ${co}px BV,system-ui,sans-serif`;while(g.measureText(t).width>W-110&&co>24){co-=2;g.font=`${dam} ${co}px BV,system-ui,sans-serif`}g.fillStyle=m;g.fillText(t,W/2,y)},k=vuong?.72:1,dt=L.duong(o.j),a=L.am(o.j);
 chu(o.ten,S+118*k,76*k,800,M.nhan);chu(o.noi,S+190*k,46*k,600,M.chu);chu(`${ngayChu(dt)}, ${a.d}/${a.m}${a.nhuan?' nhuận':''} âm lịch`,S+252*k,40*k,400,M.chu);if(o.gc)chu((o.chuc?'Chủ cây: ':'Gia chủ: ')+o.gc,S+314*k,42*k,600,M.chu);if(o.chuc&&!vuong)o.chuc.forEach((t,i)=>chu(t,S+360+40*i,32,600,M.nhan));
 chu(TENAPP(),H-(vuong?26:86),(vuong?34:54),800,M.nhan);if(!vuong)chu('Để tham khảo và giải trí',H-40,28,400,M.nhat);return c.toDataURL('image/png')}
