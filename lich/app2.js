'use strict';
/* Các mục luận giải. Dùng chung $, tao, L, D… khai báo ở app.js. lgAi: người đang xem, lgForm: đang nhập người khác */
let lgMuc='',lgAi=null,lgForm=null,lgViec='',lgKhoang=60,lgNha=new Set(),lgDoi='';
const ghiChu=t=>tao('p',{class:'nhat',style:'margin:14px 4px 0'},t);
const namAm=h=>L.am(L.jd(h.d,h.m,h.y)).y,tuoiCua=p=>tuoiThat(L.jd(p.d,p.m,p.y)),conNho=p=>tuoiCua(p)<18;
const nguoi=()=>{const p=hs();return p?{ten:p.goi,nam:namAm(p),h:p}:null};
const MUCLUAN=[['bai','Lá bài hôm nay','Mỗi ngày một lá, luận theo lối phương Tây','M7 4h10v16H7zM12 9l2 3-2 3-2-3z'],
 ['tv','Lá số tử vi','12 cung và các giai đoạn trong đời','M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16'],
 ['ngay','Chọn ngày tốt','Chọn việc theo tuổi rồi tìm ngày hợp','M5 4h14v16H5zM5 9h14M9 14l2 2 4-4'],
 ['pt','Phong thủy','Cung phi, hướng hợp, màu hợp mệnh','M12 3l8 5v8l-8 5-8-5V8zM12 8v8M8 12h8']];
function veLuan(){
 const g=$('#lg');if(!lgMuc)return g.replaceChildren(tao('h1',{},'Luận giải'),tao('div',{class:'luan'},MUCLUAN.map(([k,t,m,d])=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',d);s.append(p);return tao('button',{class:'mucl',onclick:()=>moLuan(k)},s,tao('div',{},tao('b',{},t),tao('span',{class:'nhat'},m)))})),ghiChu('Nội dung để tham khảo và giải trí.'));
 if(lgAi&&lgAi.toi)lgAi=hs()?{...hs(),toi:true}:null;
 const f={bai:veBai,tv:veTuVi,ngay:veNgayTot,pt:vePhongThuy}[lgMuc],t=MUCLUAN.find(m=>m[0]===lgMuc)[1];
 g.replaceChildren(tao('div',{class:'dautrang'},tao('button',{'aria-label':'Quay lại',onclick:()=>nutLui()},'‹'),tao('h1',{},t)),...(lgForm?veForm():!lgAi?veChonAi():[tao('div',{class:'dangxem'},tao('span',{},lgAi.toi?'Đang xem cho bản thân: ':'Đang xem cho: ',tao('b',{},lgAi.ten),`, ${tuoiCua(lgAi)} tuổi`),tao('button',{onclick:()=>{lgAi=null;veLuan();dauTrang()}},'Đổi người')),...f()]).flat().filter(Boolean));
}
const dauTrang=()=>{$('main').scrollTop=0};
function moLuan(k){lgMuc=k;lgAi=null;lgForm=null;veLuan();dauTrang();giuLui()}
function xemCho(p){lgAi=p;lgForm=null;lgNha=new Set();lgDoi=p.toi&&['yeu','timhieu'].includes(p.v.hn)&&!conNho(p)&&p.v.ban.gt!==p.gt?p.v.ban.nam:'';veLuan();dauTrang();giuLui()}

/* ---- Xem cho ai ---- */
function veChonAi(){const p=hs(),kh=D.khac||[];
 return [tao('div',{class:'khoi',style:'margin-top:8px'},tao('h2',{},'Xem cho ai?'),tao('div',{class:'ds'},
  tao('button',{class:'muc',id:'xemtoi',onclick:()=>{if(p)return xemCho({...p,toi:true});if(!D.nhap)batDau();sang('ho')}},tao('div',{},tao('b',{},'Bản thân'),tao('span',{class:'nhat'},p?`${p.ten}, sinh ${ngayChu(p)}`:D.nhap?'Hồ sơ đang nhập dở, bấm để nhập tiếp':'Chưa có hồ sơ, bấm để nhập')),tao('span',{class:'mt'},'›')),
  tao('button',{class:'muc',id:'xemkhac',onclick:()=>{lgForm={v:{ten:'',gt:'',ngay:nMoi(),gio:'',gp:''}};veLuan();dauTrang();giuLui()}},tao('div',{},tao('b',{},'Xem cho người khác'),tao('span',{class:'nhat'},'Cần ngày sinh, giới tính, giờ sinh nếu có')),tao('span',{class:'mt'},'›')))),
  kh.length?tao('div',{class:'khoi'},tao('h2',{},'Đã xem gần đây'),tao('div',{class:'ds'},kh.map(k=>tao('div',{class:'muc'},tao('button',{style:'flex:1;text-align:left;min-width:0',onclick:()=>xemCho(k)},tao('b',{},k.ten),tao('span',{class:'nhat'},`${k.gt==='nam'?'Nam':'Nữ'}, sinh ${ngayChu(k)}`)),tao('button',{class:'x','aria-label':'Xóa '+k.ten,onclick:()=>{D.khac=kh.filter(x=>x!==k);luu();veLuan()}},'Xóa'))))):null]}
function veForm(){const v=lgForm.v,loi=tao('p',{class:'loi',role:'alert'});
 return [tao('div',{class:'khoi',style:'margin-top:8px'},tao('h2',{},'Thông tin người cần xem'),oNguoi(v,'Tên hoặc cách gọi (có thể bỏ trống)'),loi,tao('button',{class:'nut',onclick:()=>{const e=loiNguoi(v);if(e){loi.textContent=e;loi.scrollIntoView({block:'center'});return}
  const t=L.duong(doNgay(v.ngay).j),ten=v.ten.trim().replace(/\s+/g,' ')||'Người này',k={id:'k'+Date.now().toString(36),ten,goi:ten==='Người này'?ten:ten.split(' ').pop(),d:t.d,m:t.m,y:t.y,gt:v.gt,gio:gioLuu(v)};
  D.khac=[k,...(D.khac||[]).filter(x=>!(x.ten===k.ten&&x.d===k.d&&x.m===k.m&&x.y===k.y&&x.gt===k.gt))].slice(0,8);luu();xemCho(k)}},'Luận giải')),ghiChu('Thông tin chỉ lưu trong máy này, xóa lúc nào cũng được.')]}

/* ---- Khối trong trang Hôm nay ---- */
function khoiNgay(j){
 const x=NGAYTOT.xem(j),t=ND_NGAY.truc[x.n.truc],p=nguoi(),xn=p?nguoiNha(p.h).filter(a=>NGAYTOT.tuoi(x,a.nam)<0):[],tt=NGAYTOT.tuoi(x,p&&p.nam);
 return [tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},x.hoang?'Ngày hoàng đạo':'Ngày hắc đạo'),tao('span',{class:'the '+(x.hoang?'tot':'xau')},x.than)),
   tao('p',{style:'margin:0 0 12px'},t[0]),tao('p',{class:'nen'},tao('b',{},'Nên: '),NGAYTOT.nen(x)),tao('p',{class:'nen'},tao('b',{class:'do'},'Tránh: '),NGAYTOT.tranh(x)),
   x.kieng.map(k=>tao('div',{class:'bao'},tao('b',{},ND_NGAY.kieng[k][0]+'. '),ND_NGAY.kieng[k][1])),
   p?tao('div',{class:'bao'},tao('b',{},p.ten+': '),tt<0?`tuổi ${L.CHI[L.chiNam(p.nam)]} xung với ngày này, việc lớn nên lùi lại.`:tt===2?'ngày tam hợp với tuổi, thuận gặp gỡ và khởi sự.':tt===1?'ngày lục hợp với tuổi, hợp hòa giải và hợp tác.':'ngày không xung cũng không hợp tuổi, làm việc như thường.'):null,
   xn.length?tao('div',{class:'bao'},tao('b',{},'Người nhà xung tuổi: '),xn.map(a=>a.ten.replace(/ \d+$/,'')+' ('+a.nam+')').join(', ')+'. Việc lớn của người này nên chọn ngày khác.'):null),
  tao('div',{class:'khoi'},tao('div',{class:'hai'},[['Xuất hành đón hỷ thần',x.hy],['Xuất hành đón tài thần',x.tai],['Tuổi xung với ngày',x.xungTuoi],['Sao 28 tú',x.tu+(x.tuTot?' (tốt)':' (xấu)')],...(x.sao.length?[['Cát tinh',x.sao.join(', ')]]:[])].flatMap(([a,b])=>[tao('span',{},a),tao('b',{},b)])))].filter(Boolean)}

