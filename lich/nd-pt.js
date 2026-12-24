'use strict';
/* Bát trạch: cung phi, tám hướng, hợp mệnh. */
const ND_PT={
 cung:{Càn:['Kim','Tây tứ mệnh','Trời. Tính cứng cỏi, thích tự quyết, hợp không gian sáng và cao thoáng.'],Đoài:['Kim','Tây tứ mệnh','Đầm. Vui vẻ, khéo ăn nói, hợp nơi có góc trò chuyện ấm cúng.'],Ly:['Hỏa','Đông tứ mệnh','Lửa. Nhanh nhạy, trọng thể diện, hợp nhà nhiều ánh sáng nhưng tránh nắng gắt.'],Chấn:['Mộc','Đông tứ mệnh','Sấm. Năng động, dám làm, hợp nơi thoáng, có cây xanh.'],Tốn:['Mộc','Đông tứ mệnh','Gió. Mềm mỏng, biết xoay xở, hợp nhà thông gió tốt.'],Khảm:['Thủy','Đông tứ mệnh','Nước. Sâu sắc, chịu khó, hợp nơi yên tĩnh.'],Cấn:['Thổ','Tây tứ mệnh','Núi. Chắc chắn, chậm mà bền, hợp nhà vững, ít xê dịch.'],Khôn:['Thổ','Tây tứ mệnh','Đất. Bao dung, thực tế, hợp nhà ấm, gần gia đình.']},
 sao:{
  'Sinh khí':[1,4,'Hướng tốt nhất trong bốn hướng tốt, tượng trưng cho sức sống và phát triển.','Ưu tiên đặt cửa chính, bàn làm việc, phòng khách.'],
  'Thiên y':[1,3,'Hướng của sự nâng đỡ, thư thả, có người giúp.','Hợp đặt đầu giường, bếp nhìn về, phòng người lớn tuổi.'],
  'Diên niên':[1,3,'Hướng của hòa thuận và gắn bó lâu dài.','Hợp phòng ngủ vợ chồng, phòng ăn, phòng họp.'],
  'Phục vị':[1,2,'Hướng của sự yên ổn, vững tâm.','Hợp bàn thờ, bàn học, chỗ ngồi thiền hoặc đọc sách.'],
  'Họa hại':[0,1,'Hướng xấu nhẹ, dễ sinh chuyện lặt vặt, lời qua tiếng lại.','Nên để kho, nhà tắm. Lỡ là cửa chính thì giữ lối vào sáng và gọn.'],
  'Lục sát':[0,2,'Hướng dễ xao nhãng, tình cảm lộn xộn.','Nên để nhà vệ sinh, chỗ để đồ. Tránh đặt giường ngủ nếu còn chỗ khác.'],
  'Ngũ quỷ':[0,3,'Hướng dễ nóng nảy, bất đồng.','Nên để kho, chỗ giặt phơi. Bàn làm việc nên xoay sang hướng tốt.'],
  'Tuyệt mệnh':[0,4,'Theo sách là hướng kém nhất trong tám hướng.','Tránh cửa chính và đầu giường nếu được. Dùng làm kho, nhà vệ sinh.']},
 giai:'Hướng không hợp không có nghĩa là phải đập nhà. Cách dân gian hay làm là xoay bàn, xoay giường sang hướng hợp, thêm bình phong hoặc rèm trước cửa, giữ lối vào sáng sủa, sạch sẽ.',
 mau:{Kim:['trắng, bạc, vàng nhạt, nâu đất','đỏ, hồng, tím đậm'],Mộc:['xanh lá, xanh nước biển, đen','trắng, bạc'],Thủy:['xanh dương, đen, trắng, bạc','vàng đất, nâu'],Hỏa:['đỏ, hồng, tím, xanh lá','xanh dương đậm, đen'],Thổ:['vàng, nâu, đỏ, cam','xanh lá đậm']},
 sinh:{Kim:['Thổ','Thủy','Mộc','Hỏa'],Mộc:['Thủy','Hỏa','Thổ','Kim'],Thủy:['Kim','Mộc','Hỏa','Thổ'],Hỏa:['Mộc','Thổ','Kim','Thủy'],Thổ:['Hỏa','Kim','Thủy','Mộc']}   // [sinh ra mình, mình sinh, mình khắc, khắc mình]
};
const BATTRACH=(()=>{const T={Càn:7,Đoài:3,Ly:5,Chấn:1,Tốn:6,Khảm:2,Cấn:4,Khôn:0},H={Bắc:'Khảm','Đông Bắc':'Cấn',Đông:'Chấn','Đông Nam':'Tốn',Nam:'Ly','Tây Nam':'Khôn',Tây:'Đoài','Tây Bắc':'Càn'}; // bit0 hào dưới, bit1 hào giữa, bit2 hào trên
 const S=['Phục vị','Họa hại','Tuyệt mệnh','Thiên y','Sinh khí','Lục sát','Ngũ quỷ','Diên niên'];
 function cung(nam,gt){let s=nam;while(s>9)s=String(s).split('').reduce((a,b)=>a+ +b,0);let k=gt==='nam'?11-s:4+s;while(k>9)k-=9;return k===5?(gt==='nam'?'Khôn':'Cấn'):['','Khảm','Khôn','Chấn','Tốn','','Càn','Đoài','Cấn','Ly'][k]}
 const sao=(c,huong)=>S[T[c]^T[H[huong]]];
 return {cung,sao,huong:c=>Object.keys(H).map(h=>[h,sao(c,h)])}})();
if(typeof module!=='undefined')module.exports={ND_PT,BATTRACH};
