'use strict';
/* Mục Cúng lễ: danh sách dịp, đồ cần mua, cách bày, thứ tự, văn khấn điền sẵn, văn khấn tự viết */
const MIEN={b:'Miền Bắc',t:'Miền Trung',n:'Miền Nam'};
const mienT=k=>'miền '+MIEN[k].slice(5);
const mienNay=()=>MIEN[D.mien]?D.mien:'b';
const chonMien=f=>tao('div',{class:'tabs',role:'group','aria-label':'Chọn miền',style:'background:var(--diu);margin:0 0 12px'},Object.keys(MIEN).map(k=>tao('button',{'aria-pressed':String(k===mienNay()),onclick:()=>{D.mien=k;luu();giuCuon(f)}},MIEN[k])));
const cungXem=()=>ND_CUNG.ds.filter(d=>!d.lon||!(hs()&&conNho(hs())));

/* ---- Ngày của từng dịp trong 400 ngày tới ---- */
let nhoDip=null;
function dipToi(){
 const j=L.bayGio().j;if(nhoDip&&nhoDip[0]===j)return nhoDip[1];
 const m={},r=[],co=new Set(),them=(k,n)=>{if(!co.has(k)){co.add(k);r.push([k,n])}};
 for(const d of ND_CUNG.ds)if(d.ngay)(m[d.ngay]=m[d.ngay]||[]).push(d.id);
 const nh=(ma,n)=>(m[ma]||[]).forEach(k=>them(k,n));
 for(let i=0;i<400&&L.trong(j+i);i++){const n=j+i,a=L.am(n);if(a.d===1)nh('m1',n);if(a.d===15)nh('m15',n);if(!a.nhuan)nh(a.d+'-'+a.m,n);
  if(a.m===12&&a.d>=29&&L.trong(n+1)&&L.am(n+1).m===1){nh('tn',n);nh('gt',n)}
  const t=L.ngay(n).tiet;if(t.nay.j===n&&t.nay.ten==='Thanh minh')nh('tm',n)}
 r.sort((a,b)=>a[1]-b[1]);nhoDip=[j,r];return r}

/* ---- Văn khấn: từng câu. r: câu riêng của người dùng; g: các mẩu ghép ---- */
const SONGAY=['','mùng một','mùng hai','mùng ba','mùng bốn','mùng năm','mùng sáu','mùng bảy','mùng tám','mùng chín','mùng mười','mười một','mười hai','mười ba','mười bốn','mười lăm','mười sáu','mười bảy','mười tám','mười chín','hai mươi','hai mươi mốt','hai mươi hai','hai mươi ba','hai mươi bốn','hai mươi lăm','hai mươi sáu','hai mươi bảy','hai mươi tám','hai mươi chín','ba mươi'];
const cauNgay=a=>[`Hôm nay là ngày ${SONGAY[a.d]},`,`tháng ${L.THANG[a.m]}${a.nhuan?' nhuận':''},`,`năm ${L.cc(L.canNam(a.y),L.chiNam(a.y))}.`];
const cauDip=d=>`Nhân ${d.dip}, chúng con sắm sửa hương hoa, lễ vật, thắp nén tâm hương, dâng lên trước án.`;
const cauSao=s=>`Con kính lạy Đức ${ND_CUNG.SAO[s][0]}.`;
const gonChu=t=>String(t||'').replace(/\s+/g,' ').trim();
function baiKhan(d,ai,a,q={},sao=''){
 const C=ND_CUNG.CAU,rieng=d.ai==='rieng',o=[{t:C.nammo},{t:C.lay}],ten=gonChu(q.ten),ho=gonChu(q.ho),cho=gonChu(q.cho);
 if(sao)o.push({t:cauSao(sao)});if(rieng)d.kinh.forEach(t=>o.push({t}));else{if(d.kinh2&&ai==='than')o.push({t:d.kinh2});o.push({t:ai==='to'?C.to:C.than})}
 const khach=(d.them||[]).filter(([k])=>k==='mat');for(const [k,,,c] of khach)if(gonChu(q[k]))o.push({t:c.replace(`{${k}}`,gonChu(q[k])),r:1});
 if(ten)o.push({t:`Tín chủ con là ${ten}${ho?`, thuộc dòng họ ${ho}`:''}${cho?`, ngụ tại ${cho}`:''}.`,r:1},{t:C.cung});else o.push({t:C.chu});
 if(a){const g=cauNgay(a);o.push({t:g.join(' '),g})}o.push({t:cauDip(d)});
 for(const [k,,,c] of d.them||[])if(k!=='mat'&&gonChu(q[k]))o.push({t:c.replace(`{${k}}`,gonChu(q[k])),r:1});
 o.push({t:rieng?C.moi:ai==='to'?C.moito:C.moithan});d.xin.forEach(t=>o.push({t}));o.push({t:C.cuoi},{t:C.nammo});return o}