/* ---- Chọn ngày tốt ---- */
/* tuổi tối thiểu: [nam, nữ]. Cưới theo Luật Hôn nhân và Gia đình: nam đủ 20, nữ đủ 18 */
const TUOIVIEC={cuoi:[20,18],khaitruong:[18,18],nhatrach:[18,18],dongtho:[18,18],kyket:[18,18],muaxe:[18,18],nhanviec:[15,15],antang:[18,18],nhaphoc:[1,1]};
const duTuoi=(p,id)=>tuoiCua(p)>=((TUOIVIEC[id]||[0,0])[p.gt==='nam'?0:1]);
function veNgayTot(){
 const p=lgAi,nay=L.bayGio().j,daCuoi=p.toi&&p.v.hn==='kethon'&&!conNho(p),ds=ND_NGAY.viec.filter(v=>duTuoi(p,v.id)&&!(v.id==='cuoi'&&daCuoi));if(!ds.some(v=>v.id===lgViec))lgViec=ds.some(v=>v.id==='khaitruong')?'khaitruong':'nhaphoc';if(!ds.some(v=>v.id===lgViec))lgViec=ds[0].id;
 const v=ds.find(v=>v.id===lgViec),nha=p.toi?nguoiNha(p):[],ps=[{ten:p.toi?'bản thân':p.goi,nam:namAm(p),gt:p.gt},...nha.filter(h=>lgNha.has(h.id))],o=[],lam=[],yn=L.duong(nay).y;
 let du=true;if(v.id==='cuoi'){const gt=p.gt==='nam'?'nu':'nam',ten=gt==='nu'?'cô dâu':'chú rể',n=nguyen(lgDoi),mn=gt==='nam'?20:18,e=tao('p',{class:'loi'});
  const inp=so('Ví dụ: 1998',lgDoi,4);inp.setAttribute('aria-label','Năm sinh '+ten);inp.oninput=()=>{lgDoi=inp.value.trim();if(lgDoi.length===4){veLuan();const x=$('#lg input[aria-label^="Năm sinh"]');if(x){x.focus({preventScroll:true});x.setSelectionRange(4,4)}}};
  if(!(n>=1900&&n<=yn)){du=false;if(lgDoi)e.textContent='Nhập đủ 4 số của năm sinh.'}else if(yn-n<mn){du=false;e.textContent=`${T1(ten)} chưa đủ ${mn} tuổi nên chưa thể chọn ngày cưới.`}else ps.push({ten,nam:n,gt});
  o.push(tao('label',{class:'o1'},tao('span',{},'Năm sinh '+ten+' (năm âm)'),inp),e)}
 const kq=[];if(du)for(let i=1;i<=lgKhoang&&L.trong(nay+i);i++){const c=NGAYTOT.cham(nay+i,v,ps);if(c.muc>=2)kq.push(c)}
 const tru=v.id==='cuoi'?ps.find((x,i)=>x.gt==='nu'&&(i===0||x.ten==='cô dâu')):v.id==='dongtho'?ps[0]:null;
 if(du&&tru)for(const y of new Set([L.am(nay).y,L.am(Math.min(nay+lgKhoang,L.JD_CUOI)).y])){const r=NGAYTOT.namTuoi(tru.nam,y).filter(z=>v.id==='dongtho'||z[0]==='Kim lâu');if(r.length)lam.push(`Năm ${L.cc(L.canNam(y),L.chiNam(y))}: ${tru.ten} ${r[0][1]} tuổi mụ, phạm ${r.map(z=>z[0]).join(', ')} theo tục xem tuổi.`)}
 return [tao('div',{class:'khoi',style:'margin-top:8px'},tao('label',{class:'o1'},tao('span',{},'Việc cần làm'),tao('select',{'aria-label':'Việc cần làm',onchange:e=>{lgViec=e.target.value;veLuan()}},ds.map(x=>tao('option',{value:x.id,selected:x.id===lgViec},x.ten)))),o,
  tao('label',{class:'o1',style:nha.length?'':'margin:0'},tao('span',{},'Trong khoảng'),tao('select',{'aria-label':'Trong khoảng',onchange:e=>{lgKhoang=+e.target.value;veLuan()}},[[30,'30 ngày tới'],[60,'60 ngày tới'],[90,'3 tháng tới'],[180,'6 tháng tới'],[365,'1 năm tới']].map(([a,b])=>tao('option',{value:a,selected:a===lgKhoang},b)))),
  nha.length?tao('fieldset',{style:'margin:0'},tao('legend',{},'Tránh thêm ngày xung tuổi của'),tao('div',{class:'chip'},nha.map(h=>tao('label',{},tao('input',{type:'checkbox',checked:lgNha.has(h.id),onchange:e=>{e.target.checked?lgNha.add(h.id):lgNha.delete(h.id);veLuan()}}),tao('span',{},h.ten))))):null),
  conNho(p)?ghiChu(`${p.toi?'Bạn':p.ten} mới ${tuoiCua(p)} tuổi nên chỉ có những việc hợp tuổi. Cưới hỏi, mua nhà, xây nhà, làm ăn sẽ mở khi đủ tuổi.`):daCuoi?ghiChu('Hồ sơ ghi đã kết hôn nên không có mục cưới hỏi. Muốn chọn ngày cưới cho con cháu thì bấm "Đổi người".'):null,
  lam.length?tao('div',{class:'khoi'},lam.map(t=>tao('p',{style:'margin:0 0 6px'},t)),tao('p',{class:'nhat',style:'margin:0'},'Nhiều nhà vẫn làm bằng cách mượn tuổi hoặc chọn năm khác.')):null,
  du?tao('div',{class:'khoi'},tao('h2',{},kq.length?`${kq.length} ngày hợp để ${v.ten.toLowerCase()}`:'Chưa có ngày hợp'),kq.length?tao('div',{class:'ds'},kq.map(c=>{const n=c.x.n;return tao('button',{class:'muc',onclick:()=>{J=n.j;sang('nay')}},tao('div',{class:'lichnho'+(n.w===0?' do':'')},tao('b',{},String(n.d)),tao('span',{},'Th '+n.m)),tao('div',{},tao('b',{},n.thu+', '+n.am.d+'/'+n.am.m+' âm'),tao('span',{class:'nhat'},c.ly.slice(0,3).join('. ')+'.')),tao('span',{class:'the '+(c.muc===3?'tot':'vua')},c.muc===3?'Rất hợp':'Hợp'))})):tao('p',{style:'margin:0'},'Thử chọn khoảng dài hơn, hoặc bớt người cần tránh xung tuổi.')):tao('div',{class:'khoi'},tao('p',{style:'margin:0'},'Nhập năm sinh của người kia để tìm ngày hợp cả hai.')),
  v.id==='antang'?ghiChu('Nên tránh thêm ngày xung với tuổi người mất.'):null,
  ghiChu('Ngày được xếp theo trực, hoàng đạo, sao tốt, 28 tú, bỏ ngày kiêng và ngày xung tuổi. Mỗi nơi có thể xem hơi khác nhau.')]}

