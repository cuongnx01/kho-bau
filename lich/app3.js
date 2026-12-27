'use strict';
/* Tử vi theo ngày và cung hoàng đạo. Chỉ luận từ hôm nay trở đi */
/* Bỏ câu không hợp với người dưới 18 tuổi */
const locTre=t=>t.split(/(?<=[.!?])\s+/).filter(c=>!/cưới|hẹn hò|ghen|nợ|lương|vợ chồng|người yêu|kết hôn|tình yêu|rượu|cờ bạc|đánh cược|nhậu|vay|vốn|bảo hiểm|thu nhập|quỹ|cấp trên|thương lượng|chốt giá|sự nghiệp|ký kết|khách|đối tác|bỏ người|người thương|làm chung|hợp đồng|bán hàng|nhận việc|đòi |thu tiền|khai trương|giao dịch|sức hút|để ý mình|rung động|lãng mạn|đừng vội ký|làm ăn|giấy tờ chung|tài chính/i.test(c)).join(' ');
/* Từ tiểu hạn của năm đếm ra tháng, rồi ra ngày */
const cungNgay=(s,gt,j)=>{const a=L.am(j);return o12(tieuHan(s,gt,a.y)-(s.thang-1)+s.h+(a.m-1)+(a.d-1))};
const MUCNGAY={2:'Nhìn chung là ngày thuận, việc gì đang chờ thì nên làm.',1:'Nhìn chung là ngày khá, cứ làm đều tay là có kết quả.',0:'Nhìn chung là ngày bình thường, giữ nhịp là đủ.','-1':'Nhìn chung là ngày nên chậm lại, việc lớn dời sang hôm khác sẽ hơn.'};
const gioCon=(j,ds)=>{const b=L.bayGio();return ds.filter(c=>j!==b.j||c===0||c*2+1>b.h)};   // bỏ những giờ đã qua của hôm nay; giờ Tý còn đoạn 23h
const dauNgay=(j,m)=>{const n=L.ngay(j);return tao('div',{class:'dau2',style:'margin:0'},tao('h2',{},`${n.thu} ${n.d}/${n.m}/${n.y}`,tao('span',{class:'nhat',style:'display:block;font-weight:400'},`${n.am.d}/${n.am.m}${n.am.nhuan?' nhuận':''} âm, ngày ${n.ccNgay}`)),m===undefined?null:theMuc(m))};
/* Các khung giờ còn lại trong ngày, từ 5h tới 23h */
function gioTrongNgay(j,ct,hd){const ds=gioCon(j,[3,4,5,6,7,8,9,10,11]);if(!ds.length)return null;
 return tao('div',{class:'khoi noi'},tao('h2',{},j===L.bayGio().j?'Từng khung giờ còn lại':'Từng khung giờ'),tao('div',{class:'kgio'},ds.map(g=>{const d=o12(g-ct),x=d===6,t=hd.includes(g),h=NGAYTOT.tamhop(g,ct)||NGAYTOT.luchop(g,ct),[n,k]=x?['Xung tuổi','xau']:t&&h?['Rất tốt','tot']:t?['Tốt','vua']:h?['Hợp tuổi','vua']:['Thường',''];
  return tao('div',{},tao('b',{},L.khungGio(g)),tao('span',{},GIOVIEC[g]+(x?' Việc quan trọng nên để giờ khác.':t&&h?' Việc quan trọng nên đặt vào giờ này.':'')),tao('span',{class:'the '+k},n))})))}
