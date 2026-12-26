'use strict';
/* Cây phúc. Mỗi việc lành một lá lộc.
   Nước: mở app được 1 gáo, mỗi việc lành thêm 1 gáo, nhiều nhất 3 gáo một ngày. Một gáo là đủ giữ lá, tưới đủ 3 gáo thì cây nở hoa.
   Ngày nào không tưới thì rụng 1 lá. Hết lá mà 3 ngày liền không tưới thì cây chết, phải trồng cây mới, cây mới chưa có lá */
const homNay=()=>L.bayGio().j,GAO=3,TRUI=3;
const TENLA={samhoi:'Sám hối',phongsinh:'Phóng sinh',chua:'Đi lễ chùa',thaden:'Thả đèn',gomo:'Gõ mõ'};
const cayMoi=(j,lan,la)=>({tu:j,tuoi:j-1,xet:j-1,trui:0,la:la||[],lan,cho:[]});
function cay(){const j=homNay();if(!D.cay){D.cay=cayMoi(j,1);luu()}const c=D.cay;
 if(c.xet===undefined){c.xet=j-1;c.trui=0;luu()}   // cây có từ bản cũ: tính luật mới từ hôm nay
 if(!c.chet&&c.xet<j-1){for(let n=c.xet+1;n<j&&!c.chet;n++){if(n<=c.tuoi)continue;if(c.la.length){c.la.shift();c.rung=(c.rung||0)+1}else if(++c.trui>=TRUI){c.chet=n+1}}c.xet=j-1;luu()}
 return c}
/* gáo nước của hôm nay: co là số được cho, dung là số đã tưới */
function gao(){const j=homNay();if(!D.gao||D.gao.j!==j){D.gao={j,co:1,dung:0};luu()}return D.gao}
function congGao(){const g=gao();if(g.co<GAO){g.co++;luu();return true}return false}
const daTuoi=(c=cay())=>c.tuoi>=homNay(),noHoa=(c=cay())=>!c.chet&&c.hoa>=homNay()-1&&c.tuoi>=homNay()-1;
/* héo: hôm qua cũng chưa được tưới */
const tinhCay=(c=cay())=>c.chet?'chet':homNay()-c.tuoi>=2?'heo':'tuoi';
/* thêm lá; cây đã chết thì giữ lá lại tới khi trồng cây mới */
function themLa(v){const c=cay();congGao();if(c.chet){c.cho.push(v);luu();return false}c.la.push(v);c.trui=0;luu();datTin();if(daVao())goiBan('cayla').catch(()=>{});return true}
function tuoiCay(){const c=cay(),g=gao();if(c.chet)return;if(g.dung>=g.co)return bao(g.co<GAO?'Hết nước rồi. Làm một việc lành để có thêm một gáo.':'Hôm nay cây đã uống đủ 3 gáo.');const e=$('#caynay');if(e&&e.classList.contains('dangtuoi'))return;
 g.dung++;c.tuoi=homNay();c.trui=0;c.ngay=(c.ngay||0)+(g.dung===1?1:0);if(g.dung>=GAO)c.hoa=homNay();luu();datTin();const xong=()=>{if(muc==='cay')giuCuon(veCay)};if(e){e.classList.add('dangtuoi');setTimeout(xong,2300)}else xong();bao(g.dung>=GAO?'Đủ 3 gáo nước, cây nở hoa rồi!':'Đã tưới 1 gáo ✓')}