/* ---- Lá bài ---- */
const veLa=(l,nho)=>{const [t,k]=ND_BAI.chat[l.c],do_=l.c==='co'||l.c==='ro';const s=ND_BAI.so[l.s]==='Át'?'A':ND_BAI.so[l.s];return tao('div',{class:'la'+(do_?' lado':''),role:'img','aria-label':LABAI.ten(l)},tao('b',{},s),tao('i',{},k+'\uFE0E'),tao('b',{class:'nguoc'},s))};
const muc_=(t,...x)=>tao('div',{class:'khoi noi'},tao('h2',{},t),...x.map(z=>typeof z==='string'?tao('p',{},z):z));
function veBai(){
 const p=lgAi,j=L.bayGio().j,l=LABAI.la(j,p),k=p.toi?p.id:[p.d,p.m,p.y,p.gt].join('-');if(!D.bai||D.bai.j!==j)D.bai={j,mo:[]};
 if(!D.bai.mo.includes(k))return [tao('div',{class:'khoi',style:'text-align:center'},tao('div',{class:'la up'}),tao('p',{},'Nghĩ tới điều đang bận tâm nhất hôm nay, rồi lật bài.'),tao('button',{class:'nut',onclick:()=>{D.bai.mo.push(k);luu();veLuan();dauTrang()}},'Lật lá bài')),ghiChu('Mỗi người mỗi ngày một lá. Sang ngày mới sẽ có lá khác.')];
 const x=LABAI.loi(l),c=ND_BAI.chat[l.c],nho=conNho(p),them=i=>ND_BAI.soY[l.s][i]+' '+ND_BAI.chatY[l.c][i];
 return [tao('div',{class:'khoi',style:'text-align:center'},veLa(l),tao('h2',{style:'font-size:21px;margin:12px 0 0'},LABAI.ten(l))),
  muc_('Thông điệp hôm nay',x.hom),muc_('Ý nghĩa lá bài',x.y,c[2]+' '+ND_BAI.ySo[l.s]),muc_(nho?'Học hành':'Công việc, học hành',x.cv,them(0)),nho?null:muc_('Tình cảm',x.tc,them(1)),nho?null:muc_('Tiền bạc',x.tt,them(2)),muc_('Sức khỏe',x.sk,them(3)),
  tao('div',{class:'khoi noi'},tao('h2',{},'Nên và tránh hôm nay'),tao('p',{class:'nen'},tao('b',{},'Nên: '),x.nen),nho&&/rượu|cược/.test(x.tranh)?null:tao('p',{class:'nen'},tao('b',{class:'do'},'Tránh: '),x.tranh)),
  ghiChu('Để tham khảo và giải trí, không thay lời khuyên của bác sĩ hay người tư vấn tài chính.')]}

