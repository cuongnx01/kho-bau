'use strict';
/* Nút ba gạch góc trên bên trái và bảng danh mục. Thêm mục mới: thêm một dòng vào MENU, một màn vào index.html, một hàm vẽ vào sang() */
const N_=s=>`<svg class="net" viewBox="0 0 24 24" aria-hidden="true">${s}</svg>`,LICH_='<path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"/>';
const MENU=[['Lịch',[['nay','Hôm nay',N_(LICH_+'<circle cx="12" cy="15" r="1.700"/>')],['thang','Lịch tháng',N_(LICH_+'<path d="M8 13.500h2M14 13.500h2M8 17h2M14 17h2"/>')],['doi','Đổi âm dương',N_('<path d="M4 9h15l-4-4M20 15H5l4 4"/>')],['le','Ngày lễ',N_('<path d="M6 21V4M6 5c5-3 7 3 12 0v9c-5 3-7-3-12 0"/>')],['ngay','Chọn ngày tốt','ngay']]],
 ['Cúng lễ',[['khan','Hướng dẫn cúng lễ','khan','Cúng lễ'],['cungho','Cúng hộ',N_('<path d="M3 9h18M5 9v11M19 9v11M9 9V6M15 9V6M12 9V4"/><path d="M8.500 14.500c1.500-2 3.500 0 3.500 1 0-1 2-3 3.500-1s-1.500 4-3.500 5c-2-1-5-3-3.500-5z"/>')]]],
 ['Làm hộ',[['samhoi','Sám hối hộ',N_('<circle cx="9" cy="5" r="2.500"/><path d="M9 8c-3 2-3 5-3 8h8l3 3M10 10l4 3 3-2M4 21h16"/>'),'Sám hối hộ'],['phongsinh','Phóng sinh hộ',N_('<path d="M3 12c4-6 10-6 14 0-4 6-10 6-14 0zM17 12l4-4v8z"/><circle cx="7.500" cy="11" r=".8"/>')],['lechua','Đi lễ chùa hộ',N_('<path d="M3 10c4-1 7-3 9-6 2 3 5 5 9 6M6 10v10M18 10v10M3 20h18M10 20v-6h4v6"/>')],['thaden','Thả đèn hộ',N_('<path d="M6 17C3 8 6 3 12 3s9 5 6 14zM6 17h12M12 12c1.500 2 1.200 3.500 0 5-1.200-1.500-1.500-3 0-5z"/>')],['gomo','Gõ mõ, tụng kinh hộ',N_('<path d="M3 14c0-5 3-7 7-7s7 2 7 7-3 6-7 6-7-1-7-6zM4 15c4 2 8 2 12 0M14 8l6-5"/><circle cx="21" cy="3" r="1"/>'),'Gõ mõ hộ'],['cay','Cây phúc',N_('<path d="M12 21v-9M12 15l-4-3M12 13l4-3M12 3c5 0 8 3 7 7 1 3-2 5-5 4-1 1-3 1-4 0-3 1-6-1-5-4-1-4 2-7 7-7z"/>')],['hopthu','Hộp thư',N_('<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>')]]],
 ['Luận giải',[['tv','Tử vi','tv'],['hd','Cung hoàng đạo','hd'],['hop','Hợp nhau','hop'],['nam','Vận năm','nam'],['bai','Lá bài hôm nay','bai']]],
 ['Phong thủy',[['ban','Hướng nhà cửa','nha'],['mo','Hướng mộ','mo'],['laban','La bàn',N_('<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>')]]],
 ['Của tôi',[['ho','Hồ sơ','ho'],['caidat','Cài đặt',N_('<path d="M4 7h8M17 7h3M4 17h3M12 17h8"/><circle cx="14.500" cy="7" r="2.500"/><circle cx="9.500" cy="17" r="2.500"/>')]]]];
const MUCM=Object.fromEntries(MENU.flatMap(x=>x[1]).map(x=>[x[0],x]));
/* màn đang mở ứng với ô nào */
const oNay=()=>muc==='lam'?lamV:muc==='luan'?lgMuc:muc==='ban'?(ptLoai==='mo'?'mo':'ban'):muc;
let tenRieng='';
function capTren(){const k=oNay();$('#tenmuc').textContent=(muc==='ho'&&tenRieng)||MUCM[k][3]||MUCM[k][1]+(k==='nam'?' '+namVan():'');$('#venay').hidden=muc==='nay'&&J===L.bayGio().j;if(moM)veBang()}
/* Mỗi mục là một màn riêng */
function vaoMuc(k){dongMenu();NGHE.dung();const toi=()=>hs()?{p:{...hs(),toi:true}}:{};
 if(k==='nay')J=L.bayGio().j;else if(k==='thang')TH=L.duong(J);else if(k==='ngay')AI.ngay=toi();
 else if(k==='khan'){khanMuc='';khanSua=null;khanTim='';return sang('khan')}else if(LA_[k])return vaoLam(k);else if(k==='hopthu'){thuMo='';return sang('hopthu')}else if(k==='cungho'){CH.b=0;CH.sua=null;return sang('cungho')}
 else if(MUCLUAN.some(m=>m[0]===k)){hopB=null;lgY=0;lgT=0;return vaoLuan(k)}
 else if(k==='ban'||k==='mo'){AI.ban=toi();ptO='';if(k==='mo')ptLoai='mo';else if(ptLoai==='mo')ptLoai='nha';return sang('ban')}
 sang(k)}
let moM=false;
function veBang(){const k=oNay();$('#bang').replaceChildren(...MENU.map(([t,ds])=>tao('div',{role:'group','aria-label':t},tao('h2',{},t),tao('div',{class:'luoim'},ds.map(([id,ten,h])=>tao('button',{'data-t':id,'aria-current':id===k?'page':null,onclick:()=>vaoMuc(id)},tao('i',{},h.startsWith('<')?HV.dom(h):tranh(h,44)),tao('span',{},id==='nam'?ten+' '+namVan():ten),id==='hopthu'&&thuMoi()?tao('em',{class:'sothu'},String(thuMoi())):null))))))}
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
