'use strict';
/* Nút ba gạch góc trên bên trái và bảng danh mục. Thêm mục mới: thêm một dòng vào MENU, một màn vào index.html, một hàm vẽ vào sang() */
const N_=s=>`<svg class="net" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`,LICH_='<path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/>';
const MENU=[['Lịch',[['nay','Hôm nay','nay'],['thang','Lịch tháng','thang'],['doi','Đổi âm dương','doi'],['le','Ngày lễ','le'],['ngay','Chọn ngày tốt','ngay'],['hopthu','Hộp thư','thu']]],
 ['Cúng lễ & Làm hộ',[['khan','Hướng dẫn cúng lễ','khan','Cúng lễ'],['cungho','Cúng hộ','cungho'],['lechua','Đi lễ chùa hộ','chua'],['phongsinh','Phóng sinh hộ','phongsinh'],['thaden','Thả đèn hộ','thaden'],['gomo','Gõ mõ, tụng kinh hộ','gomo','Gõ mõ hộ'],['samhoi','Sám hối hộ','samhoi','Sám hối hộ'],['cay','Cây phúc','cay']]],
 /* xếp theo thứ tự ngày Tết: 23 tháng Chạp tới ra giêng */
 ['Làm hộ đầu xuân',[['donnha','Dọn nhà hộ','donnha'],['tientao','Tiễn ông Táo hộ','tientao'],['giaothua','Đón giao thừa hộ','giaothua'],['xongnha','Xông nhà hộ','xongnha'],['mungtuoi','Mừng tuổi hộ','mungtuoi'],['trahoi','Trả lời họ hàng hộ','trahoi','Trả lời hộ'],['xinque','Xin quẻ hộ','xinque'],['xinchu','Xin chữ ông đồ hộ','xinchu','Xin chữ hộ'],['khaibut','Khai bút đầu năm','khaibut']]],
 ['Làm hộ cho vui',[['doino','Đòi nợ hộ','doino'],['xagian','Xả giận hộ','xagian'],['doiho','Dỗi hộ','doiho'],['doho','Dỗ hộ','doho'],['totinh','Tỏ tình hộ','totinh'],['thido','Cầu thi đỗ hộ','thido'],['xinnghi','Xin nghỉ hộ','xinnghi'],['khocho','Khóc hộ','khocho']]],
 ['Tu Hành',[['tuphat','Tu Phật','tuphat'],['tutien','Tu Tiên','tutien'],['tudao','Tu Đạo','tudao'],['tuvo','Tu Võ','tuvo'],['tutam','Tu Tâm','tutam'],['tuthan','Tu Thần','tuthan']]],
 ['Luận giải, phong thủy',[['tv','Tử vi','tv'],['hd','Cung hoàng đạo','hd'],['hop','Hợp nhau','hop'],['nam','Vận năm','nam'],['bai','Lá bài hôm nay','bai'],['luanque','Luận quẻ','luanque'],['ban','Hướng nhà cửa','nha'],['mo','Hướng mộ','mo'],['laban','La bàn','laban']]],
 ['Của tôi',[['ho','Hồ sơ','ho'],['caidat','Cài đặt','caidat']]]];
const MUCM=Object.fromEntries(MENU.flatMap(x=>x[1]).map(x=>[x[0],x]));
/* màn đang mở ứng với ô nào */
const oNay=()=>muc==='lam'?lamV:muc==='tu'?'tu'+tuP:muc==='luan'?lgMuc:muc==='ban'?(ptLoai==='mo'?'mo':'ban'):muc;
let tenRieng='';
function capTren(){const k=oNay();$('#tenmuc').textContent=muc==='xem'?TENAPP():(muc==='ho'&&tenRieng)||MUCM[k][3]||MUCM[k][1]+(k==='nam'?' '+namVan():'');$('#venay').hidden=muc==='nay'&&J===L.bayGio().j;if(moM)veBang()}
/* Mỗi mục là một màn riêng */
function vaoMuc(k){if(k==='hailoc')k='xinque';if(!MUCM[k]&&k!=='nay')return;dongMenu();NGHE.dung();const toi=()=>hs()?{p:{...hs(),toi:true}}:{};
 if(k==='nay')J=L.bayGio().j;else if(k==='thang')TH=L.duong(J);else if(k==='ngay')AI.ngay=toi();
 else if(k==='khan'){khanMuc='';khanSua=null;khanTim='';return sang('khan')}else if(LA_[k])return vaoLam(k);else if(TU_[k])return vaoTu(k);else if(k==='luanque'){queMo='';return sang('luanque')}else if(k==='hopthu'){thuMo='';return sang('hopthu')}else if(k==='cungho'){CH.b=0;CH.sua=null;return sang('cungho')}
 else if(MUCLUAN.some(m=>m[0]===k)){hopB=null;lgY=0;lgT=0;return vaoLuan(k)}
 else if(k==='ban'||k==='mo'){AI.ban=toi();ptO='';if(k==='mo')ptLoai='mo';else if(ptLoai==='mo')ptLoai='nha';return sang('ban')}
 sang(k)}
