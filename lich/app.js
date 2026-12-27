'use strict';
const $=(s,g=document)=>g.querySelector(s),L=LICH,MAY=window.May||null;       // May: cầu nối với phần Android
const tao=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p){if(k==='class')e.className=p[k];else if(k.startsWith('on'))e[k]=p[k];else if(p[k]===true)e.setAttribute(k,'');else if(p[k]!==false&&p[k]!=null)e.setAttribute(k,p[k])}e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const D=(()=>{let d={};try{d=JSON.parse(localStorage.getItem('lichviet')||'{}')}catch(e){}return Object.assign({toi:null,nhap:null,huong:[],lech:0,nhac:false,gio:'06:30',khac:[],bai:null,nhacle:false,nen:'sang',khan:null,chuto:false},chuyenCu(d))})();
const luu=()=>{try{localStorage.setItem('lichviet',JSON.stringify(D))}catch(e){bao('Máy không lưu được dữ liệu. Hãy kiểm tra bộ nhớ còn trống.')}};
let hen;const TIN=$('#tin'),bao=t=>{const e=TIN,h=$('#hop'),nha=h&&h.open?h:document.body;if(e.parentNode!==nha)nha.append(e);e.textContent=t;void e.offsetWidth;e.className='co';clearTimeout(hen);hen=setTimeout(()=>e.className='',2800)};
const s2=n=>String(n).padStart(2,'0'),ngayChu=t=>`${t.d}/${t.m}/${t.y}`,thangAm=a=>'tháng '+L.THANG[a.m]+(a.nhuan?' nhuận':'');
const giu=(j)=>Math.min(Math.max(j,L.JD_DAU),L.JD_CUOI);
let J=L.bayGio().j,TH=L.duong(J),muc='nay',homTruoc=J;

/* ---- Hôm nay ---- */
function veNay(huong){
 const n=L.ngay(J),bg=L.bayGio(),nay=J===bg.j,g=$('#nay');
 const to=canhNgay(n);vuot(to,doi);
 const tiet=n.tiet,hn=tiet.nay.j===J;
 const hg=nay?L.chiGio(bg.h):-1;
 g.replaceChildren(...[nay?theThu():'',nay?theCai():'',to,
  theCuaBan(J),nay?theTet():'',!nay?tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>{J=L.bayGio().j;veNay();capTren()}},'Về hôm nay'):'',nay?theViec():'',nay?loiTat():'',nay?sapToi():'',
  tao('div',{class:'khoi'},tao('h2',{},nay?'Chi tiết ngày hôm nay':'Chi tiết ngày này'),tao('div',{class:'cc'},...[['Ngày',n.ccNgay],['Tháng',n.ccThang],['Năm',n.ccNam]].map(([a,b])=>tao('div',{},tao('span',{},a),tao('b',{},b)))),
   khoiNgay(J,!nay),
   gapNho('Giờ hoàng đạo',null,tao('div',{class:'gio'},L.CHI.map((c,i)=>tao('div',{class:(n.gio.includes(i)?'tot':'')+(i===hg?' nay':'')},tao('b',{},c),tao('small',{},L.khungGio(i))))),
    tao('p',{class:'nhat',style:'margin:11px 0 0'},'Ô xanh là giờ hoàng đạo.'+(nay?` Bây giờ là giờ ${L.cc(L.canGio(J,bg.h),hg)}, viền đỏ.`:''))),
   gapNho('Trực '+n.truc+', tiết '+tiet.nay.ten,null,tao('div',{class:'hai'},tao('span',{},'Trực'),tao('b',{},n.truc),tao('span',{},'Tiết khí'),tao('b',{},tiet.nay.ten),
    hn?tao('span',{},'Bắt đầu hôm nay'):tao('span',{},'Từ ngày'),tao('b',{},hn?tiet.nay.gio:ngayChu(L.duong(tiet.nay.j))),
    ...(tiet.sau?[tao('span',{},'Tiết sau: '+tiet.sau.ten),tao('b',{},ngayChu(L.duong(tiet.sau.j)))]:[])))),
  J<L.jd(1,1,1946)?tao('p',{class:'nhat',style:'margin:14px 4px 0'},'Trước 1946 mỗi nơi in lịch một khác, ngày âm có thể lệch 1 ngày.'):J>=L.jd(1,1,1968)&&J<=L.jd(31,12,1975)?tao('p',{class:'nhat',style:'margin:14px 4px 0'},'Từ 1968 đến 1975, lịch in ở miền Nam có tháng lệch 1 ngày so với lịch này.'):''].filter(Boolean));
 if(huong&&!matchMedia('(prefers-reduced-motion:reduce)').matches)to.querySelector('.dia').animate([{translate:`${huong*34}px`,opacity:.3},{translate:'0px',opacity:1}],{duration:170,easing:'ease-out'});
}
const T1=s=>s[0].toUpperCase()+s.slice(1);
function doi(k){const j=giu(J+k);if(j===J)return bao(`Lịch có từ năm ${L.NAM_DAU} đến ${L.NAM_CUOI}.`);J=j;veNay(k);capTren();giuLui()}
function vuot(e,f){let x,y,c;e.addEventListener('pointerdown',v=>{x=v.clientX;y=v.clientY;c=x>24});e.addEventListener('pointerup',v=>{if(!c)return;c=0;const a=v.clientX-x,b=v.clientY-y;if(Math.abs(a)>50&&Math.abs(a)>1.6*Math.abs(b)){f(a<0?1:-1);chan=Date.now()}});e.addEventListener('pointercancel',()=>c=0)}
let chan=0;document.addEventListener('click',e=>{if(Date.now()-chan<60){e.stopPropagation();e.preventDefault()}},true);

