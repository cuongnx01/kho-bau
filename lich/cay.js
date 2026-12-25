'use strict';
/* Cây phúc: mỗi việc lành một lá lộc. Tưới mỗi ngày một lần; 3 ngày không tưới thì héo, 7 ngày thì gãy, mất hết lá */
const homNay=()=>L.bayGio().j;
const TENLA={samhoi:'Sám hối',phongsinh:'Phóng sinh',chua:'Đi lễ chùa',thaden:'Thả đèn',gomo:'Gõ mõ'};
function cay(){const j=homNay();if(!D.cay){D.cay={tu:j,tuoi:j,la:[],lan:1,cho:[]};luu()}const c=D.cay;if(!c.chet&&j-c.tuoi>=7){c.chet=c.tuoi+7;c.mat=c.la.length;c.la=[];luu()}return c}
const tinhCay=(c=cay())=>c.chet?'chet':homNay()-c.tuoi>=3?'heo':'tuoi';
/* thêm lá; cây đã chết thì giữ lá lại tới khi trồng cây mới */
function themLa(v){const c=cay();if(c.chet){c.cho.push(v);luu();return false}c.la.push(v);luu();datTin();return true}
const daTuoi=(c=cay())=>c.tuoi>=homNay();
function tuoiCay(){const c=cay();if(c.chet||daTuoi(c))return;const g=$('#caynay');c.tuoi=homNay();c.ngay=(c.ngay||1)+1;luu();datTin();if(g){g.classList.add('dangtuoi');setTimeout(()=>{if(muc==='cay')giuCuon(veCay)},2600)}bao('Đã tưới cây hôm nay ✓')}
const dauCay=b=>LAMVE.BAC[b+1];
function veCay(){
 const c=cay(),tt=tinhCay(c),n=c.la.length,b=LAMVE.bacCay(n),kho=homNay()-c.tuoi,toi=laToi(),hinh=tao('div',{class:'lecanh',id:'caynay','data-pha':'xong'},HV.dom(LAMVE.cayPhuc(c.la,tt,{dem:toi}))),dem={};c.la.forEach(v=>dem[v]=(dem[v]||0)+1);
 const loi=tt==='chet'?`Cây đã gãy vì 7 ngày không được tưới. ${c.mat?`${c.mat} lá lộc đã rụng hết.`:''}`:tt==='heo'?`Cây đang héo, đã ${kho} ngày chưa tưới. Còn ${7-kho} ngày nữa là cây gãy.`:n?`${n} lá lộc, cây bậc ${b+1}.`:'Cây mới có cành, chưa có lá nào.';
 $('#cay').replaceChildren(...[hinh,tao('p',{class:'loile',role:'status'},loi),
  tt==='chet'?tao('button',{class:'nut',onclick:()=>{const j=homNay();D.cay={tu:j,tuoi:j,la:c.cho||[],lan:(c.lan||1)+1,cho:[]};luu();datTin();veCay();dauTrang();bao('Đã trồng cây phúc mới.')}},'Trồng cây mới'):daTuoi(c)?tao('div',{class:'bao',style:'text-align:center'},tao('b',{},'Hôm nay đã tưới ✓ '),'Mai nhớ quay lại nhé.'):tao('button',{class:'nut',onclick:tuoiCay},'Tưới cây hôm nay'),
  c.chet?(c.cho.length?tao('p',{class:'nhat',style:'text-align:center'},`${c.cho.length} lá mới đang chờ cây mới để gắn lên.`):null):tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Lá lộc của tôi'),tao('span',{class:'the tot'},n+' lá')),dauCay(b)?[tao('div',{class:'thanh'},tao('i',{style:`width:${Math.round((n-LAMVE.BAC[b])/(dauCay(b)-LAMVE.BAC[b])*100)}%`})),tao('p',{class:'nhat',style:'margin:8px 0 12px'},`Thêm ${dauCay(b)-n} lá nữa thì cây lớn lên, ra thêm cành.`)]:tao('p',{class:'nhat',style:'margin:0 0 12px'},'Cây đã lớn hết cỡ, vẫn gắn thêm lá được.'),
   tao('div',{class:'dsla'},Object.keys(TENLA).map(v=>tao('button',{onclick:()=>vaoMuc(v==='chua'?'lechua':v)},HV.dom(LAMVE.la(v)),tao('span',{},TENLA[v]),tao('b',{},String(dem[v]||0)))))),
  n||tt!=='chet'?tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>moAnh({le:1,ten:n?`Cây phúc ${n} lá lộc`:'Cây phúc của tôi',noi:`Trồng từ ${ngayChu(L.duong(c.tu))}`,gc:hs()?hs().ten:'',j:homNay(),cat:'0 60 360 252',canh:LAMVE.cayPhuc(c.la,tt)},'cay-phuc','Cây phúc của tôi')},'Lưu ảnh cây phúc'):null,
  tao('div',{class:'khoi'},tao('h2',{},'Chăm cây thế nào'),tao('ul',{class:'phu',style:'margin:0;padding-left:20px'},['Mỗi lần sám hối, phóng sinh, đi lễ chùa, thả đèn, gõ mõ xong được một lá lộc.','Mỗi ngày tưới một lần.','3 ngày không tưới thì cây héo. Tưới lại là xanh.','7 ngày không tưới thì cây gãy, mất hết lá, phải trồng lại từ đầu.'].map(t=>tao('li',{style:'margin-bottom:6px'},t)))),
  MAY&&MAY.henTin&&!D.nhactin?tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>{xinCho='nhactin';MAY.xinQuyen()}},'Bật thông báo nhắc tưới cây'):null].flat().filter(Boolean))}

