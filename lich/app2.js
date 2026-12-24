'use strict';
/* Các mục luận giải. Dùng chung $, tao, L, D… khai báo ở app.js */
let lgMuc='',lgViec='cuoi',lgKhoang=60,lgNguoi=null,lgCD='cv',lgCachRut='';
const ghiChu=t=>tao('p',{class:'nhat',style:'margin:14px 4px 0'},t);
const namAm=h=>L.am(L.jd(h.d,h.m,h.y)).y;
const nguoi=()=>{const p=hs();return p?{ten:p.goi,nam:namAm(p),h:p}:null};
const canHoSo=()=>[tao('div',{class:'khoi'},tao('p',{style:'margin:0 0 14px'},D.nhap?'Hồ sơ đang nhập dở. Nhập đủ 5 phần là xem được mục này.':'Cần hồ sơ của bạn để luận giải. Nhập một lần, gồm 5 phần.'),tao('button',{class:'nut',onclick:()=>{if(!D.nhap)batDau();sang('ho')}},D.nhap?'Nhập tiếp':'Nhập hồ sơ'))];
function veLuan(){
 const g=$('#lg');if(!lgMuc)return g.replaceChildren(tao('h1',{},'Luận giải'),!hs()?tao('div',{class:'khoi'},tao('p',{style:'margin:0 0 12px'},'Các mục dưới mở khi hồ sơ đã nhập đủ. Riêng Ngày giỗ dùng được ngay.'),tao('button',{class:'nut',onclick:()=>{if(!D.nhap)batDau();sang('ho')}},D.nhap?'Nhập tiếp hồ sơ':'Nhập hồ sơ')):'',tao('div',{class:'luan'},[
  ['hc','Theo hoàn cảnh của mình','Công việc, hôn nhân, gia đình, sức khỏe','M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21c.6-4 3.600-6 8-6s7.400 2 8 6'],
  ['ngay','Chọn ngày tốt','Cưới hỏi, khai trương, về nhà mới và 9 việc khác','M5 4h14v16H5zM5 9h14M9 14l2 2 4-4'],
  ['bai','Lá bài hôm nay','Mỗi ngày một lá, 5 chủ đề','M7 4h10v16H7zM12 9l2 3-2 3-2-3z'],
  ['tv','Lá số tử vi','12 cung, các sao và đại hạn','M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16'],
  ['pt','Phong thủy','Cung phi, hướng hợp, màu hợp mệnh','M12 3l8 5v8l-8 5-8-5V8zM12 8v8M8 12h8'],
  ['ky','Ngày giỗ','Nhập một lần, tự đổi ra ngày dương mỗi năm','M12 3c2 3 2 4 0 6-2-2-2-3 0-6zM10 11h4v9h-4zM6 20h12']].map(([k,t,m,d])=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS(s.namespaceURI,'path');s.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',d);s.append(p);return tao('button',{class:'mucl',onclick:()=>moLuan(k)},s,tao('div',{},tao('b',{},t),tao('span',{class:'nhat'},m)))})),ghiChu('Nội dung theo sách và phong tục cổ truyền, để tham khảo và giải trí. Việc lớn hãy dựa vào hoàn cảnh thật và người có chuyên môn.'),nutNguon());
 const t={hc:['Theo hoàn cảnh của mình',veHoanCanh],ngay:['Chọn ngày tốt',veNgayTot],bai:['Lá bài hôm nay',veBai],tv:['Lá số tử vi',veTuVi],pt:['Phong thủy',vePhongThuy],ky:['Ngày giỗ',veKy]}[lgMuc];
 g.replaceChildren(tao('div',{class:'dautrang'},tao('button',{'aria-label':'Quay lại',onclick:()=>moLuan('')},'‹'),tao('h1',{},t[0])),...(hs()||lgMuc==='ky'?t[1]():canHoSo()).flat().filter(Boolean));
}
function moLuan(k){lgMuc=k;veLuan();$('main').scrollTop=0;giuLui()}

/* ---- Nguồn ---- */
const NGUON=[['Lịch âm, Can Chi, tiết khí','Tính theo quy tắc lịch Việt Nam hiện hành, đối chiếu thuật toán của Hồ Ngọc Đức và thư viện thiên văn.'],
 ['Trực, việc nên và tránh','Hai trang dẫn Hiệp Kỷ Biện Phương Thư và Ngọc Hạp Thông Thư: docungtamlinh.com.vn, lichamduong.net. Chỗ hai trang nói khác nhau thì xếp là bình thường.'],
 ['Sát chủ, Thọ tử','Bảng 12 tháng trên kientructamlinh.org.'],['Tám hướng bát trạch','hocphongthuy.com.'],
 ['Tử vi: an sao','Theo Nam phái, vị trí chính tinh đối chiếu bằng phần mềm an sao độc lập.'],['Tử vi: sao sáng, hãm','Bảng Nam phái trên amlichvietnam.vn, hocvienlyso.org.'],
 ['Tử vi: cung Quan Lộc, Tài Bạch, Điền Trạch','tracuutuvi.com. Riêng bài Quan Lộc có dẫn Tử Vi Đẩu Số Tân Biên và Tử Vi Hàm Số.'],['Tử vi: cung Phụ Mẫu','tuvi.cohoc.net.'],['Hợp tuổi','Tam hợp, lục hợp, xung của 12 con giáp và ngũ hành sinh khắc theo tục Việt.'],['Chỉ số BMI','Mức cho người châu Á của Tổ chức Y tế Thế giới, khu vực Tây Thái Bình Dương.'],['Lời khuyên theo hoàn cảnh','Lời khuyên đời thường do app viết, không lấy từ sách tử vi.'],['Chưa đối chiếu xong','Tám cung tử vi còn lại, phụ tinh, đại hạn, tính cách theo cung phi, màu theo mệnh và lá bài hiện là lời tổng hợp chung.']];
const nutNguon=()=>tao('button',{class:'nut phu',style:'margin-top:14px',onclick:()=>mo(tao('h1',{},'Nguồn tham khảo'),NGUON.map(([a,b])=>tao('p',{style:'margin:0 0 11px'},tao('b',{style:'display:block;font-weight:600'},a),b)),tao('button',{class:'nut phu',onclick:dong},'Đóng'))},'Nguồn tham khảo');

/* ---- Khối trong trang Hôm nay ---- */
function khoiNgay(j){
 const x=NGAYTOT.xem(j),t=ND_NGAY.truc[x.n.truc],p=nguoi(),kn=kyNiem(hs(),j),xn=p?nguoiNha(p.h).filter(a=>NGAYTOT.tuoi(x,a.nam)<0):[],tt=NGAYTOT.tuoi(x,p&&p.nam),ky=gioTrong(j);
 return [kn>0?tao('div',{class:'khoi'},tao('b',{},`Kỷ niệm ${kn} năm ngày cưới`)):null,ky.length?tao('div',{class:'khoi'},tao('b',{},'Hôm nay giỗ '+ky.map(k=>k.ten).join(', '))):null,
  tao('div',{class:'khoi'},tao('div',{class:'dau2'},tao('h2',{},x.hoang?'Ngày hoàng đạo':'Ngày hắc đạo'),tao('span',{class:'the '+(x.hoang?'tot':'xau')},x.than)),
   tao('p',{style:'margin:0 0 12px'},t[0]),tao('p',{class:'nen'},tao('b',{},'Nên: '),NGAYTOT.nen(x)),tao('p',{class:'nen'},tao('b',{class:'do'},'Tránh: '),NGAYTOT.tranh(x)),
   x.kieng.map(k=>tao('div',{class:'bao'},tao('b',{},ND_NGAY.kieng[k][0]+'. '),ND_NGAY.kieng[k][1])),
   p?tao('div',{class:'bao'},tao('b',{},p.ten+': '),tt<0?`tuổi ${L.CHI[L.chiNam(p.nam)]} xung với ngày này, việc lớn nên lùi lại.`:tt===2?'ngày tam hợp với tuổi, thuận gặp gỡ và khởi sự.':tt===1?'ngày lục hợp với tuổi, hợp hòa giải và hợp tác.':'ngày không xung cũng không hợp tuổi, làm việc như thường.'):null,
   xn.length?tao('div',{class:'bao'},tao('b',{},'Người nhà xung tuổi: '),xn.map(a=>a.ten.replace(/ \d+$/,'')+' ('+a.nam+')').join(', ')+'. Việc lớn của người này nên chọn ngày khác.'):null),
  tao('div',{class:'khoi'},tao('div',{class:'hai'},[['Xuất hành đón hỷ thần',x.hy],['Xuất hành đón tài thần',x.tai],['Tuổi xung với ngày',x.xungTuoi],['Sao 28 tú',x.tu+(x.tuTot?' (tốt)':' (xấu)')],...(x.sao.length?[['Cát tinh',x.sao.join(', ')]]:[])].flatMap(([a,b])=>[tao('span',{},a),tao('b',{},b)])))].filter(Boolean)}

/* ---- Chọn ngày tốt ---- */
function veNgayTot(){
 const v=ND_NGAY.viec.find(v=>v.id===lgViec),nay=L.bayGio().j;const toi=hs(),ds=[{id:'toi',qh:'toi',ten:'Bản thân',nam:namAm(toi),gt:toi.gt},...nguoiNha(toi)];if(!lgNguoi)lgNguoi=new Set(['toi',...ds.filter(a=>a.id==='ban').map(a=>a.id)]);
 const ps=ds.filter(h=>lgNguoi.has(h.id)),kq=[];
 for(let i=1;i<=lgKhoang&&L.trong(nay+i);i++){const c=NGAYTOT.cham(nay+i,v,ps);if(c.muc>=2)kq.push(c)}
 const tuoi=[],ys=[...new Set([L.am(nay).y,L.am(Math.min(nay+lgKhoang,L.JD_CUOI)).y])];
 if(['cuoi','dongtho'].includes(v.id))ps.forEach(p=>{if(v.id==='cuoi'?p.gt!=='nu'||['me','vo'].includes(p.qh)||(p.qh==='toi'&&toi.v.hn==='kethon'):!['toi','bo','vo','chong'].includes(p.qh))return;ys.forEach(y=>{const r=NGAYTOT.namTuoi(p.nam,y).filter(z=>v.id==='dongtho'||z[0]==='Kim lâu');if(r.length)tuoi.push(`${p.ten}, năm ${L.cc(L.canNam(y),L.chiNam(y))} (${r[0][1]} tuổi mụ): phạm ${r.map(z=>z[0]).join(', ')} theo tục xem tuổi.`)})});
 return [tao('div',{class:'khoi',style:'margin-top:8px'},tao('label',{class:'o1'},tao('span',{},'Việc cần làm'),tao('select',{onchange:e=>{lgViec=e.target.value;veLuan()}},ND_NGAY.viec.map(x=>tao('option',{value:x.id,selected:x.id===lgViec},x.ten)))),
  tao('label',{class:'o1'},tao('span',{},'Trong khoảng'),tao('select',{onchange:e=>{lgKhoang=+e.target.value;veLuan()}},[[30,'30 ngày tới'],[60,'60 ngày tới'],[90,'3 tháng tới'],[180,'6 tháng tới'],[365,'1 năm tới']].map(([a,b])=>tao('option',{value:a,selected:a===lgKhoang},b)))),
  tao('fieldset',{style:'margin:0'},tao('legend',{},'Tránh ngày xung tuổi của'),tao('div',{class:'chip'},ds.map(h=>tao('label',{},tao('input',{type:'checkbox',checked:lgNguoi.has(h.id),onchange:e=>{e.target.checked?lgNguoi.add(h.id):lgNguoi.delete(h.id);veLuan()}}),tao('span',{},h.ten)))))),
  tuoi.length?tao('div',{class:'khoi'},tuoi.map(t=>tao('p',{style:'margin:0 0 6px'},t)),tao('p',{class:'nhat',style:'margin:0'},'Nhiều nhà vẫn làm bằng cách mượn tuổi hoặc chọn năm khác.')):null,
  tao('div',{class:'khoi'},tao('h2',{},kq.length?`${kq.length} ngày hợp để ${v.ten.toLowerCase()}`:'Chưa có ngày hợp'),kq.length?tao('div',{class:'ds'},kq.map(c=>{const n=c.x.n;return tao('button',{class:'muc',onclick:()=>{J=n.j;sang('nay')}},tao('div',{class:'lichnho'+(n.w===0?' do':'')},tao('b',{},String(n.d)),tao('span',{},'Th '+n.m)),tao('div',{},tao('b',{},n.thu+', '+n.am.d+'/'+n.am.m+' âm'),tao('span',{class:'nhat'},c.ly.slice(0,3).join('. ')+'.')),tao('span',{class:'the '+(c.muc===3?'tot':'vua')},c.muc===3?'Rất hợp':'Hợp'))})):tao('p',{style:'margin:0'},'Thử chọn khoảng dài hơn, hoặc bớt người cần tránh xung tuổi.')),
  ghiChu('Cách xếp: tính trực, ngày hoàng đạo, sao tốt, 28 tú, bỏ các ngày kiêng và ngày xung tuổi. Mỗi nơi có thể xem hơi khác nhau.')]}

/* ---- Lá bài ---- */
const veLa=(l,nho)=>{const [t,k]=ND_BAI.chat[l.c],do_=l.c==='co'||l.c==='ro';const s=ND_BAI.so[l.s]==='Át'?'A':ND_BAI.so[l.s];return tao('div',{class:'la'+(do_?' lado':''),role:'img','aria-label':LABAI.ten(l)},tao('b',{},s),tao('i',{},k+'\uFE0E'),tao('b',{class:'nguoc'},s))};
function veBai(){
 const p=hs();
 const j=L.bayGio().j,l=LABAI.la(j,p);if(!D.bai||D.bai.j!==j)D.bai={j,mo:[]};const da=D.bai.mo.includes(p.id),mo_=()=>{D.bai.mo.push(p.id);luu();veLuan();$('main').scrollTop=0};
 if(!da)return [tao('div',{class:'khoi',style:'text-align:center'},lgCachRut?[tao('p',{style:'margin:0 0 12px'},'Chạm vào một lá.'),tao('div',{class:'xap'},Array.from({length:52},(_,i)=>tao('button',{'aria-label':'Lá thứ '+(i+1),onclick:mo_})))]:[tao('div',{class:'la up'}),tao('p',{},'Hôm nay chưa mở lá bài.'),tao('button',{class:'nut',onclick:mo_},'Rút ngẫu nhiên'),tao('button',{class:'nut phu',onclick:()=>{lgCachRut='chon';veLuan()}},'Tự chọn một lá')]),ghiChu('Lá bài được định sẵn theo ngày và ngày sinh, rút cách nào cũng ra lá đó. Sang ngày mới sẽ có lá khác.')];
 lgCachRut='';if(!chuDeBai(p).some(c=>c[0]===lgCD))lgCD='cv';
 return [tao('div',{class:'khoi',style:'text-align:center'},veLa(l),tao('h2',{style:'font-size:21px;margin:12px 0 2px'},LABAI.ten(l)),tao('div',{class:'nhat'},'Chất '+ND_BAI.chat[l.c][0]+': '+ND_BAI.chat[l.c][2]),tao('p',{style:'margin:14px 0 0;text-align:left'},LABAI.chung(l))),
  tao('div',{class:'khoi'},tao('div',{class:'chip',role:'group','aria-label':'Chủ đề'},chuDeBai(p).map(([k,t])=>tao('button',{'aria-pressed':String(k===lgCD),onclick:()=>{lgCD=k;const y=$('main').scrollTop;veLuan();$('main').scrollTop=y}},t))),tao('p',{style:'margin:14px 0 0'},docBai(p,l,lgCD)),
   lgCD==='sk'?tao('p',{class:'nhat',style:'margin:10px 0 0'},'Đây không phải lời khuyên y tế. Thấy không khỏe thì đi khám.'):lgCD==='tt'?tao('p',{class:'nhat',style:'margin:10px 0 0'},'Đây không phải lời khuyên đầu tư.'):null),ghiChu('Mai sẽ có lá mới. Nội dung để tham khảo và giải trí.')]}

/* ---- Tử vi ---- */
function veTuVi(){
 const p=hs();
 const gi=gioCua(p);if(gi===null)return [tao('div',{class:'khoi'},tao('p',{style:'margin:0 0 14px'},`Hồ sơ chưa có giờ sinh nên chưa lập được lá số. Chỉ cần nhớ khoảng 2 tiếng là đủ.`),tao('button',{class:'nut',onclick:()=>{suaBuoc(1);sang('ho')}},'Thêm giờ sinh'))];
 const s=TUVI.lap(p,gi);if(!s)return [tao('div',{class:'khoi'},'Ngày sinh ngoài phạm vi hỗ trợ.')];
 const tuoi=L.am(L.bayGio().j).y-s.nam+1,VT=[[4,3],[4,2],[4,1],[3,1],[2,1],[1,1],[1,2],[1,3],[1,4],[2,4],[3,4],[4,4]],dh=s.o.find(c=>tuoi>=c.han[0]&&tuoi<=c.han[1]);
 const g=tao('div',{class:'laso'},s.o.map((c,i)=>tao('button',{class:'cung'+(c.ten==='Mệnh'?' menh':''),style:`grid-area:${VT[i][0]}/${VT[i][1]}`,onclick:()=>moCung(s,c)},tao('span',{class:'tc'},c.ten+(c.than?' (Thân)':'')),c.sao.length?c.sao.map(t=>{const k=TUVI.doSang(t,i);return tao('b',{class:k==='h'?'ham':''},t)}):tao('em',{},'Vô chính diệu'),tao('span',{class:'dc'},L.CHI[i]+' · '+c.han[0]))),
  tao('div',{class:'giua'},tao('b',{},p.ten),tao('span',{},`${s.am.d}/${s.am.m}${s.am.nhuan?'n':''} ${L.cc(L.canNam(s.nam),L.chiNam(s.nam))}`),tao('span',{},'Giờ '+L.CHI[s.h]),tao('span',{},(s.duong?'Dương ':'Âm ')+(p.gt==='nam'?'nam':'nữ')),tao('span',{},'Mệnh '+s.napam.hanh),tao('span',{},s.hanh+' cục '+s.cuc)));
 const gc=[];if(!p.gio.includes(':'))gc.push('Giờ sinh theo khung 2 tiếng, kết quả có thể lệch nếu sinh sát giờ đổi khung.');if(s.am.nhuan)gc.push('Sinh tháng nhuận: nửa đầu tháng tính theo tháng đó, nửa sau tính sang tháng kế.');if(gi===23)gc.push('Sinh từ 23h tính sang ngày hôm sau.');
 return [tao('div',{style:'margin-top:12px'},g),ghiChu('Chạm vào từng cung để đọc. Số nhỏ là tuổi bắt đầu đại hạn 10 năm. Tên sao màu nhạt là sao ở thế hãm.'),gc.length?tao('div',{class:'khoi'},gc.map(t=>tao('p',{style:'margin:0 0 6px'},t))):null,
  dh?tao('div',{class:'khoi'},tao('h2',{},`Đang ở đại hạn ${dh.han[0]}–${dh.han[1]} tuổi`),tao('p',{style:'margin:0'},`Mười năm này đi qua cung ${dh.ten}, nên chuyện ${ND_TV.cung[dh.ten]} được nhắc tới nhiều hơn. `+(dh.sao.length?`Sao chính là ${dh.sao.join(', ')}: ${dh.sao.map(t=>ND_TV.sao[t][0].replace(/\.$/,'').replace(/^./,x=>x.toLowerCase())).join('; ')}.`:ND_TV.vo))):null,
  tao('div',{class:'khoi'},tao('h2',{},'Luận từng cung'),TUVI.TEN.map((t,i)=>{const c=s.o.find(c=>c.ten===t);return tao('details',{open:i===0},tao('summary',{},tao('b',{},t),tao('span',{class:'nhat'},c.sao.join(', ')||'Vô chính diệu')),noiCung(s,c))})),
  ghiChu('An sao theo lối Việt Nam, gồm 14 chính tinh và các phụ tinh thường dùng. Mỗi sách có thể khác nhau vài chỗ.'),nutNguon()]}
function noiCung(s,c){const i=TUVI.TEN.indexOf(c.ten),dd=s.o[(c.chi+6)%12],kq=[tao('p',{class:'nhat',style:'margin:0 0 8px'},'Nói về '+ND_TV.cung[c.ten]+'.')];
 if(c.ten==='Phu Thê'&&hs()&&laNho(hs().v)){kq.push(tao('p',{},'Còn dưới 18 tuổi nên phần này để sau.'));return tao('div',{class:'noi'},kq)}
 if(c.sao.length)TUVI.luan(c,i).forEach(([t,v,k])=>kq.push(tao('p',{},tao('b',{},`${t} (${ND_TV.tenSang[k]}). `),v+(ND_TV.rieng[c.ten]?'':' '+ND_TV.ySang[k]))));else{kq.push(tao('p',{},ND_TV.vo));if(dd.sao.length)TUVI.luan(dd,i).forEach(([t,v])=>kq.push(tao('p',{},tao('b',{},'Mượn '+t+'. '),v)))}
 const ph=[...c.hoa.map(([a,b])=>[a,`${a} đi với ${b}`]),...c.phu.map(t=>[t,t]),...(c.tuan?[['Tuần','Tuần']]:[]),...(c.triet?[['Triệt','Triệt']]:[])];
 if(ph.length)kq.push(tao('ul',{class:'phu'},ph.map(([k,t])=>tao('li',{},tao('b',{},t),': '+ND_TV.phu[k]+'.'))));if(c.than)kq.push(tao('p',{},'Cung Thân cũng nằm ở đây, nên từ khoảng 30 tuổi trở đi chuyện này càng rõ.'));const hc=hoanCanhCung(c.ten);if(hc)kq.push(tao('p',{class:'bao'},hc));return tao('div',{class:'noi'},kq)}
function moCung(s,c){mo(tao('h1',{},'Cung '+c.ten),tao('p',{class:'nhat',style:'margin:-8px 0 12px'},`${L.cc(c.can,c.chi)}, đại hạn ${c.han[0]}–${c.han[1]} tuổi, ${c.ts}`),noiCung(s,c),tao('button',{class:'nut phu',style:'margin-top:14px',onclick:dong},'Đóng'))}

/* ---- Phong thủy ---- */
const cungPhi=h=>BATTRACH.cung(namAm(h),h.gt);
const theSao=s=>tao('span',{class:'the '+(ND_PT.sao[s][0]?'tot':'xau')},s);
function vePhongThuy(){
 const p=hs();
 const c=cungPhi(p),t=ND_PT.cung[c],ds=BATTRACH.huong(c).sort((a,b)=>ND_PT.sao[b[1]][0]-ND_PT.sao[a[1]][0]||(ND_PT.sao[a[1]][0]?ND_PT.sao[b[1]][1]-ND_PT.sao[a[1]][1]:ND_PT.sao[a[1]][1]-ND_PT.sao[b[1]][1])),na=L.napAm(namAm(p)),j=L.jd(p.d,p.m,p.y),lx=L.namLapXuan(j),m=ND_PT.mau[na.hanh],sk=ND_PT.sinh[na.hanh],ghi=D.huong;
 return [tao('div',{class:'khoi'},tao('h2',{style:'font-size:20px'},`${p.goi}: cung ${c}`),tao('div',{class:'nhat',style:'margin-bottom:8px'},`Hành ${t[0]}, thuộc ${t[1]}`),tao('p',{style:'margin:0'},t[2]),lx!==namAm(p)?tao('div',{class:'bao'},`Sinh giữa Tết và Lập xuân. Ở đây tính theo Tết. Tính theo Lập xuân thì là cung ${BATTRACH.cung(lx,p.gt)}.`):null),
  tao('div',{class:'khoi'},tao('h2',{},'Hướng đã đo'),ghi.length?tao('div',{class:'ds'},ghi.map(h=>{const s=BATTRACH.sao(c,huong8(h.do));return tao('div',{class:'muc'},tao('div',{},tao('b',{},h.ten),tao('span',{class:'nhat'},`${h.do}° ${huong8(h.do)}. ${ND_PT.sao[s][0]?'Hợp với '+p.goi:'Không hợp với '+p.goi}.`)),theSao(s))})):tao('p',{style:'margin:0 0 12px'},'Chưa ghi hướng nào. Đo hướng cửa, giường, bàn làm việc để so với cung.'),tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>sang('ban')},'Mở la bàn')),
  tao('div',{class:'khoi'},tao('h2',{},'Tám hướng'),ds.map(([h,s])=>tao('details',{},tao('summary',{},tao('b',{},h),theSao(s)),tao('div',{class:'noi'},tao('p',{},ND_PT.sao[s][2]),tao('p',{},ND_PT.sao[s][3]))))),
  tao('div',{class:'khoi'},tao('h2',{},'Màu theo mệnh '+na.hanh),tao('p',{class:'nen'},tao('b',{},'Hợp: '),m[0]),tao('p',{class:'nen'},tao('b',{class:'do'},'Nên ít dùng: '),m[1]),tao('p',{class:'nhat',style:'margin:8px 0 0'},`${sk[0]} sinh ${na.hanh}, ${na.hanh} sinh ${sk[1]}, ${na.hanh} khắc ${sk[2]}, ${sk[3]} khắc ${na.hanh}.`)),
  ghiChu(ND_PT.giai)]}

/* ---- Ngày giỗ ---- */
const gioTrong=j=>{const a=L.am(j);return !a||a.nhuan?[]:(D.ky||[]).filter(k=>k.m===a.m&&(k.d===a.d||(k.d===30&&a.du===29&&a.d===29)))};
const gioNam=(k,y)=>{const t=L.cacThang(y).find(t=>t.m===k.m&&!t.nhuan);return t?t.j+Math.min(k.d,t.du)-1:null};
const gioToi=k=>{const n=L.bayGio().j,y=L.am(n).y;for(let i=0;i<2;i++){const j=gioNam(k,y+i);if(j!==null&&j>=n&&L.trong(j))return j}return null};
function veKy(){
 D.ky=D.ky||[];const n=L.bayGio().j,ds=D.ky.map(k=>[k,gioToi(k)]).sort((a,b)=>(a[1]||9e9)-(b[1]||9e9));
 return [tao('div',{class:'khoi',style:'margin-top:8px'},ds.length?tao('div',{class:'ds',style:'margin-bottom:12px'},ds.map(([k,j])=>{const t=j&&L.ngay(j);return tao('div',{class:'muc'},tao('button',{style:'flex:1;text-align:left;min-width:0',onclick:()=>{if(j){J=j;sang('nay')}}},tao('b',{},k.ten),tao('span',{class:'nhat'},`${k.d}/${k.m} âm. `+(t?`Năm tới: ${t.thu} ${ngayChu(t)}, `.replace('Năm tới','Lần tới')+(j===n?'hôm nay':j===n+1?'ngày mai':`còn ${j-n} ngày`):''))),tao('button',{class:'x','aria-label':'Xóa ngày giỗ '+k.ten,onclick:()=>hoi('Xóa ngày giỗ '+k.ten+'?','','Xóa',()=>{D.ky=D.ky.filter(x=>x!==k);luu();capNhac();veLuan()})},'Xóa'))})):tao('p',{style:'margin:0 0 14px'},'Nhập ngày mất theo lịch âm hoặc lịch dương. App tự đổi ra ngày dương của từng năm.'),tao('button',{class:'nut',onclick:themKy},'Thêm ngày giỗ')),ghiChu('Mất ngày 30 mà năm đó tháng thiếu thì giỗ vào ngày 29. Mất vào tháng nhuận thì giỗ theo tháng thường.'+(MAY?' Bật thông báo đầu ngày trong mục Hồ sơ để được nhắc trước một ngày.':''))]}
function themKy(){
 let kieu='a';const ten=so('Tên','',40),d=so('Ngày','',2),m=so('Tháng','',2),y=so('Năm','',4),kq=tao('div',{class:'nhat'}),loi=tao('p',{class:'loi',role:'alert'});ten.inputMode='text';ten.placeholder='Ví dụ: Cụ nội';let r=null;
 const tinh=()=>{loi.textContent='';y.style.display=kieu==='d'?'':'none';const a=doc(d),b=doc(m),c=doc(y);r=null;if(kieu==='a'){if(a>=1&&a<=30&&b>=1&&b<=12)r={d:a,m:b}}else if(L.hopLe(a,b,c)){const x=L.am(L.jd(a,b,c));if(x)r={d:x.d,m:x.m}}kq.textContent=r&&kieu==='d'?`Âm lịch: ${r.d}/${r.m}`:''};
 const rd=(v,t)=>tao('label',{},tao('input',{type:'radio',name:'kk',checked:v==='a',onchange:()=>{kieu=v;tinh()}}),tao('span',{},t));[d,m,y].forEach(e=>e.oninput=tinh);
 mo(tao('h1',{},'Thêm ngày giỗ'),tao('label',{class:'o1'},tao('span',{},'Giỗ ai?'),ten),tao('div',{class:'nhom',style:'margin-bottom:14px'},rd('a','Ngày âm'),rd('d','Ngày dương')),tao('div',{class:'ba',style:'margin-bottom:10px'},d,m,y),kq,loi,tao('button',{class:'nut',style:'margin-top:12px',onclick:()=>{const t=ten.value.trim();if(!t)return loi.textContent='Nhập tên người mất.';if(!r)return loi.textContent=kieu==='a'?'Ngày âm từ 1 đến 30, tháng từ 1 đến 12.':`Ngày chưa đúng, hoặc trước năm ${L.NAM_DAU}.`;D.ky=D.ky||[];D.ky.push({id:Date.now().toString(36),ten:t,...r});luu();capNhac();dong();veLuan();bao('Đã lưu.')}},'Lưu'),tao('button',{class:'nut phu',onclick:dong},'Hủy'));tinh()}
/* ---- Chuyển dữ liệu giữa các máy ---- */
const goiMa=()=>'LICHVIET2:'+btoa(unescape(encodeURIComponent(JSON.stringify({v:D.toi&&D.toi.v,huong:D.huong,ky:D.ky}))));
function moMa(t){const m=/LICHVIET[12]:([A-Za-z0-9+/=\s]+)/.exec(t);if(!m)return null;try{const d=JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g,''))))),so_=(...a)=>a.every(Number.isInteger),chu=(x,n=60)=>typeof x==='string'&&x.length>0&&x.length<=n;
 let v=null,nhap=null;if(d.v){v=sach(vMoi(),d.v);if(buocLoi(v)){nhap=v;v=null}}
 else if(Array.isArray(d.hoso)){const h=d.hoso.find(h=>h.id===d.dang)||d.hoso[0];if(h&&chu(h.ten)&&so_(h.d,h.m,h.y)&&L.hopLe(h.d,h.m,h.y)&&L.trong(L.jd(h.d,h.m,h.y))&&['nam','nu'].includes(h.gt)&&(h.gio===''||KHUNG.some(k=>k[0]===h.gio)||/^([01]\d|2[0-3]):[0-5]\d$/.test(h.gio)))nhap=tuCu(h,vMoi())}
 return {v,nhap,huong:(d.huong||[]).filter(h=>chu(h.id)&&chu(h.ten)&&so_(h.do)&&h.do>=0&&h.do<360).map(({id,ten,do:o,j})=>({id,ten,do:o,j})),ky:(d.ky||[]).filter(k=>chu(k.id)&&chu(k.ten)&&so_(k.d,k.m)&&k.d>0&&k.d<31&&k.m>0&&k.m<13).map(({id,ten,d,m})=>({id,ten,d,m}))}}catch(e){return null}}