/* ---- Tháng ---- */
function doiThang(k){let m=TH.m+k,y=TH.y;if(m<1){m=12;y--}if(m>12){m=1;y++}if(y<L.NAM_DAU||y>L.NAM_CUOI)return bao(`Lịch có từ năm ${L.NAM_DAU} đến ${L.NAM_CUOI}.`);TH={m,y};veThang()}
function veThang(){
 const j1=L.jd(1,TH.m,TH.y),so=(TH.m===12?L.jd(1,1,TH.y+1):L.jd(1,TH.m+1,TH.y))-j1,lui=j1%7,nay=L.bayGio().j,ds=[],o=[];   // j%7: 0 là thứ Hai
 for(let i=0;i<lui;i++)o.push(tao('span',{class:'o ngoai'}));
 for(let i=0;i<so;i++){const n=L.ngay(j1+i),dau=n.am.d===1||i===0;if(n.le.length)ds.push(n);
  o.push(tao('button',{class:'o'+(n.w===0?' cn':'')+(n.nghi?' nghi':'')+(n.j===nay?' nay':'')+(n.am.d===1?' dau':'')+(n.le.length?' cole':''),'aria-label':`${n.thu} ngày ${n.d}, âm lịch ${n.am.d} tháng ${n.am.m}${n.am.nhuan?' nhuận':''}${n.le.length?', '+n.le.join(', '):''}`,onclick:()=>{J=n.j;sang('nay')}},tao('b',{},String(n.d)),tao('small',{},n.am.d+(dau?'/'+n.am.m+(n.am.nhuan?'n':''):''))))}
 const a=L.ngay(j1),b=L.ngay(j1+so-1),l=tao('div',{class:'luoi'},['T2','T3','T4','T5','T6','T7','CN'].map(t=>tao('div',{class:'t'+(t==='CN'?' do':'')},t)),o);vuot(l,doiThang);
 $('#thang').replaceChildren(tao('div',{class:'dauthang'},tao('button',{'aria-label':'Tháng trước',onclick:()=>doiThang(-1)},'‹'),tao('button',{class:'chon',onclick:chonThang},`Tháng ${TH.m}, ${TH.y} ▾`,tao('small',{},a.ccNam===b.ccNam?'Năm '+a.ccNam:a.ccNam+' sang '+b.ccNam)),tao('button',{'aria-label':'Tháng sau',onclick:()=>doiThang(1)},'›')),l);
 $('#le').replaceChildren(tao('h2',{},'Ngày lễ trong tháng'),ds.length?tao('ul',{class:'dsle'},ds.map(n=>tao('li',{},tao('b',{class:n.nghi?'do':''},n.d+'/'+n.m),tao('span',{},n.le.join(', '))))):tao('p',{class:'nhat',style:'margin:0'},'Tháng này không có ngày lễ.'));
}
const so=(ph,v,max)=>tao('input',{type:'text',inputmode:'numeric',maxlength:max,placeholder:ph,'aria-label':ph,value:v??'',autocomplete:'off'});
const doc=e=>/^\d+$/.test(e.value.trim())?+e.value:NaN;
function mo(...c){const h=$('#hop');h.replaceChildren(...c.flat());if(!h.open)h.showModal();h.scrollTop=0;h.oninput=null;giuLui()}
const dong=()=>$('#hop').close();$('#hop').addEventListener('close',()=>{if(TIN.parentNode!==document.body)document.body.append(TIN)});$('#hop').addEventListener('click',e=>{if(e.target===$('#hop'))dong()});
function chonThang(){
 const m=tao('select',{'aria-label':'Tháng'},Array.from({length:12},(_,i)=>tao('option',{value:i+1,selected:i+1===TH.m},'Tháng '+(i+1)))),y=so('Năm',TH.y,4),loi=tao('p',{class:'loi',role:'alert'});
 mo(tao('h1',{},'Đi tới tháng'),tao('div',{class:'nhom',style:'margin-bottom:15px'},m,y),loi,tao('button',{class:'nut',onclick:()=>{const n=doc(y);if(!(n>=L.NAM_DAU&&n<=L.NAM_CUOI))return loi.textContent=`Năm phải từ ${L.NAM_DAU} đến ${L.NAM_CUOI}.`;TH={m:+m.value,y:n};dong();veThang()}},'Xem'),tao('button',{class:'nut phu',onclick:()=>{TH=L.duong(L.bayGio().j);dong();veThang()}},'Tháng này'));
}
function veDoi(){
 let kieu='d';const t=L.duong(J),d=so('Ngày',t.d,2),m=so('Tháng',t.m,2),y=so('Năm',t.y,4),nh=tao('input',{type:'checkbox'}),hn=tao('label',{class:'gat',hidden:true},'Tháng nhuận',nh),kq=tao('div',{class:'bao',role:'status'}),nut=tao('button',{class:'nut',style:'margin-top:14px'},'Mở ngày này');let j=null;
 const tinh=()=>{const a=doc(d),b=doc(m),c=doc(y);j=null;let s='';hn.style.display=kieu==='a'&&L.cacThang(c).some(x=>x.nhuan&&x.m===b)?'':'none';
  if([a,b,c].some(isNaN))s='Nhập đủ ngày, tháng, năm.';else if(c<L.NAM_DAU||c>L.NAM_CUOI)s=`Ngoài phạm vi hỗ trợ. Lịch có từ năm ${L.NAM_DAU} đến ${L.NAM_CUOI}.`;
  else if(kieu==='d'){if(!L.hopLe(a,b,c))s='Không có ngày này.';else j=L.jd(a,b,c)}
  else{j=L.amSangDuong(a,b,c,nh.checked&&hn.style.display==='');if(j===null){const th=L.cacThang(c).find(x=>x.m===b);s=th&&a===30&&th.du===29?`Tháng ${b} âm năm ${c} chỉ có 29 ngày.`:'Không có ngày này, hoặc ngoài phạm vi hỗ trợ.'}}
  if(j!==null){const n=L.ngay(j);s=kieu==='d'?`Âm lịch: ngày ${n.am.d} ${thangAm(n.am)}, năm ${n.ccNam} (${n.am.y})`:`Dương lịch: ${n.thu}, ${ngayChu(n)}`}
  kq.textContent=s;nut.style.display=j===null?'none':''};
 const rd=(v,t)=>tao('label',{},tao('input',{type:'radio',name:'kieu',checked:v==='d',onchange:()=>{kieu=v;tinh()}}),tao('span',{},t));
 [d,m,y].forEach(e=>e.oninput=tinh);nh.onchange=tinh;nut.onclick=()=>{J=j;sang('nay')};
 $('#doi').replaceChildren(tao('div',{class:'nhom',style:'margin-bottom:14px'},rd('d','Dương sang âm'),rd('a','Âm sang dương')),tao('div',{class:'ba'},d,m,y),hn,kq,nut);tinh();
}