/* Mức chung của ngày theo lá số, dùng cho cả thẻ Hôm nay của bạn */
const diemNgay=(s,gt,j,x,tt,lon)=>{const c=s.o[cungNgay(s,gt,j)],lay=i=>s.o[o12(c.chi+i)];return diemCung(s,c)*.5+diemCung(s,lay(4))*.25+diemCung(s,lay(8))*.25+(tt===2?.5:tt===1?.4:tt<0?-1:0)+(x.hoang?.2:-.2)-(lon?.2:0)};
function tuViNgay(p,s,j){
 const nho=conNho(p),c=s.o[cungNgay(s,p.gt,j)],r=saoDoc(s,c),x=NGAYTOT.xem(j),tt=NGAYTOT.tuoi(x,s.nam),lon=NGAYTOT.phamLon(x),lay=i=>s.o[o12(c.chi+i)],m=mucCua(diemNgay(s,p.gt,j,x,tt,lon.length));
 const tx=(k,i)=>saoDoc(s,lay(i)).ds.map(([t,z])=>ND_LS.ngay[t][k][tot_(z)]).join(' '),lt=t=>nho?locTre(t):t,ph=phuCua(c).filter(([k])=>ND_LS.phu[k][0]).sort((a,b)=>ND_LS.phu[b[0]][0]-ND_LS.phu[a[0]][0]);
 const ct=L.chiNam(s.nam),gio=gioCon(j,x.n.gio).filter(g=>o12(g-ct)!==6),gx=gioCon(j,[o12(ct+6)]),gc=g=>`${L.CHI[g]} (${L.khungGio(g)})`,ng=L.CHI[x.chi],tu=L.CHI[ct];
 const hopT=tt<0?`Ngày ${ng} xung với tuổi ${tu}, dễ trái ý, nên nhường và tránh khởi sự lớn.`:tt===2?`Ngày ${ng} tam hợp với tuổi ${tu}, dễ có người giúp.`:tt===1?`Ngày ${ng} lục hợp với tuổi ${tu}, hợp gặp gỡ, làm hòa.`:tuHinh(ct,x.chi)?`Ngày ${ng} gặp tuổi ${tu} là tự hình, dễ cố chấp, tự làm khó mình.`:hinhChi(ct,x.chi)?`Ngày ${ng} tương hình với tuổi ${tu}, dễ dính tranh cãi, giấy tờ.`:quanChi(ct,x.chi)==='hai'?`Ngày ${ng} hại tuổi ${tu}, cẩn thận lời ra tiếng vào.`:`Ngày ${ng} không xung, không hợp với tuổi ${tu}.`;
 const tr=r.ds.map(([t])=>ND_LS.ngay[t].tranh).filter(t=>!nho||locTre(t));if(lon.length&&!nho)tr.push('Khởi sự việc lớn, vì là ngày '+lon.map(k=>ND_NGAY.kieng[k][0]).join(', '));const tam=lt(ND_LS.ngayCung[c.ten]),tn=ND_LS.trucNgay[x.n.truc];
 const nc=ngayCua(p,j);
 return [tao('div',{class:'khoi cuaban ky'},tao('div',{class:'cbd'},vong(nc.tong),dauNgay(j)),tao('p',{class:'caulon'},MUCNGAY[m]),namVong(nc.ds,nc.d,nc.loi)),thangNgay(p,s,c,j,x,lon),muc_('Tổng quan',lt(r.ds.map(([t,k])=>ND_LS.ngay[t].hom[tot_(k)]).join(' '))||'Ngày nhẹ nhàng, hợp học, chơi và nghỉ đúng giờ.',tam,hopT),
  muc_(nho?'Học hành':'Công việc, học hành',(lt(tx('cv',4)+' '+tn[0])+(lon.length&&!nho?' Riêng việc lớn như khai trương, ký kết, khởi công thì nên dời sang ngày khác.':''))||'Làm bài khó trước, bài dễ sau. Nghỉ mười phút sau mỗi bài.'),nho?null:muc_('Tiền bạc',tx('tt',8)+' '+tn[1]),nho?null:muc_('Tình cảm',tx('tc',10)+' '+tn[2]),muc_('Sức khỏe',saoDoc(s,lay(7)).ds.map(([t])=>ND_LS.sao[t].van.sk).join(' ')+' '+ND_LS.skNgay[['Thủy','Thổ','Mộc','Mộc','Thổ','Hỏa','Hỏa','Thổ','Kim','Kim','Thổ','Thủy'][x.chi]]),
  ph.length?tao('div',{class:'khoi noi'},tao('h2',{},'Được giúp và đề phòng'),tao('ul',{class:'phu'},ph.map(([k,t])=>tao('li',{},tao('b',{},t),': '+ND_LS.phu[k][1])))):null,
  tao('div',{class:'khoi noi'},tao('h2',{},'Giờ và hướng'),tao('p',{},tao('b',{},'Giờ tốt: '),gio.length?gio.map(gc).join(', ')+'.':'đã hết giờ tốt trong ngày, việc quan trọng để ngày mai.'),gx.length?tao('p',{},tao('b',{class:'do'},'Giờ xung tuổi: '),gx.map(gc).join(', ')+'.'):null,tao('p',{},`Ra khỏi nhà hướng ${x.hy} đón hỷ thần, hướng ${x.tai} đón tài thần.`)),
  gioTrongNgay(j,ct,x.n.gio),
  tao('div',{class:'khoi noi'},lietKe('Nên làm',r.ds.map(([t])=>ND_LS.ngay[t].nen)),tr.length?lietKe('Nên tránh',tr,1):null),ghiChu('Để tham khảo và giải trí, không thay lời khuyên của người có chuyên môn.')]}

