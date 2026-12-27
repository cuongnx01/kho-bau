'use strict';
/* Cây phúc. Mỗi việc lành một lá lộc.
   Mỗi ngày 1 gáo nước. Mỗi việc lành 1 lá; phóng sinh, thả đèn thì thả bao nhiêu được bấy nhiêu lá, nhiều nhất 108 lá một ngày.
   Cứ 10 lá cây cao thêm và mọc thêm cành, 100 lá nở 1 hoa, 10 hoa kết 1 quả. Hoa, quả đã có thì không mất.
   Ngày nào không tưới thì rụng 1 lá. Hết lá mà 3 ngày liền không tưới thì cây chết, phải trồng cây mới, cây mới chưa có lá */
const homNay=()=>L.bayGio().j,LAMAX=108,TRUI=3;
const TENLA={samhoi:'Sám hối',phongsinh:'Phóng sinh',chua:'Đi lễ chùa',thaden:'Thả đèn',gomo:'Gõ mõ',cungho:'Cúng hộ'};
/* la: các lá mới nhất để vẽ (600 lá), n: tổng số lá, dem: từng loại, hoaN: số hoa đã nở */
const GIULA=600,cayMoi=(j,lan,la)=>datSo({tu:j,tuoi:j-1,xet:j-1,trui:0,la:la||[],lan,cho:[]});
function datSo(c){if(c.n===undefined){c.n=c.la.length;c.dem={};c.la.forEach(v=>c.dem[v]=(c.dem[v]||0)+1);c.hoaN=Math.floor(c.n/100)}return c}
const hoaCay=c=>({hoa:c.hoaN||0,qua:Math.floor((c.hoaN||0)/10),n:c.n});
function rung1(c){const v=c.la.shift()||Object.keys(c.dem).find(k=>c.dem[k]>0);c.n--;if(c.dem[v]>0)c.dem[v]--}
function cay(){const j=homNay();if(!D.cay){D.cay=cayMoi(j,1);luu()}const c=D.cay;
 datSo(c);if(c.la.length>c.n)c.la=c.n?c.la.slice(-c.n):[];if(c.xet===undefined){c.xet=j-1;c.trui=0;luu()}   // cây có từ bản cũ: tính luật mới từ hôm nay
 if(!c.chet&&c.xet<j-1){for(let n=c.xet+1;n<j&&!c.chet;n++){if(n<=c.tuoi)continue;if(c.n>0){rung1(c);c.rung=(c.rung||0)+1}else if(++c.trui>=TRUI){c.chet=n+1}}c.xet=j-1;luu()}
 return c}
/* gáo nước của hôm nay: co là số được cho, dung là số đã tưới */
function gao(){const j=homNay();if(!D.gao||D.gao.j!==j){D.gao={j,co:1,dung:0};luu()}else if(D.gao.co!==1){D.gao.co=1;D.gao.dung=Math.min(1,D.gao.dung)}return D.gao}
const daTuoi=(c=cay())=>c.tuoi>=homNay();
/* héo: hôm qua cũng chưa được tưới */
const tinhCay=(c=cay())=>c.chet?'chet':homNay()-c.tuoi>=2?'heo':'tuoi';
/* thêm lá; cây đã chết thì giữ lá lại tới khi trồng cây mới. Trả về: số lá được nhận, hoa mới, quả mới, cây có lớn lên không */
function themLa(v,sl=1){tuCong();const c=cay(),j=homNay();if(!D.lanay||D.lanay.j!==j)D.lanay={j,n:0};const nhan=Math.max(0,Math.min(Math.floor(sl)||1,LAMAX-D.lanay.n));D.lanay.n+=nhan;const kq={song:!c.chet,nhan,xin:sl,hoa:0,qua:0,lon:false};if(!nhan){luu();return kq}
 if(c.chet){for(let i=0;i<nhan&&c.cho.length<LAMAX*3;i++)c.cho.push(v);luu();return kq}
 const n0=c.n,h0=c.hoaN;for(let i=0;i<nhan;i++)c.la.push(v);if(c.la.length>GIULA)c.la=c.la.slice(-GIULA);c.n+=nhan;c.dem[v]=(c.dem[v]||0)+nhan;c.hoaN=Math.max(h0,Math.floor(c.n/100));c.trui=0;kq.hoa=c.hoaN-h0;kq.qua=Math.floor(c.hoaN/10)-Math.floor(h0/10);kq.lon=Math.floor(c.n/10)>Math.floor(n0/10);luu();datTin();return kq}