const dauCay=b=>LAMVE.BAC[b+1];
const LOCPHUC='Cây càng nhiều lá, càng nhiều phúc lộc.',CHUCPHUC=['Chúc nhà mình mạnh khỏe, giàu sang,','tình duyên tấp nập, phúc lộc đầy nhà.'];
const anhCay=()=>{const c=cay(),n=c.la.length;return moAnh({le:1,ten:n?`Cây phúc ${n} lá lộc`:'Cây phúc của tôi',noi:LOCPHUC,gc:hs()?hs().ten:'',chuc:CHUCPHUC,j:homNay(),cat:'0 40 360 252',canh:LAMVE.cayPhuc(c.la,tinhCay(c),{hoa:noHoa(c)})},'cay-phuc','Cây phúc của tôi')};
function veCay(){
 const c=cay(),g=gao(),tt=tinhCay(c),n=c.la.length,b=LAMVE.bacCay(n),con=g.co-g.dung,chet=tt==='chet',hoa=noHoa(c),hinh=tao('div',{class:'lecanh',id:'caynay','data-pha':'xong',onclick:()=>{if(!chet&&con>0)tuoiCay()}},HV.dom(LAMVE.cayPhuc(c.la,tt,{dem:laToi(),hoa}))),dem={};c.la.forEach(v=>dem[v]=(dem[v]||0)+1);
 const thieu=homNay()-c.tuoi-1,loi=chet?'Cây đã chết vì hết lá mà 3 ngày liền không có nước.':daTuoi(c)?(hoa?`${n} lá lộc, cây đang nở hoa.`:n?`${n} lá lộc, cây hôm nay đã có nước.`:'Cây đã có nước. Làm một việc lành để cây ra lá đầu tiên.'):n?`${n} lá lộc. Hôm nay không tưới thì mai rụng 1 lá.`:`Cây chưa có lá nào. ${c.trui?`Đã ${c.trui} ngày thiếu nước, còn ${TRUI-c.trui} ngày để cứu.`:'Tưới và làm một việc lành để cây ra lá.'}`;
 const gaoN=tao('div',{class:'dsgao',role:'img','aria-label':`Hôm nay có ${g.co} gáo nước, đã tưới ${g.dung}`},[...Array(GAO)].map((_,i)=>tao('i',{class:i<g.dung?'dung':i<g.co?'co':''},HV.dom(`<svg viewBox="0 0 60 60" aria-hidden="true">${A3.im('vat/gao',2,2,56)}</svg>`),tao('small',{},i<g.dung?'Đã tưới':i<g.co?'Có nước':'Chưa có'))));
 $('#cay').replaceChildren(...[hinh,tao('p',{class:'loile',role:'status'},loi),
  chet?[tao('button',{class:'nut',onclick:()=>{const j=homNay(),cho=c.cho||[];D.cay=cayMoi(j,(c.lan||1)+1,cho);luu();datTin();veCay();dauTrang();bao('Đã trồng cây phúc mới.')}},'Trồng cây mới'),tao('p',{class:'nhat',style:'text-align:center'},c.cho&&c.cho.length?`${c.cho.length} lá mới đang chờ cây mới để gắn lên.`:'Cây mới chưa có lá nào.')]:
  tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Nước hôm nay'),tao('span',{class:'the'+(con?' tot':'')},`${con} gáo`)),gaoN,con?tao('button',{class:'nut',style:'margin-top:12px',onclick:tuoiCay},g.dung?'Tưới thêm 1 gáo':'Tưới cây'):null,tao('p',{class:'nhat',style:'margin:10px 0 0;text-align:center'},g.dung>=GAO?'Đủ 3 gáo rồi, mai quay lại nhé.':con?'Bấm nút hoặc chạm vào cây để tưới.':'Làm một việc lành để có thêm 1 gáo nước. Đủ 3 gáo thì cây nở hoa.')),
  tao('div',{class:'khoi chucphuc'},tao('b',{},LOCPHUC),tao('p',{},'Lá đầy cành là lời chúc nhà mình mạnh khỏe, giàu sang, tình duyên tấp nập.'),tao('button',{class:'nut phu',onclick:anhCay},'Lưu ảnh, chia sẻ cây phúc')),
  chet?null:tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Lá lộc của tôi'),tao('span',{class:'the tot'},n+' lá')),dauCay(b)?[tao('div',{class:'thanh'},tao('i',{style:`width:${Math.round((n-LAMVE.BAC[b])/(dauCay(b)-LAMVE.BAC[b])*100)}%`})),tao('p',{class:'nhat',style:'margin:8px 0 12px'},`Thêm ${dauCay(b)-n} lá nữa thì cây lớn lên, ra thêm cành.`)]:tao('p',{class:'nhat',style:'margin:0 0 12px'},'Cây đã lớn hết cỡ, vẫn gắn thêm lá được.'),
   tao('div',{class:'dsla'},Object.keys(TENLA).map(v=>tao('button',{onclick:()=>vaoMuc(v==='chua'?'lechua':v)},HV.dom(LAMVE.la(v)),tao('span',{},TENLA[v]),tao('b',{},String(dem[v]||0)))))),
  tao('div',{class:'khoi'},tao('h2',{},'Chăm cây thế nào'),tao('ul',{class:'phu',style:'margin:0;padding-left:20px'},['Mỗi ngày vào app được 1 gáo nước. Mỗi việc lành thêm 1 gáo, nhiều nhất 3 gáo một ngày.','Mỗi lần sám hối, phóng sinh, đi lễ chùa, thả đèn, gõ mõ xong, cây ra thêm 1 lá lộc.','Một gáo là đủ giữ lá. Tưới đủ 3 gáo thì cây nở hoa.','Ngày nào không tưới, cây rụng 1 lá.','Hết lá mà vẫn được tưới thì cây còn sống. Hết lá, 3 ngày liền không tưới thì cây chết, phải trồng cây mới.'].map(t=>tao('li',{style:'margin-bottom:6px'},t)))),
  tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>vaoKb('caynha')},'Cây phúc của cả gia đình'),
  MAY&&MAY.henTin&&!D.nhactin?tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>{xinCho='nhactin';MAY.xinQuyen()}},'Bật thông báo nhắc tưới cây'):null].flat().filter(Boolean))}