/* ---- Cung hoàng đạo ---- */
function veHoangDao(p){
 const {c,hai}=HOANGDAO.cua(p),k=ND_HD.cung[c],nho=conNho(p),[a,b]=HOANGDAO.khoang(c,p.m<=3&&c>=9?p.y-1:p.y).map(L.duong);
 return [tao('div',{class:'khoi hdau'},tao('i',{class:'tron'},HV.dom(HV.cung(c,72))),tao('div',{},tao('h2',{},k.ten),tao('span',{class:'nhat'},`${a.d}/${a.m} đến ${b.d}/${b.m}, nguyên tố ${k.nt}`)),hai?tao('p',{class:'nhat'},`Sinh đúng ngày Mặt Trời đổi cung, từ ${ND_HD.cung[hai[0]].ten} sang ${ND_HD.cung[hai[1]].ten}. ${p.gio===''?'Chưa rõ giờ sinh':'Giờ sinh nằm sát lúc đổi'} nên app tạm lấy ${k.ten}. Có giờ phút sinh thì sẽ chắc hơn.`):null),
  veTab([['ngay','Theo ngày'],['thang','Theo tháng'],['nam','Theo năm'],['so','Tính cách']],veLuan),...(lgTab==='ngay'?[daiNgay(),...hoangDaoNgay(c,L.bayGio().j+lgNg,nho)]:lgTab==='so'?hoangDaoCung(c,nho):hoangDaoKy(p,c))]}
