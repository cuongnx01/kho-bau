'use strict';
/* Hồ sơ của chính người dùng: nhập 5 bước, bắt buộc đủ. v: dữ liệu thô đang nhập; D.toi: hồ sơ đã xong; D.nhap: bản đang nhập dở */
const KHUNG=[['k0a','Tý, 0h–1h'],...Array.from({length:11},(_,i)=>['k'+(i+1),`${LICH.CHI[i+1]}, ${i*2+1}h–${i*2+3}h`]),['k0b','Tý, 23h–24h']];
const QH={bo:['Bố','nam'],me:['Mẹ','nu'],vo:['Vợ','nu'],chong:['Chồng','nam'],anh:['Anh','nam'],chi:['Chị','nu'],emt:['Em trai','nam'],emg:['Em gái','nu'],cont:['Con trai','nam'],cong:['Con gái','nu']};
const TENBUOC=['','Bản thân','Hôn nhân','Gia đình','Sức khỏe','Công việc'];
const nMoi=()=>({k:'d',d:'',m:'',y:'',nh:''}),vMoi=()=>({ten:'',gt:'',ngay:nMoi(),gio:'',gp:'',hn:'',cuoi:nMoi(),lyhon:nMoi(),ban:{gt:'',nam:''},bo:{tt:'',nam:''},me:{tt:'',nam:''},bc:{qh:'',nam:''},ace:{co:'',ds:[]},con:{co:'',ds:[]},cao:'',nang:'',viec:''});
// chỉ nhận đúng những ô đã biết, dạng chữ
const sach=(mau,x)=>{const r={};for(const k in mau){const a=mau[k],b=x&&x[k];r[k]=typeof a==='string'?(typeof b==='string'?b.slice(0,60):a):Array.isArray(a)?(Array.isArray(b)?b.slice(0,30).map(z=>sach({qh:'',nam:'',mat:''},z)):[]):sach(a,b)}return r};
const nguyen=s=>/^\d+$/.test(String(s).trim())?+s:NaN,thapPhan=s=>/^\d+([.,]\d+)?$/.test(String(s).trim())?+String(s).trim().replace(',','.'):NaN;
const coNhuan=n=>n.k==='a'&&LICH.cacThang(nguyen(n.y)).some(t=>t.nhuan&&t.m===nguyen(n.m));
function doNgay(n){const L=LICH,[a,b,c]=[n.d,n.m,n.y].map(nguyen);if([a,b,c].some(isNaN))return {loi:'Nhập đủ ngày, tháng, năm.'};if(c<L.NAM_DAU||c>L.NAM_CUOI)return {loi:`Năm phải từ ${L.NAM_DAU} đến ${L.NAM_CUOI}.`};
 if(n.k==='d')return L.hopLe(a,b,c)?{j:L.jd(a,b,c)}:{loi:'Không có ngày này, kiểm tra lại ngày tháng.'};
 const nh=n.nh==='1'&&coNhuan(n),j=L.amSangDuong(a,b,c,nh);if(j!==null)return {j};const t=L.cacThang(c).find(x=>x.m===b&&x.nhuan===nh);return {loi:t&&a===30&&t.du===29?`Tháng ${b}${nh?' nhuận':''} âm năm ${c} chỉ có 29 ngày.`:'Không có ngày âm này, kiểm tra lại.'}}