/* ---- Tử vi ---- */
const o12=n=>((n%12)+12)%12;
/* Sao đọc ở một cung; không có chính tinh thì mượn cung đối diện */
function saoDoc(s,c){const n=c.sao.length?c:s.o[o12(c.chi+6)];return {muon:!c.sao.length,ds:n.sao.map(t=>[t,TUVI.doSang(t,n.chi)])}}
const tot_=k=>k==='s'||k==='d'?0:1;
const phuCua=c=>[...c.hoa.map(([a,b])=>[a,`${a} đi với ${b}`]),...c.phu.map(t=>[t,t]),...(c.tuan?[['Tuần','Tuần']]:[]),...(c.triet?[['Triệt','Triệt']]:[])];
const diemCung=(s,c)=>{const r=saoDoc(s,c);return r.ds.reduce((a,[,k])=>a+({s:2,d:1,b:0,h:-1})[k],0)/r.ds.length*(r.muon?.6:1)+phuCua(c).reduce((a,[k])=>a+ND_LS.phu[k][0]*.45,0)};
const mucCua=d=>d>=1.7?2:d>=.8?1:d>=-.1?0:-1;
const theMuc=m=>tao('span',{class:'the '+(m===2?'tot':m===1?'vua':m<0?'xau':'')},ND_LS.muc[m][0]);
const lietKe=(t,ds,do_)=>tao('div',{class:'lk'},tao('b',{class:do_?'do':''},t),tao('ul',{},[...new Set(ds)].map(x=>tao('li',{},x))));
const THANCU={'Mệnh':'Cung Thân nằm ngay ở Mệnh: trước sau một tính, đời do chính mình quyết. Điều tốt giữ được lâu, điều dở cũng khó bỏ nên phải tự rèn.','Phúc Đức':'Cung Thân nằm ở Phúc Đức: từ khoảng 30 tuổi, đời sống tinh thần và gốc gác gia đình ảnh hưởng rất mạnh. Sống thiện thì càng về sau càng nhẹ.','Quan Lộc':'Cung Thân nằm ở Quan Lộc: từ khoảng 30 tuổi, công việc trở thành trục chính của đời. Chọn đúng nghề là chọn đúng nửa đời sau.','Thiên Di':'Cung Thân nằm ở Thiên Di: từ khoảng 30 tuổi, đi xa, đổi môi trường, giao thiệp rộng thì mở ra. Ở yên một chỗ dễ thấy bí.','Tài Bạch':'Cung Thân nằm ở Tài Bạch: từ khoảng 30 tuổi, chuyện tiền bạc chi phối nhiều quyết định. Học quản tiền sớm là việc đáng nhất.','Phu Thê':'Cung Thân nằm ở Phu Thê: từ khoảng 30 tuổi, người bạn đời ảnh hưởng lớn tới cả công việc và tiền bạc. Chọn người kỹ hơn chọn việc.'};
function hanhCuc(m,c){if(m===c)return `Mệnh ${m}, cục cũng ${c}: trong ngoài cùng nhịp, làm việc hợp sức mình.`;const [a,b,k]=ND_PT.sinh[m];return c===a?`Mệnh ${m} được cục ${c} sinh: hoàn cảnh hay nâng đỡ, ít phải bon chen.`:c===b?`Mệnh ${m} sinh cục ${c}: mình cho đời nhiều hơn nhận, vất vả nhưng được quý. Nhớ giữ sức.`:c===k?`Mệnh ${m} khắc cục ${c}: phải cố mới thay đổi được hoàn cảnh, được cái bản lĩnh.`:`Cục ${c} khắc mệnh ${m}: hoàn cảnh hay thử thách, càng chuẩn bị kỹ càng nhẹ.`}
/* Tiểu hạn: năm âm y rơi vào cung nào */
const tieuHan=(s,gt,y)=>o12([10,7,4,1][L.chiNam(s.nam)%4]+(gt==='nam'?1:-1)*(y-s.nam));
/* Luận một chặng: lấy cung hạn làm Mệnh của chặng, đếm ra công việc, tiền, tình cảm, sức khỏe */
function luanChang(s,chi,tu,den,nam1,coDoi){
 const doi=t=>nam1?t.replace(/Chặng/g,'Năm').replace(/chặng/g,'năm'):t,lua=Math.max(1,ND_LS.tuoi.findIndex(t=>(nam1?tu:Math.max(tu+4,Math.min(den,18)))<=t[0])),IC={cv:4,tt:8,tc:10};
 const c=s.o[chi],r=saoDoc(s,c),lay=i=>s.o[o12(chi+i)],m=mucCua(diemCung(s,c)*.5+diemCung(s,lay(4))*.25+diemCung(s,lay(8))*.25),nho=den<18,gia=tu>=60,giao=tu<18&&den>=18,sat=phuCua(c).filter(([k])=>ND_LS.phu[k][0]<0),cat=phuCua(c).filter(([k])=>ND_LS.phu[k][0]>0);
 const y=(k,i)=>{const x=lay(i),q=saoDoc(s,x);return (k==='cv'&&gia?[]:q.ds).map(([t,z])=>k==='sk'?ND_LS.sao[t].van.sk:ND_LS.sao[t].van[k][tot_(z)]).join(' ')+(IC[k]&&!nho&&!(k==='cv'&&gia)&&!(k==='tc'&&(tu>=40||coDoi))?' '+q.ds.map(([t,z])=>ND_LS.sao[t].c[IC[k]][tot_(z)]).join(' '):'')+(nho?'':' '+ND_LS.tuoiY[k][lua])+(k!=='sk'&&phuCua(x).some(([z])=>z==='Hóa Kỵ')?' Riêng phần này có Hóa Kỵ nên phải rõ ràng giấy tờ, lời nói.':'')+(phuCua(x).some(([z])=>z==='Hóa Lộc')&&k!=='sk'?' Có Hóa Lộc nên dễ được thêm.':'')};
 const g=[],p=(t,x)=>g.push(tao('p',{},t?tao('b',{},t+'. '):null,x));
 if(!nam1)p('',ND_LS.tuoi.find(t=>tu+4<=t[0])[2]);p(nam1?'':'Chủ đề chính',nam1?`Tiểu hạn đi qua cung ${c.ten}, nên chuyện ${ND_TV.cung[c.ten]} được nhắc tới nhiều hơn trong năm.`:ND_LS.hanCung[c.ten]);
 if(nho){p('Nét nổi bật',r.ds.map(([t])=>ND_LS.sao[t].la).join(' '));p('Sức khỏe',y('sk',7));return {m,g:[...g,lietKe('Người lớn nên',['Cho con ngủ đủ, chơi đủ','Khen nỗ lực hơn khen kết quả']),lietKe('Nên tránh',['So sánh với bạn khác','Ép học quá sức'],1)]}}
 p('Tổng quan',doi((r.muon?'Cung này không có sao chính nên mượn sao cung đối diện, việc đến đi nhanh hơn. ':'')+r.ds.map(([t,k])=>`${t}${k==='h'?' ở thế hãm':''}: ${gia?ND_LS.sao[t].la.replace(/^[^.]*\. /,''):ND_LS.sao[t].han[tot_(k)]}`).join(' ')+' '+(gia?ND_LS.mucGia[m]:ND_LS.muc[m][1])));
 p('Công việc'+(giao||tu<23?', học hành':''),y('cv',4));p('Tiền bạc'+(giao?' (từ 18 tuổi)':''),y('tt',8));p('Tình cảm'+(giao?' (từ 18 tuổi)':''),y('tc',10));p('Sức khỏe',y('sk',7));
 if(cat.length)p('Được giúp',cat.map(([k,t])=>`${t}: ${ND_LS.phu[k][1]}`).join(' '));
 p('Đề phòng',sat.length?sat.map(([k,t])=>`${t}: ${ND_LS.phu[k][1]}`).join(' '):'Không có sao gây khó nổi bật. Điều cần phòng nhất là chủ quan khi mọi việc đang êm.');
 g.push(lietKe('Nên làm',[...r.ds.flatMap(([t])=>ND_LS.sao[t].nen),ND_LS.cung[c.ten].nen].slice(0,5)),lietKe('Nên tránh',[...r.ds.flatMap(([t])=>ND_LS.sao[t].tranh),ND_LS.cung[c.ten].tranh].slice(0,5),1));return {m,g}}
