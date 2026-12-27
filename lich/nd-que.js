'use strict';
/* 64 quẻ của mục Xin quẻ hộ. Tên quẻ và câu tượng lấy theo Kinh Dịch cổ; câu thơ, lời giải viết riêng cho app.
   Mỗi dòng: tên | bậc 1 đẹp nhất tới 4 | câu tượng Hán Việt | câu sáu | câu tám | ý | nên | tránh */
const QUE64=`Thuần Càn|1|Thiên hành kiện, quân tử dĩ tự cường bất tức.|Rồng bay gặp hội mây trời|Tự mình đứng vững thì đời nâng lên|Vận đang lên cao, sức mình đủ để cầm lái việc lớn.|Bắt tay vào việc đã ấp ủ lâu nay|Tự mãn, coi thường việc nhỏ
Thuần Khôn|1|Địa thế khôn, quân tử dĩ hậu đức tải vật.|Đất hiền chở nặng bao la|Chậm mà nhường nhịn, việc nhà cũng xong|Mềm mỏng, bền bỉ sẽ được việc hơn là tranh phần đi trước.|Đi theo người có kinh nghiệm, làm đều tay|Nóng vội giành quyết định
Thủy Lôi Truân|3|Vân lôi truân, quân tử dĩ kinh luân.|Mầm non đội đất mà lên|Lúc đầu có khó, về bên nắng vàng|Khởi đầu vất vả là chuyện thường, qua đoạn này đường thoáng dần.|Chia việc nhỏ ra, nhờ người giúp|Bỏ cuộc ngay lúc mới bắt đầu
Sơn Thủy Mông|3|Sơn hạ xuất tuyền, quân tử dĩ quả hạnh dục đức.|Suối non mới chảy đầu nguồn|Hỏi thầy hỏi bạn, chớ buồn chưa hay|Việc còn mơ hồ vì mình chưa biết đủ, học thêm là sáng ra.|Hỏi người đi trước, đọc kỹ rồi hãy ký|Giấu dốt, đoán bừa
Thủy Thiên Nhu|2|Vân thượng ư thiên, quân tử dĩ ẩm thực yến lạc.|Mây dày mưa sắp tới nơi|Cơm no ngủ kỹ, đợi trời rồi đi|Chưa tới lúc nhưng sắp tới, chờ đúng thì được trọn.|Chuẩn bị sẵn, giữ sức khỏe|Sốt ruột làm dở dang
Thiên Thủy Tụng|4|Thiên dữ thủy vi hành, quân tử dĩ tác sự mưu thủy.|Hai dòng mỗi nẻo chia đôi|Bớt lời hơn thiệt, tự rồi cũng êm|Dễ có chuyện cãi cọ, thắng lời mà mất tình thì vẫn là thua.|Nói rõ ngay từ đầu, ghi ra giấy|Tranh hơn thua, kiện tụng cho bõ tức
Địa Thủy Sư|2|Địa trung hữu thủy, quân tử dĩ dung dân súc chúng.|Việc to cần một người lo|Trên dưới cùng một câu hò là xong|Việc cần nhiều người chung sức, có người đứng ra thì thành.|Phân việc rõ ràng, giữ kỷ luật|Ôm hết một mình
Thủy Địa Tỷ|1|Địa thượng hữu thủy, tiên vương dĩ kiến vạn quốc.|Suối khe tìm đến với sông|Kết người tử tế, việc không lo gì|Có người muốn đi cùng mình, tìm đúng bạn thì mọi việc nhẹ.|Chủ động mở lời, giữ chữ tín|Chần chừ quá lâu
Phong Thiên Tiểu Súc|3|Phong hành thiên thượng, quân tử dĩ ý văn đức.|Gió còn lùa giữa tầng mây|Của dành từng chút, có ngày thành to|Được từng chút một, chưa lớn ngay nhưng chắc.|Để dành, học thêm một nghề nhỏ|Mong một bước giàu ngay
Thiên Trạch Lý|2|Thượng thiên hạ trạch, quân tử dĩ biện thượng hạ.|Qua cầu hẹp bước nhẹ nhàng|Giữ lời giữ lễ, đường quang mở dần|Việc hơi hiểm nhưng cư xử khéo thì qua êm.|Lễ phép, cẩn thận từng lời|Đùa quá trớn với người trên
Địa Thiên Thái|1|Thiên địa giao thái.|Trời cao đất thấp giao hòa|Khó đi dễ tới, hoa ra đầy cành|Quẻ rất đẹp, trên dưới thuận nhau, việc khó hóa dễ.|Làm việc lớn, hàn gắn chuyện cũ|Ỷ lúc thuận mà quên phòng lúc khó
Thiên Địa Bĩ|4|Thiên địa bất giao, quân tử dĩ kiệm đức.|Cửa cài then đóng chưa thông|Giữ mình cho sạch, hết đông tới hè|Lúc này nói chưa ai nghe, giữ mình rồi sẽ mở.|Thu gọn chi tiêu, làm cho tốt phần mình|Cố chen vào chỗ không hợp
Thiên Hỏa Đồng Nhân|1|Thiên dữ hỏa, quân tử dĩ loại tộc biện vật.|Bếp chung lửa ấm quanh nhà|Bạn bè góp sức, việc ra tiếng cười|Hợp người hợp ý, việc chung dễ thành.|Rủ người cùng làm, nói thật lòng|Bè phái, nói xấu sau lưng
Hỏa Thiên Đại Hữu|1|Hỏa tại thiên thượng, quân tử dĩ át ác dương thiện.|Nắng lên giữa đỉnh trời trong|Của nhiều biết sẻ, trong lòng càng vui|Đang lúc sung túc, càng chia sẻ càng bền.|Giúp người, đầu tư cho sức khỏe|Khoe của, tiêu quá tay
Địa Sơn Khiêm|1|Địa trung hữu sơn, quân tử dĩ bầu đa ích quả.|Núi cao nằm dưới đất bằng|Càng khiêm nhường lại càng thăng tiến nhiều|Khiêm tốn mà việc gì cũng thuận, người ta tự nâng mình lên.|Nhận phần khó, nhường phần khen|Kể công
Lôi Địa Dự|2|Lôi xuất địa phấn, tiên vương dĩ tác nhạc sùng đức.|Sấm xuân gọi đất dậy thì|Lòng vui việc nhẹ, bước đi rộn ràng|Tinh thần phấn chấn, có tin vui, nên khởi động.|Bắt đầu việc mới, gặp gỡ bạn bè|Vui quá quên việc chính
Trạch Lôi Tùy|2|Trạch trung hữu lôi, quân tử dĩ hướng hối nhập yến tức.|Nước trôi thuyền cũng xuôi theo|Thuận người mà giữ tay chèo của ta|Thuận theo hoàn cảnh sẽ nhẹ, miễn không đánh mất mình.|Linh hoạt đổi cách làm|Cố chấp, hoặc ai bảo gì cũng nghe
Sơn Phong Cổ|3|Sơn hạ hữu phong, quân tử dĩ chấn dân dục đức.|Nhà xưa mái dột lâu rồi|Xắn tay sửa lại, nắng ngồi bên hiên|Có việc cũ để lâu thành hỏng, sửa ngay thì vẫn kịp.|Dọn nợ cũ, sửa thói quen xấu|Đổ lỗi cho người trước
Địa Trạch Lâm|1|Trạch thượng hữu địa, quân tử dĩ giáo tư vô cùng.|Triều lên nước ghé tận bờ|Vận may đang tới, đừng chờ mới lo|Cơ hội đang đến gần, ai sẵn sàng thì đón được.|Chủ động gặp người, nhận việc|Để qua tháng này rồi tính
Phong Địa Quan|3|Phong hành địa thượng, tiên vương dĩ tỉnh phương quan dân.|Gió qua mặt đất bao la|Nhìn cho thật kỹ rồi ta hãy làm|Lúc này nên quan sát hơn là quyết, nhìn rõ sẽ thấy đường.|Hỏi nhiều phía, đi xem tận nơi|Nghe một tai đã quyết
Hỏa Lôi Phệ Hạp|3|Lôi điện phệ hạp, tiên vương dĩ minh phạt sắc pháp.|Vướng xương thì phải cắn qua|Nói ra cho rõ, việc nhà mới xuôi|Có vướng mắc ở giữa, phải giải quyết thẳng thắn mới thông.|Nói thẳng mà nhẹ lời|Né tránh, để bụng
Sơn Hỏa Bí|2|Sơn hạ hữu hỏa, quân tử dĩ minh thứ chính.|Nắng chiều tô núi thêm hoa|Đẹp ngoài chẳng quý bằng là đẹp trong|Hình thức giúp thêm, nhưng cái gốc mới giữ được lâu.|Chăm chút hồ sơ, ăn mặc gọn gàng|Chạy theo vẻ ngoài
Sơn Địa Bác|4|Sơn phụ ư địa, thượng dĩ hậu hạ an trạch.|Lá rơi cành trụi mùa đông|Gốc còn thì chớ nản lòng, sẽ xanh|Đang lúc hao hụt, giữ được gốc là thắng.|Giữ sức khỏe, giữ người thân, giữ chữ tín|Đầu tư lớn, quyết việc to
Địa Lôi Phục|2|Lôi tại địa trung, tiên vương dĩ chí nhật bế quan.|Đông tàn một tiếng sấm ran|Đường về đã thấy xuân sang trước nhà|Điều đã mất đang quay lại, vận bắt đầu hồi.|Làm lại từ đầu, nối lại tình cũ|Đi vào đúng lỗi cũ
Thiên Lôi Vô Vọng|2|Thiên hạ lôi hành, vật dữ vô vọng.|Trời trong chẳng gợn bóng mây|Lòng ngay thì bước chân này cũng ngay|Làm thật thì được thật, không cần tính toán xa xôi.|Sống thẳng, giữ lời|Mưu mẹo, mong của trời cho
Sơn Thiên Đại Súc|1|Thiên tại sơn trung, quân tử dĩ súc kỳ đức.|Núi kia ôm cả khoảng trời|Học thêm giữ sức, đợi thời hãy bay|Đang tích lũy rất tốt, tới lúc sẽ bật lên mạnh.|Học hành, tích của, rèn sức|Bung ra khi chưa đủ
Sơn Lôi Di|3|Sơn hạ hữu lôi, quân tử dĩ thận ngôn ngữ, tiết ẩm thực.|Miệng ăn miệng nói giữ gìn|Thân khỏe lòng sạch, niềm tin tự về|Để ý hai việc: ăn gì vào, nói gì ra.|Ăn uống điều độ, nói lời hay|Nói lúc đang giận, ăn uống bừa bãi
Trạch Phong Đại Quá|4|Trạch diệt mộc, quân tử dĩ độc lập bất cụ.|Xà cong vì gánh nặng đầy|Đặt bớt xuống đất, nhờ tay bạn bè|Đang gánh quá sức, đặt bớt xuống không phải là thua.|Nhờ người giúp, bỏ bớt việc|Cố thêm một chút nữa
Thuần Khảm|4|Thủy tiến chí, quân tử dĩ thường đức hạnh, tập giáo sự.|Nước sâu lớp lớp sóng dồn|Giữ lòng cho vững, qua cồn thấy quê|Khó nối khó, nhưng nước nào rồi cũng tìm được lối ra.|Đi chậm, giữ bình tĩnh, có người đi cùng|Liều một phen
Thuần Ly|2|Minh lưỡng tác ly, đại nhân dĩ kế minh chiếu tứ phương.|Hai vầng sáng nối tiếp nhau|Đèn soi cho rõ trước sau hãy làm|Đầu óc sáng, việc cần sự rõ ràng thì rất thuận.|Học thi, ký kết, trình bày ý tưởng|Nóng tính, bùng lên rồi tắt
Trạch Sơn Hàm|1|Sơn thượng hữu trạch, quân tử dĩ hư thụ nhân.|Hồ nằm trên đỉnh núi cao|Lòng mở thì gió phương nào cũng vui|Có sự đồng cảm, tình cảm dễ nảy nở.|Lắng nghe, nói lời thương|Ép người khác theo ý mình
Lôi Phong Hằng|1|Lôi phong hằng, quân tử dĩ lập bất dịch phương.|Trăng kia cứ tháng lại tròn|Bền lòng thì đá cũng mòn thành gương|Giữ đều đặn lâu dài là thắng, không cần đổi mới liên tục.|Giữ thói quen tốt, giữ lời hứa|Đứng núi này trông núi nọ
Thiên Sơn Độn|3|Thiên hạ hữu sơn, quân tử dĩ viễn tiểu nhân.|Lùi chân một bước mà hay|Núi xa vẫn đó, đợi ngày ta lên|Lùi một bước lúc này là khôn, không phải là thua.|Nghỉ ngơi, rời chỗ thị phi|Cố ăn thua
Lôi Thiên Đại Tráng|2|Lôi tại thiên thượng, quân tử dĩ phi lễ phất lý.|Dê non húc giậu hăng say|Sừng mắc thì nghỉ, đợi tay gỡ dần|Sức đang mạnh, nhưng mạnh quá dễ mắc kẹt.|Dùng sức đúng chỗ, hỏi ý người khác|Húc bừa về phía trước
Hỏa Địa Tấn|1|Minh xuất địa thượng, quân tử dĩ tự chiêu minh đức.|Mặt trời ló rạng nơi nơi|Đi lên từng bước, người người đều trông|Đang tiến lên, được người trên để ý.|Nhận việc mới, thể hiện khả năng|Giành công của người khác
Địa Hỏa Minh Di|4|Minh nhập địa trung, quân tử dĩ dụng hối nhi minh.|Trăng khuya nấp dưới tầng mây|Giữ đèn trong áo, đợi ngày gió yên|Lúc này nên kín đáo, giữ ánh sáng cho mình đã.|Im lặng làm việc, tin vào mình|Khoe tài, cãi lý với người nóng
Phong Hỏa Gia Nhân|1|Phong tự hỏa xuất, quân tử dĩ ngôn hữu vật.|Bếp hồng gió thổi khói thơm|Nhà êm bắt đầu từ cơm mỗi ngày|Chuyện nhà là gốc của mọi chuyện, nhà ấm thì ngoài thuận.|Ăn cơm chung, chia việc nhà|Mang bực ở ngoài về nhà
Hỏa Trạch Khuê|3|Thượng hỏa hạ trạch, quân tử dĩ đồng nhi dị.|Lửa lên nước xuống hai đường|Khác nhau vẫn quý, vẫn thương được mà|Ý kiến trái nhau, nhưng việc nhỏ vẫn làm chung được.|Tìm điểm giống nhau trước|Bắt người ta phải giống mình
Thủy Sơn Kiển|4|Sơn thượng hữu thủy, quân tử dĩ phản thân tu đức.|Đèo cao nước chặn lối đi|Quay về sửa bước, vội chi hỡi người|Đường trước đang bí, quay lại xem mình rồi chọn lối khác.|Hỏi người có kinh nghiệm, đổi hướng|Đâm đầu đi tiếp
Lôi Thủy Giải|1|Lôi vũ tác giải, quân tử dĩ xá quá hựu tội.|Mưa rào sấm dậy một cơn|Nút thắt đã gỡ, giận hờn cũng tan|Rắc rối sắp được gỡ, lòng nhẹ hẳn đi.|Tha thứ, trả nợ, dọn việc tồn|Khơi lại chuyện đã qua
Sơn Trạch Tổn|3|Sơn hạ hữu trạch, quân tử dĩ trừng phẫn trất dục.|Bớt đi một chút cho mình|Thêm ra một chút nghĩa tình cho nhau|Bớt cái không cần thì được cái quý hơn.|Bớt chi tiêu, bớt giận|Tiếc của, tiếc lời
Phong Lôi Ích|1|Phong lôi ích, quân tử dĩ kiến thiện tắc thiên.|Gió đưa sấm giục mầm lên|Giúp người một việc, phúc bền về sau|Đang được thêm, càng cho đi càng nhận lại.|Làm việc thiện, mở rộng việc đang làm|Chỉ nghĩ phần mình
Trạch Thiên Quải|3|Trạch thượng ư thiên, quân tử dĩ thi lộc cập hạ.|Nước dâng tới sát chân trời|Nói ngay cho rõ, một lời là xong|Tới lúc phải dứt khoát, để lâu càng khó.|Quyết một lần cho gọn|Vừa muốn dứt vừa tiếc
Thiên Phong Cấu|3|Thiên hạ hữu phong, hậu dĩ thi mệnh cáo tứ phương.|Gió đâu bất chợt ghé qua|Gặp thì vui đấy, kỹ mà hãy thân|Có cuộc gặp bất ngờ, vui nhưng nên tìm hiểu kỹ.|Giữ khoảng cách vừa phải|Tin ngay người mới quen, nhất là chuyện tiền
Trạch Địa Tụy|1|Trạch thượng ư địa, quân tử dĩ giới bất ngu.|Đồng xanh nước tụ thành hồ|Người đông thì chớ hồ đồ chuyện chung|Người và của đang tụ về, hợp việc đông vui.|Họp mặt, làm việc chung, cúng lễ gia tiên|Để chuyện tiền chung không rõ ràng
Địa Phong Thăng|1|Địa trung sinh mộc, quân tử dĩ thuận đức, tích tiểu dĩ cao đại.|Cây non trong đất vươn lên|Mỗi ngày một tấc, đến bên mây trời|Lên từng chút đều đặn, chắc chắn tới nơi.|Kiên trì, tìm người dìu dắt|Đốt cháy giai đoạn
Trạch Thủy Khốn|4|Trạch vô thủy, quân tử dĩ trí mệnh toại chí.|Hồ khô đáy nứt đợi mưa|Khó này rồi sẽ như xưa, vững lòng|Đang bí, nói ít người hiểu, nhưng ý chí còn là còn đường.|Giữ sức, giữ lòng, nhờ một người tin cậy|Than thở khắp nơi, vay nóng
Thủy Phong Tỉnh|2|Mộc thượng hữu thủy, quân tử dĩ lao dân khuyến tướng.|Giếng làng nước vẫn trong veo|Thả gầu cho khéo, giàu nghèo đều vui|Tài năng mình có sẵn, chỉ cần dùng cho tới.|Làm tới nơi tới chốn, chia sẻ hiểu biết|Bỏ dở lúc sắp xong
Trạch Hỏa Cách|2|Trạch trung hữu hỏa, quân tử dĩ trị lịch minh thời.|Tằm già nhả kén thay thân|Đổi cho đúng lúc, mười phần đều hay|Tới lúc thay đổi, đổi có chuẩn bị thì tốt lên hẳn.|Đổi việc, đổi thói quen khi đã sẵn sàng|Đổi vì giận
Hỏa Phong Đỉnh|1|Mộc thượng hữu hỏa, quân tử dĩ chính vị ngưng mệnh.|Nồi đồng lửa đượm cơm thơm|Việc vào đúng bếp, sớm hôm đủ đầy|Ổn định, no đủ, có vị trí xứng đáng.|Củng cố việc đang làm, đãi người hiền|Tham việc quá sức
Thuần Chấn|3|Tiến lôi chấn, quân tử dĩ khủng cụ tu tỉnh.|Sấm vang giật nảy cả người|Qua cơn sợ ấy, miệng cười lại tươi|Có chuyện giật mình nhưng không hại, tỉnh ra lại hay.|Kiểm tra lại mọi thứ, bình tĩnh|Hoảng lên rồi quyết vội
Thuần Cấn|3|Kiêm sơn cấn, quân tử dĩ tư bất xuất kỳ vị.|Non cao đứng lặng giữa mây|Biết dừng đúng chỗ là tay biết làm|Dừng lại đúng lúc quý hơn đi thêm.|Nghỉ ngơi, làm xong việc trước mắt|Ôm thêm việc mới
Phong Sơn Tiệm|1|Sơn thượng hữu mộc, quân tử dĩ cư hiền đức thiện tục.|Nhạn bay từng chặng về ngàn|Đường xa chẳng vội, nhẹ nhàng mà lên|Tiến dần từng bước mà vững, hợp chuyện cưới hỏi, lập nghiệp.|Đi đúng thứ tự, đủ thủ tục|Nhảy cóc
Lôi Trạch Quy Muội|4|Trạch thượng hữu lôi.|Thuyền hoa vội bến chưa quen|Nghĩ xa một chút, đỡ phen lỡ làng|Dễ vội vì cảm xúc, nghĩ xa thêm một bước thì tránh được tiếc.|Hỏi ý người nhà, cho mình thêm thời gian|Quyết chuyện lớn lúc đang say mê
Lôi Hỏa Phong|1|Lôi điện giai chí.|Giữa trưa nắng đổ rỡ ràng|Đầy rồi hãy nhớ dành sang buổi chiều|Đang ở lúc rực rỡ nhất, nhớ để dành cho mai sau.|Thu hoạch, trả ơn, để dành|Nghĩ rằng lúc nào cũng thế
Hỏa Sơn Lữ|3|Sơn thượng hữu hỏa.|Quán khuya khách trọ dừng chân|Xứ người ăn ở ân cần thì yên|Đang ở chỗ lạ, việc lạ, mềm mỏng thì có người giúp.|Đi xa học hỏi, giữ giấy tờ cẩn thận|Lớn tiếng ở nơi lạ
Thuần Tốn|2|Tùy phong tốn, quân tử dĩ thân mệnh hành sự.|Gió len qua kẽ lá dày|Nói mềm mà thấm, việc ngày một thông|Nhẹ nhàng mà kiên trì sẽ thuyết phục được người khó.|Nói nhỏ nhẹ, nhắc lại nhiều lần|Do dự mãi không quyết
Thuần Đoài|1|Lệ trạch đoài, quân tử dĩ bằng hữu giảng tập.|Hai hồ nối nước cười vang|Có người trò chuyện, đường càng thêm vui|Niềm vui tới từ bạn bè, lời nói đem lại may.|Gặp bạn cũ, nói lời hay|Hứa vui rồi quên
Phong Thủy Hoán|2|Phong hành thủy thượng, tiên vương dĩ lập miếu.|Gió xua băng giá trên sông|Giận hờn tan hết, thuyền lòng lại trôi|Điều đông cứng đang tan ra, xa cách sẽ gần lại.|Mở lời làm lành, đi đâu đó một chuyến|Giữ khư khư chuyện cũ
Thủy Trạch Tiết|2|Trạch thượng hữu thủy, quân tử dĩ chế số độ.|Tre già có đốt mới cao|Tiêu chơi có mực, lúc nào cũng dư|Có chừng mực thì bền, biết đủ thì dư.|Lập sổ chi tiêu, ngủ đúng giờ|Khắt khe quá với mình và người
Phong Trạch Trung Phu|1|Trạch thượng hữu phong.|Gió lùa mặt nước hồ trong|Thật lòng thì cá dưới sông cũng gần|Lòng thật cảm được người, việc khó cũng qua.|Nói thật, giữ lời|Hứa điều mình không làm được
Lôi Sơn Tiểu Quá|3|Sơn thượng hữu lôi, quân tử dĩ dụng quá hồ kiệm.|Chim bay thấp dễ tìm cành|Việc nhỏ làm kỹ, để dành việc to|Hợp việc nhỏ, làm cẩn thận hơn mức cần một chút.|Làm gọn việc vặt, kiểm tra kỹ|Với quá cao
Thủy Hỏa Ký Tế|1|Thủy tại hỏa thượng, quân tử dĩ tư hoạn nhi dự phòng chi.|Cơm vừa chín tới nước sôi|Xong rồi vẫn giữ, chớ ngồi ngủ quên|Việc đã thành, giờ là lúc giữ cho bền.|Rà lại lần cuối, cảm ơn người giúp|Chủ quan khi vừa xong
Hỏa Thủy Vị Tế|2|Hỏa tại thủy thượng, quân tử dĩ thận biện vật cư phương.|Cáo con gần tới bờ sông|Đuôi còn chớm ướt, vững lòng bước thêm|Gần xong mà chưa xong, còn một đoạn nữa là tới.|Làm nốt phần cuối cho kỹ|Mừng sớm`.split('\n').map((s,i)=>{const x=s.split('|');return {n:i+1,ten:x[0],bac:+x[1],tuong:x[2],tho:[x[3],x[4]],y:x[5],nen:x[6],tranh:x[7]}});
const BACQUE=['','Thượng thượng','Thượng','Trung thượng','Trung'];
/* sáu vạch của quẻ, từ dưới lên, suy từ tên: chữ đầu là quẻ trên, chữ sau là quẻ dưới */
const VACH8={Thiên:'111',Trạch:'110',Hỏa:'101',Lôi:'100',Phong:'011',Thủy:'010',Sơn:'001',Địa:'000',Càn:'111',Khôn:'000',Khảm:'010',Ly:'101',Chấn:'100',Cấn:'001',Tốn:'011',Đoài:'110'};
const vachQue=q=>{const w=q.ten.split(' ');return w[0]==='Thuần'?VACH8[w[1]]+VACH8[w[1]]:VACH8[w[1]]+VACH8[w[0]]};
/* câu thầy đọc khi quẻ rơi */
const docQue=q=>`Quẻ ${q.ten}. ${q.tho[0]}, ${q.tho[1].charAt(0).toLowerCase()+q.tho[1].slice(1)}.`;
/* luận sẵn theo điều hỏi, dùng khi không có mạng */
const LUANQ={
 an:['Hỏi về bình an, quẻ nhắc nhìn vào nếp sống hằng ngày trước.','Giữ giờ ăn giờ ngủ, đi lại cẩn thận, vậy là đã giữ được phần lớn chữ an.'],
 viec:['Hỏi về công việc, quẻ nói tới cách làm nhiều hơn là chỗ làm.','Tuần này chọn một việc quan trọng nhất, làm cho xong rồi hãy tính việc khác.'],
 tien:['Hỏi về tiền bạc, quẻ khuyên tính cho rõ trước khi xuống tay.','Ghi lại tiền vào tiền ra trong một tháng, con số sẽ trả lời giúp bạn nhiều điều.'],
 tinh:['Hỏi về tình duyên, quẻ nói về sự thật lòng và đúng lúc.','Thương ai thì nói bằng việc làm trước, bằng lời sau.'],
 nha:['Hỏi về chuyện nhà, quẻ nhắc bớt một câu nặng, thêm một câu hỏi han.','Một bữa cơm đủ người hôm nay có khi gỡ được chuyện cả tháng.'],
 khoe:['Hỏi về sức khỏe, quẻ nhắc thương lấy thân mình.','Người có gì khác thường thì đi khám sớm, đừng chờ quẻ trả lời thay bác sĩ.'],
 thi:['Hỏi về học hành thi cử, quẻ nói phần chắc nằm ở phần đã ôn.','Tối nay học một phần nhỏ thật kỹ, rồi ngủ đủ giấc.'],
 xa:['Hỏi về chuyện đi xa, quẻ khuyên chuẩn bị kỹ thì đi nhẹ.','Báo cho người nhà biết lịch trình, giấy tờ để một chỗ.'],
 dat:['Hỏi về nhà đất, quẻ nhắc xem tận nơi, đọc tận chữ.','Giấy tờ chưa rõ thì chưa đặt cọc, nhờ người hiểu việc xem giúp.'],
 khac:['Điều bạn hỏi là chuyện riêng, quẻ chỉ như tấm gương để soi lại.','Đọc lại câu thơ một lượt, chữ nào làm bạn dừng lại thì nghĩ thêm ở chữ ấy.']};
if(typeof module!=='undefined')module.exports={QUE64,cau:()=>QUE64.map(docQue)};