const tuoiThat=(j,nay=LICH.bayGio().j)=>{const a=LICH.duong(j),b=LICH.duong(nay);return b.y-a.y-(b.m<a.m||(b.m===a.m&&b.d<a.d)?1:0)};
const laNho=v=>{const r=doNgay(v.ngay);return r.j!==undefined&&tuoiThat(r.j)<18};
function loiBuoc(v,b){const L=LICH,nay=L.bayGio().j,yn=L.duong(nay).y,sinh=doNgay(v.ngay),namSinh=sinh.j===undefined?0:L.am(sinh.j).y;
 const nam=(s,ai,tu=1850)=>{const y=nguyen(s);return isNaN(y)?`Nhập năm sinh của ${ai}.`:y<tu||y>yn?`Năm sinh của ${ai} chưa đúng.`:''};
 if(b===1){if(v.ten.trim().split(/\s+/).length<2)return 'Nhập đầy đủ họ và tên.';if(!v.gt)return 'Chọn giới tính.';if(sinh.loi)return 'Ngày sinh: '+sinh.loi;if(sinh.j>nay)return 'Ngày sinh đang ở tương lai.';if(!v.gio)return 'Chọn giờ sinh, hoặc chọn "Không nhớ".';if(v.gio==='gio'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.gp))return 'Nhập giờ phút sinh.';if(v.gio!=='gio'&&v.gio!=='khong'&&!KHUNG.some(k=>k[0]===v.gio))return 'Chọn lại giờ sinh.';return ''}
 if(b===2){if(!ND_HC.hn[v.hn])return 'Chọn tình trạng hôn nhân.';if(laNho(v))return v.hn==='docthan'?'':'Dưới 18 tuổi thì chọn Độc thân.';
  for(const [k,o,t] of [['kethon','cuoi','Ngày cưới'],['lyhon','lyhon','Ngày ly hôn']])if(v.hn===k){const r=doNgay(v[o]);if(r.loi)return t+': '+r.loi;if(r.j>nay)return t+' đang ở tương lai.';if(tuoiThat(sinh.j,r.j)<14)return t+' sớm quá so với ngày sinh, kiểm tra lại.'}
  if(v.hn==='yeu'||v.hn==='timhieu'){if(!['nam','nu'].includes(v.ban.gt))return 'Chọn giới tính của đối phương.';const e=nam(v.ban.nam,'đối phương');if(e)return e;if(yn-nguyen(v.ban.nam)<18)return 'Phần này chỉ dành cho khi cả hai từ 18 tuổi.'}return ''}
 if(b===3){for(const [k,t] of [['bo','bố'],['me','mẹ']]){if(!['song','mat','kr'].includes(v[k].tt))return `Chọn tình trạng của ${t}.`;if(v[k].tt!=='kr'){const e=nam(v[k].nam,t);if(e)return e;if(namSinh-nguyen(v[k].nam)<10)return `Năm sinh của ${t} chưa hợp với năm sinh của mình.`}}
  if(v.hn==='kethon'){if(!['vo','chong'].includes(v.bc.qh))return 'Chọn vợ hoặc chồng.';const t=QH[v.bc.qh][0].toLowerCase(),e=nam(v.bc.nam,t);if(e)return e;if(yn-nguyen(v.bc.nam)<18)return `Năm sinh của ${t} chưa đúng.`}
  for(const [k,t,ds] of [['ace','anh, chị, em',['anh','chi','emt','emg']],...(laNho(v)?[]:[['con','con',['cont','cong']]])]){const o=v[k];if(!['co','khong'].includes(o.co))return `Chọn có hay không có ${t}.`;if(o.co==='khong')continue;if(!o.ds.length)return `Thêm ít nhất một người ở phần ${t}.`;
   for(const p of o.ds){if(!ds.includes(p.qh))return `Chọn quan hệ ở phần ${t}.`;const q=QH[p.qh][0].toLowerCase(),e=nam(p.nam,q);if(e)return e;const y=nguyen(p.nam);if((k==='con'&&y-namSinh<10)||(['anh','chi'].includes(p.qh)&&y>namSinh)||(p.qh.startsWith('em')&&y<namSinh))return `Năm sinh của ${q} chưa hợp với năm sinh của mình.`}}return ''}
 if(b===4){const c=thapPhan(v.cao),n=thapPhan(v.nang);if(!(c>=40&&c<=250))return 'Chiều cao tính bằng cm, ví dụ 165.';if(!(n>=2&&n<=300))return 'Cân nặng tính bằng kg, ví dụ 58.';return ''}
 return ND_HC.viec[v.viec]?'':'Chọn tình trạng công việc.'}
const buocLoi=v=>[1,2,3,4,5].find(b=>loiBuoc(v,b))||0;
function dungHoSo(v,id){const t=LICH.duong(doNgay(v.ngay).j),ten=v.ten.trim().replace(/\s+/g,' ');v.ten=ten;return {id:id||Date.now().toString(36),ten,goi:ten.split(' ').pop(),d:t.d,m:t.m,y:t.y,gt:v.gt,gio:v.gio==='khong'?'':v.gio==='gio'?v.gp:v.gio,v}}
/* Hồ sơ cũ (nhiều người, bản 1.4 trở về trước) thành bản nhập dở */
const tuCu=(h,v)=>Object.assign(v,{ten:h.ten,gt:h.gt,ngay:{k:'d',d:String(h.d),m:String(h.m),y:String(h.y),nh:''},gio:h.gio===''?'':h.gio.includes(':')?'gio':h.gio,gp:h.gio.includes(':')?h.gio:''});
function chuyenCu(d){if(Array.isArray(d.hoso)&&d.hoso.length&&!d.toi&&!d.nhap){d.cu=d.hoso;d.nhap={b:1,sua:false,v:tuCu(d.hoso.find(h=>h.id===d.dang)||d.hoso[0],vMoi())};(d.huong||[]).forEach(h=>{const p=d.cu.find(x=>x.id===h.hs);if(d.cu.length>1&&p&&p.id!==d.dang)h.ten=(h.ten+' ('+p.ten+')').slice(0,60)})}delete d.hoso;delete d.dang;return d}