function veTuVi(){
 const p=lgAi,gi=gioCua(p);if(gi===null)return [tao('div',{class:'khoi'},tao('p',{style:'margin:0 0 14px'},'Chưa có giờ sinh nên chưa lập được lá số. Chỉ cần nhớ khoảng 2 tiếng là đủ, có thể hỏi bố mẹ hoặc xem giấy khai sinh.'),tao('button',{class:'nut',onclick:()=>{if(p.toi){suaBuoc(1);sang('ho');return}lgForm={v:{ten:p.ten==='Người này'?'':p.ten,gt:p.gt,ngay:{k:'d',d:String(p.d),m:String(p.m),y:String(p.y),nh:''},gio:'',gp:''}};D.khac=(D.khac||[]).filter(x=>x!==p);lgAi=null;veLuan();dauTrang()}},'Thêm giờ sinh'))];
 const s=TUVI.lap(p,gi);if(!s)return [tao('div',{class:'khoi'},'Ngày sinh ngoài phạm vi hỗ trợ.')];
 const coDoi=p.toi&&['kethon','goa'].includes(p.v.hn),yn=L.am(L.bayGio().j).y,tuoi=yn-s.nam+1,nho=conNho(p),VT=[[4,3],[4,2],[4,1],[3,1],[2,1],[1,1],[1,2],[1,3],[1,4],[2,4],[3,4],[4,4]],menh=s.o[s.menh],thanO=s.o[s.than],rm=saoDoc(s,menh);
 const g=tao('div',{class:'laso'},s.o.map((c,i)=>tao('button',{class:'cung'+(c.ten==='Mệnh'?' menh':''),style:`grid-area:${VT[i][0]}/${VT[i][1]}`,onclick:()=>moCung(p,s,c)},tao('span',{class:'tc'},c.ten+(c.than?' (Thân)':'')),c.sao.length?c.sao.map(t=>{const k=TUVI.doSang(t,i);return tao('b',{class:k==='h'?'ham':''},t)}):tao('em',{},'Vô chính diệu'),tao('span',{class:'dc'},L.CHI[i]+' · '+c.han[0]))),
  tao('div',{class:'giua'},tao('b',{},p.ten),tao('span',{},`${s.am.d}/${s.am.m}${s.am.nhuan?'n':''} ${L.cc(L.canNam(s.nam),L.chiNam(s.nam))}`),tao('span',{},'Giờ '+L.CHI[s.h]),tao('span',{},(s.duong?'Dương ':'Âm ')+(p.gt==='nam'?'nam':'nữ')),tao('span',{},'Mệnh '+s.napam.hanh),tao('span',{},s.hanh+' cục '+s.cuc)));
 const gc=[];if(!p.gio.includes(':'))gc.push('Giờ sinh theo khung 2 tiếng, kết quả có thể lệch nếu sinh sát giờ đổi khung.');if(s.am.nhuan)gc.push('Sinh tháng nhuận: nửa đầu tháng tính theo tháng đó, nửa sau tính sang tháng kế.');if(gi===23)gc.push('Sinh từ 23h tính sang ngày hôm sau.');
 const xep=[...s.o].filter(c=>!nho||!['Phu Thê','Tử Tức'].includes(c.ten)).sort((a,b)=>diemCung(s,b)-diemCung(s,a)),manh=xep.slice(0,3),yeu=xep.slice(-2);
 const chang=[...s.o].sort((a,b)=>a.han[0]-b.han[0]).filter((c,i)=>c.han[1]>=tuoi&&(c.han[0]<=80||tuoi>=c.han[0]));if(tuoi<s.o[s.menh].han[0])chang.sort((a,b)=>a.han[0]-b.han[0]);
 const namCT=y=>{const a=L.chiNam(y),b=L.chiNam(s.nam);return a===b?'Đây là năm tuổi. Dân gian khuyên làm việc chắc tay, không vội khởi sự lớn.':NGAYTOT.xung(a,b)?'Năm này xung với tuổi, dễ có thay đổi. Chủ động đổi trước thì nhẹ hơn bị đổi.':NGAYTOT.tamhop(a,b)?'Năm này tam hợp với tuổi, có thêm người giúp.':NGAYTOT.luchop(a,b)?'Năm này lục hợp với tuổi, hợp chuyện hợp tác, hòa giải.':''};
 const theNam=(y,mo_)=>{const chi=tieuHan(s,p.gt,y),x=luanChang(s,chi,y-s.nam+1,y-s.nam+1,true,coDoi),t=namCT(y);if(t)x.g.splice(1,0,tao('p',{},t));return tao('details',{open:mo_},tao('summary',{},tao('b',{},`Năm ${L.cc(L.canNam(y),L.chiNam(y))} ${y}`),theMuc(x.m)),tao('div',{class:'noi'},x.g))};
 return [tao('div',{style:'margin-top:12px'},g),ghiChu('Chạm vào từng cung để đọc. Số nhỏ là tuổi bắt đầu chặng 10 năm. Tên sao màu nhạt là sao ở thế hãm, tức là chỗ yếu của sao.'),gc.length?tao('div',{class:'khoi'},gc.map(t=>tao('p',{style:'margin:0 0 6px'},t))):null,
  muc_('Tổng quan lá số',rm.ds.map(([t])=>ND_LS.sao[t].la).join(' '),(rm.muon?ND_LS.vo+' ':'')+rm.ds.map(([t,k])=>ND_LS.sao[t].c[0][tot_(k)]).join(' '),hanhCuc(s.napam.hanh,s.hanh),THANCU[thanO.ten],
   `Ba chỗ mạnh nhất của lá số là ${manh.map(c=>`${c.ten} (${ND_TV.cung[c.ten]})`).join('; ')}. Việc gì dựa được vào ba chỗ này thì dễ thành.`,`Hai chỗ cần giữ gìn hơn là ${yeu.map(c=>`${c.ten} (${ND_TV.cung[c.ten]})`).join('; ')}. Yếu không có nghĩa là hỏng, chỉ cần để tâm sớm.`),
  tao('div',{class:'khoi'},tao('h2',{},'Năm nay và năm sau'),yn>=s.nam?theNam(yn,true):null,yn+1<=L.NAM_CUOI?theNam(yn+1,false):null),
  tao('div',{class:'khoi'},tao('h2',{},'Các giai đoạn trong đời'),tao('p',{class:'nhat',style:'margin:0 0 6px'},'Mỗi chặng 10 năm, tính theo tuổi mụ. Bấm để đọc.'),chang.map((c,i)=>{const x=luanChang(s,c.chi,c.han[0],c.han[1],false,coDoi),y=s.nam-1,dang=tuoi>=c.han[0]&&tuoi<=c.han[1];return tao('details',{open:dang},tao('summary',{},tao('b',{},`${c.han[0]}–${c.han[1]} tuổi`,tao('span',{class:'nhat',style:'display:block;text-align:left;font-weight:400'},`${y+c.han[0]}–${y+c.han[1]}${dang?', đang ở chặng này':''}`)),theMuc(x.m)),tao('div',{class:'noi'},x.g))})),
  tao('div',{class:'khoi'},tao('h2',{},'Luận từng cung'),TUVI.TEN.map((t,i)=>{const c=s.o.find(c=>c.ten===t);return tao('details',{open:i===0},tao('summary',{},tao('b',{},t),tao('span',{class:'nhat'},c.sao.join(', ')||'Vô chính diệu')),noiCung(p,s,c))})),
  ghiChu('Lá số nói về khuynh hướng, không phải điều chắc chắn xảy ra. Để tham khảo và giải trí. Việc lớn hãy dựa vào hoàn cảnh thật và người có chuyên môn.')]}
