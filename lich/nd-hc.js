'use strict';
/* Lời theo hoàn cảnh: hôn nhân, công việc, gia đình. Lời khuyên đời thường do app viết, không lấy từ sách tử vi. */
const ND_HC={
 hn:{kethon:'Đã kết hôn',yeu:'Đang yêu',timhieu:'Đang tìm hiểu',docthan:'Độc thân',lyhon:'Đã ly hôn',goa:'Góa'},
 viec:{lam:'Đang đi làm',kd:'Kinh doanh, tự do',tn:'Đang tìm việc, thất nghiệp',hs:'Học sinh',sv:'Sinh viên',nt:'Nội trợ',nh:'Nghỉ hưu'},
 khuyenHn:{
  kethon:'Mỗi tuần nên có một buổi chỉ dành cho nhau. Tiền nong, việc nhà, việc hai bên nội ngoại thì bàn sớm, đừng để dồn mới nói.',
  yeu:'Quen nhau đủ lâu thì nên nói thật về tiền bạc, gia đình và chuyện con cái. Hợp hay không, cách hai người cãi nhau rồi làm lành cho thấy rõ nhất.',
  timhieu:'Cứ chậm mà chắc. Nhìn cách người ta giữ lời và đối xử với người ngoài, đừng chỉ nghe lời hay.',
  docthan:'Một mình cũng là lúc tốt để chăm việc, chăm sức và mở rộng bạn bè. Muốn có người thương thì tới những chỗ có người cùng sở thích.',
  lyhon:'Cho mình thời gian, không cần vội bắt đầu lại. Nếu có con chung, giữ lời nói tử tế về người kia trước mặt con.',
  goa:'Nhớ thương không có hạn. Giữ liên lạc với người thân, bạn bè, và nhận sự giúp đỡ khi người ta mở lời.'},
 khuyenViec:{
  lam:'Mỗi quý ghi lại ba việc mình đã làm được, có số liệu càng tốt. Lúc bàn lương hay đổi chỗ sẽ có cái để nói.',
  kd:'Tách tiền nhà với tiền hàng. Giữ sẵn khoản đủ chi vài tháng trước khi mở thêm việc mới.',
  tn:'Chia ngày thành hai phần: nửa nộp hồ sơ, hỏi người quen, nửa học thêm một kỹ năng đang được tuyển. Khoản chi nào hoãn được thì hoãn. Nếu từng đóng bảo hiểm thất nghiệp thì hỏi sớm trung tâm dịch vụ việc làm.',
  hs:'Học đều mỗi ngày tốt hơn dồn vào trước ngày thi. Chỗ nào chưa hiểu thì hỏi thầy cô, bạn bè ngay.',
  sv:'Ngoài bài trên lớp, nên có một việc thật để kể khi xin việc: đi thực tập, làm dự án, tham gia câu lạc bộ. Ngoại ngữ học càng sớm càng nhẹ.',
  nt:'Việc nhà cũng là việc. Chia bớt cho người trong nhà và giữ mỗi ngày một khoảng riêng cho mình.',
  nh:'Giữ nếp dậy sớm, vận động nhẹ và gặp gỡ bạn bè. Tiền tiết kiệm nên để chỗ chắc chắn, có người nhà cùng biết.'},
 // chèn cuối phần luận của cung
 cung:{
  'Phu Thê':{kethon:'Đang có gia đình: đọc phần này như cách hai vợ chồng sống với nhau.',yeu:'Đang yêu: phần này nói về cách gắn bó, chưa phải chuyện cưới hay không.',timhieu:'Đang tìm hiểu: phần này nói về kiểu người dễ hợp và cách mình yêu.',docthan:'Đang độc thân: phần này nói về cách mình yêu, không có nghĩa là sớm hay muộn.',lyhon:'Đang độc lập: đọc để biết từ nay mình hợp với người thế nào.',goa:'Đọc để biết từ nay mình cần gì ở người bên cạnh, phần nào hợp thì giữ.'},
  'Quan Lộc':{lam:'',kd:'Đang tự làm chủ: phần này hợp để xem mình mạnh ở khâu nào.',tn:'Đang tìm việc: ưu tiên nơi hợp với những điểm vừa nêu.',hs:'Đang đi học: đọc như gợi ý chọn môn, chọn ngành.',sv:'Đang là sinh viên: đọc như gợi ý chọn hướng thực tập.',nt:'Đang lo việc nhà: phần này cũng đúng với cách thu xếp trong nhà.',nh:'Đã nghỉ hưu: phần này nói về sở trường, dùng cho việc mình thích.'}}
};
if(typeof module!=='undefined')module.exports={ND_HC};