const hs=()=>D.toi;
const gioCua=h=>h.gio===''?null:h.gio.includes(':')?+h.gio.split(':')[0]:h.gio==='k0a'?0:h.gio==='k0b'?23:+h.gio.slice(1)*2;
/* Người thân dùng để xem tuổi. caMat: lấy cả người đã mất */
function nguoiNha(p,caMat){const v=p.v,r=[],them=(id,qh,nam,mat)=>{if(!mat||caMat)r.push({id,qh,ten:QH[qh][0],nam:+nam,gt:QH[qh][1],mat:!!mat})};
 if(v.hn==='kethon')them('bc',v.bc.qh,v.bc.nam);if((v.hn==='yeu'||v.hn==='timhieu')&&!laNho(v))r.push({id:'ban',qh:'ban',ten:v.hn==='yeu'?'Người yêu':'Người đang tìm hiểu',nam:+v.ban.nam,gt:v.ban.gt,mat:false});
 for(const k of ['bo','me'])if(v[k].tt!=='kr')them(k,k,v[k].nam,v[k].tt==='mat');if(v.ace.co==='co')v.ace.ds.forEach((x,i)=>them('ace'+i,x.qh,x.nam,x.mat));if(v.con.co==='co'&&!laNho(v))v.con.ds.forEach((x,i)=>them('con'+i,x.qh,x.nam,x.mat));
 r.forEach(a=>{if(r.filter(b=>b.ten===a.ten).length>1)a.so=true});r.forEach(a=>{if(a.so)a.ten+=' '+a.nam});return r}
const ngayCuoi=p=>p&&p.v.hn==='kethon'?doNgay(p.v.cuoi).j:null;
const kyNiem=(p,j)=>{const c=ngayCuoi(p);if(!c)return 0;const a=L.duong(c),b=L.duong(j);return a.d===b.d&&a.m===b.m?b.y-a.y:0};
const bmi=p=>thapPhan(p.v.nang)/(thapPhan(p.v.cao)/100)**2;
/* Hợp tuổi: so con giáp và mệnh */
const HANHSINH=['Mộc','Hỏa','Thổ','Kim','Thủy'];
function hopTuoi(a,b){const x=L.chiNam(a),y=L.chiNam(b),h=L.napAm(a).hanh,k=L.napAm(b).hanh,d=(HANHSINH.indexOf(k)-HANHSINH.indexOf(h)+5)%5;
 const [n,m]=x===y?['Cùng con giáp',1]:NGAYTOT.tamhop(x,y)?['Tam hợp',2]:NGAYTOT.luchop(x,y)?['Lục hợp',2]:NGAYTOT.xung(x,y)?['Xung',-1]:['Không xung',0];
 return {n,m,menh:d===0?`cùng mệnh ${h}`:d===1?`mệnh ${h} sinh ${k}`:d===4?`mệnh ${k} sinh ${h}`:d===2?`mệnh ${h} khắc ${k}`:`mệnh ${k} khắc ${h}`}}

/* ---- Màn nhập ---- */
function batDau(){D.nhap={b:1,sua:false,v:vMoi()};luu();veHo();$('main').scrollTop=0;giuLui()}
function suaBuoc(b){D.nhap={b,sua:true,v:JSON.parse(JSON.stringify(D.toi.v))};luu();veHo();$('main').scrollTop=0;giuLui()}
function boSua(){D.nhap=null;luu();veHo();$('main').scrollTop=0}
const veLai=()=>{const y=$('main').scrollTop,a=document.activeElement,k=a&&a.dataset?a.dataset.k:'';veHo();$('main').scrollTop=y;if(k){const e=document.querySelector(`#ho [data-k="${k}"]`);e&&e.focus({preventScroll:true})}};
let soTen=0;
const chonMot=(ds,gt,f,cls='chip')=>{const n='r'+(++soTen);return tao('div',{class:cls,role:'radiogroup'},ds.map(([k,t])=>tao('label',{},tao('input',{type:'radio',name:n,value:k,checked:gt===k,'data-k':n+k,onchange:()=>f(k)}),tao('span',{},t))))};
const oChu=(ph,gt,f,max,p={})=>{const e=so(ph,gt,max);for(const k in p)e.setAttribute(k,p[k]);e.oninput=()=>{f(e.value);luu();xoaLoi()};return e};
const xoaLoi=()=>{const e=$('#ho .loi');if(e)e.textContent=''};
function oNgay(n,ten){const kq=tao('div',{class:'nhat',style:'margin-top:7px',role:'status'}),ck=tao('input',{type:'checkbox',checked:n.nh==='1',onchange:e=>{n.nh=e.target.checked?'1':'';luu();tinh()}}),nh=tao('label',{class:'gat'},'Tháng nhuận',ck);
 const tinh=()=>{const co=coNhuan(n);nh.style.display=co?'':'none';if(!co&&n.nh){n.nh='';ck.checked=false}const r=doNgay(n);if(r.j===undefined){kq.textContent=n.d&&n.m&&n.y.length===4?r.loi:'';return}const t=L.ngay(r.j);kq.textContent=n.k==='d'?`Âm lịch: ${t.am.d}/${t.am.m}${t.am.nhuan?' nhuận':''} năm ${t.ccNam} (${t.am.y})`:`Dương lịch: ${t.thu}, ${ngayChu(t)}`};
 const o=[['Ngày','d',2],['Tháng','m',2],['Năm','y',4]].map(([t,k,x])=>oChu(t,n[k],s=>{n[k]=s.trim();tinh()},x));
 const g=tao('fieldset',{},tao('legend',{},ten),chonMot([['d','Ngày dương'],['a','Ngày âm']],n.k,k=>{n.k=k;luu();tinh();xoaLoi()},'nhom'),tao('div',{class:'ba',style:'margin-top:9px'},o),nh,kq);tinh();return g}