function xuatMa(){const o=tao('textarea',{readonly:true,rows:5,'aria-label':'Mã dữ liệu'});o.value=goiMa();const xong=()=>bao('Đã chép mã. Dán sang máy kia.');
 mo(tao('h1',{},'Mang dữ liệu sang máy khác'),tao('p',{},'Chép mã này, gửi cho chính mình (Zalo, ghi chú). Ở máy kia vào Hồ sơ, bấm "Nhập từ máy khác" rồi dán vào.'),o,tao('p',{class:'nhat'},'Trong mã có toàn bộ hồ sơ, gồm cả thông tin gia đình. Đừng gửi cho người lạ.'),tao('button',{class:'nut',onclick:()=>{const cu=()=>{o.focus();o.select();o.setSelectionRange(0,1e6);if(document.execCommand('copy'))xong();else bao('Nhấn giữ vào mã rồi chọn Sao chép.')};navigator.clipboard?navigator.clipboard.writeText(o.value).then(xong,cu):cu()}},'Chép mã'),tao('button',{class:'nut phu',onclick:dong},'Đóng'))}
function nhapMa(){const o=tao('textarea',{rows:5,'aria-label':'Dán mã vào đây',placeholder:'Dán mã bắt đầu bằng LICHVIET1:'}),loi=tao('p',{class:'loi',role:'alert'});o.oninput=()=>loi.textContent='';
 mo(tao('h1',{},'Nhập từ máy khác'),tao('p',{},'Dán mã đã chép ở máy kia. Dữ liệu đang có ở đây vẫn giữ, chỉ thêm phần chưa có. Nếu hai hồ sơ khác nhau, app sẽ hỏi trước khi thay.'),o,loi,tao('button',{class:'nut',onclick:()=>{const d=moMa(o.value);if(!d||!(d.v||d.nhap||d.huong.length+d.ky.length))return loi.textContent='Mã chưa đúng hoặc bị thiếu. Chép lại cả đoạn rồi dán.';
  const xong=thay=>{let n=0;for(const k of ['huong','ky'])for(const x of d[k])if(!D[k].some(y=>y.id===x.id)){D[k].push(x);n++}if(thay&&d.v){D.toi=dungHoSo(d.v);D.nhap=null;delete D.cu;D.bai=null;lgNguoi=null;n++}else if(!D.toi&&d.nhap){D.nhap={b:1,sua:false,v:d.nhap};n++}luu();capNhac();dong();veHo();bao(n?'Đã nhập xong.':'Máy này đã có đủ rồi.')};
  if(d.v&&D.toi&&JSON.stringify(d.v)!==JSON.stringify(sach(vMoi(),D.toi.v))){mo(tao('h1',{},'Thay hồ sơ đang có?'),tao('p',{},`Máy này đang có hồ sơ ${D.toi.ten}. Mã vừa dán là hồ sơ ${d.v.ten}.`),tao('button',{class:'nut',onclick:()=>xong(true)},'Thay bằng hồ sơ trong mã'),tao('button',{class:'nut phu',onclick:()=>xong(false)},'Giữ hồ sơ hiện tại'));return}xong(!D.toi)}},'Nhập'),tao('button',{class:'nut phu',onclick:dong},'Hủy'))}
const capNhac=()=>{if(D.nhac&&MAY)datNhac(true)};