/* Mọi câu có sẵn giọng: dùng khi tạo giọng trước */
function cauCoDinh(){const s=new Set(Object.values(ND_CUNG.CAU));s.delete(ND_CUNG.CAU.sam);for(const d of ND_CUNG.ds){(d.kinh||[]).concat(d.kinh2||[],d.xin,cauDip(d)).forEach(t=>s.add(t))}Object.keys(ND_CUNG.SAO).forEach(k=>s.add(cauSao(k)));
 for(let i=1;i<=30;i++)s.add(`Hôm nay là ngày ${SONGAY[i]},`);for(let m=1;m<=12;m++)s.add(`tháng ${L.THANG[m]},`).add(`tháng ${L.THANG[m]} nhuận,`);for(let y=1984;y<2044;y++)s.add(`năm ${L.cc(L.canNam(y),L.chiNam(y))}.`);ND_HO.cau().concat(ND_LAM.cau()).forEach(t=>s.add(t));return [...s]}

/* ---- Hình mâm cúng ---- */
const VEMON=(()=>{const c=(x,y,r,m)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${m}"/>`,p=(d,m,s)=>`<path d="${d}" fill="${s?'none':m}"${s?` stroke="${m}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`,dia='<ellipse cx="24" cy="37" rx="19" ry="5" fill="#fff" stroke="#c9a15a"/>',bat=p('M7 25h34c0 9-7 15-17 15S7 34 7 25z','#fff')+p('M7 25h34c0 9-7 15-17 15S7 34 7 25z','#3f78b5',1.6);
 const v={huong:p('M12 26h24l-3 14H15z','#c98a2b')+p('M24 26V7M19 26 16 9M29 26l3-17','#a33','1.6')+c(24,7,1.8,'#ff8a3c')+c(16,9,1.8,'#ff8a3c')+c(32,9,1.8,'#ff8a3c'),nen:p('M20 18h8v20h-8z','#d8433a')+p('M24 6c4 5 3 9 0 11-3-2-4-6 0-11z','#ffb02e')+p('M14 38h20v4H14z','#c98a2b'),hoa:p('M18 27h12l-2 15h-8z','#3f78b5')+p('M24 27V16M24 24l-8-8M24 24l8-8','#2b8452',2)+c(24,12,5,'#e8558a')+c(14,14,4.500,'#ffb02e')+c(34,14,4.500,'#ffb02e'),qua:dia+c(16,28,7,'#e2574c')+c(31,28,7,'#f3a32b')+c(24,20,7,'#7bb14a'),nguqua:p('M8 33c2-14 9-19 30-17-4 12-12 18-30 17z','#f0c437')+dia+c(18,29,6,'#e2574c')+c(29,30,6,'#f08a24')+c(24,19,6,'#7bb14a'),
 co:'<ellipse cx="24" cy="26" rx="21" ry="14" fill="#c04a3a"/><ellipse cx="24" cy="25" rx="18" ry="11" fill="#e8b25a"/>'+c(15,23,5,'#fff')+c(33,23,5,'#fff')+c(24,30,5,'#fff')+c(24,19,4,'#fff')+c(15,23,3,'#7bb14a')+c(33,23,3,'#e2574c')+c(24,30,3,'#f0c437'),ga:dia+p('M9 30c0-9 8-14 17-13 3-6 9-7 11-3l3 2-4 2c1 9-6 15-14 15-7 0-13-1-13-3z','#e9a83a')+c(35,14,1.200,'#4a1f18')+p('M32 10c1-3 4-3 5 0z','#d8433a'),xoi:dia+p('M8 35c1-13 9-19 16-19s15 6 16 19z','#e2663a')+c(18,26,1.300,'#fff')+c(27,23,1.300,'#fff')+c(31,30,1.300,'#fff'),che:bat+'<ellipse cx="24" cy="25" rx="16" ry="4" fill="#d8b23c"/>'+c(20,25,2,'#fff')+c(28,25,2,'#fff'),
 ruou:p('M19 8h7v8c5 3 6 7 6 12v12H13V28c0-5 1-9 6-12z','#8fb8d8')+p('M13 27h19v8H13z','#d8433a')+p('M36 33h8l-2 8h-4z','#8fb8d8'),nuoc:p('M12 16h24l-3 25H15z','#dff0fb')+p('M13 22h22l-2 19H15z','#8cc7ee'),trau:p('M24 8c14 6 17 18 0 32C7 26 10 14 24 8z','#3f9a57')+p('M24 10v28','#e7f5df',1.500)+c(35,35,6,'#7bb14a')+c(35,31,2,'#c98a2b'),vang:p('M8 14h26v22H8z','#f0c437')+p('M13 10h26v22H13z','#f7d871')+c(26,21,6,'#d8433a'),gao:dia+p('M8 35c2-9 7-13 12-13s8 5 9 13z','#fff')+p('M25 35c1-7 5-10 9-10s6 4 7 10z','#d5dbe2'),banh:dia+p('M10 34V22h14v12z','#e2574c')+p('M25 34V18h12v16z','#f3a32b')+p('M10 28h14M25 26h12','#fff',1.500),banhtet:p('M7 14h20v20H7z','#4a8f4f')+p('M17 14v20M7 24h20','#e9d79a',2)+p('M30 12h11v26H30z','#4a8f4f')+p('M30 19h11M30 25h11M30 31h11','#e9d79a',1.800),
 banhtroi:bat+c(17,24,4,'#fff')+c(25,23,4,'#fff')+c(32,25,4,'#fff')+p('M17 21.500h0M25 20.500h0M32 22.500h0','#c98a2b',2),ca:dia+p('M6 27c7-10 20-11 27-2l8-6v15l-8-6c-7 9-20 8-27-1z','#e2663a')+c(13,25,1.500,'#4a1f18'),chao:bat+'<ellipse cx="24" cy="25" rx="16" ry="4" fill="#f6f1e2"/>',mu:p('M12 32c0-14 6-20 12-20s12 6 12 20z','#d8433a')+p('M4 30h40v5H4z','#f0c437')+c(24,20,3,'#f0c437'),sen:p('M24 12c5 6 5 14 0 22-5-8-5-16 0-22z','#f08fb0')+p('M10 20c8 1 13 6 14 14-9 0-14-5-14-14zM38 20c-8 1-13 6-14 14 9 0 14-5 14-14z','#e8558a')+p('M24 34v8','#2b8452',2.500),tamsen:dia+p('M8 33V24h12v9z','#e9a07a')+'<ellipse cx="27" cy="28" rx="5" ry="6.500" fill="#fff" stroke="#d9c9a8"/>'+p('M33 34c-1-8 2-12 8-12-2 3-1 5-2 8s-3 4-6 4z','#ef6a45'),ruounep:bat+'<ellipse cx="24" cy="25" rx="16" ry="4" fill="#7a3a72"/>',heo:dia+p('M7 28c0-8 7-12 16-12s18 4 18 11-7 9-17 9S7 34 7 28z','#c2522e')+c(12,25,1.500,'#4a1f18')+p('M14 17l1-5 5 4z','#c2522e'),
 anh:p('M11 8h26v32H11z','#7a4a24')+p('M15 12h18v24H15z','#f6f1e2')+c(24,21,5,'#b9a58c')+p('M16 36c1-7 4-9 8-9s7 2 8 9z','#b9a58c'),com:bat+p('M10 25c2-9 8-12 14-12s12 3 14 12z','#fff')+'<ellipse cx="24" cy="13" rx="4" ry="5" fill="#f6e3c0" stroke="#c9a15a"/>',denlong:p('M24 5v4M24 37v6','#c98a2b',2)+'<ellipse cx="24" cy="23" rx="13" ry="14" fill="#d8433a"/>'+p('M24 9v28M17 11c-4 8-4 16 0 24M31 11c4 8 4 16 0 24','#f7b955',1.300),sao:p('M14 6h20v36H14z','#f7d871')+p('M24 11l2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8zM19 31h10M19 35h10','#d8433a')};
 v.xoi12=v.xoi;v.che12=v.che;v.nensao=v.nen;return v})();
const mon=(k,ten)=>tao('div',{class:'mon'},HV.dom(`<svg viewBox="0 0 48 48" aria-hidden="true">${VEMON[k]}</svg>`),tao('span',{},ten||ND_CUNG.MON[k]));
const bayMam=(d,sao)=>tao('div',{class:'mam'},tao('p',{class:'nhat'},'Phía trong, xa người khấn'),d.bay.map(h=>tao('div',{class:'hangmon'},h.map(k=>mon(k,k==='nensao'&&sao?`${ND_CUNG.SAO[sao][2]} ngọn nến`:k==='sao'&&sao?`Bài vị giấy ${ND_CUNG.SAO[sao][3]}`:'')))),tao('p',{class:'nhat'},'Phía ngoài, gần người khấn'));

const TIMTHEM=d=>d.sao?' sao giải hạn sao chiếu mệnh cúng sao':'';
/* ---- Danh sách dịp ---- */
let khanMuc='',khanTu='',khanAi='than',khanTim='',khanNgay={},khanSua=null,khanNam=0;
const moKhan=(k,tu='')=>{khanMuc=k;khanTu=tu;khanAi=k&&ND_CUNG.D[k]?.ai==='to'?'to':'than';khanSua=null;NGHE.dung();veKhan();dauTrang();giuLui()};
const khongDau=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
function dsDip(chonD=id=>moKhan(id),cuoi=null){
 const j=L.bayGio().j,toi=dipToi(),ng=Object.fromEntries(toi),xem=cungXem(),hang=d=>tao('button',{class:'muc',onclick:()=>chonD(d.id)},tao('i',{class:'icmon'},HV.dom(`<svg viewBox="0 0 48 48" aria-hidden="true">${VEMON[d.bay.flat().find(k=>!['nen','huong','hoa','qua','nuoc','trau','ruou','gao','vang'].includes(k))||'huong']}</svg>`)),tao('div',{},tao('b',{},d.ten),ng[d.id]?tao('span',{class:'nhat'},`${ngayChu(L.duong(ng[d.id]))}, ${conNgay(ng[d.id]-j)}`):null)),
  gan=toi.map(([k])=>ND_CUNG.D[k]).slice(0,4),kq=tao('div',{}),ve=()=>{const q=khongDau(khanTim.trim());if(q){const q0=khanTim.trim().toLowerCase(),r0=xem.filter(d=>(d.ten+' '+d.dip+TIMTHEM(d)).toLowerCase().includes(q0)),r=r0.length?r0:xem.filter(d=>khongDau(d.ten+' '+d.dip+TIMTHEM(d)).includes(q));kq.replaceChildren(tao('div',{class:'khoi'},r.length?tao('div',{class:'ds'},r.map(hang)):tao('p',{style:'margin:0'},'Chưa có dịp này. Có thể tự viết văn khấn ở dưới.')));return}
   kq.replaceChildren(tao('div',{class:'khoi'},tao('h2',{},'Sắp tới'),tao('div',{class:'ds'},gan.map(hang))),...Object.entries(ND_CUNG.NHOM).map(([k,t])=>{const r=xem.filter(d=>d.nhom===k);return tao('details',{class:'khoi chinh'},tao('summary',{},tao('b',{},t),tao('span',{class:'the'},r.length+' lễ')),tao('div',{class:'ds'},r.map(hang)))}))},
  tim=so('Tìm lễ: cưới, giỗ, giải hạn…',khanTim,40);tim.inputMode='search';tim.oninput=()=>{khanTim=tim.value;ve()};ve();
 return [tao('div',{style:'margin-top:14px'},tim),kq,...(cuoi||[theRieng(),ghiChu('Phong tục mỗi vùng, mỗi nhà một khác. Có gì sắm nấy, cốt ở lòng thành.')])]}
/* ---- Văn khấn tự viết: nằm ngay trong từng lễ và cuối danh sách ---- */
const hangRieng=(ds,tu)=>tao('div',{class:'ds'},ds.map(r=>tao('button',{class:'muc',onclick:()=>moKhan('r-'+r.id,tu)},tao('div',{},tao('b',{},r.ten),tao('span',{class:'nhat'},r.loi.slice(0,46)+(r.loi.length>46?'…':''))))));
const vietKhan=(x,tu)=>{khanSua={id:'',ten:'',loi:'',le:'',...x};khanTu=tu;khanMuc='r-moi';veKhan();dauTrang();giuLui()};
function theRieng(){const r=D.khanrieng||[];return tao('details',{class:'khoi chinh',open:r.length>0&&r.length<4},tao('summary',{},tao('b',{},'Văn khấn tự viết'),tao('span',{class:'the'},r.length+' bài')),r.length?hangRieng(r,''):tao('p',{class:'nhat',style:'margin:0'},'Chưa có bài nào.'),tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>vietKhan({},'')},'Viết bài mới'))}
const luiKhan=(ten,ve='')=>tao('div',{class:'dautrang'},tao('button',{'aria-label':'Quay lại',onclick:()=>moKhan(ve,ve.startsWith('r-')?khanTu:'')},'‹'),tao('h1',{},ten));
/* lùi một nấc trong Hướng dẫn cúng lễ */
const nacKhan=()=>khanSua&&khanSua.id?'r-'+khanSua.id:khanMuc.startsWith('r-')?khanTu:'';

/* Trang viết lời, dùng chung cho Hướng dẫn và Cúng hộ. xong(id): lưu rồi thì làm gì */
function trangViet(s,dau,xong){const ds=D.khanrieng||(D.khanrieng=[]),ten=so('Ví dụ: Cúng nhà thờ họ',s.ten,60),loi=tao('textarea',{class:'vietkhan',rows:12,maxlength:6000,'aria-label':'Lời văn khấn',placeholder:'Viết lời khấn ở đây. Mỗi câu kết thúc bằng dấu chấm.'}),bl=tao('p',{class:'loi',role:'alert'});loi.value=s.loi;ten.inputMode='text';ten.oninput=()=>s.ten=ten.value;loi.oninput=()=>s.loi=loi.value;
 return [dau,tao('div',{class:'khoi'},tao('label',{class:'o1'},tao('span',{},'Tên bài'),ten),tao('label',{class:'o1'},tao('span',{},'Lời khấn'),loi),bl,tao('button',{class:'nut',onclick:()=>{const l=s.loi.trim();if(!/\p{L}/u.test(l))return bl.textContent='Viết lời khấn trước đã.';const x={id:s.id||Date.now().toString(36),ten:gonChu(s.ten)||'Văn khấn riêng',loi:l,le:s.le||''},i=ds.findIndex(z=>z.id===x.id);if(i<0)ds.unshift(x);else ds[i]=x;luu();bao('Đã lưu văn khấn.');xong(x.id)}},'Lưu lại'))]}
const cauRieng=r=>r.loi.split(/\n+/).flatMap(p=>tachCau(p)).map(t=>({t,r:1}));
function trangRieng(){
 const ds=D.khanrieng||(D.khanrieng=[]),r=ds.find(x=>'r-'+x.id===khanMuc);
 if(khanSua)return trangViet(khanSua,luiKhan(khanSua.id?'Sửa văn khấn':'Văn khấn mới',nacKhan()),id=>{khanSua=null;khanMuc='r-'+id;veKhan();dauTrang()});
 if(!r){khanMuc='';return dsDip()}
 return [luiKhan(r.ten,khanTu),tao('div',{class:'khoi'},nutChu('Lời khấn'),veLoiKhan(cauRieng(r)),tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut phu',onclick:()=>{khanSua={...r};veKhan();dauTrang()}},'Sửa'),tao('button',{class:'nut phu xoa',onclick:()=>mo(tao('h1',{},`Xóa "${r.ten}"?`),tao('p',{},'Xóa rồi không lấy lại được.'),tao('button',{class:'nut',onclick:()=>{D.khanrieng=ds.filter(x=>x!==r);luu();dong();moKhan(khanTu)}},'Xóa'),tao('button',{class:'nut phu',onclick:dong},'Giữ lại'))},'Xóa'))),
  tao('button',{class:'nut',style:'margin-top:14px',onclick:()=>nhoCung(r.le||'',r.id)},'Nhờ cúng hộ bằng bài này')]}
function tachCau(p){const o=[];for(let s of p.match(/[^.!?…]+[.!?…]*["”’)]*\s*/g)||[]){s=gonChu(s);if(!/[\p{L}\p{N}]/u.test(s))continue;while(s.length>200){let c=Math.max(s.lastIndexOf(',',190),s.lastIndexOf(';',190));if(c<60)c=s.lastIndexOf(' ',190);if(c<1)c=190;o.push(s.slice(0,c+1).trim());s=s.slice(c+1).trim()}if(s)o.push(s)}return o}
const veLoiKhan=cau=>tao('div',{class:'bai'+(D.chuto?' to_':'')},cau.map((c,i)=>tao('p',{'data-i':i},c.t)));
const nutChu=t=>tao('div',{class:'dau2'},tao('h2',{},t),tao('button',{class:'x',onclick:()=>{D.chuto=!D.chuto;luu();document.querySelectorAll('.bai').forEach(b=>b.classList.toggle('to_',D.chuto));giuCuon(()=>{});document.querySelector('section.co .dau2 .x').textContent=D.chuto?'Chữ vừa':'Chữ to'}},D.chuto?'Chữ vừa':'Chữ to'));

/* ---- Sao giải hạn ---- */
function saoGiaiHan(){const p=hs(),q=D.khan,yn=namVan(),nam=nguyen(q.sn||(p?String(namAm(p)):'')),gt=q.sgt||(p?p.gt:'nam'),y=khanNam||yn,tuoi=y-nam+1,ok=nam>=1900&&tuoi>=10&&tuoi<=120;const sao=ok?saoNam(nam,gt,y):'',j=L.bayGio().j;let ng=0;if(sao)for(let i=0;i<800&&L.trong(j+i);i++){const a=L.am(j+i);if(a.d===ND_CUNG.SAO[sao][1]&&a.y===y){ng=j+i;break}}return {nam,gt,y,tuoi,sao,yn,ng}}
function theSaoHan(){
 const s=saoGiaiHan(),q=D.khan,e=so('Năm sinh âm lịch',isNaN(s.nam)?'':String(s.nam),4),j=L.bayGio().j,S=ND_CUNG.SAO[s.sao];e.onchange=()=>{q.sn=e.value.trim();luu();giuCuon(veKhan)};
 const n=s.ng;
 return tao('div',{class:'khoi'},tao('h2',{},'Sao của từng tuổi'),tao('label',{class:'o1'},tao('span',{},'Năm sinh (âm lịch)'),e),tao('div',{style:'margin-bottom:12px'},chonMot([['nam','Nam'],['nu','Nữ']],s.gt,k=>{q.sgt=k;luu();giuCuon(veKhan)},'nhom')),tao('div',{class:'tabs',style:'background:var(--diu);margin:0 0 12px'},[...new Set([L.am(j).y,s.yn,s.yn+1])].slice(0,2).map(y=>tao('button',{'aria-pressed':String(y===s.y),onclick:()=>{khanNam=y;giuCuon(veKhan)}},`Năm ${ccN(y)}`))),
  S?[tao('div',{class:'bao',style:'margin:0'},tao('b',{},`${s.tuoi} tuổi mụ, sao ${s.sao}. `),ND_MOI.saoNam[s.sao][1]),tao('div',{class:'hai',style:'margin-top:12px'},[['Ngày cúng',`${S[1]} âm hằng tháng`],['Ngày gần nhất',n?ngayChu(L.duong(n)):'Đã hết trong năm này'],['Số nến',`${S[2]} ngọn`],['Bài vị',`Giấy ${S[3]}`],['Quay mặt về',S[4]],['Ghi trên bài vị',S[0]]].flatMap(([a,b])=>[tao('span',{},a),tao('b',{},b)])),['Thái Dương','Thái Âm','Mộc Đức'].includes(s.sao)?tao('p',{class:'nhat',style:'margin:10px 0 0'},'Đây là sao lành, làm lễ đón sao, không làm cũng không sao.'):null,tao('p',{class:'nhat',style:'margin:10px 0 0'},'Số nến, màu giấy có nơi khác đôi chút. Theo chùa hoặc nếp nhà là được.')]:tao('p',{style:'margin:0'},isNaN(s.nam)?'Nhập năm sinh để biết sao.':'Dưới 10 tuổi mụ thì không tính sao.'))}

/* ---- Ai cúng, đứng ngồi, vái lạy ---- */
const DANG={dung:'Đứng, chắp tay',quy:'Quỳ hoặc đứng, chắp tay',ngoi:'Ngồi ghế'};
function theNguoi(d,m){const x=ND_NGUOI.xem(d.id),lay=/lạy/.test(x.tu.join(' ').replace(/không lạy/gi,'').replace(/không cần quỳ lạy|chưa cần quỳ lạy/gi,'')),quy=lay||x.hang.some(h=>h[1]==='quy'),dt=[['chap','Chắp tay','Hai tay úp vào nhau, ngang ngực'],['vai','Vái','Cúi lưng, đưa tay từ trán xuống ngực'],quy&&['quy','Quỳ','Hai gối chạm chiếu, lưng thẳng'],lay&&['lay','Lạy','Quỳ, hai tay và trán chạm chiếu']].filter(Boolean);
 return tao('div',{class:'khoi noi'},tao('h2',{},'Người cúng làm gì'),tao('p',{},tao('b',{},'Ai đứng lễ. '),x.chu),tao('p',{},tao('b',{},'Ai cần có mặt. '),x.co),
  tao('div',{class:'chodung'},tao('p',{class:'banle'},'Bàn lễ'),x.hang.map(([t,k],i)=>tao('div',{class:'hangng'},HV.dom(NGUOIVE.dang(k,i)),tao('div',{},tao('b',{},t),tao('span',{},DANG[k]))))),
  tao('div',{class:'dongtac'},dt.map(([k,t,c])=>tao('div',{},HV.dom(NGUOIVE.ngang(k)),tao('b',{},t),tao('span',{class:'nhat'},c)))),
  tao('ol',{class:'thutu'},x.tu.map(t=>tao('li',{},t))),tao('p',{},tao('b',{},'Ăn mặc. '),x.mac),tao('p',{},tao('b',{},'Nên tránh. '),x.tranh),tao('p',{class:'nhat',style:'margin:0'},ND_NGUOI.mien[m]))}

/* ---- Trang một dịp ---- */
function veKhan(){
 const g=$('#khan');if(muc==='khan')capTren();if(!D.khan)D.khan={ten:'',ho:'',cho:''};
 if(khanMuc.startsWith('r-'))return g.replaceChildren(...trangRieng().flat().filter(Boolean));
 const d=ND_CUNG.D[khanMuc];if(!d){khanMuc='';return g.replaceChildren(...dsDip().flat().filter(Boolean))}
 const j=L.bayGio().j,q=D.khan,m=mienNay(),n0=(dipToi().find(x=>x[0]===d.id)||[])[1],sh=d.sao?saoGiaiHan():null,n=khanNgay[d.id]||n0||(sh&&sh.ng)||j,a=L.am(n),hai=d.ai==='hai',ai=hai?khanAi:d.ai==='to'?'to':'than',sao=sh?sh.sao:'';
 const cua=(D.khanrieng||[]).filter(r=>r.le===d.id),mua=[...d.sam.map(t=>[t,'c']),...d[m].map(t=>[t,m])],khoa=d.id,da=new Set((D.sam||{})[khoa]||[]),dem=tao('span',{class:'the vua'}),veDem=()=>{const k=mua.filter(([t])=>da.has(t)).length;dem.textContent=`${k}/${mua.length}`;dem.className='the '+(k===mua.length?'tot':'vua')};
 const muaDs=tao('div',{class:'mua'},mua.map(([t,v])=>{const i=tao('input',{type:'checkbox',checked:da.has(t),onchange:()=>{i.checked?da.add(t):da.delete(t);D.sam=D.sam||{};if(da.size)D.sam[khoa]=[...da];else delete D.sam[khoa];luu();veDem()}});return tao('label',{},i,tao('span',{},t),v==='c'?null:tao('small',{},MIEN[v]))}));veDem();
 const cauNay=()=>baiKhan(d,ai,a,q,sao),bai=tao('div',{class:'bai'+(D.chuto?' to_':'')}),veB=()=>bai.replaceChildren(...veLoiKhan(cauNay()).childNodes);veB();
 const o=(k,t,ph)=>{const e=so(ph,q[k],120);e.inputMode='text';e.oninput=()=>{q[k]=e.value;luu();veB()};return tao('label',{class:'o1'},tao('span',{},t),e)},dt=L.duong(n),nd=tao('input',{type:'date',value:`${dt.y}-${s2(dt.m)}-${s2(dt.d)}`,'aria-label':'Ngày làm lễ',onchange:()=>{const [y,mm,dd]=nd.value.split('-').map(Number),x=L.hopLe(dd,mm,y)?L.jd(dd,mm,y):0;if(!x||!L.trong(x))return bao('Ngày này ngoài phạm vi của lịch.');khanNgay[d.id]=x;giuCuon(veKhan)}});
 g.replaceChildren(...[luiKhan(d.ten),
  tao('div',{class:'khoi'},tao('div',{class:'dau2',style:'margin:0 0 10px'},tao('div',{},tao('h2',{},`${L.ngay(n).thu}, ${ngayChu(dt)}`),tao('span',{class:'nhat'},`${a.d}/${a.m}${a.nhuan?' nhuận':''} âm lịch`)),n>=j?tao('span',{class:'the '+(n-j<=1?'tot':'vua')},T1(conNgay(n-j))):null),tao('label',{class:'o1',style:'margin:0'},tao('span',{},'Ngày làm lễ'),nd)),
  d.sao?theSaoHan():null,
  tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Cần chuẩn bị'),dem),chonMien(veKhan),muaDs,d.mien&&d.mien[m]?tao('p',{class:'nhat',style:'margin:10px 0 0'},d.mien[m]):null),
  tao('div',{class:'khoi'},tao('h2',{},'Cách bày'),tao('p',{class:'nhat',style:'margin:-4px 0 10px'},d.noi+'.'),bayMam(d,sao)),
  tao('div',{class:'khoi noi'},tao('h2',{},'Giờ và thứ tự'),tao('p',{},d.gio),tao('p',{},tao('b',{},'Giờ hoàng đạo ngày này: '),L.gioTot(n).filter(x=>x>=3&&x<=10).map(x=>`${L.khungGio(x)} (${L.CHI[x]})`).join(', ')+'.'),tao('ol',{class:'thutu'},d.tt.map(t=>tao('li',{},t))),d.kieng?tao('p',{class:'bao'},tao('b',{},'Lưu ý. '),d.kieng):null),
  theNguoi(d,m),
  tao('div',{class:'khoi'},tao('h2',{},'Thông tin gia chủ'),o('ten','Họ và tên người khấn','Nguyễn Văn An'),o('ho','Họ của nhà mình','Nguyễn'),o('cho','Địa chỉ','Số nhà, phường, tỉnh'),(d.them||[]).map(([k,t,ph])=>o(k,t,ph)),tao('p',{class:'nhat',style:'margin:0'},'Điền tới đâu, văn khấn tự thay tới đó. Thông tin chỉ nằm trong máy.')),
  tao('div',{class:'khoi'},nutChu('Văn khấn mẫu'),hai?tao('div',{class:'tabs',style:'background:var(--diu);margin:0 0 12px'},[['than','Thần linh'],['to','Gia tiên']].map(([k,t])=>tao('button',{'aria-pressed':String(k===khanAi),onclick:()=>{khanAi=k;giuCuon(veKhan)}},t))):null,bai,
   tao('h2',{style:'margin-top:18px'},'Bài tự viết cho lễ này'),cua.length?hangRieng(cua,d.id):null,tao('div',{class:'hang',style:'margin-top:12px'},tao('button',{class:'nut phu',onclick:()=>vietKhan({ten:d.ten,loi:cauNay().map(c=>c.t).join('\n'),le:d.id},d.id)},'Sửa từ bài mẫu'),tao('button',{class:'nut phu',onclick:()=>vietKhan({ten:d.ten,le:d.id},d.id)},'Viết bài mới'))),
  tao('div',{class:'khoi noi'},tao('h2',{},'Bận quá, không tự cúng được?'),tao('p',{},'Cúng hộ sẽ sắm lễ, bày bàn, trang trí và đọc văn khấn thay.'),tao('button',{class:'nut',onclick:()=>nhoCung(d.id)},'Nhờ cúng hộ lễ này')),
  ghiChu('Phong tục mỗi vùng, mỗi nhà một khác. Nhà theo đạo khác thì thay câu niệm cho hợp.')].flat().filter(Boolean))}