const oNhan=(t,...c)=>tao('fieldset',{},tao('legend',{},t),...c);
const oNam=(o,k,ai)=>oChu('Năm sinh',o[k],s=>o[k]=s.trim(),4,{'aria-label':'Năm sinh của '+ai});
function thanBuoc(v,b){const dat=(o,k)=>x=>{o[k]=x;luu();veLai()};
 if(b===1){const cu=(D.cu||[]).filter(()=>!D.nhap.sua);const gp=tao('input',{type:'time',value:v.gp,'aria-label':'Giờ phút sinh',style:'margin-top:9px'+(v.gio==='gio'?'':';display:none'),oninput:e=>{v.gp=e.target.value;luu();xoaLoi()}});
  return [cu.length>1?oNhan('Hồ sơ cũ nào là của mình?',chonMot(cu.map((h,i)=>[String(i),h.ten]),String(cu.findIndex(h=>h.ten===v.ten&&String(h.y)===v.ngay.y)),i=>{tuCu(cu[+i],v);luu();veLai()})):null,
   tao('label',{class:'o1'},tao('span',{},'Họ và tên đầy đủ'),oChu('Ví dụ: Nguyễn Văn An',v.ten,s=>v.ten=s,60,{inputmode:'text','aria-label':'Họ và tên đầy đủ'})),
   oNhan('Giới tính',chonMot([['nam','Nam'],['nu','Nữ']],v.gt,k=>{v.gt=k;luu();xoaLoi()},'nhom')),oNgay(v.ngay,'Ngày sinh'),
   tao('label',{class:'o1'},tao('span',{},'Giờ sinh'),tao('select',{onchange:e=>{v.gio=e.target.value;gp.style.display=v.gio==='gio'?'':'none';luu();xoaLoi()}},[['','Chọn giờ sinh'],['gio','Biết chính xác giờ phút'],...KHUNG,['khong','Không nhớ']].map(([k,t])=>tao('option',{value:k,selected:k===v.gio},t))),gp),
   tao('p',{class:'nhat',style:'margin:-6px 0 14px'},'Không nhớ giờ sinh thì không lập được lá số tử vi, các mục khác vẫn xem được.')]}
 if(b===2){const nho=laNho(v),o=[oNhan('Tình trạng hôn nhân',chonMot(Object.entries(ND_HC.hn).filter(([k])=>!nho||k==='docthan'),v.hn,dat(v,'hn')))];
  if(nho)o.push(tao('p',{class:'nhat'},'Dưới 18 tuổi thì phần này chỉ có một lựa chọn.'));
  if(!nho&&v.hn==='kethon')o.push(oNgay(v.cuoi,'Ngày kết hôn'));if(!nho&&v.hn==='lyhon')o.push(oNgay(v.lyhon,'Ngày ly hôn'));
  if(!nho&&(v.hn==='yeu'||v.hn==='timhieu'))o.push(oNhan('Giới tính của đối phương',chonMot([['nam','Nam'],['nu','Nữ']],v.ban.gt,k=>{v.ban.gt=k;luu();xoaLoi()},'nhom')),tao('label',{class:'o1'},tao('span',{},'Năm sinh của đối phương'),oNam(v.ban,'nam','đối phương')),luuYNam());return o}
 if(b===3){const cu=(D.cu||[]).filter(h=>!(h.ten===v.ten&&String(h.y)===v.ngay.y)),bm=(k,t)=>oNhan(t,chonMot([['song','Còn sống'],['mat','Đã mất'],['kr','Không rõ']],v[k].tt,dat(v[k],'tt')),v[k].tt&&v[k].tt!=='kr'?tao('div',{style:'margin-top:9px'},oNam(v[k],'nam',t.toLowerCase())):null);
  const nhom=(k,t,ds)=>{const o=v[k];return oNhan(t,chonMot([['co','Có'],['khong','Không có']],o.co,x=>{o.co=x;if(x==='co'&&!o.ds.length)o.ds.push({qh:'',nam:'',mat:''});luu();veLai()},'nhom'),o.co==='co'?[tao('div',{class:'ds',style:'margin-top:9px'},o.ds.map((p,i)=>tao('div',{class:'nguoi'},
    tao('select',{'aria-label':'Quan hệ',onchange:e=>{p.qh=e.target.value;luu();xoaLoi()}},[['','Chọn'],...ds.map(q=>[q,QH[q][0]])].map(([a,c])=>tao('option',{value:a,selected:a===p.qh},c))),oNam(p,'nam','người thứ '+(i+1)),
    tao('label',{class:'mat_'},tao('input',{type:'checkbox',checked:p.mat==='1',onchange:e=>{p.mat=e.target.checked?'1':'';luu()}}),'Đã mất'),tao('button',{class:'x','aria-label':'Bỏ người thứ '+(i+1),onclick:()=>{o.ds.splice(i,1);luu();veLai()}},'Bỏ')))),o.ds.length<30?tao('button',{class:'nut phu',style:'margin-top:9px',onclick:()=>{o.ds.push({qh:'',nam:'',mat:''});luu();veLai()}},'Thêm người'):null]:null)};
  return [cu.length?tao('div',{class:'bao',style:'margin:0 0 14px'},'Người trong hồ sơ cũ: '+cu.map(h=>`${h.ten} (${L.am(L.jd(h.d,h.m,h.y)).y})`).join(', ')+'. Nhập lại vào đúng chỗ bên dưới nếu là người nhà.'):null,luuYNam(),bm('bo','Bố'),bm('me','Mẹ'),
   v.hn==='kethon'?oNhan('Vợ hoặc chồng',chonMot([['vo','Vợ'],['chong','Chồng']],v.bc.qh,k=>{v.bc.qh=k;luu();xoaLoi()},'nhom'),tao('div',{style:'margin-top:9px'},oNam(v.bc,'nam','vợ hoặc chồng'))):null,
   nhom('ace','Anh, chị, em',['anh','chi','emt','emg']),laNho(v)?null:nhom('con','Con cái',['cont','cong'])]}
 if(b===4)return [tao('label',{class:'o1'},tao('span',{},'Chiều cao (cm)'),oChu('Ví dụ: 165',v.cao,s=>v.cao=s.trim(),5,{inputmode:'decimal'})),tao('label',{class:'o1'},tao('span',{},'Cân nặng (kg)'),oChu('Ví dụ: 58',v.nang,s=>v.nang=s.trim(),5,{inputmode:'decimal'})),tao('p',{class:'nhat',style:'margin:-4px 0 14px'},'Chỉ dùng cho lời khuyên sức khỏe chung, không liên quan tới tử vi.')];
 return [oNhan('Tình trạng công việc',chonMot(Object.entries(ND_HC.viec),v.viec,k=>{v.viec=k;luu();xoaLoi()}))]}