/* ---- Thông báo: thư tới sau 1 tiếng và nhắc tưới cây lúc 19:30. Android tự báo kể cả khi đóng app ---- */
function datTin(){
 if(!(MAY&&MAY.henTin))return;if(D.nhactin===false)return MAY.henTin('[]');const o=[],nay=Date.now(),j=homNay();for(const t of D.thu||[])if(!t.doc&&t.luc>nay)o.push({id:'thu-'+t.id,luc:t.luc,a:tieuTin(t),b:'Bấm để mở thư.'});
 const c=cay();if(!c.chet){const la=c.la.length,bat=Math.max(c.tuoi+1,j);for(let n=0;n<7;n++){const x=bat+n,luc=(x-2440588)*864e5-7*36e5+(19*60+30)*6e4,conLa=la-n,trui=c.trui+Math.max(0,n-la);if(trui>TRUI)break;if(luc<=nay)continue;
  o.push({id:'cay-'+(n+1),luc,a:trui>=TRUI?'Cây phúc đã chết':conLa<=0&&trui===TRUI-1?'Cứu cây phúc hôm nay nhé':n?'Cây phúc đang rụng lá':'Tới giờ tưới cây phúc',b:trui>=TRUI?'Cây hết lá và 3 ngày không có nước. Vào trồng cây mới nhé.':conLa<=0?(trui===TRUI-1?'Hôm nay không tưới thì cây sẽ chết.':'Cây không còn lá nào, tưới để cây sống.'):n?`Cây còn ${conLa} lá lộc. Tưới một gáo là giữ được.`:'Hôm nay không tưới thì mai rụng 1 lá lộc.'})}}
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
  const cau=t.loi.split(/\n+/).flatMap(p=>tachCau(p)).map(x=>({t:x,r:1})),bai=tao('div',{class:'thugiay laithu'},tao('div',{class:'tem'},HV.dom(hinhThu(t))),tao('span',{class:'dau_','aria-hidden':'true'},(d=>`${d.d}/${d.m}`)(L.duong(Math.floor((t.luc+7*36e5)/864e5)+2440588)),tao('b',{},'Cát Duyên')),t.que?tao('p',{class:'que'},t.que):null,tao('h2',{},t.tieu),t.loi.split(/\n+/).map(p=>tao('p',{},p)),tao('div',{class:'ky'},tao('span',{},'Thân gửi,'),tao('b',{},kyThu(t))));let i=0;bai.querySelectorAll('p:not(.que)').forEach(p=>{const ds=tachCau(p.textContent);p.replaceChildren(...ds.map(x=>tao('span',{'data-i':i++},x+' ')))});
  return g.replaceChildren(...[dau,bai,NGHE.khung(()=>cau,bai,{gon:true}),tao('div',{class:'hang',style:'margin-top:14px'},...['Chia sẻ thư','Lưu ảnh thư'].map((x,k)=>tao('button',{class:'nut'+(k?' phu':''),onclick:()=>moAnh({ve:veGiay,ten:t.tieu,que:t.que,loi:t.loi,ky:kyThu(t),chan:ngayGio(t.luc),hinh:hinhThu(t)},'thu-'+t.id,t.tieu)},x))),tao('button',{class:'nut xoa',style:'margin-top:4px',onclick:()=>{D.thu=D.thu.filter(x=>x!==t);luu();datTin();thuMo='';veHopThu();demThu()}},'Xóa thư này')])}
 const cho=(D.thu||[]).filter(x=>x.luc>Date.now()),toi=thuToi();g.replaceChildren(...[cho.length?tao('div',{class:'khoi'},tao('h2',{},'Đang trên đường tới'),tao('div',{class:'ds'},cho.map(x=>tao('div',{class:'muc'},tao('i',{class:'icmon'},HV.dom(hinhThu(x))),tao('div',{},tao('b',{},TENLA[x.viec]),tao('span',{class:'nhat'},`Thư tới lúc ${gioPhut(x.luc)}`)))))):null,
  tao('div',{class:'khoi'},tao('h2',{},'Thư đã nhận'),toi.length?tao('div',{class:'ds'},toi.map(x=>tao('button',{class:'muc'+(x.doc?'':' chuadoc'),onclick:()=>moThu(x.id)},tao('i',{class:'icmon'},HV.dom(hinhThu(x))),tao('div',{},tao('b',{},x.doc?x.tieu:tieuTin(x)),tao('span',{class:'nhat'},(x.doc?'':'Chưa đọc, ')+ngayGio(x.luc)))))):tao('p',{class:'nhat',style:'margin:0'},'Chưa có thư nào. Phóng sinh, đi lễ chùa, thả đèn hoặc gõ mõ xong, một tiếng sau sẽ có thư.'))].filter(Boolean))}