/* ---- La bàn ---- */
const H8=['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'],SON='Tý Quý Sửu Cấn Dần Giáp Mão Ất Thìn Tốn Tỵ Bính Ngọ Đinh Mùi Khôn Thân Canh Dậu Tân Tuất Càn Hợi Nhâm'.split(' ');
const huong8=d=>H8[Math.round(d/45)%8],son24=d=>SON[Math.round(d/15)%24];
(()=>{const s='http://www.w3.org/2000/svg',g=$('#dia'),e=(t,a,x)=>{const n=document.createElementNS(s,t);for(const k in a)n.setAttribute(k,a[k]);if(x)n.textContent=x;g.append(n)};
 e('circle',{r:168,fill:'var(--diu)'});e('circle',{r:122,fill:'var(--giay)',stroke:'var(--vach)'});e('circle',{r:76,fill:'none',stroke:'var(--vach)'});
 for(let i=0;i<72;i++)e('line',{y1:-168,y2:i%3?-163:-157,stroke:'var(--nhat)','stroke-width':i%3?1:1.8,transform:`rotate(${i*5})`});
 SON.forEach((t,i)=>{e('text',{y:-135,'text-anchor':'middle','font-size':12.5,'font-weight':600,fill:i%6===0?'var(--do)':'var(--muc)',transform:`rotate(${i*15})`},t);e('line',{y1:-122,y2:-152,stroke:'var(--vach)',transform:`rotate(${i*15+7.5})`})});
 H8.forEach((t,i)=>e('text',{y:i%2?-93:-91,'text-anchor':'middle','font-size':i%2?12.5:20,'font-weight':i%2?600:800,fill:i===0?'var(--do)':'var(--muc)',transform:`rotate(${i*45})`},t));
 e('path',{d:'M0-70 9 0H-9z',fill:'var(--do)'});e('path',{d:'M0 70 9 0H-9z',fill:'var(--vach)'});e('circle',{r:5,fill:'var(--muc)'})})();