const luuYNam=()=>tao('p',{class:'nhat',style:'margin:0 0 14px'},'Ai sinh tháng 1, tháng 2 mà trước Tết thì nhập lùi một năm, vì con giáp tính theo năm âm.');
function veNhap(){soTen=0;const {b,v,sua}=D.nhap,loi=tao('p',{class:'loi',role:'alert'});
 const tiep=()=>{const bao_=(t)=>{loi.textContent=t;loi.scrollIntoView({block:'center'})},e=loiBuoc(v,b);if(e)return bao_(e);
  if(!sua&&b<5){D.nhap.b++;luu();veHo();$('main').scrollTop=0;giuLui();return}
  const k=buocLoi(v);if(k){D.nhap.b=k;luu();veHo();$('main').scrollTop=0;const l=$('#ho .loi');l.textContent=loiBuoc(v,k);return}
  D.toi=dungHoSo(v,D.toi&&D.toi.id);D.nhap=null;delete D.cu;lgNguoi=null;luu();capNhac();veHo();$('main').scrollTop=0;bao(sua?'Đã lưu.':'Xong hồ sơ. Giờ xem được phần Luận giải.')};
 $('#ho').replaceChildren(tao('h1',{},sua?'Sửa: '+TENBUOC[b]:'Hồ sơ của tôi'),sua?'':tao('div',{class:'tiendo',role:'img','aria-label':`Bước ${b} trên 5`},[1,2,3,4,5].map(i=>tao('i',{class:i<=b?'roi':''}))),
  tao('div',{class:'khoi'},sua?null:tao('h2',{},`Bước ${b}/5: ${TENBUOC[b]}`),thanBuoc(v,b),loi,tao('div',{class:'hang'},sua||b>1?tao('button',{class:'nut phu',onclick:()=>{if(sua)return boSua();D.nhap.b--;luu();veHo();$('main').scrollTop=0}},sua?'Bỏ sửa':'Quay lại'):null,tao('button',{class:'nut',onclick:tiep},sua||b===5?'Lưu':'Tiếp tục'))),
  tao('p',{class:'nhat',style:'margin:14px 4px 0'},'Phải nhập đủ 5 phần mới xem được Luận giải. '+(sua?'':'Thoát giữa chừng vẫn còn phần đã nhập. ')+'Thông tin chỉ nằm trong máy này, không gửi đi đâu.'),b===1&&!sua?tao('button',{class:'nut phu',style:'margin-top:14px',onclick:nhapMa},'Nhập từ máy khác'):'')}