/* ---- Thông báo: thư tới sau 1 tiếng và nhắc tưới cây lúc 19:30. Android tự báo kể cả khi đóng app ---- */
function datTin(){
 if(!(MAY&&MAY.henTin))return;if(D.nhactin===false)return MAY.henTin('[]');const o=[],nay=Date.now(),j=homNay();for(const t of D.thu||[])if(!t.doc&&t.luc>nay)o.push({id:'thu-'+t.id,luc:t.luc,a:tieuTin(t),b:'Bấm để mở thư.'});
 const c=cay();if(!c.chet)for(let n=1;n<=7;n++){const x=c.tuoi+n;if(x<j)continue;const luc=(x-2440588)*864e5-7*36e5+(19*60+30)*6e4;if(luc<=nay)continue;o.push({id:'cay-'+n,luc,a:n>=7?'Cây phúc đã gãy':n===6?'Cây phúc sắp gãy':n>=3?'Cây phúc đang héo':'Tới giờ tưới cây phúc',b:n>=7?'7 ngày không được tưới. Vào trồng cây mới nhé.':n===6?`Hôm nay không tưới thì mai cây gãy, mất ${c.la.length} lá lộc.`:n>=3?`Đã ${n} ngày chưa tưới. Tưới là cây xanh lại.`:'Hôm nay cây chưa có nước.'})}
 MAY.henTin(JSON.stringify(o.sort((a,b)=>a.luc-b.luc)))}
const tieuTin=t=>({phongsinh:`${t.dl.goi||'Bạn nhỏ được thả'} gửi thư cho bạn`,chua:`Có thư từ ${t.dl.chua}`,thaden:'Ngọn đèn gửi thư cho bạn',gomo:'Có thư sau buổi gõ mõ'})[t.viec]||'Bạn có thư mới';

