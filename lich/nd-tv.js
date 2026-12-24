'use strict';
/* Tử vi bản Việt: an sao, độ sáng của sao. Lời luận ở nd-ls1.js, nd-ls2.js */
const ND_TV={
 cung:{Mệnh:'tính cách, khí chất, cách đi qua cuộc đời','Phụ Mẫu':'cha mẹ, người trên, nề nếp được dạy','Phúc Đức':'gốc gác, đời sống tinh thần, sự thanh thản','Điền Trạch':'nhà cửa, đất đai, nếp ở','Quan Lộc':'công việc, sự nghiệp, trách nhiệm','Nô Bộc':'bạn bè, cộng sự, người dưới quyền','Thiên Di':'khi ra ngoài, đi xa, người đời nhìn mình','Tật Ách':'thể trạng, cách mình chịu áp lực','Tài Bạch':'cách kiếm, giữ và tiêu tiền','Tử Tức':'con cái, người trẻ, thứ mình tạo ra','Phu Thê':'vợ chồng, cách yêu và gắn bó','Huynh Đệ':'anh chị em, bạn đồng trang lứa'},
 // thứ tự 12 cung: Mệnh, Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc, Nô Bộc, Thiên Di, Tật Ách, Tài Bạch, Tử Tức, Phu Thê, Huynh Đệ
 sao:{
  'Tử Vi':['Đế tinh, chủ sự tự trọng và khả năng đứng đầu.'],
  'Thiên Cơ':['Chủ trí tuệ, tính toán và sự linh hoạt.'],
  'Thái Dương':['Chủ ánh sáng, sự cho đi và danh tiếng.'],
  'Vũ Khúc':['Tài tinh, chủ sự cứng rắn và quyết đoán.'],
  'Thiên Đồng':['Phúc tinh, chủ sự hiền hòa và hưởng thụ.'],
  'Liêm Trinh':['Chủ kỷ luật, nguyên tắc và cảm xúc mạnh.'],
  'Thiên Phủ':['Chủ kho lẫm, sự rộng rãi và ổn định.'],
  'Thái Âm':['Chủ sự dịu dàng, tinh tế và tích lũy âm thầm.'],
  'Tham Lang':['Chủ ham muốn, tài hoa và giao thiệp.'],
  'Cự Môn':['Chủ lời nói, sự phân tích và hoài nghi.'],
  'Thiên Tướng':['Chủ sự giúp đỡ, công bằng và chỉn chu.'],
  'Thiên Lương':['Chủ sự che chở, kinh nghiệm và đạo lý.'],
  'Thất Sát':['Chủ sự dứt khoát, xông pha và thay đổi.'],
  'Phá Quân':['Chủ phá cũ lập mới.']},
 // Độ sáng theo chi (Tý = 0): s miếu/vượng, d đắc, b bình; còn lại là hãm. Bảng Nam phái.
 sang:{'Tử Vi':{s:[5,6,2,8,4,10],d:[1,7,11,0],b:[3,9]},'Thiên Phủ':{s:[2,8,0,6,4,10],d:[5,7,11],b:[1,3,9]},'Thiên Tướng':{s:[2,8,0,6,4,10],d:[1,7,5,11]},'Thất Sát':{s:[2,8,0,6,5,11],d:[1,7]},'Vũ Khúc':{s:[4,10,1,7,2,8,0,6],d:[3,9]},'Liêm Trinh':{s:[2,8,0,6,4,10],d:[1,7]},'Tham Lang':{s:[4,10,1,7],d:[2,8]},'Phá Quân':{s:[0,6,1,7],d:[4,10]},'Thiên Cơ':{s:[4,10,3,9,5,8,7],d:[6,0,1]},'Thiên Đồng':{s:[0,2,8],d:[3,5,11]},'Thiên Lương':{s:[2,8,0,6,4,10,3],d:[1,7]},'Cự Môn':{s:[0,6,3,9,2],d:[8,11]},'Thái Dương':{s:[2,3,4,5,6],d:[1,7]},'Thái Âm':{s:[8,9,10,11,0],d:[1,7]}},
 tenSang:{s:'sáng',d:'đắc',b:'bình',h:'hãm'},
 ySang:{s:'Sao ở thế sáng, mặt tốt dễ lộ ra.',d:'Sao ở thế đắc địa, khá thuận.',b:'Sao ở thế bình, tốt xấu tùy sao đi cùng.',h:'Sao ở thế hãm, mặt tốt đến chậm, cần bền bỉ hơn.'},
};
const TUVI=(()=>{const L=LICH,md=n=>((n%12)+12)%12,TEN=Object.keys(ND_TV.cung),HANH=['','','Thủy','Mộc','Kim','Thổ','Hỏa'],SO={Thủy:2,Mộc:3,Kim:4,Thổ:5,Hỏa:6};
 const HOA=[['Liêm Trinh','Phá Quân','Vũ Khúc','Thái Dương'],['Thiên Cơ','Thiên Lương','Tử Vi','Thái Âm'],['Thiên Đồng','Thiên Cơ','Văn Xương','Liêm Trinh'],['Thái Âm','Thiên Đồng','Thiên Cơ','Cự Môn'],['Tham Lang','Thái Âm','Hữu Bật','Thiên Cơ'],['Vũ Khúc','Tham Lang','Thiên Lương','Văn Khúc'],['Thái Dương','Vũ Khúc','Thái Âm','Thiên Đồng'],['Cự Môn','Thái Dương','Văn Khúc','Văn Xương'],['Thiên Lương','Tử Vi','Tả Phù','Vũ Khúc'],['Phá Quân','Cự Môn','Thái Âm','Tham Lang']];
 const KV=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[6,2],[6,2],[3,5],[3,5]],LOC=[2,3,5,6,5,6,8,9,11,0],TS=['Trường Sinh','Mộc Dục','Quan Đới','Lâm Quan','Đế Vượng','Suy','Bệnh','Tử','Mộ','Tuyệt','Thai','Dưỡng'],TSD={2:8,3:11,4:5,5:8,6:2};
 /** p: {d,m,y,gt}, gio 0–23 (giờ dương). Sinh từ 23h tính sang ngày hôm sau. */
 function lap(p,gio){
  let j=L.jd(p.d,p.m,p.y);if(gio>=23)j++;const a=L.am(j);if(!a)return null;const h=L.chiGio(gio),cn=L.canNam(a.y),zn=L.chiNam(a.y);
  const m=a.nhuan&&a.d>15?a.m%12+1:a.m,duong=cn%2===0,thuan=duong===(p.gt==='nam');
  const menh=md(2+m-1-h),than=md(2+m-1+h),can=c=>(cn*2+2+md(c-2))%10,o=Array.from({length:12},(_,i)=>({chi:i,can:can(i),sao:[],phu:[],hoa:[]}));
  TEN.forEach((t,i)=>o[md(menh+i)].ten=t);o[than].than=true;
  // cục theo nạp âm Can Chi cung Mệnh
  let g=0;while(g%10!==can(menh)||g%12!==menh)g++;const hanh=L.napAm(g+4).hanh,cuc=SO[hanh];
  const q=Math.ceil(a.d/cuc),r=q*cuc-a.d,tv=md(1+(r%2?q-r:q+r)),tp=md(4-tv);
  const S=(t,i)=>o[md(i)].sao.push(t),P=(t,i)=>o[md(i)].phu.push(t);
  S('Tử Vi',tv);S('Thiên Cơ',tv-1);S('Thái Dương',tv-3);S('Vũ Khúc',tv-4);S('Thiên Đồng',tv-5);S('Liêm Trinh',tv-8);
  S('Thiên Phủ',tp);S('Thái Âm',tp+1);S('Tham Lang',tp+2);S('Cự Môn',tp+3);S('Thiên Tướng',tp+4);S('Thiên Lương',tp+5);S('Thất Sát',tp+6);S('Phá Quân',tp+10);
  P('Tả Phù',4+m-1);P('Hữu Bật',10-(m-1));P('Văn Xương',10-h);P('Văn Khúc',4+h);P('Thiên Khôi',KV[cn][0]);P('Thiên Việt',KV[cn][1]);
  P('Lộc Tồn',LOC[cn]);P('Kình Dương',LOC[cn]+1);P('Đà La',LOC[cn]-1);P('Địa Kiếp',11+h);P('Địa Không',11-h);
  const HL={2:[1,3],0:[2,10],1:[3,10],3:[9,10]}[zn%4],hs=thuan?1:-1;P('Hỏa Tinh',HL[0]+hs*h);P('Linh Tinh',HL[1]-hs*h);
  P('Thiên Mã',{0:2,2:8,1:11,3:5}[zn%4]);P('Đào Hoa',{0:9,2:3,1:6,3:0}[zn%4]);P('Hồng Loan',3-zn);P('Thiên Hỷ',9-zn);
  ['Hóa Lộc','Hóa Quyền','Hóa Khoa','Hóa Kỵ'].forEach((t,i)=>{const x=o.find(c=>c.sao.includes(HOA[cn][i])||c.phu.includes(HOA[cn][i]));x.hoa.push([t,HOA[cn][i]])});
  const tr=[8,6,4,2,0][cn%5];o[tr].triet=o[tr+1].triet=true;const tu=md(zn-cn+10);o[tu].tuan=o[md(tu+1)].tuan=true;
  for(let i=0;i<12;i++){o[md(menh+(thuan?i:-i))].han=[cuc+i*10,cuc+i*10+9];o[md(TSD[cuc]+(thuan?i:-i))].ts=TS[i]}
  return {o,menh,than,cuc,hanh,am:a,h,thang:m,duong,thuan,nam:a.y,napam:L.napAm(a.y)}}
 const doSang=(t,chi)=>{const b=ND_TV.sang[t];return b.s.includes(chi)?'s':b.d.includes(chi)?'d':(b.b||[]).includes(chi)?'b':'h'};
 return {lap,doSang,TEN}})();
if(typeof module!=='undefined')module.exports={ND_TV,TUVI};