/* ---- Màn xem ---- */
function chiTiet(h){const j=L.jd(h.d,h.m,h.y),n=L.ngay(j),na=L.napAm(n.am.y),gi=gioCua(h),nay=L.am(L.bayGio().j),r=[['Giới tính',h.gt==='nam'?'Nam':'Nữ'],['Ngày sinh',`${n.thu}, ${ngayChu(h)}`],['Âm lịch',`${n.am.d}/${n.am.m}${n.am.nhuan?' nhuận':''} năm ${n.ccNam}`],['Giờ sinh',gi===null?'Không nhớ':h.gio.includes(':')?h.gio+', giờ '+L.CHI[L.chiGio(gi)]:KHUNG.find(k=>k[0]===h.gio)[1]],['Tuổi âm (tuổi mụ)',nay.y-n.am.y+1+' tuổi'],['Mệnh',`${na.hanh} (${na.ten})`],['Cung phi',`${cungPhi(h)}, ${ND_PT.cung[cungPhi(h)][1]}`],['Can Chi ngày sinh',L.cc(L.canNgay(gi===23?j+1:j),L.chiNgay(gi===23?j+1:j))]],gc=[];
 if(gi!==null)r.push(['Can Chi giờ sinh',L.cc(L.canGio(j,gi),L.chiGio(gi))]);
 if(gi===null)gc.push('Chưa có giờ sinh nên chưa lập được lá số tử vi. Các mục khác vẫn xem được.');else if(!h.gio.includes(':'))gc.push('Giờ sinh chọn theo khung 2 tiếng. Nếu sinh sát giờ đổi khung thì lá số có thể lệch.');
 if(gi!==null&&h.y>=1960&&h.y<=1975)gc.push('Từ 1960 đến tháng 6/1975, đồng hồ ở miền Nam nhanh hơn bây giờ 1 tiếng. Sinh ở miền Nam lúc đó thì nên trừ 1 tiếng trước khi nhập.');
 if(gi===23)gc.push('Sinh từ 23h được tính sang ngày hôm sau theo Can Chi.');
 const lx=L.namLapXuan(j);if(lx!==n.am.y)gc.push(`Sinh giữa Tết và Lập xuân. Tính theo Tết là tuổi ${n.ccNam}, tính theo Lập xuân là ${L.cc(L.canNam(lx),L.chiNam(lx))}. App dùng tuổi theo Tết.`);
 return {r,gc}}
const haiNgay=n=>{const t=L.ngay(doNgay(n).j);return `${ngayChu(t)} (${t.am.d}/${t.am.m}${t.am.nhuan?' nhuận':''} âm)`};
function veHo(){if(D.nhap)return veNhap();
 const p=hs(),g=[tao('h1',{},'Hồ sơ của tôi')];
 if(!p)g.push(tao('div',{class:'khoi'},tao('p',{style:'margin:0 0 10px'},'Nhập một lần, gồm 5 phần: bản thân, hôn nhân, gia đình, sức khỏe, công việc. App dựa vào đó để chọn lời hợp với hoàn cảnh.'),tao('p',{style:'margin:0 0 14px'},'Thông tin chỉ nằm trong máy này.'),tao('button',{class:'nut',onclick:batDau},'Bắt đầu nhập')));
 else{const v=p.v,c=chiTiet(p),nha=nguoiNha(p,true),phan=(b,ten,r,...x)=>tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},ten),tao('button',{class:'x','aria-label':'Sửa phần '+TENBUOC[b],onclick:()=>suaBuoc(b)},'Sửa')),tao('div',{class:'hai',style:'gap:8px 12px'},r.flatMap(([a,z])=>[tao('span',{},a),tao('b',{},z)])),...x);
  const hn=[['Tình trạng',ND_HC.hn[laNho(v)?'docthan':v.hn]]];if(v.hn==='kethon')hn.push(['Ngày kết hôn',haiNgay(v.cuoi)]);if(v.hn==='lyhon')hn.push(['Ngày ly hôn',haiNgay(v.lyhon)]);const nb=nha.find(x=>x.id==='ban');if(nb)hn.push(['Đối phương',`${nb.gt==='nam'?'Nam':'Nữ'}, sinh ${nb.nam}, tuổi ${L.CHI[L.chiNam(nb.nam)]}`]);
  const yn=L.duong(L.bayGio().j).y,ng=nha.filter(x=>x.id!=='ban').map(x=>[x.ten.replace(/ \d+$/,''),`${x.nam}, tuổi ${L.CHI[L.chiNam(x.nam)]}, `+(x.mat?'đã mất':`${yn-x.nam} tuổi`)]);for(const [k,t] of [['bo','Bố'],['me','Mẹ']])if(v[k].tt==='kr')ng.push([t,'Không rõ']);if(v.ace.co==='khong')ng.push(['Anh, chị, em','Không có']);if(!laNho(v)&&v.con.co==='khong')ng.push(['Con cái','Chưa có']);
  const mat=nha.filter(x=>x.mat);
  g.push(phan(1,p.ten,c.r,c.gc.map(t=>tao('div',{class:'bao'},t))),phan(2,'Hôn nhân',hn),phan(3,'Gia đình',ng,mat.length?tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>{moLuan('ky');sang('luan')}},'Ghi ngày giỗ người đã mất'):null),phan(4,'Sức khỏe',[['Chiều cao',v.cao+' cm'],['Cân nặng',v.nang+' kg']]),phan(5,'Công việc',[['Tình trạng',ND_HC.viec[v.viec]]]))}
 const gi=tao('input',{type:'time',value:D.gio,'aria-label':'Giờ nhắc',onchange:e=>{if(!e.target.value)return e.target.value=D.gio;D.gio=e.target.value;luu();if(D.nhac)datNhac(true)}});
 if(MAY)g.push(tao('div',{class:'khoi'},tao('h2',{},'Thông báo đầu ngày'),tao('label',{class:'gat'},'Nhắc ngày âm và giờ hoàng đạo mỗi sáng',tao('input',{type:'checkbox',id:'cknhac',checked:D.nhac,onchange:e=>{if(e.target.checked)MAY.xinQuyen();else{D.nhac=false;luu();MAY.tatNhac();veHo()}}})),D.nhac?tao('label',{class:'o1',style:'margin:10px 0 0'},tao('span',{},'Giờ nhắc (giờ Việt Nam)'),gi):null));
 g.push(tao('div',{class:'khoi'},tao('h2',{},'Dùng trên nhiều máy'),tao('p',{style:'margin:0 0 12px'},'Mang hồ sơ, ngày giỗ và hướng đã ghi giữa điện thoại, máy tính và app.'),p||D.ky.length||D.huong.length?tao('button',{class:'nut phu',onclick:xuatMa},'Mang sang máy khác'):null,tao('button',{class:'nut phu',onclick:nhapMa},'Nhập từ máy khác')));
 g.push(tao('div',{class:'khoi nhat'},tao('p',{style:'margin:0 0 8px'},'Hồ sơ, ngày giỗ và hướng đã ghi chỉ lưu trong máy, không gửi đi đâu. '+(MAY?'Gỡ app là mất.':'Xóa dữ liệu trình duyệt là mất, iPhone có thể tự xóa nếu lâu không mở trang. Nên chép mã để dành ở mục trên.')),tao('p',{style:'margin:0 0 8px'},'Nội dung theo phong tục và lịch cổ truyền, dùng để tham khảo và giải trí.'),
  p?tao('button',{class:'nut xoa',onclick:()=>hoi('Xóa hồ sơ của tôi?','Phải nhập lại từ đầu mới xem được Luận giải. Ngày giỗ và hướng đã ghi vẫn giữ.','Xóa hồ sơ',()=>{D.toi=null;D.bai=null;lgNguoi=null;luu();capNhac();veHo();bao('Đã xóa hồ sơ.')})},'Xóa hồ sơ'):null,
  p||D.huong.length||D.ky.length?tao('button',{class:'nut xoa',onclick:()=>hoi('Xóa hết hồ sơ, ngày giỗ và hướng đã ghi?','Xóa rồi không lấy lại được.','Xóa hết',()=>{D.toi=D.nhap=D.bai=null;delete D.cu;D.huong=[];D.ky=[];lgNguoi=null;capNhac();luu();veHo();bao('Đã xóa hết.')})},'Xóa toàn bộ dữ liệu'):null));
 $('#ho').replaceChildren(...g)}