let goc=null,tho=null,gocVe=0,giuSo=false,choCB;
const chuan=d=>((d%360)+360)%360;
function veBan(){if(goc===null)return;const g=Math.round(goc)%360;$('#lbdo').textContent=g+'°';$('#lbh').textContent=huong8(goc);const p=AI.ban.p;$('#lbson').textContent='Sơn '+son24(goc)+(p?'. '+p.goi+': '+(s=>s+(ND_PT.sao[s][0]?', hợp':', không hợp'))(BATTRACH.sao(cungPhi(p),huong8(goc))):'');let x=-goc-gocVe;x=((x+540)%360+360)%360-180;gocVe+=x;$('#dia').setAttribute('transform',`rotate(${gocVe})`)}
window.nhanHuong=(d,tin)=>{ // Android gọi: độ so với bắc từ, độ tin cậy 0–3 (-1: máy không có cảm biến)
 clearTimeout(choCB);const b=$('#lbbao');
 if(tin===-1){$('#lbh').textContent='Máy này không có la bàn';b.hidden=false;b.textContent='Máy này thiếu cảm biến từ nên không đo được hướng. Các mục khác vẫn dùng bình thường.';$('#lbghi').disabled=$('#lbgiu').disabled=true;$('#lbghi').style.opacity=$('#lbgiu').style.opacity=.45;return}
 b.hidden=tin>=2;b.textContent='Số đo chưa chắc. Cầm máy xoay hình số 8 vài vòng, tránh xa loa, tủ sắt, ốp có nam châm.';
 if(giuSo)return;tho=d;goc=chuan(d+D.lech);veBan()};