/* ---- Hộp thư ---- */
let thuMo='';
const thuToi=()=>(D.thu||[]).filter(t=>t.luc<=Date.now()),thuMoi=()=>thuToi().filter(t=>!t.doc).length;
const gioPhut=l=>{const d=new Date(l+7*36e5);return s2(d.getUTCHours())+':'+s2(d.getUTCMinutes())};
const ngayGio=l=>{const j=Math.floor((l+7*36e5)/864e5)+2440588;return (j===homNay()?'Hôm nay':ngayChu(L.duong(j)))+' '+gioPhut(l)};
/* lấy lời thư từ AI; lỗi mạng thì để đó, mở thư sẽ lấy lại, vẫn không được thì dùng lời viết sẵn */
const dangLay=new Map();
function layThu(t){if(t.loi)return Promise.resolve(t);if(dangLay.has(t.id))return dangLay.get(t.id);const p=hoiAi({viec:t.viec,...t.dl}).then(r=>{Object.assign(t,{tieu:r.tieu,loi:r.loi,que:r.que||''});luu();return t}).catch(()=>t).finally(()=>dangLay.delete(t.id));dangLay.set(t.id,p);return p}
function guiThu(viec,dl){const t={id:Date.now().toString(36),viec,dl,luc:Date.now()+36e5,doc:0,loi:''};D.thu=[t,...(D.thu||[])].slice(0,60);luu();if(MAY&&MAY.henTin&&D.nhactin===undefined){xinCho='nhactin';MAY.xinQuyen()}datTin();layThu(t);return t}
async function moThu(id){const t=(D.thu||[]).find(x=>x.id===id);if(!t||t.luc>Date.now())return;thuMo=id;if(muc!=='hopthu')sang('hopthu');else veHopThu();dauTrang();giuLui();if(!t.loi)await layThu(t);if(!t.loi){Object.assign(t,thuSan(t))}t.doc=1;luu();if(muc==='hopthu'&&thuMo===id)veHopThu();demThu()}
const hinhThu=t=>t.viec==='phongsinh'?LAMVE.con(t.dl.k||'chepdo'):t.viec==='thaden'?LAMVE.denNho(t.dl.k||'hoasen',t.dl.m||'do'):boSvg(t.viec);
const boSvg=v=>LAMVE.la(v);
function veHopThu(){
 const g=$('#hopthu'),t=thuMo&&(D.thu||[]).find(x=>x.id===thuMo);if(muc==='hopthu')capTren();
 if(t){const dau=tao('div',{class:'dautrang'},tao('button',{'aria-label':'Quay lại',onclick:()=>nutLui()},'‹'),tao('h1',{},'Thư'));if(!t.loi)return g.replaceChildren(dau,tao('div',{class:'khoi',style:'text-align:center'},tao('p',{role:'status'},'Đang mở thư…')));
  const cau=t.loi.split(/\n+/).flatMap(p=>tachCau(p)).map(x=>({t:x,r:1})),bai=tao('div',{class:'thugiay'},tao('div',{class:'tem'},HV.dom(hinhThu(t))),t.que?tao('p',{class:'que'},t.que):null,tao('h2',{},t.tieu),t.loi.split(/\n+/).map(p=>tao('p',{},p)));let i=0;bai.querySelectorAll('p:not(.que)').forEach(p=>{const ds=tachCau(p.textContent);p.replaceChildren(...ds.map(x=>tao('span',{'data-i':i++},x+' ')))});
  return g.replaceChildren(...[dau,bai,NGHE.khung(()=>cau,bai,{gon:true}),tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>moAnh({ve:veGiay,ten:t.tieu,que:t.que,loi:t.loi,chan:ngayGio(t.luc),hinh:hinhThu(t)},'thu-'+t.id,t.tieu)},'Lưu ảnh lá thư'),tao('button',{class:'nut xoa',style:'margin-top:4px',onclick:()=>{D.thu=D.thu.filter(x=>x!==t);luu();datTin();thuMo='';veHopThu();demThu()}},'Xóa thư này')])}
 const cho=(D.thu||[]).filter(x=>x.luc>Date.now()),toi=thuToi();g.replaceChildren(...[cho.length?tao('div',{class:'khoi'},tao('h2',{},'Đang trên đường tới'),tao('div',{class:'ds'},cho.map(x=>tao('div',{class:'muc'},tao('i',{class:'icmon'},HV.dom(hinhThu(x))),tao('div',{},tao('b',{},TENLA[x.viec]),tao('span',{class:'nhat'},`Thư tới lúc ${gioPhut(x.luc)}`)))))):null,
  tao('div',{class:'khoi'},tao('h2',{},'Thư đã nhận'),toi.length?tao('div',{class:'ds'},toi.map(x=>tao('button',{class:'muc'+(x.doc?'':' chuadoc'),onclick:()=>moThu(x.id)},tao('i',{class:'icmon'},HV.dom(hinhThu(x))),tao('div',{},tao('b',{},x.doc?x.tieu:tieuTin(x)),tao('span',{class:'nhat'},(x.doc?'':'Chưa đọc, ')+ngayGio(x.luc)))))):tao('p',{class:'nhat',style:'margin:0'},'Chưa có thư nào. Phóng sinh, đi lễ chùa, thả đèn hoặc gõ mõ xong, một tiếng sau sẽ có thư.'))].filter(Boolean))}
/* số thư mới trên nút danh mục; web thì báo khi đang mở */
let soThu=-1;function demThu(){const n=thuMoi();if(soThu>=0&&n>soThu){bao('Bạn có thư mới. Mở danh mục, vào Hộp thư.');if(muc==='hopthu'&&!thuMo)veHopThu()}soThu=n;$('#nutmenu').classList.toggle('cothu',n>0);if(moM)veBang()}
/* thẻ nhắc ở màn Hôm nay */
function theViec(){const n=thuMoi(),c=D.cay,o=[];if(n)o.push(tao('button',{class:'muc',onclick:()=>{thuMo='';sang('hopthu')}},tao('i',{class:'icmon'},HV.dom(N_('<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>'))),tao('div',{},tao('b',{},n===1?'Có 1 thư mới':`Có ${n} thư mới`),tao('span',{class:'nhat'},'Bấm để đọc'))));if(c){const x=cay(),tt=tinhCay(x);if(tt==='chet'||!daTuoi(x))o.push(tao('button',{class:'muc',onclick:()=>sang('cay')},tao('i',{class:'icmon'},HV.dom(LAMVE.la('phongsinh'))),tao('div',{},tao('b',{},tt==='chet'?'Cây phúc đã gãy':tt==='heo'?'Cây phúc đang héo':'Cây phúc chưa tưới'),tao('span',{class:'nhat'},tt==='chet'?'Bấm để trồng cây mới':'Bấm để tưới'))))}return o.length?tao('div',{class:'khoi'},tao('div',{class:'ds'},o)):null}
window.moTin=id=>{if(/^thu-/.test(id))moThu(id.slice(4));else if(/^cay-/.test(id))sang('cay')};