function hoi(t,p,nut,f,khong='Không xóa'){mo(tao('h1',{},t),p?tao('p',{},p):[],tao('button',{class:'nut',style:'background:var(--do)',onclick:()=>{dong();f()}},nut),tao('button',{class:'nut phu',onclick:dong},khong))}

/* ---- Luận theo hoàn cảnh ---- */
const nhomViec=p=>({hs:'hoc',sv:'hoc',tn:'tim',nt:'nha',nh:'nha'})[p.v.viec]||'';
const nhomTinh=p=>laNho(p.v)?'nho':['kethon','yeu'].includes(p.v.hn)?'':'mot';
function chuDeBai(p){return ND_BAI.chude.filter(([k])=>k!=='tt'||!laNho(p.v)).map(([k,t])=>{const n=k==='cv'?nhomViec(p):k==='tc'?nhomTinh(p):'';return [k,n?ND_HC.bai[n].ten:t,n]})}
const docBai=(p,l,k)=>{const n=(chuDeBai(p).find(c=>c[0]===k)||[])[2];return n?ND_HC.bai[n].y[l.s]+' '+ND_HC.bai[n].chat[l.c]:LABAI.doc(l,k)};
function hoanCanhCung(ten){const p=hs();if(!p)return '';const v=p.v;if(ten==='Phu Thê')return laNho(v)?'':ND_HC.cung[ten][v.hn];if(ten==='Quan Lộc')return ND_HC.cung[ten][v.viec];
 if(ten==='Phụ Mẫu'){const m=['bo','me'].filter(k=>v[k].tt==='mat');return m.length===2?'Bố mẹ đã mất: đọc phần này như nếp nhà và những điều mình được dạy.':m.length?`${QH[m[0]][0]} đã mất: đọc phần này cho cả lúc trước và bây giờ, và gần ${m[0]==='bo'?'mẹ':'bố'} hơn khi còn có thể.`:v.bo.tt==='song'&&v.me.tt==='song'?'Bố mẹ còn đủ: có dịp thì về thăm, gọi điện thường xuyên.':''}
 if(ten==='Tử Tức')return laNho(v)?'Còn nhỏ tuổi: đọc như chuyện các em và những gì mình làm ra.':v.con.co==='khong'?'Chưa có con: cung này còn nói về người trẻ quanh mình và việc mình gây dựng, không nói sẽ có con hay không.':'';
 if(ten==='Huynh Đệ')return v.ace.co==='khong'?'Không có anh chị em ruột: đọc cho anh em họ và bạn thân.':'';return ''}