const NHOMNT={Lửa:'Khí',Khí:'Lửa',Đất:'Nước',Nước:'Đất'};
const hopCung=c=>tao('div',{class:'khoi'},tao('h2',{},'Hợp với cung nào'),tao('p',{class:'nhat',style:'margin:0 0 4px'},'Bấm để đọc từng cung. Hợp hay không còn tùy cách hai người đối xử với nhau.'),[4,8,2,10,6,0,1,11,3,9,5,7].map(d=>{const k=ND_HD.cung[(c+d)%12],[m,x]=ND_HD.cap[Math.min(d,12-d)];return tao('details',{},tao('summary',{},tao('b',{},k.ten),tao('span',{class:'the '+({'Rất hợp':'tot','Dễ hợp':'vua','Hút nhau':'vua','Cần khéo':'xau'}[m]||'')},m)),tao('div',{class:'noi'},tao('p',{},x),tao('p',{},`${k.ten}: ${k.manh} ${k.yeu}`)))}));
function hoangDaoNgay(c,j,nho){
 const H=HOANGDAO,b=L.bayGio(),h0=j===b.j?b.h:0,c0=H.cung(H.trang(j,h0));let doi=0;for(let h=h0+1;h<24&&!doi;h++)if(H.cung(H.trang(j,h))!==c0)doi=h;
 const c1=(c0+1)%12,chinh=doi&&doi-h0<(24-h0)/2?c1:c0,x=ND_HD.nha[(chinh-c+12)%12],nt=ND_HD.cung[c].nt,nm=ND_HD.cung[chinh].nt,lt=t=>nho?locTre(t):t,ten=i=>ND_HD.cung[i].ten;
 const doiCau=doi?` Khoảng ${doi}h Mặt Trăng chuyển từ ${ten(c0)} sang ${ten(c1)}, tâm trạng sẽ đổi theo.`:'';
 return [tao('div',{class:'khoi'},dauNgay(j),tao('p',{class:'caulon',style:'margin:0'},`${x[0]}.`)),(n=>{const d={};for(const k of nho?['hoc','sk']:['cv','tt','tc','sk'])d[k]=62+TRANGDIEM[k][n]*3+(TRANGDIEM[k][n]<0?-3:0);return thangHoang('Nói thẳng về ngày này',d,()=>`Mặt Trăng đang ở nhà thứ ${n+1} tính từ cung ${ND_HD.cung[c].ten}`,nho)})((chinh-c+12)%12),muc_('Tổng quan',[lt(x[1])+' '+lt(ND_HD.rieng[(chinh-c+12)%12][['Lửa','Đất','Khí','Nước'].indexOf(nt)]),(doi?'':`Mặt Trăng ở ${ten(chinh)}. `)+ND_HD.hop[nt===nm?'cung':NHOMNT[nt]===nm?'ban':'khac']+doiCau,ND_HD.pha[H.pha(j)]+' '+ND_HD.thu[L.ngay(j).w]]),
  muc_(nho?'Học hành':'Công việc, học hành',lt(x[2])||'Làm từng việc một, hỏi khi chưa hiểu.'),nho?null:muc_('Tiền bạc',x[3]),nho?null:muc_('Tình cảm',x[4]),muc_('Sức khỏe',x[5]),
  tao('div',{class:'khoi noi'},lietKe('Nên làm',[x[6]]),!nho||locTre(x[7])?lietKe('Nên tránh',[x[7]],1):null),ghiChu('Tính theo vị trí Mặt Trăng trong ngày so với cung của người xem. Để tham khảo và giải trí.')]}
function hoangDaoCung(c,nho){
 const k=ND_HD.cung[c],j=L.bayGio().j,them=ND_HD.them[c],ng=x=>{const d=L.duong(x);return `tháng ${d.m}/${d.y}`},chang=(b,n)=>HOANGDAO.chang(b,c,j,n).map(([a,z,i])=>{const x=nho?locTre(ND_HD[b][i]):ND_HD[b][i];return tao('p',{},tao('b',{},`${a===j?'Từ nay':'Từ '+ng(a)} đến ${ng(z)}. `),x||'Giữ nếp học đều, chơi đủ và khám phá điều mình thích.')});
 return [muc_('Tính cách',k.tinh,ND_HD.nto[k.nt]+' '+ND_HD.nhip[k.nh]+` Sao chủ là ${k.sao}.`),muc_('Điểm mạnh',k.manh),muc_('Điểm cần để ý',k.yeu),muc_(nho?'Hướng học và nghề sau này':'Công việc',k.cv),nho?null:muc_('Tình cảm',k.tc),nho?null:muc_('Tiền bạc',k.tt),muc_('Sức khỏe',nho?locTre(k.sk):k.sk),
  muc_('Gia đình và bạn bè',them[0]),muc_('Khi gặp áp lực',them[1]),nho?null:hopCung(c),
  tao('div',{class:'khoi noi'},lietKe('Nên làm',k.nen),lietKe('Nên tránh',k.tranh,1)),muc_('Từ nay về sau',k.gd),tao('button',{class:'nut',style:'margin-top:14px',onclick:()=>{lgTab='nam';veLuan();dauTrang()}},'Xem từng năm, từng tháng'),
  tao('div',{class:'khoi noi'},tao('h2',{},'Những chặng sắp tới'),tao('h3',{},'Cơ hội mở ra ở đâu'),chang('moc',4),tao('h3',{},'Chỗ cần rèn và giữ'),chang('tho',3)),ghiChu('Các chặng tính theo đường đi thật của Mộc tinh và Thổ tinh. Để tham khảo và giải trí.')]}
