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
  'Phu Thê':{kethon:'Đang có gia đình: đọc phần này như cách hai vợ chồng sống với nhau.',yeu:'Đang yêu: phần này nói về cách gắn bó, chưa phải chuyện cưới hay không.',timhieu:'Đang tìm hiểu: phần này nói về kiểu người dễ hợp và cách mình yêu.',docthan:'Đang độc thân: phần này nói về cách mình yêu, không có nghĩa là sớm hay muộn.',lyhon:'Đã ly hôn: đọc để hiểu mình hơn, không phải để trách ai.',goa:'Đọc như một cách nhớ lại, phần nào hợp thì giữ.'},
  'Quan Lộc':{lam:'',kd:'Đang tự làm chủ: phần này hợp để xem mình mạnh ở khâu nào.',tn:'Đang tìm việc: ưu tiên nơi hợp với những điểm vừa nêu.',hs:'Đang đi học: đọc như gợi ý chọn môn, chọn ngành.',sv:'Đang là sinh viên: đọc như gợi ý chọn hướng thực tập.',nt:'Đang lo việc nhà: phần này cũng đúng với cách thu xếp trong nhà.',nh:'Đã nghỉ hưu: phần này nói về sở trường, dùng cho việc mình thích.'}},
 // Lá bài: thay chủ đề công việc theo tình trạng công việc. y: theo số Át..K, chat: cơ, rô, chuồn, bích
 bai:{
  hoc:{ten:'Việc học',y:['Hợp bắt đầu một môn, một chương mới.','Học cùng một bạn sẽ dễ vào hơn.','Bài nhóm nên chia phần ngay từ đầu.','Ôn lại phần đã học cho chắc.','Cách học cũ đang kẹt, thử cách khác.','Có người sẵn lòng giảng lại, cứ hỏi.','Xem lại chỗ hay sai, đừng làm bài mới vội.','Nhiều bài dồn tới, làm bài gần hạn trước.','Sắp xong một phần, dò lại lỗi nhỏ.','Khép một chương, hợp tự làm đề tổng hợp.','Tò mò là lợi thế, đọc thêm ngoài sách.','Trình bày rõ ràng sẽ được điểm hơn.','Hợp nhận vai trưởng nhóm.'],
   chat:{co:'Không khí lớp học vui thì bài cũng dễ vào.',ro:'Đặt mục tiêu đếm được, ví dụ mấy bài mỗi ngày.',chuon:'Chất Chuồn hợp chuyện học, càng chủ động càng tiến.',bich:'Bài khó thì chia nhỏ, làm phần hiểu rõ trước.'}},
  tim:{ten:'Tìm việc',y:['Hợp gửi hồ sơ tới một nơi mới.','Nhờ một người bạn xem giúp hồ sơ.','Hỏi thêm bạn bè, việc hay tới qua người quen.','Sửa lại hồ sơ cho gọn trước khi gửi tiếp.','Bị từ chối thì hỏi lý do, sửa rồi đi tiếp.','Đồng nghiệp cũ có thể giới thiệu giúp.','Nhìn lại loại việc đang nộp, có thể cần đổi hướng.','Tin tuyển ra nhanh, trả lời sớm trong ngày.','Gần có kết quả, chuẩn bị kỹ buổi gặp.','Khép chuyện chỗ cũ, đừng mang theo khi phỏng vấn.','Học một kỹ năng mới đang được tuyển nhiều.','Lời giới thiệu ngắn gọn sẽ ghi điểm.','Biết mức lương mình cần rồi hãy ngồi vào bàn.'],
   chat:{co:'Giữ tinh thần, có người nhà ở bên.',ro:'Kể thành tích bằng con số.',chuon:'Chủ động gõ cửa thì có đáp lại.',bich:'Nơi nào đòi nộp tiền trước khi nhận việc thì nên tránh.'}},
  nha:{ten:'Việc trong ngày',y:['Hợp bắt tay vào một việc để dành đã lâu.','Rủ người nhà làm cùng cho nhanh.','Gặp gỡ bạn bè, hàng xóm sẽ vui.','Dọn một góc nhà là thấy nhẹ người.','Việc chưa xong thì thôi, mai làm tiếp.','Có người giúp, cứ nhận.','Bỏ bớt việc không cần thiết.','Nhiều việc lặt vặt, viết ra cho khỏi quên.','Việc đang làm gần xong rồi.','Trọn việc, nên nghỉ sớm.','Học một món mới, một thú vui mới.','Khéo thu xếp, cả nhà được nhờ.','Hợp quyết một chuyện trong nhà.'],
   chat:{co:'Làm vì người thân thì cũng nhớ phần mình.',ro:'Ghi khoản chi trong ngày cho dễ kiểm soát.',chuon:'Việc nhiều thì chia ra, đừng ôm hết.',bich:'Thấy mệt thì nghỉ, việc nhà không chạy mất.'}},
  mot:{ten:'Tình cảm',y:['Mở lòng với người mới, cứ tự nhiên.','Một buổi trò chuyện riêng dễ hiểu nhau hơn.','Bạn bè có thể giới thiệu người hay.','Bình yên một mình cũng là điều tốt.','Chuyện buồn cũ, cho nó qua dần.','Kỷ niệm cũ ghé lại, nhớ rồi thôi.','Đừng đoán ý, hỏi nhẹ nhàng là rõ.','Tin nhắn nhiều, nhìn cả việc người ta làm.','Biết ơn người đang quan tâm mình.','Nghĩ xem mình muốn một mái nhà như thế nào.','Một lời dễ thương có thể đến bất ngờ.','Thương mình trước, rồi thương người.','Biết rõ điều mình cần, không phải chiều theo ai.'],
   chat:{co:'Chất Cơ mở lòng, nhưng không cần vội.',ro:'Nhìn việc làm, đừng chỉ nghe lời nói.',chuon:'Ra ngoài nhiều hơn thì gặp được nhiều người hơn.',bich:'Chưa sẵn sàng thì cứ nói là chưa.'}},
  nho:{ten:'Bạn bè',y:['Làm quen một bạn mới.','Chơi với một bạn thân cũng đủ vui.','Rủ cả nhóm cùng chơi.','Ở nhà với gia đình cũng vui.','Lỡ giận nhau thì xin lỗi trước.','Hỏi thăm một bạn lâu chưa gặp.','Có chuyện buồn thì kể với bố mẹ, thầy cô.','Nói ít lại một chút, nghe bạn nhiều hơn.','Nhớ cảm ơn người đã giúp mình.','Hợp làm một việc cùng cả nhà.','Thử một trò chơi mới.','Giúp bạn một việc nhỏ.','Làm gương cho các em.'],
   chat:{co:'Tử tế với nhau là điều được nhớ lâu.',ro:'Chia sẻ đồ dùng, nhớ trả đúng hẹn.',chuon:'Chơi vui nhưng nhớ xong bài.',bich:'Bị trêu quá thì báo người lớn.'}}}
};
if(typeof module!=='undefined')module.exports={ND_HC};