function noiCung(p,s,c){const i=TUVI.TEN.indexOf(c.ten),r=saoDoc(s,c),x=ND_LS.cung[c.ten],kq=[tao('p',{},x.la)],ph=phuCua(c),dd=s.o[o12(c.chi+6)],th=[s.o[o12(c.chi+4)],s.o[o12(c.chi+8)]];
 if(conNho(p)&&['Phu Thê','Tử Tức'].includes(c.ten)){kq.push(tao('p',{},'Còn dưới 18 tuổi nên phần này để sau.'));return tao('div',{class:'noi'},kq)}
 if(r.muon)kq.push(tao('p',{},ND_LS.vo));
 r.ds.forEach(([t,k])=>{const z=ND_LS.sao[t],w=z.c[i];kq.push(tao('h3',{},`${r.muon?'Mượn ':''}${t}, thế ${ND_TV.tenSang[k]}`),tao('p',{},(i?z.la+' ':'')+ND_TV.ySang[k]),tao('p',{},typeof w==='string'?w:w[tot_(k)]))});
 if(i===7)kq.push(tao('p',{class:'nhat'},'Đây không phải chẩn đoán. Thấy không khỏe thì đi khám.'));
 if(ph.length)kq.push(tao('h3',{},'Các sao đi kèm'),tao('ul',{class:'phu'},ph.map(([k,t])=>tao('li',{},tao('b',{},t),': '+ND_LS.phu[k][1]))));if(c.than)kq.push(tao('p',{},'Cung Thân cũng nằm ở đây, nên từ khoảng 30 tuổi trở đi chuyện này càng rõ.'));
 const d=(diemCung(s,th[0])+diemCung(s,th[1])+diemCung(s,dd))/3;kq.push(tao('h3',{},'Nhìn cùng các cung liên quan'),tao('p',{},`Cung này đọc cùng ${th[0].ten}, ${th[1].ten} và cung đối diện là ${dd.ten}. `+(d>=1.1?'Ba chỗ đó đều sáng nên phần này được nâng đỡ, gặp khó cũng dễ có người hoặc có cách gỡ.':d>=0?'Ba chỗ đó ở mức vừa, nên phần này phụ thuộc nhiều vào cách mình làm.':'Ba chỗ đó còn yếu, nên phần này phải tự lo nhiều hơn, đừng trông vào may mắn.')));
 const q=j=>r.ds.map(([t])=>ND_LS.sao[t][j][i%2]);kq.push(lietKe('Nên làm',[...q('nen'),x.nen]),lietKe('Nên tránh',[...q('tranh'),x.tranh],1));
 if(p.toi){const hc=hoanCanhCung(c.ten);if(hc)kq.push(tao('p',{class:'bao'},hc))}return tao('div',{class:'noi'},kq)}