let moM=false;
function veBang(){const k=oNay();$('#bang').replaceChildren(tao('div',{class:'nhaynhom'},MENU.map(([t],i)=>tao('button',{onclick:()=>{const b=$('#bang');b.scrollTo({top:b.children[i+1].offsetTop-54,behavior:'smooth'})}},t.replace(', phong thủy','').replace('Cúng lễ & Làm hộ','Cúng lễ, làm hộ')))),...MENU.map(([t,ds])=>tao('div',{role:'group','aria-label':t},tao('h2',{},t),tao('div',{class:'luoim'},ds.map(([id,ten,h])=>tao('button',{'data-t':id,'aria-current':id===k?'page':null,onclick:()=>vaoMuc(id)},tao('i',{},h.startsWith('<')?HV.dom(h):tranh(h,44)),tao('span',{},id==='nam'?ten+' '+namVan():ten),id==='hopthu'&&thuMoi()?tao('em',{class:'sothu'},String(thuMoi())):null))))))}
function moMenu(){if(moM)return dongMenu();moM=true;veBang();$('#nenbang').hidden=$('#bang').hidden=false;$('#bang').scrollTop=0;$('#nutmenu').setAttribute('aria-expanded','true');$('#nutmenu').setAttribute('aria-label','Đóng danh mục');giuLui()}
function dongMenu(){if(!moM)return;moM=false;$('#nenbang').hidden=$('#bang').hidden=true;$('#nutmenu').setAttribute('aria-expanded','false');$('#nutmenu').setAttribute('aria-label','Mở danh mục')}
function khoiMenu(){$('#nutmenu').onclick=moMenu;$('#nenbang').onclick=dongMenu;$('#venay').onclick=()=>vaoMuc('nay');
 /* vuốt từ mép trái cũng mở được danh mục */
let x=99,y=0;addEventListener('touchstart',e=>{const t=e.touches[0];x=e.touches.length===1?t.clientX:99;y=t.clientY},{passive:true});addEventListener('touchend',e=>{const t=e.changedTouches[0];if(x<=24&&t.clientX-x>60&&Math.abs(t.clientY-y)<60&&!moM&&!$('#hop').open)moMenu();x=99},{passive:true})}

/* ---- Ngày lễ trong năm ---- */
let leNam=0;
function veLe(){
 const h=L.bayGio().j,ht=L.duong(h).y,y=leNam||(leNam=ht),a=L.jd(1,1,y),b=L.jd(31,12,y),ds=[];for(let j=a;j<=b;j++){const t=L.le(j);if(t.length)ds.push([j,t])}
 const hang=([j,t],dem)=>{const n=L.ngay(j);return tao('button',{class:'muc'+(j<h?' qua':''),onclick:()=>{J=j;sang('nay')}},tao('div',{class:'lichnho'+(n.w===0||n.nghi?' do':'')},tao('b',{},String(n.d)),tao('span',{},'Th '+n.m)),tao('div',{},tao('b',{},t.join(', ')),tao('span',{class:'nhat'},`${n.thu}, ${n.am.d}/${n.am.m}${n.am.nhuan?' nhuận':''} âm`+(dem?`, ${conNgay(j-h)}`:''))))},
  doiN=k=>{const z=y+k;if(z<L.NAM_DAU||z>L.NAM_CUOI)return bao(`Lịch có từ năm ${L.NAM_DAU} đến ${L.NAM_CUOI}.`);leNam=z;veLe()},toi=ds.filter(x=>x[0]>=h).slice(0,3),cacThang=v=>Array.from({length:12},(_,i)=>{const r=v.filter(x=>L.duong(x[0]).m===i+1);return r.length?tao('div',{class:'khoi'},tao('h2',{},'Tháng '+(i+1)),tao('div',{class:'ds'},r.map(x=>hang(x)))):null});
 $('#dsle').replaceChildren(...[tao('div',{class:'khoi'},tao('div',{class:'dauthang',style:'margin:0'},tao('button',{'aria-label':'Năm trước',onclick:()=>doiN(-1)},'‹'),tao('div',{class:'chon',style:'text-align:center'},'Năm '+y,tao('small',{},ccN(y))),tao('button',{'aria-label':'Năm sau',onclick:()=>doiN(1)},'›'))),
  y===ht&&ds.filter(x=>x[0]>=h).length>3?tao('div',{class:'khoi'},tao('h2',{},'Sắp tới'),tao('div',{class:'ds'},toi.map(x=>hang(x,true)))):null,
  ...cacThang(ds.filter(x=>x[0]>=h||y!==ht)),y===ht&&ds.some(x=>x[0]<h)?tao('details',{class:'khoi chinh'},tao('summary',{},tao('b',{},'Đã qua trong năm')),tao('div',{class:'ds'},ds.filter(x=>x[0]<h).map(x=>hang(x)))):null].filter(Boolean))}