function bamBan(bat){if(bat){if(MAY)MAY.batLaBan();else batWeb()}else if(MAY)MAY.tatLaBan();else tatWeb()}
/* La bàn khi mở bằng trình duyệt điện thoại */
let ngheWeb=0;const duWeb=e=>{let g;if(typeof e.webkitCompassHeading==='number')g=e.webkitCompassHeading;else if(e.absolute&&e.alpha!==null){const r=Math.PI/180,a=e.alpha*r,b=e.beta*r,c=e.gamma*r;if(Math.abs(e.beta)<50)g=360-e.alpha;else{const x=-Math.cos(a)*Math.sin(c)-Math.sin(a)*Math.sin(b)*Math.cos(c),y=-Math.sin(a)*Math.sin(c)+Math.cos(a)*Math.sin(b)*Math.cos(c);g=Math.atan2(x,y)/r}}else return;nhanHuong(chuan(g+((screen.orientation&&screen.orientation.angle)||0)),e.webkitCompassAccuracy>25||e.webkitCompassAccuracy<0?1:3)};
function tatWeb(){clearTimeout(choCB);if(ngheWeb){ngheWeb=0;removeEventListener('deviceorientationabsolute',duWeb);removeEventListener('deviceorientation',duWeb)}}
function batWeb(){const nghe=()=>{tatWeb();ngheWeb=1;addEventListener('deviceorientationabsolute',duWeb);addEventListener('deviceorientation',duWeb);choCB=setTimeout(()=>nhanHuong(0,-1),1800)},X=window.DeviceOrientationEvent;
 if(X&&X.requestPermission){const b=$('#lbbao');$('#lbh').textContent='La bàn đang tắt';b.hidden=false;b.replaceChildren(tao('button',{class:'nut',onclick:()=>X.requestPermission().then(k=>{if(k==='granted'){$('#lbh').textContent='Đang chờ cảm biến';b.hidden=true;nghe()}else b.textContent='Điện thoại chưa cho phép dùng cảm biến. Đóng hẳn trình duyệt rồi mở lại để được hỏi lần nữa.'}).catch(()=>nhanHuong(0,-1))},'Bật la bàn'))}else nghe()}
$('#lbgiu').onclick=e=>{if(goc===null)return;giuSo=!giuSo;e.target.textContent=giuSo?'Đo tiếp':'Giữ số'};
const chinh=k=>{D.lech=Math.max(-180,Math.min(180,D.lech+k));luu();$('#lv').textContent=(D.lech>0?'+':'')+D.lech+'°';if(tho!==null){goc=chuan(tho+D.lech);veBan()}};$('#lt').onclick=()=>chinh(-1);$('#lc').onclick=()=>chinh(1);
$('#lbghi').onclick=()=>{if(goc===null)return bao('Chưa đo được hướng.');const d=Math.round(goc)%360,ten=so('Ví dụ: cửa chính nhà cũ','',40);ten.inputMode='text';
 const ghi=t=>{D.huong.unshift({id:Date.now().toString(36),ten:t,do:d,j:L.bayGio().j});luu();dong();veHuong();bao('Đã ghi '+t+': '+d+'° '+huong8(d))};
 mo(tao('h1',{},`${d}° ${huong8(d)}, sơn ${son24(d)}`),tao('p',{class:'nhat',style:'margin:-8px 0 14px'},'Đây là hướng của gì?'),['Hướng cửa','Hướng ban công','Hướng giường','Hướng bàn làm việc','Hướng bếp','Hướng bàn thờ','Hướng mộ'].map(t=>tao('button',{class:'nut phu',onclick:()=>ghi(t)},t)),tao('label',{class:'o1',style:'margin-top:15px'},tao('span',{},'Tên khác'),ten),tao('button',{class:'nut',onclick:()=>ten.value.trim()?ghi(ten.value.trim()):ten.focus()},'Ghi tên này'))};