function moCung(p,s,c){mo(tao('h1',{},'Cung '+c.ten),tao('p',{class:'nhat',style:'margin:-8px 0 12px'},`${L.cc(c.can,c.chi)}, chặng ${c.han[0]}–${c.han[1]} tuổi`),noiCung(p,s,c),tao('button',{class:'nut phu',style:'margin-top:14px',onclick:dong},'Đóng'))}

/* ---- Phong thủy ---- */
const cungPhi=h=>BATTRACH.cung(namAm(h),h.gt);
const theSao=s=>tao('span',{class:'the '+(ND_PT.sao[s][0]?'tot':'xau')},s);
function vePhongThuy(){
 const p=lgAi;
 const c=cungPhi(p),t=ND_PT.cung[c],ds=BATTRACH.huong(c).sort((a,b)=>ND_PT.sao[b[1]][0]-ND_PT.sao[a[1]][0]||(ND_PT.sao[a[1]][0]?ND_PT.sao[b[1]][1]-ND_PT.sao[a[1]][1]:ND_PT.sao[a[1]][1]-ND_PT.sao[b[1]][1])),na=L.napAm(namAm(p)),j=L.jd(p.d,p.m,p.y),lx=L.namLapXuan(j),m=ND_PT.mau[na.hanh],sk=ND_PT.sinh[na.hanh],ghi=D.huong;
 return [tao('div',{class:'khoi'},tao('h2',{style:'font-size:20px'},`${p.goi}: cung ${c}`),tao('div',{class:'nhat',style:'margin-bottom:8px'},`Hành ${t[0]}, thuộc ${t[1]}`),tao('p',{style:'margin:0'},t[2]),lx!==namAm(p)?tao('div',{class:'bao'},`Sinh giữa Tết và Lập xuân. Ở đây tính theo Tết. Tính theo Lập xuân thì là cung ${BATTRACH.cung(lx,p.gt)}.`):null),
  tao('div',{class:'khoi'},tao('h2',{},'Hướng đã đo'),ghi.length?tao('div',{class:'ds'},ghi.map(h=>{const s=BATTRACH.sao(c,huong8(h.do));return tao('div',{class:'muc'},tao('div',{},tao('b',{},h.ten),tao('span',{class:'nhat'},`${h.do}° ${huong8(h.do)}. ${ND_PT.sao[s][0]?'Hợp với '+p.goi:'Không hợp với '+p.goi}.`)),theSao(s))})):tao('p',{style:'margin:0 0 12px'},'Chưa ghi hướng nào. Đo hướng cửa, giường, bàn làm việc để so với cung.'),tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>sang('ban')},'Mở la bàn')),
  tao('div',{class:'khoi'},tao('h2',{},'Tám hướng'),ds.map(([h,s])=>tao('details',{},tao('summary',{},tao('b',{},h),theSao(s)),tao('div',{class:'noi'},tao('p',{},ND_PT.sao[s][2]),tao('p',{},ND_PT.sao[s][3]))))),
  tao('div',{class:'khoi'},tao('h2',{},'Màu theo mệnh '+na.hanh),tao('p',{class:'nen'},tao('b',{},'Hợp: '),m[0]),tao('p',{class:'nen'},tao('b',{class:'do'},'Nên ít dùng: '),m[1]),tao('p',{class:'nhat',style:'margin:8px 0 0'},`${sk[0]} sinh ${na.hanh}, ${na.hanh} sinh ${sk[1]}, ${na.hanh} khắc ${sk[2]}, ${sk[3]} khắc ${na.hanh}.`)),
  ghiChu(ND_PT.giai)]}