function tuoiCay(){const c=cay(),g=gao();if(c.chet)return;if(g.dung)return bao('Hôm nay cây đã uống đủ nước. Mai lại tưới nhé.');const e=$('#caynay');if(e&&e.classList.contains('dangtuoi'))return;
 g.dung=1;c.tuoi=homNay();c.trui=0;c.ngay=(c.ngay||0)+1;luu();datTin();const xong=()=>{if(muc==='cay')giuCuon(veCay)};if(e){e.classList.add('dangtuoi');setTimeout(xong,2300)}else xong();bao('Đã tưới cây hôm nay ✓')}
const LOCPHUC='Cây càng nhiều lá, càng nhiều phúc lộc.',CHUCPHUC=['Chúc nhà mình mạnh khỏe, giàu sang,','tình duyên tấp nập, phúc lộc đầy nhà.'];
const taCay=c=>[`${c.n} lá`,c.hoaN?`${c.hoaN} hoa`:'',Math.floor(c.hoaN/10)?`${Math.floor(c.hoaN/10)} quả`:''].filter(Boolean).join(', ');
const anhCay=()=>{const c=cay();return moAnh({le:1,ten:c.n?`Cây phúc ${taCay(c)}`:'Cây phúc của tôi',noi:LOCPHUC,gc:hs()?hs().ten:'',chuc:CHUCPHUC,j:homNay(),cat:'0 40 360 252',canh:LAMVE.cayPhuc(c.la,tinhCay(c),hoaCay(c))},'cay-phuc','Cây phúc của tôi')};
function veCay(){
 const c=cay(),g=gao(),tt=tinhCay(c),n=c.n,con=1-g.dung,chet=tt==='chet',hinh=tao('div',{class:'lecanh',id:'caynay','data-pha':'xong',onclick:()=>{if(!chet&&con>0)tuoiCay()}},HV.dom(LAMVE.cayPhuc(c.la,tt,{dem:laToi(),...hoaCay(c)}))),nay=D.lanay&&D.lanay.j===homNay()?D.lanay.n:0;
 const thieu=[[10-n%10,'cây cao thêm và mọc cành mới',(n%10)/10,'la'],[Math.max(1,(c.hoaN+1)*100-n),`nở bông hoa thứ ${c.hoaN+1}`,1-Math.max(1,(c.hoaN+1)*100-n)/100,'hoa']],conHoa=10-c.hoaN%10,qua=Math.floor(c.hoaN/10);
 const loi=chet?'Cây đã chết vì hết lá mà 3 ngày liền không có nước.':n?(daTuoi(c)?`${T1(taCay(c))}. Hôm nay cây đã có nước.`:`${T1(taCay(c))}. Hôm nay không tưới thì mai rụng 1 lá.`):daTuoi(c)?'Cây đã có nước. Làm một việc lành để cây ra lá đầu tiên.':`Cây chưa có lá nào. ${c.trui?`Đã ${c.trui} ngày thiếu nước, còn ${TRUI-c.trui} ngày để cứu.`:'Tưới và làm một việc lành để cây ra lá.'}`;
 const moc=(t,d,p)=>tao('div',{class:'moccay'},tao('div',{class:'dau2'},tao('span',{},t),tao('b',{},d)),tao('div',{class:'thanh'},tao('i',{style:`width:${Math.round(Math.max(0,Math.min(1,p))*100)}%`})));
 $('#cay').replaceChildren(...[hinh,tao('p',{class:'loile',role:'status'},loi),
  chet?[tao('button',{class:'nut',onclick:()=>{const j=homNay(),cho=c.cho||[];D.cay=cayMoi(j,(c.lan||1)+1,cho);luu();datTin();veCay();dauTrang();bao('Đã trồng cây phúc mới.')}},'Trồng cây mới'),tao('p',{class:'nhat',style:'text-align:center'},c.cho&&c.cho.length?`${c.cho.length} lá mới đang chờ cây mới để gắn lên.`:'Cây mới chưa có lá nào.')]:
  [tao('div',{class:'khoi'},tao('div',{class:'nuocnay'},HV.dom(`<svg viewBox="0 0 60 60" aria-hidden="true">${A3.im('vat/gao',2,2,56)}</svg>`),tao('div',{},tao('h2',{},'Nước hôm nay'),tao('p',{class:'nhat'},con?'Mỗi ngày 1 gáo, đang chờ bạn tưới.':'Đã tưới. Mai lại có 1 gáo mới.')),tao('span',{class:'the'+(con?'':' tot')},con?'1 gáo':'Đã tưới')),con?tao('button',{class:'nut',style:'margin-top:12px',onclick:tuoiCay},'Tưới cây'):null),
   tao('div',{class:'khoi'},tao('h2',{},'Cây đang lớn'),moc(n>=LAMVE.NACMAX*10?'Cây đã cao hết cỡ, vẫn ra thêm lá':`Thêm ${thieu[0][0]} lá: ${thieu[0][1]}`,`${n%10}/10 lá`,thieu[0][2]),moc(`Thêm ${thieu[1][0]} lá: ${thieu[1][1]}`,`${Math.min(99,Math.max(0,100-thieu[1][0]))}/100 lá`,thieu[1][2]),moc(`Thêm ${conHoa} hoa: kết quả thứ ${qua+1}`,`${c.hoaN%10}/10 hoa`,(c.hoaN%10)/10))],
  tao('div',{class:'khoi chucphuc'},tao('b',{},LOCPHUC),tao('p',{},'Lá đầy cành là lời chúc nhà mình mạnh khỏe, giàu sang, tình duyên tấp nập.'),tao('button',{class:'nut phu',onclick:anhCay},'Lưu ảnh, chia sẻ cây phúc')),
  chet?null:tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},'Lá lộc của tôi'),tao('span',{class:'the tot'},n+' lá')),tao('p',{class:'nhat',style:'margin:0 0 12px'},nay>=LAMAX?`Hôm nay đã nhận đủ ${LAMAX} lá, mai cây nhận tiếp.`:`Hôm nay đã nhận ${nay} lá, nhiều nhất ${LAMAX} lá một ngày.`),
   tao('div',{class:'dsla'},Object.keys(TENLA).map(v=>tao('button',{onclick:()=>vaoMuc(v==='chua'?'lechua':v)},HV.dom(LAMVE.la(v)),tao('span',{},TENLA[v]),tao('b',{},String(c.dem[v]||0)))))),
  tao('div',{class:'khoi'},tao('h2',{},'Chăm cây thế nào'),tao('ul',{class:'phu',style:'margin:0;padding-left:20px'},['Mỗi ngày tưới 1 gáo nước là đủ.','Sám hối, đi lễ chùa, gõ mõ, cúng hộ xong được 1 lá. Phóng sinh, thả đèn thì thả bao nhiêu được bấy nhiêu lá.',`Mỗi ngày cây nhận nhiều nhất ${LAMAX} lá.`,'Cứ 10 lá cây cao thêm, mọc thêm cành. Đủ 100 lá nở 1 bông hoa. Đủ 10 hoa kết 1 quả. Hoa và quả đã có thì không mất.','Ngày nào không tưới, cây rụng 1 lá.','Hết lá, 3 ngày liền không tưới thì cây chết, phải trồng cây mới.'].map(t=>tao('li',{style:'margin-bottom:6px'},t)))),
  MAY&&MAY.henTin&&!D.nhactin?tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>{xinCho='nhactin';MAY.xinQuyen()}},'Bật thông báo nhắc tưới cây'):null].flat(2).filter(Boolean))}