function veLaBan(){const a=AI.ban;if(a.p===undefined&&hs())a.p={...hs(),toi:true};lamMoi(a);chinh(0);veHuong();veBan()}
function veHuong(){const ds=D.huong,p=AI.ban.p,c=p&&cungPhi(p);$('#lbds').replaceChildren(...(ds.length?ds.map(h=>{const q=c&&!/mộ/i.test(h.ten)&&BATTRACH.sao(c,huong8(h.do));return tao('div',{class:'muc'},tao('div',{},tao('b',{},h.ten),tao('span',{class:'nhat'},`${h.do}° ${huong8(h.do)}, sơn ${son24(h.do)}`+(q?(ND_PT.sao[q][0]?'. Hợp với ':'. Không hợp với ')+p.goi+'.':''))),q?theSao(q):null,tao('button',{class:'x','aria-label':'Xóa '+h.ten,onclick:()=>{D.huong=D.huong.filter(x=>x!==h);luu();veHuong()}},'Xóa'))}):[tao('p',{class:'nhat',style:'margin:0'},'Áp cạnh trên của máy theo hướng cần đo rồi bấm "Ghi hướng này".')]))}

/* ---- Thông báo ---- */
const loiNhac=j=>{const n=L.ngay(j),x=NGAYTOT.xem(j);return [`${n.thu} ${n.d}/${n.m}, âm lịch ${n.am.d}/${n.am.m}${n.am.nhuan?' nhuận':''}`,(n.le.length?n.le.join(', ')+'. ':'')+`Ngày ${n.ccNgay}, trực ${n.truc}, ${x.hoang?'hoàng đạo':'hắc đạo'}. ${NGAYTOT.phamLon(x).length?`Ngày ${NGAYTOT.phamLon(x).map(k=>ND_NGAY.kieng[k][0]).join(', ')}, chưa nên khởi sự việc lớn. `:''}Nên: ${NGAYTOT.nen(x).toLowerCase()}. Giờ hoàng đạo từ sáng đến tối: ${n.gio.filter(c=>c>=3&&c<=10).map(c=>L.CHI[c]+' ('+L.khungGio(c)+')').join(', ')}.`]};
/* D.nhac: mỗi sáng; D.nhacle: chỉ mùng 1, Rằm và chiều trước đó */
function loiSang(j,p){const c=loiNhac(j),l=nhacLe(j);if(p){const x=loiRieng(p,j);return [c[0],(l?l+' ':'')+x.cau]}return [c[0],(l?l+' ':'')+c[1]]}
function datNhac(im){if(!D.nhac&&!D.nhacle)return MAY.tatNhac();const [h,p]=D.gio.split(':').map(Number),j=L.bayGio().j,o={};const q=hs()&&{...hs(),toi:true};if(!D.nhac)o.im=1;for(let i=0;i<400&&L.trong(j+i);i++)if(D.nhac||nhacLe(j+i))o[j+i]=loiSang(j+i,i<45&&q);MAY.datNhac(h*60+p,JSON.stringify(o));if(!im)bao(`Sẽ nhắc lúc ${D.gio} ${D.nhac?'mỗi ngày':'mùng 1, Rằm và ngày trước đó'}.`)}
let xinCho='nhac';window.traQuyen=ok=>{D[xinCho]=!!ok;luu();if(xinCho==='nhactin'){datTin();if(ok)bao('App sẽ báo khi có thư và khi cây cần tưới.');if(muc==='cay')giuCuon(veCay);if(muc==='caidat')veCaiDat();return}if(ok)datNhac();else bao(`Điện thoại đang chặn thông báo. Vào Cài đặt, Ứng dụng, ${TENAPP()} để cho phép.`);veCaiDat()};