/* ---- Chuyển dữ liệu giữa các máy ---- */
const goiMa=()=>'LICHVIET2:'+btoa(unescape(encodeURIComponent(JSON.stringify({v:D.toi&&D.toi.v,huong:D.huong,khac:D.khac}))));
function moMa(t){const m=/LICHVIET[12]:([A-Za-z0-9+/=\s]+)/.exec(t);if(!m)return null;try{const d=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g,''))))),so_=(...a)=>a.every(Number.isInteger),chu=(x,n=60)=>typeof x==='string'&&x.length>0&&x.length<=n;
 let v=null,nhap=null;if(d.v){v=sach(vMoi(),vCu(d.v));if(buocLoi(v)){nhap=v;v=null}}
 else if(Array.isArray(d.hoso)){const h=d.hoso.find(h=>h.id===d.dang)||d.hoso[0];if(h&&chu(h.ten)&&so_(h.d,h.m,h.y)&&L.hopLe(h.d,h.m,h.y)&&L.trong(L.jd(h.d,h.m,h.y))&&['nam','nu'].includes(h.gt)&&(h.gio===''||KHUNG.some(k=>k[0]===h.gio)||/^([01]\d|2[0-3]):[0-5]\d$/.test(h.gio)))nhap=tuCu(h,vMoi())}
 return {v,nhap,huong:(d.huong||[]).filter(h=>chu(h.id)&&chu(h.ten)&&so_(h.do)&&h.do>=0&&h.do<360).map(({id,ten,do:o,j})=>({id,ten,do:o,j})),khac:(Array.isArray(d.khac)?d.khac:[]).filter(h=>chu(h.id)&&chu(h.ten)&&chu(h.goi)&&so_(h.d,h.m,h.y)&&L.hopLe(h.d,h.m,h.y)&&L.trong(L.jd(h.d,h.m,h.y))&&['nam','nu'].includes(h.gt)&&(h.gio===''||KHUNG.some(k=>k[0]===h.gio)||/^([01]\d|2[0-3]):[0-5]\d$/.test(h.gio))).slice(0,8).map(({id,ten,goi,d,m,y,gt,gio})=>({id,ten,goi,d,m,y,gt,gio}))}}catch(e){return null}}
function xuatMa(){const o=tao('textarea',{readonly:true,rows:5,'aria-label':'Mã dữ liệu'});o.value=goiMa();const xong=()=>bao('Đã chép mã. Dán sang máy kia.');
 mo(tao('h1',{},'Mang dữ liệu sang máy khác'),tao('p',{},'Chép mã này, gửi cho chính mình (Zalo, ghi chú). Ở máy kia vào Hồ sơ, bấm "Nhập từ máy khác" rồi dán vào.'),o,tao('p',{class:'nhat'},'Trong mã có toàn bộ hồ sơ, gồm cả thông tin gia đình. Đừng gửi cho người lạ.'),tao('button',{class:'nut',onclick:()=>{const cu=()=>{o.focus();o.select();o.setSelectionRange(0,1e6);if(document.execCommand('copy'))xong();else bao('Nhấn giữ vào mã rồi chọn Sao chép.')};navigator.clipboard?navigator.clipboard.writeText(o.value).then(xong,cu):cu()}},'Chép mã'),tao('button',{class:'nut phu',onclick:dong},'Đóng'))}
function nhapMa(){const o=tao('textarea',{rows:5,'aria-label':'Dán mã vào đây',placeholder:'Dán mã bắt đầu bằng LICHVIET1:'}),loi=tao('p',{class:'loi',role:'alert'});o.oninput=()=>loi.textContent='';
 mo(tao('h1',{},'Nhập từ máy khác'),tao('p',{},'Dán mã đã chép ở máy kia. Dữ liệu đang có ở đây vẫn giữ, chỉ thêm phần chưa có. Nếu hai hồ sơ khác nhau, app sẽ hỏi trước khi thay.'),o,loi,tao('button',{class:'nut',onclick:()=>{const d=moMa(o.value);if(!d||!(d.v||d.nhap||d.huong.length+d.khac.length))return loi.textContent='Mã chưa đúng hoặc bị thiếu. Chép lại cả đoạn rồi dán.';
  const xong=thay=>{let n=0;for(const k of ['huong','khac'])for(const x of d[k])if(!D[k].some(y=>y.id===x.id)){D[k].push(x);n++}if(thay&&d.v){D.toi=dungHoSo(d.v);D.nhap=null;delete D.cu;D.bai=null;lgAi=null;n++}else if(!D.toi&&d.nhap){D.nhap={b:1,sua:false,v:d.nhap};n++}luu();capNhac();dong();veHo();bao(n?'Đã nhập xong.':'Máy này đã có đủ rồi.')};
  if(d.v&&D.toi&&JSON.stringify(d.v)!==JSON.stringify(sach(vMoi(),D.toi.v))){mo(tao('h1',{},'Thay hồ sơ đang có?'),tao('p',{},`Máy này đang có hồ sơ ${D.toi.ten}. Mã vừa dán là hồ sơ ${d.v.ten}.`),tao('button',{class:'nut',onclick:()=>xong(true)},'Thay bằng hồ sơ trong mã'),tao('button',{class:'nut phu',onclick:()=>xong(false)},'Giữ hồ sơ hiện tại'));return}xong(!D.toi)}},'Nhập'),tao('button',{class:'nut phu',onclick:dong},'Hủy'))}
const capNhac=()=>{if(D.nhac&&MAY)datNhac(true)};