function veHoanCanh(){const p=hs(),v=p.v,nho=laNho(v),nam=namAm(p),gi=gioCua(p),s=gi===null?null:TUVI.lap(p,gi),nay=L.bayGio().j,nha=nguoiNha(p);
 const theoSao=t=>{if(!s)return null;const c=s.o.find(c=>c.ten===t),i=TUVI.TEN.indexOf(t),dd=c.sao.length?c:s.o[(c.chi+6)%12],r=TUVI.luan(dd,i);return tao('p',{},tao('b',{},`Cung ${t}${c.sao.length?'':', mượn sao cung đối'}. `),r.length?r.map(([a,x])=>`${a}: ${x[0].toLowerCase()+x.slice(1)}`).join(' '):ND_TV.vo)};
 const khoi=(t,...x)=>tao('div',{class:'khoi noi'},tao('h2',{},t),...x),doan=t=>t?tao('p',{},t):null,g=[];
 g.push(khoi('Công việc',tao('p',{class:'nhat'},ND_HC.viec[v.viec]),theoSao('Quan Lộc'),doan(ND_HC.khuyenViec[v.viec])));
 if(!nho){const c=ngayCuoi(p),x=[];if(c){const t=L.duong(c),n=L.duong(nay);let y=n.y,m=t.d===29&&t.m===2;const lan=y=>m&&!L.hopLe(29,2,y)?L.jd(28,2,y):L.jd(t.d,t.m,y);if(lan(y)<nay)y++;const k=y-t.y,q=lan(y)-nay;x.push(k>0?`Kỷ niệm ${k} năm ngày cưới: ${ngayChu(L.duong(lan(y)))}, ${q?`còn ${q} ngày`:'chính là hôm nay'}.`:'Hôm nay là ngày cưới.')}
  const b=nha.find(z=>z.id==='bc'||z.id==='ban');if(b){const h=hopTuoi(nam,b.nam);x.push(`Tuổi hai người: ${h.n.toLowerCase()}, ${h.menh}.`+(h.m<0?' Nhiều cặp xung tuổi vẫn sống tốt, đây chỉ là tục so con giáp.':''))}
  g.push(khoi('Hôn nhân',tao('p',{class:'nhat'},ND_HC.hn[v.hn]),x.map(doan),theoSao('Phu Thê'),doan(ND_HC.khuyenHn[v.hn])))}
 g.push(khoi('Gia đình',nha.length?tao('div',{class:'ds',style:'margin-bottom:12px'},nha.map(z=>{const h=hopTuoi(nam,z.nam);return tao('div',{class:'muc'},tao('div',{},tao('b',{},z.ten),tao('span',{class:'nhat'},`Tuổi ${L.cc(L.canNam(z.nam),L.chiNam(z.nam))}, ${h.menh}`)),tao('span',{class:'the '+(h.m>0?'tot':h.m<0?'xau':'')},h.n))})):null,
  nha.length?tao('p',{class:'nhat'},'So con giáp và mệnh theo tục, không quyết định tình cảm trong nhà.'):null,theoSao('Phụ Mẫu'),doan(s||!/đọc phần/.test(hoanCanhCung('Phụ Mẫu'))?hoanCanhCung('Phụ Mẫu'):'')));
 const x=bmi(p),b=x.toFixed(1).replace('.',',');g.push(khoi('Sức khỏe',nho?doan('Dưới 18 tuổi thì chiều cao, cân nặng phải so theo bảng riêng của từng tuổi. Muốn biết chắc thì hỏi bác sĩ khi khám định kỳ.'):[doan(`Chỉ số khối cơ thể (BMI): ${b}. Với người lớn châu Á, mức thường dùng là 18,5 đến 22,9.`),doan(x<18.5?'Chỉ số đang thấp hơn mức này. Nếu cân nặng giảm mà không rõ lý do, hoặc hay mệt, nên đi khám.':x<23?'Chỉ số đang trong mức này. Giữ nếp ăn, ngủ và vận động như hiện tại.':'Chỉ số đang cao hơn mức này. Người nhiều cơ cũng có thể ra số cao. Muốn thay đổi thì nên hỏi bác sĩ để có cách hợp với mình.')],theoSao('Tật Ách'),tao('p',{class:'nhat'},'Không áp dụng khi mang thai. Đây không phải lời khuyên y tế, thấy không khỏe thì đi khám.')));
 g.push(ghiChu('Phần "Cung" theo lá số tử vi. Các lời khuyên còn lại là lời khuyên đời thường, không lấy từ sách tử vi.'),nutNguon());return g}
if(typeof module!=='undefined')module.exports={doNgay,loiBuoc,vMoi,coNhuan};