/* ---- Thông báo: thư tới sau 1 tiếng và nhắc tưới cây lúc 19:30. Android tự báo kể cả khi đóng app ---- */
function datTin(){
 if(!(MAY&&MAY.henTin))return;if(D.nhactin===false)return MAY.henTin('[]');const o=[],nay=Date.now(),j=homNay();for(const t of D.thu||[])if(!t.doc&&t.luc>nay)o.push({id:'thu-'+t.id,luc:t.luc,a:tieuTin(t),b:'Bấm để mở thư.'});
 const c=cay();if(!c.chet){const la=c.n,bat=Math.max(c.tuoi+1,j);for(let n=0;n<7;n++){const x=bat+n,luc=(x-2440588)*864e5-7*36e5+(19*60+30)*6e4,conLa=la-n,trui=c.trui+Math.max(0,n-la);if(trui>TRUI)break;if(luc<=nay)continue;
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
function guiThu(viec,dl){const t={id:Date.now().toString(36),viec,dl,luc:Date.now()+36e5,doc:0,loi:'',giong:NGHE.tenGiong()};D.thu=[t,...(D.thu||[])].slice(0,60);luu();if(MAY&&MAY.henTin&&D.nhactin===undefined){xinCho='nhactin';MAY.xinQuyen()}datTin();layThu(t);return t}
async function moThu(id){const t=(D.thu||[]).find(x=>x.id===id);if(!t||t.luc>Date.now())return;thuMo=id;if(muc!=='hopthu')sang('hopthu');else veHopThu();dauTrang();giuLui();if(!t.loi)await layThu(t);if(!t.loi){Object.assign(t,thuSan(t))}t.doc=1;luu();if(muc==='hopthu'&&thuMo===id)veHopThu();demThu()}
const hinhThu=t=>t.viec==='phongsinh'?LAMVE.con(t.dl.k||'chepdo'):t.viec==='thaden'?LAMVE.denNho(t.dl.k||'hoasen',t.dl.m||'do'):boSvg(t.viec);
const boSvg=v=>LAMVE.la(v);
function veHopThu(){
 const g=$('#hopthu'),t=thuMo&&(D.thu||[]).find(x=>x.id===thuMo);if(muc==='hopthu')capTren();
 if(t){const dau=tao('div',{class:'dautrang'},tao('button',{'aria-label':'Quay lại',onclick:()=>nutLui()},'‹'),tao('h1',{},'Thư'));if(!t.loi)return g.replaceChildren(dau,tao('div',{class:'khoi',style:'text-align:center'},tao('p',{role:'status'},'Đang mở thư…')));
  const cau=t.loi.split(/\n+/).flatMap(p=>tachCau(p)).map(x=>({t:x,r:1})),bai=tao('div',{class:'thugiay laithu'},tao('div',{class:'tem'},HV.dom(hinhThu(t))),tao('span',{class:'dau_','aria-hidden':'true'},(d=>`${d.d}/${d.m}`)(L.duong(Math.floor((t.luc+7*36e5)/864e5)+2440588)),tao('b',{},'Cát Duyên')),t.que?tao('p',{class:'que'},t.que):null,tao('h2',{},t.tieu),t.loi.split(/\n+/).map(p=>tao('p',{},p)),tao('div',{class:'ky'},tao('span',{},'Thân gửi,'),tao('b',{},kyThu(t))));let i=0;bai.querySelectorAll('p:not(.que)').forEach(p=>{const ds=tachCau(p.textContent);p.replaceChildren(...ds.map(x=>tao('span',{'data-i':i++},x+' ')))});
  return g.replaceChildren(...[dau,bai,NGHE.khung(()=>cau,bai,{gon:true,giong:t.giong||''}),tao('div',{class:'hang',style:'margin-top:14px'},...['Chia sẻ thư','Lưu ảnh thư'].map((x,k)=>tao('button',{class:'nut'+(k?' phu':''),onclick:()=>moAnh({ve:veGiay,ten:t.tieu,que:t.que,loi:t.loi,ky:kyThu(t),chan:ngayGio(t.luc),hinh:hinhThu(t)},'thu-'+t.id,t.tieu)},x))),tao('button',{class:'nut xoa',style:'margin-top:4px',onclick:()=>{D.thu=D.thu.filter(x=>x!==t);luu();datTin();thuMo='';veHopThu();demThu()}},'Xóa thư này')])}
 const cho=(D.thu||[]).filter(x=>x.luc>Date.now()),toi=thuToi();g.replaceChildren(...[cho.length?tao('div',{class:'khoi'},tao('h2',{},'Đang trên đường tới'),tao('div',{class:'ds'},cho.map(x=>tao('div',{class:'muc'},tao('i',{class:'icmon'},HV.dom(hinhThu(x))),tao('div',{},tao('b',{},TENLA[x.viec]),tao('span',{class:'nhat'},`Thư tới lúc ${gioPhut(x.luc)}`)))))):null,
  tao('div',{class:'khoi'},tao('h2',{},'Thư đã nhận'),toi.length?tao('div',{class:'ds'},toi.map(x=>tao('button',{class:'muc'+(x.doc?'':' chuadoc'),onclick:()=>moThu(x.id)},tao('i',{class:'icmon'},HV.dom(hinhThu(x))),tao('div',{},tao('b',{},x.doc?x.tieu:tieuTin(x)),tao('span',{class:'nhat'},(x.doc?'':'Chưa đọc, ')+ngayGio(x.luc)))))):tao('p',{class:'nhat',style:'margin:0'},'Chưa có thư nào. Phóng sinh, đi lễ chùa, thả đèn hoặc gõ mõ xong, một tiếng sau sẽ có thư.'))].filter(Boolean))}
/* số thư mới trên nút danh mục; web thì báo khi đang mở */
const chamMenu=()=>$('#nutmenu').classList.toggle('cothu',thuMoi()>0);
let soThu=-1;function demThu(){const n=thuMoi();if(soThu>=0&&n>soThu){bao('Bạn có thư mới. Mở danh mục, vào Hộp thư.');if(muc==='hopthu'&&!thuMo)veHopThu();if(muc==='nay')giuCuon(()=>veNay())}soThu=n;chamMenu();if(moM)veBang()}
/* thẻ nhắc ở màn Hôm nay */
/* thư chưa đọc nằm trên cùng trang Hôm nay; không có thì không hiện gì */
function theThu(){const n=thuMoi();if(!n)return '';const m=thuToi().find(t=>!t.doc);return tao('button',{class:'thethu moi',onclick:()=>{thuMo='';sang('hopthu')}},tranh('thu',38),tao('span',{},tao('b',{},n===1?'Có 1 thư mới':`Có ${n} thư mới`),tao('small',{},tieuTin(m))),tao('em',{class:'sothu'},String(n)))}
function theViec(){const c=D.cay,o=[];if(c){const x=cay(),tt=tinhCay(x);if(tt==='chet'||!daTuoi(x))o.push(tao('button',{class:'muc',onclick:()=>sang('cay')},tao('i',{class:'icmon'},HV.dom(LAMVE.la('phongsinh'))),tao('div',{},tao('b',{},tt==='chet'?'Cây phúc đã chết':'Cây phúc đang chờ nước'),tao('span',{class:'nhat'},tt==='chet'?'Bấm để trồng cây mới':'Hôm nay có 1 gáo nước, bấm để tưới'))))}return o.length?tao('div',{class:'khoi'},tao('div',{class:'ds'},o)):null}
window.moTin=id=>{if(/^thu-/.test(id))moThu(id.slice(4));else if(/^cay-/.test(id))sang('cay')};
