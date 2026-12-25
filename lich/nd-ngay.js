'use strict';
/* Ngày tốt xấu theo Ngọc Hạp Thông Thư và phong tục Việt. Lời viết mới, tổng hợp từ nhiều lịch vạn niên. */
const ND_NGAY={
 truc:{ // [ý chính, nên, tránh]
  Kiến:['Ngày mở đầu, khí mới lên. Hợp với việc bắt đầu bằng con người hơn là bằng đất cát.','Xuất hành, nhậm chức, gặp gỡ, cầu tài','Động thổ, lợp mái, an táng'],
  Trừ:['Ngày bỏ cũ. Làm sạch, cắt bớt, trả lại những gì không còn cần.','Dọn dẹp, chữa bệnh, cúng giải, cắt tóc','Cưới hỏi, khai trương, ký kết, xuất vốn'],
  Mãn:['Ngày đầy đặn. Việc gom vào thuận hơn việc cho đi.','Cúng lễ, nhập kho, tích trữ, kết bạn','An táng, động thổ, kiện tụng'],
  Bình:['Ngày bằng phẳng, ít sóng gió. Việc vừa sức đều làm được.','San lấp, làm đường, sửa nhà, hòa giải','Khởi sự quá lớn, kiện tụng, đào sâu'],
  Định:['Ngày ổn định. Điều gì chốt hôm nay thường bền.','Cưới hỏi, nhập trạch, ký hợp đồng dài hạn','Kiện tụng, đi xa, chữa bệnh'],
  Chấp:['Ngày giữ chặt. Hợp cam kết, không hợp dịch chuyển.','Ký hợp đồng, đặt móng, xây sửa, trồng cây','Dời nhà, xuất hành, cho vay, mở kho'],
  Phá:['Ngày xung với tháng, dễ gãy đổ. Chỉ hợp với việc phá bỏ.','Dỡ nhà cũ, dọn mặt bằng, chữa bệnh','Cưới hỏi, khai trương, động thổ, ký kết'],
  Nguy:['Ngày cần đi chậm. Việc lớn nên lùi lại.','Cúng lễ, cầu bình an','Leo cao, đi thuyền, cất nóc, khởi sự lớn'],
  Thành:['Ngày thành tựu, dễ gặp thuận lợi trong nhiều việc.','Cưới hỏi, khai trương, nhập trạch, nhập học, ký kết','Kiện tụng, tranh chấp'],
  Thu:['Ngày thu về. Hợp đòi, nhận, cất giữ.','Đòi nợ, thu tiền, mua bán, nhập kho','An táng, dời nhà, xuất hành, đứng ra bảo lãnh'],
  Khai:['Ngày mở cửa, khí thông. Khởi sự nhẹ nhàng.','Khai trương, nhập học, cưới hỏi, xây nhà, xuất hành','An táng'],
  Bế:['Ngày đóng lại, hợp nghỉ ngơi và hoàn thiện.','Đắp đập, bít lỗ, vá tường, sửa mộ','Khai trương, cưới hỏi, xuất hành xa']},
 // điểm từng trực theo việc: 2 rất hợp, 1 hợp, 0 bình thường, -1 kém, -2 kỵ. Thứ tự: Kiến Trừ Mãn Bình Định Chấp Phá Nguy Thành Thu Khai Bế
 viec:[
  {id:'cuoi',ten:'Cưới hỏi',d:[1,-2,0,0,2,0,-2,-1,2,0,2,-2],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'anhoi',ten:'Dạm ngõ, ăn hỏi',d:[1,-2,1,0,2,0,-2,-1,2,0,2,-2],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'khaitruong',ten:'Khai trương',d:[1,-2,0,0,1,-1,-2,-1,2,0,2,-2],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'nhatrach',ten:'Về nhà mới',d:[0,0,1,1,2,-2,-2,-1,2,-1,2,-2],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'dongtho',ten:'Động thổ, xây sửa',d:[-2,0,-2,1,1,1,-2,-1,2,-1,2,-1],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'xuathanh',ten:'Xuất hành, đi xa',d:[2,0,0,0,-2,-2,-2,-2,1,-2,2,-2],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'kyket',ten:'Ký kết, giao dịch',d:[0,-2,0,0,2,2,-2,-1,2,1,1,-1],kieng:['satchu','thotu','nguyetky']},
  {id:'muaxe',ten:'Mua xe, mua tài sản',d:[1,-1,1,1,2,0,-2,-1,2,2,1,-1],kieng:['satchu','thotu','tamnuong','nguyetky']},
  {id:'nhaphoc',ten:'Nhập học, thi cử',d:[2,0,0,1,2,0,-2,-1,2,0,2,-1],kieng:['satchu','thotu']},
  {id:'cattoc',ten:'Cắt tóc',d:[-1,2,1,1,1,0,-1,0,1,0,1,-1],kieng:['thotu']},
  {id:'cuutai',ten:'Cầu phúc, cúng lễ',d:[1,2,2,1,2,0,-2,1,1,0,1,0],kieng:['thotu','satchu']},
  {id:'bantho',ten:'Lập, dời bàn thờ',d:[0,1,1,1,2,0,-2,-1,2,-1,2,-1],kieng:['tamnuong','nguyetky','satchu','thotu','duongcong']},
  {id:'nhanviec',ten:'Nhận việc mới',d:[2,0,1,1,1,1,-2,-1,2,1,2,-2],kieng:['satchu','thotu','nguyetky']},
  {id:'antang',ten:'An táng, sửa mộ',d:[-2,0,-2,0,1,0,-2,-1,0,-2,-2,1],kieng:['satchu','thotu','trungtang']}],
 kieng:{tamnuong:['Tam nương','Dân gian kiêng khởi sự việc lớn vào các ngày 3, 7, 13, 18, 22, 27 âm.'],nguyetky:['Nguyệt kỵ','Mùng 5, 14, 23 âm. Tục cũ kiêng đi xa và khởi sự.'],satchu:['Sát chủ','Kiêng khởi công, cưới hỏi, nhận nhà.'],thotu:['Thọ tử','Lịch xưa coi là ngày xấu cho hầu hết việc lớn.'],duongcong:['Dương công kỵ nhật','Mười ba ngày trong năm mà người xưa tránh dựng nhà, cưới hỏi.'],trungtang:['Trùng tang','Tính theo can của ngày, tục lệ kiêng an táng. Cách tính theo tuổi và giờ của người mất là cách khác, gia đình có việc nên hỏi người am hiểu.']},
 sao:{'Thiên đức':'Cát tinh, giảm nhẹ điều không thuận','Nguyệt đức':'Cát tinh, hợp cầu phúc và khởi sự','Thiên đức hợp':'Cát tinh phụ trợ','Nguyệt đức hợp':'Cát tinh phụ trợ, kiêng kiện tụng'},
 than:['Thanh Long','Minh Đường','Thiên Hình','Chu Tước','Kim Quỹ','Kim Đường','Bạch Hổ','Ngọc Đường','Thiên Lao','Huyền Vũ','Tư Mệnh','Câu Trận'],
 tu:['Giác','Cang','Đê','Phòng','Tâm','Vĩ','Cơ','Đẩu','Ngưu','Nữ','Hư','Nguy','Thất','Bích','Khuê','Lâu','Vị','Mão','Tất','Chủy','Sâm','Tỉnh','Quỷ','Liễu','Tinh','Trương','Dực','Chẩn'],
 tuTot:[0,3,5,6,7,12,13,15,16,18,20,21,25,27]
};
const NGAYTOT=(()=>{const L=LICH,md=(a,n)=>((a%n)+n)%n,N=ND_NGAY;
 const THOTU=[10,4,11,5,0,6,1,7,2,8,3,9],SATCHU=[5,0,7,3,8,10,1,11,6,9,2,4];                      // tháng Giêng..Chạp
 const DC=['13-1','11-2','9-3','7-4','5-5','3-6','8-7','29-7','27-8','25-9','23-10','21-11','19-12'];
 const TRUNG=[0,1,5,2,3,5,6,7,5,8,9,5];  // can ngày trùng tang theo tháng: Giêng Canh, Hai Tân, Ba Kỷ...
 const TD=[['c',3],['h',8],['c',8],['c',7],['h',11],['c',0],['c',9],['h',2],['c',2],['c',1],['h',5],['c',6]];  // Thiên đức theo chi tháng Dần..Sửu
 const ND=[2,0,8,6];                                                                                 // Nguyệt đức: Dần Bính, Mão Giáp, Thìn Nhâm, Tỵ Canh, lặp lại
 const HUONG=['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc'],HYT=[1,7,5,4,3],TAI=[3,3,2,2,0,4,5,5,6,7];
 const TAMHOP=(a,b)=>a!==b&&md(a-b,4)===0,LUCHOP=(a,b)=>md(a+b,12)===1,XUNG=(a,b)=>md(a-b,12)===6;
 function xem(j){const n=L.ngay(j),a=n.am,c=L.canNgay(j),h=L.chiNgay(j),mt=L.chiThangTiet(j),ti=md(mt-2,12);
  const th=md(h-md((a.m-1)*2,12),12),hoang=[0,1,4,5,7,10].includes(th),k=[],s=[];
  if([3,7,13,18,22,27].includes(a.d))k.push('tamnuong');if([5,14,23].includes(a.d))k.push('nguyetky');if(h===SATCHU[a.m-1])k.push('satchu');if(h===THOTU[a.m-1])k.push('thotu');if(DC.includes(a.d+'-'+a.m))k.push('duongcong');if(c===TRUNG[a.m-1])k.push('trungtang');
  const t=TD[ti];if(t[0]==='c'?c===t[1]:h===t[1])s.push('Thiên đức');if(c===ND[ti%4])s.push('Nguyệt đức');if(t[0]==='c'&&c===md(t[1]+5,10))s.push('Thiên đức hợp');if(c===md(ND[ti%4]+5,10))s.push('Nguyệt đức hợp');
  const tu=md(j+11,28);
  return {n,can:c,chi:h,hoang,than:N.than[th],kieng:k,sao:s,tu:N.tu[tu],tuTot:N.tuTot.includes(tu),hy:HUONG[HYT[c%5]],tai:HUONG[TAI[c]],xungTuoi:L.CHI[md(h+6,12)]}}
 // bỏ việc lớn khỏi lời khuyên khi ngày phạm điều kiêng
 const LON=/cưới hỏi|khai trương|động thổ|nhập trạch|xuất hành|ký hợp đồng|ký nhận|xây sửa|vá tường|sửa nhà|sửa mộ|an táng|đặt móng|xây nhà|nhậm chức|ký kết|san lấp|làm đường|dỡ nhà cũ|dọn mặt bằng|mua bán|nhập kho/i;
 const phamLon=x=>x.kieng.filter(k=>k!=='trungtang');
 function nen(x){const t=N.truc[x.n.truc][1];if(!phamLon(x).length)return t;const r=t.split(', ').filter(v=>!LON.test(v)).join(', ');return r?r[0].toUpperCase()+r.slice(1):'Việc thường ngày, dọn dẹp, chuẩn bị'}
 const tranh=x=>phamLon(x).length?'Khởi sự việc lớn (ngày '+phamLon(x).map(k=>N.kieng[k][0]).join(', ')+')':N.truc[x.n.truc][2];
 function tuoi(x,p){if(!p)return null;const a=L.chiNam(p);return XUNG(x.chi,a)?-1:TAMHOP(x.chi,a)?2:LUCHOP(x.chi,a)?1:0}
 function cham(j,v,ps=[]){const x=xem(j),i=L.TRUC.indexOf(x.n.truc),d=v.d[i],ly=[],xau=[];let s=d*2;
  if(d>0)ly.push('Trực '+x.n.truc+(d>1?' rất hợp việc này':' hợp việc này'));else if(d<0)xau.push('Trực '+x.n.truc+' không hợp việc này');
  if(x.hoang){s+=2;ly.push('Ngày hoàng đạo '+x.than)}else{s-=1;xau.push('Ngày hắc đạo '+x.than)}
  x.sao.forEach(t=>{s+=t.includes('hợp')?1:2;ly.push('Có sao '+t)});
  const k=x.kieng.filter(t=>v.kieng.includes(t));k.forEach(t=>{s-=4;xau.push(N.kieng[t][0])});
  if(x.tuTot)s+=1;else s-=1;
  let xung=false;ps.forEach(p=>{const t=tuoi(x,p.nam);if(t<0){xung=true;xau.push('Xung tuổi '+p.ten)}else if(t>0){s+=t;ly.push((t===2?'Tam hợp':'Lục hợp')+' với tuổi '+p.ten)}});
  const muc=xung||d===-2||k.length>1?0:s>=6&&!k.length?3:s>=3&&!k.length?2:s>=0&&d>=0?1:0;
  return {x,s,muc,ly,xau}}
 // xem tuổi làm nhà, cưới theo tục Việt (tuổi mụ)
 function namTuoi(namSinh,nam){const t=nam-namSinh+1,r=[];if(t<1)return r;const kl=t%9;if([1,3,6,8].includes(kl))r.push(['Kim lâu',t]);const o=(Math.floor(t/10)-1+t%10)%6;if(t>=10&&[2,4,5].includes(o))r.push(['Hoang ốc',t]);const c=L.chiNam(namSinh),g={0:[2,3,4],1:[11,0,1],2:[8,9,10],3:[5,6,7]}[c%4];if(g.includes(L.chiNam(nam)))r.push(['Tam tai',t]);return r}
 return {xem,nen,tranh,phamLon,cham,tuoi,namTuoi,HUONG,xung:XUNG,tamhop:TAMHOP,luchop:LUCHOP}})();
if(typeof module!=='undefined')module.exports={ND_NGAY,NGAYTOT};