/* ---- Chuyển mục ---- */
/* Phím lùi của điện thoại khi mở bằng trình duyệt */
let coLui=false;function giuLui(){if(MAY||coLui||(muc==='nay'&&J===L.bayGio().j&&!$('#hop').open&&!moM))return;try{history.pushState({lv:1},'');coLui=true}catch(e){}}
addEventListener('popstate',()=>{if(MAY)return;coLui=false;nutLui();giuLui()});
function sang(t){if(t!=='xem')document.body.classList.remove('xemweb');if(muc==='cungho')thoiLe();if(muc==='lam')thoiLam();if(muc==='tu')thoiTu();if(muc==='xem'){thoiLam()}if(t!=='hopthu')thuMo='';if(t!=='luanque')queMo='';if(muc==='laban'&&t!=='laban')bamBan(false);const cu=muc;muc=t;document.body.dataset.muc=t;document.querySelectorAll('section').forEach(s=>s.className=s.id==='s-'+t?'co':'');dongMenu();$('main').scrollTop=0;({nay:veNay,thang:veThang,khan:veKhan,cungho:veHoLe,lam:veLam,tu:veTu,cay:veCay,xem:veXem,hopthu:veHopThu,luanque:veLuanQue,luan:veLuan,ngay:veNgay,ban:vePt,laban:()=>{veLaBan();if(cu!=='laban')bamBan(true)},doi:veDoi,le:veLe,ho:veHo,caidat:veCaiDat})[t]();capTren();giuLui()}
window.nutLui=()=>{if($('#hop').open){dong();return true}if(moM){dongMenu();return true}if(muc==='khan'&&khanMuc){const k=nacKhan();moKhan(k,k.startsWith('r-')?khanTu:'');return true}if(muc==='cungho'&&luiHo())return true;if(muc==='lam'&&luiLam())return true;if(muc==='tu'&&luiTu())return true;if(muc==='luanque'&&queMo){queMo='';NGHE.dung();veLuanQue();dauTrang();return true}if(muc==='hopthu'&&thuMo){thuMo='';NGHE.dung();veHopThu();dauTrang();return true}if(muc==='luan'&&lgMuc==='hop'&&hopB){hopB=null;veLuan();$('main').scrollTop=0;return true}if(AI[muc]&&(AI[muc].f||(muc!=='ban'&&AI[muc].p&&!AI[muc].p.toi))){const a=AI[muc];if(a.f)a.f=null;else a.p=null;veMuc();$('main').scrollTop=0;return true}if(muc==='ho'&&D.nhap){if(D.nhap.sua){boSua();return true}if(D.nhap.b>1){D.nhap.b--;luu();veHo();$('main').scrollTop=0;return true}}if(muc!=='nay'){J=L.bayGio().j;sang('nay');return true}if(J!==L.bayGio().j){J=L.bayGio().j;veNay();capTren();return true}return false};
const nhip=()=>{const n=L.bayGio();if(n.j!==homTruoc){if(J===homTruoc)J=n.j;homTruoc=n.j;if(muc==='thang')veThang();if(muc==='luan'){lgNg=Math.max(0,lgNg-1);veLuan()}if(muc==='ngay')veNgay();capNhac();if(muc==='khan'&&!khanMuc)veKhan()}if(muc==='nay')veNay()};
let gc=L.chiGio(L.bayGio().h);setInterval(()=>{const n=L.bayGio(),c=L.chiGio(n.h);if(n.j!==homTruoc||c!==gc){gc=c;nhip()}},15e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){nhip();demThu();if(muc==='cay')veCay();if(CN.co)MAY.kiemTra(false)}if(muc==='laban')bamBan(!document.hidden)});
doCo();datNen();maySang.addEventListener('change',()=>{if(D.nen==='may'){datNen();veLaiMuc()}});
khoiMenu();veNay();capTren();capNhac();datTin();demThu();setInterval(demThu,15e3);if(MAY&&MAY.tinMo){const m=MAY.tinMo();if(m)moTin(m)}if(MAY&&MAY.linkMo){const l=MAY.linkMo();if(l)moLink(l)}
if(D.ban){delete D.ban;luu()}veQc();batSw();napLink();window.addEventListener('hashchange',napLink);
if(CN.co)batCn();                                     // luôn để cuối cùng: báo cho Android là bản này chạy được