/* số thư mới trên nút danh mục; web thì báo khi đang mở */
let soThu=-1;function demThu(){const n=thuMoi();if(soThu>=0&&n>soThu){bao('Bạn có thư mới. Mở danh mục, vào Hộp thư.');if(muc==='hopthu'&&!thuMo)veHopThu()}soThu=n;chamMenu();if(moM)veBang()}
/* thẻ nhắc ở màn Hôm nay */
/* hộp thư nằm trên cùng trang Hôm nay */
function theThu(){if(soB()&&!thuMoi())return tao('button',{class:'thethu moi',onclick:()=>vaoKb('ketban')},tranh('ketban',38),tao('span',{},tao('b',{},tinB.tin?`Có ${tinB.tin} tin nhắn mới`:`Có ${tinB.xin} lời mời kết bạn`),tao('small',{},'Bấm để xem')),tao('em',{class:'sothu'},String(soB())));const n=thuMoi(),cho=(D.thu||[]).filter(t=>t.luc>Date.now()).sort((a,b)=>a.luc-b.luc)[0],m=thuToi().find(t=>!t.doc);return tao('button',{class:'thethu'+(n?' moi':''),onclick:()=>{thuMo='';sang('hopthu')}},tranh('thu',38),tao('span',{},tao('b',{},n?(n===1?'Có 1 thư mới':`Có ${n} thư mới`):'Hộp thư'),tao('small',{},n?tieuTin(m):cho?`${TENLA[cho.viec]}: thư tới lúc ${gioPhut(cho.luc)}`:'Chưa có thư mới')),n?tao('em',{class:'sothu'},String(n)):null)}
function theViec(){const c=D.cay,o=[];if(c){const x=cay(),tt=tinhCay(x);if(tt==='chet'||!daTuoi(x))o.push(tao('button',{class:'muc',onclick:()=>sang('cay')},tao('i',{class:'icmon'},HV.dom(LAMVE.la('phongsinh'))),tao('div',{},tao('b',{},tt==='chet'?'Cây phúc đã chết':'Cây phúc đang chờ nước'),tao('span',{class:'nhat'},tt==='chet'?'Bấm để trồng cây mới':`Hôm nay có ${gao().co-gao().dung} gáo nước, bấm để tưới`))))}return o.length?tao('div',{class:'khoi'},tao('div',{class:'ds'},o)):null}
window.moTin=id=>{if(/^thu-/.test(id))moThu(id.slice(4));else if(/^cay-/.test(id))sang('cay')};
