'use strict';
/* Chùa, đền, phủ, miếu ba miền. Mỗi dòng: tên | tỉnh, thành | miền | c chùa, d đền phủ miếu | cảnh | người ta hay cầu | một câu giới thiệu
   cảnh: nui, song, bien, pho, que, hang. Tỉnh theo tên sau sáp nhập, trong ngoặc là tên cũ nếu khác */
const ND_CHUA=`Chùa Hương|Hà Nội|b|c|hang|an loc con|Động Hương Tích, đi thuyền suối Yến, hội từ mùng 6 tháng Giêng
Chùa Hà|Hà Nội|b|c|pho|duyen an|Nơi nhiều bạn trẻ tới cầu duyên nhất Hà Nội
Chùa Trấn Quốc|Hà Nội|b|c|song|an khoe tinhtam|Ngôi chùa cổ trên đảo nhỏ bên Hồ Tây
Chùa Quán Sứ|Hà Nội|b|c|pho|an mat tinhtam|Trụ sở Giáo hội Phật giáo ở phố Quán Sứ
Chùa Phúc Khánh|Hà Nội|b|c|pho|han an|Nơi đông người dâng sao giải hạn đầu năm
Chùa Một Cột|Hà Nội|b|c|pho|an con|Chùa dựng trên một cột đá giữa hồ sen
Chùa Láng|Hà Nội|b|c|pho|an con|Thờ thiền sư Từ Đạo Hạnh
Chùa Thầy|Hà Nội|b|c|nui|an duyen|Chùa cổ dưới chân núi Sài Sơn, trước là hồ Long Trì
Chùa Tây Phương|Hà Nội|b|c|nui|an tri|Nổi tiếng với bộ tượng La Hán bằng gỗ
Chùa Trăm Gian|Hà Nội|b|c|nui|an khoe|Chùa cổ trên đồi, có nhiều gian nối nhau
Chùa Bà Đá|Hà Nội|b|c|pho|an|Ngôi chùa nhỏ ngay gần Hồ Gươm
Chùa Kim Liên|Hà Nội|b|c|song|an duyen|Chùa cổ bên Hồ Tây
Phủ Tây Hồ|Hà Nội|b|d|song|loc buon duyen|Thờ Mẫu Liễu Hạnh, đông nhất mùng 1, Rằm
Đền Ngọc Sơn|Hà Nội|b|d|song|thi hoc an|Đền giữa Hồ Gươm, qua cầu Thê Húc
Văn Miếu Quốc Tử Giám|Hà Nội|b|d|pho|thi hoc danh|Nơi sĩ tử tới trước mùa thi
Đền Quán Thánh|Hà Nội|b|d|pho|an han|Một trong Thăng Long tứ trấn, thờ Trấn Vũ
Đền Bạch Mã|Hà Nội|b|d|pho|an buon|Đền trấn phía Đông của Thăng Long xưa
Đền Voi Phục|Hà Nội|b|d|pho|an con|Đền trấn phía Tây, trong công viên Thủ Lệ
Đền Và|Hà Nội|b|d|que|an nongdan|Thờ Tản Viên Sơn Thánh, giữa rừng lim ở Sơn Tây
Đền Gióng Sóc Sơn|Hà Nội|b|d|nui|khoe danh|Thờ Thánh Gióng, có tượng lớn trên núi
Đền Hai Bà Trưng|Hà Nội|b|d|que|an danh|Thờ Hai Bà Trưng ở Mê Linh
Đền Bà Chúa Kho|Bắc Ninh|b|d|que|loc buon no|Người làm ăn hay tới đầu năm vay lộc, cuối năm trả lễ
Đền Đô|Bắc Ninh|b|d|que|danh an|Thờ tám vị vua nhà Lý
Chùa Dâu|Bắc Ninh|b|c|que|nongdan an|Một trong những chùa cổ nhất nước ta
Chùa Bút Tháp|Bắc Ninh|b|c|que|an tri|Có tượng Phật Bà nghìn mắt nghìn tay
Chùa Phật Tích|Bắc Ninh|b|c|nui|an khoe|Có tượng Phật A Di Đà bằng đá thời Lý
Chùa Vĩnh Nghiêm (Đức La)|Bắc Ninh (Bắc Giang cũ)|b|c|que|hoc tri|Nơi giữ mộc bản kinh Phật quý
Chùa Bổ Đà|Bắc Ninh (Bắc Giang cũ)|b|c|nui|an con|Chùa cổ có vườn tháp lớn
Đền Suối Mỡ|Bắc Ninh (Bắc Giang cũ)|b|d|nui|loc nongdan|Thờ Mẫu Thượng Ngàn giữa rừng núi
Chùa Yên Tử|Quảng Ninh|b|c|nui|an tinhtam tri|Đất tổ thiền phái Trúc Lâm, chùa Đồng trên đỉnh núi
Chùa Ba Vàng|Quảng Ninh|b|c|nui|an mat|Chùa lớn trên núi ở Uông Bí
Đền Cửa Ông|Quảng Ninh|b|d|bien|loc xe an|Thờ Trần Quốc Tảng, nhìn ra vịnh Bái Tử Long
Chùa Cái Bầu|Quảng Ninh|b|c|bien|an xe|Thiền viện nhìn ra vịnh Bái Tử Long
Đền Sinh, đền Hóa|Hải Phòng (Hải Dương cũ)|b|d|nui|con sinh|Nơi nhiều vợ chồng tới cầu con
Đền Kiếp Bạc|Hải Phòng (Hải Dương cũ)|b|d|song|danh han an|Thờ Hưng Đạo Đại Vương Trần Quốc Tuấn
Chùa Côn Sơn|Hải Phòng (Hải Dương cũ)|b|c|nui|hoc tri an|Gắn với Nguyễn Trãi và thiền phái Trúc Lâm
Văn miếu Mao Điền|Hải Phòng (Hải Dương cũ)|b|d|que|thi hoc|Văn miếu cổ của xứ Đông
Đền Nghè|Hải Phòng|b|d|pho|an danh|Thờ nữ tướng Lê Chân
Chùa Dư Hàng|Hải Phòng|b|c|pho|an|Chùa cổ giữa thành phố Hải Phòng
Đền Bà Đế|Hải Phòng|b|d|bien|duyen loc|Đền dưới chân núi, sát biển Đồ Sơn
Chùa Keo Thái Bình|Hưng Yên (Thái Bình cũ)|b|c|que|an khoe|Có gác chuông gỗ nổi tiếng
Đền Trần Thái Bình|Hưng Yên (Thái Bình cũ)|b|d|que|danh an|Nơi phát tích nhà Trần
Đền Tiên La|Hưng Yên (Thái Bình cũ)|b|d|que|an loc|Thờ Bát Nàn tướng quân
Đền Đồng Bằng|Hưng Yên (Thái Bình cũ)|b|d|que|xe loc|Thờ Vua Cha Bát Hải
Đền Mẫu Hưng Yên|Hưng Yên|b|d|song|loc duyen|Đền bên hồ Bán Nguyệt, phố Hiến
Đền Chử Đồng Tử|Hưng Yên|b|d|song|duyen buon hoahop|Gắn với chuyện tình Chử Đồng Tử, Tiên Dung
Đền Trần Nam Định|Ninh Bình (Nam Định cũ)|b|d|que|danh viec|Lễ khai ấn đêm 14 tháng Giêng
Phủ Dầy|Ninh Bình (Nam Định cũ)|b|d|que|loc duyen buon|Trung tâm thờ Mẫu Liễu Hạnh
Chùa Phổ Minh|Ninh Bình (Nam Định cũ)|b|c|que|an|Tháp Phổ Minh thời Trần, gần đền Trần
Chùa Cổ Lễ|Ninh Bình (Nam Định cũ)|b|c|que|an khoe|Chùa có tháp Cửu phẩm liên hoa cao
Chùa Tam Chúc|Ninh Bình (Hà Nam cũ)|b|c|song|an gia|Quần thể chùa rất lớn bên hồ và núi đá
Đền Trần Thương|Ninh Bình (Hà Nam cũ)|b|d|que|nongdan loc|Lễ phát lương đầu năm
Chùa Bái Đính|Ninh Bình|b|c|nui|an gia khoe|Quần thể chùa lớn, nhiều tượng La Hán
Chùa Bích Động|Ninh Bình|b|c|hang|an tinhtam|Ba tầng chùa dựa vách núi, hang động
Đền Vua Đinh, Vua Lê|Ninh Bình|b|d|que|danh an|Ở cố đô Hoa Lư
Đền Dâu|Ninh Bình|b|d|que|loc duyen|Đền Mẫu trên phòng tuyến Tam Điệp
Đền Hùng|Phú Thọ|b|d|nui|an ta gia|Giỗ Tổ mùng 10 tháng Ba
Đền Mẫu Âu Cơ|Phú Thọ|b|d|que|con sinh gia|Thờ Mẹ Âu Cơ
Tây Thiên|Phú Thọ (Vĩnh Phúc cũ)|b|d|nui|an con tinhtam|Đền Mẫu và thiền viện dưới chân Tam Đảo
Đền Bờ|Phú Thọ (Hòa Bình cũ)|b|d|song|xe loc|Đi thuyền trên hồ Hòa Bình
Đình Hùng Lô|Phú Thọ|b|d|que|an nongdan|Đình cổ bên sông Lô
Đền Mẫu Đồng Đăng|Lạng Sơn|b|d|pho|loc buon|Người buôn bán vùng biên hay tới
Chùa Tam Thanh|Lạng Sơn|b|c|hang|an duyen|Chùa trong động, gần núi Tô Thị
Đền Bắc Lệ|Lạng Sơn|b|d|nui|loc an|Đền thờ Mẫu giữa rừng
Đền Kỳ Cùng|Lạng Sơn|b|d|song|an xe|Đền bên sông Kỳ Cùng
Đền Bảo Hà|Lào Cai|b|d|song|loc danh buon|Thờ Quan Hoàng Bảy bên sông Hồng
Đền Mẫu Lào Cai|Lào Cai|b|d|pho|loc buon|Đền Mẫu ngay cửa khẩu
Chùa Kim Sơn Bảo Thắng, Fansipan|Lào Cai|b|c|nui|an tinhtam|Quần thể tâm linh trên đỉnh Fansipan
Đền Đông Cuông|Lào Cai (Yên Bái cũ)|b|d|song|an loc|Thờ Mẫu Thượng Ngàn bên sông Hồng
Đền Hạ, đền Thượng|Tuyên Quang|b|d|song|loc an|Hai đền Mẫu bên sông Lô
Chùa Sùng Khánh|Tuyên Quang (Hà Giang cũ)|b|c|que|an|Chùa cổ thời Trần ở vùng cao
Đền Đuổm|Thái Nguyên|b|d|nui|an danh|Thờ Dương Tự Minh
Chùa Hang Thái Nguyên|Thái Nguyên|b|c|hang|an khoe|Chùa nằm trong động đá
Chùa Phật Tích Trúc Lâm Bản Giốc|Cao Bằng|b|c|nui|an xe|Nhìn xuống thác Bản Giốc
Đền Kỳ Sầm|Cao Bằng|b|d|que|an danh|Thờ Nùng Trí Cao
Đền Hoàng Công Chất|Điện Biên|b|d|que|an danh|Ở thành Bản Phủ
Đền Lê Lợi|Lai Châu|b|d|song|an danh|Gắn với bia vua Lê Thái Tổ bên sông Đà
Đền thờ vua Lê Thái Tông|Sơn La|b|d|nui|an thi|Gần văn bia Quế Lâm Ngự Chế
Đền Sòng Sơn|Thanh Hóa|t|d|que|loc duyen an|Thờ Mẫu Liễu Hạnh ở Bỉm Sơn
Đền Độc Cước|Thanh Hóa|t|d|bien|xe an|Trên hòn Cổ Giải, Sầm Sơn
Đền Bà Triệu|Thanh Hóa|t|d|nui|danh an|Thờ Bà Triệu
Am Tiên, Ngàn Nưa|Thanh Hóa|t|d|nui|an khoe|Đỉnh núi nhiều người lên cầu an đầu năm
Đền Cô Bơ|Thanh Hóa|t|d|song|loc duyen|Đền bên ngã ba Bông, sông Mã
Đền Ông Hoàng Mười|Nghệ An|t|d|song|danh loc thi|Thờ Quan Hoàng Mười ở Hưng Nguyên
Đền Cờn|Nghệ An|t|d|bien|xe an|Thờ Tứ vị Thánh Nương, dân đi biển hay tới
Đền Cuông|Nghệ An|t|d|nui|an|Thờ An Dương Vương trên núi Mộ Dạ
Chùa Đại Tuệ|Nghệ An|t|c|nui|an tri|Chùa trên núi Đại Huệ
Chùa Hương Tích Hà Tĩnh|Hà Tĩnh|t|c|nui|an duyen|Trên núi Hồng Lĩnh
Đền Chợ Củi|Hà Tĩnh|t|d|song|loc danh|Đền Quan Hoàng Mười bên sông Lam
Đền Bà Hải|Hà Tĩnh|t|d|bien|an xe loc|Thờ Chế Thắng phu nhân Nguyễn Thị Bích Châu
Chùa Hoằng Phúc|Quảng Trị (Quảng Bình cũ)|t|c|que|an|Chùa cổ ở Lệ Thủy
Đền Thánh Mẫu Liễu Hạnh Đèo Ngang|Quảng Trị (Quảng Bình cũ)|t|d|bien|xe an|Dưới chân Đèo Ngang
Tổ đình Sắc Tứ Tịnh Quang|Quảng Trị|t|c|que|an mat|Tổ đình cổ của Quảng Trị
Chùa Thiên Mụ|Huế|t|c|song|an tinhtam|Tháp Phước Duyên bên sông Hương
Chùa Từ Hiếu|Huế|t|c|que|tinhtam gia|Giữa rừng thông, gắn với chữ hiếu
Chùa Từ Đàm|Huế|t|c|pho|an|Ngôi chùa quan trọng của Phật giáo Huế
Chùa Huyền Không Sơn Thượng|Huế|t|c|nui|tinhtam an|Chùa giữa rừng thông, vườn cảnh đẹp
Điện Hòn Chén|Huế|t|d|song|loc an|Thờ Mẫu Thiên Y A Na bên sông Hương
Trúc Lâm Bạch Mã|Huế|t|c|nui|tinhtam an|Thiền viện giữa hồ Truồi
Chùa Linh Ứng Sơn Trà|Đà Nẵng|t|c|bien|an xe duyen|Có tượng Phật Bà cao nhìn ra biển
Chùa Linh Ứng Ngũ Hành Sơn|Đà Nẵng|t|c|hang|an|Chùa cổ trên núi Thủy Sơn
Chùa Quan Thế Âm|Đà Nẵng|t|c|song|an khoe|Lễ hội Quán Thế Âm tháng Hai âm
Chùa Cầu|Đà Nẵng (Quảng Nam cũ)|t|d|song|an buon|Biểu tượng của phố cổ Hội An
Chùa Ông Hội An|Đà Nẵng (Quảng Nam cũ)|t|d|pho|buon loc|Thờ Quan Công, đông nhất Rằm tháng Giêng
Chùa Phúc Lâm, Pháp Bảo Hội An|Đà Nẵng (Quảng Nam cũ)|t|c|que|an|Những chùa cổ ở Hội An
Lăng Bà Thu Bồn|Đà Nẵng (Quảng Nam cũ)|t|d|song|nongdan an|Lễ Bà tháng Hai âm
Chùa Thiên Ấn|Quảng Ngãi|t|c|nui|an tinhtam|Trên đỉnh núi Ấn, nhìn sông Trà
Chùa Minh Đức|Quảng Ngãi|t|c|bien|an khoe|Có tượng Phật Quan Âm lớn
Chùa Hang Lý Sơn|Quảng Ngãi|t|c|hang|xe an|Chùa trong hang đá sát biển
Tổ đình Bác Ái|Quảng Ngãi (Kon Tum cũ)|t|c|que|an|Ngôi chùa đầu tiên ở Kon Tum
Chùa Thiên Hưng|Gia Lai (Bình Định cũ)|t|c|que|an|Chùa có vườn cảnh đẹp ở An Nhơn
Chùa Ông Núi, Linh Phong|Gia Lai (Bình Định cũ)|t|c|nui|an khoe|Có tượng Phật ngồi rất lớn
Chùa Long Khánh Quy Nhơn|Gia Lai (Bình Định cũ)|t|c|pho|an|Giữa thành phố Quy Nhơn
Chùa Minh Thành|Gia Lai|t|c|pho|an gia|Chùa lớn ở Pleiku
Chùa Thanh Lương|Đắk Lắk (Phú Yên cũ)|t|c|bien|an xe|Chùa bằng san hô, gáo dừa gần biển
Chùa Đá Trắng|Đắk Lắk (Phú Yên cũ)|t|c|nui|an|Chùa Từ Quang, nổi tiếng xoài Đá Trắng
Chùa Khải Đoan|Đắk Lắk|t|c|pho|an gia|Ngôi chùa lớn nhất Buôn Ma Thuột
Tháp Bà Ponagar|Khánh Hòa|t|d|bien|loc con an|Thờ Mẹ xứ sở Thiên Y A Na
Chùa Long Sơn|Khánh Hòa|t|c|nui|an|Có tượng Phật trắng trên đồi ở Nha Trang
Chùa Từ Vân, chùa Ốc|Khánh Hòa|t|c|bien|an xe|Có tháp bằng san hô, vỏ ốc ở Cam Ranh
Chùa Trùng Khánh, núi Đá Chồng|Khánh Hòa (Ninh Thuận cũ)|t|c|nui|an tinhtam|Chùa trên núi ở Ninh Thuận
Chùa Linh Phước, chùa Ve Chai|Lâm Đồng|t|c|pho|an duyen|Khảm mảnh sành sứ ở Trại Mát, Đà Lạt
Thiền viện Trúc Lâm Đà Lạt|Lâm Đồng|t|c|song|tinhtam an|Bên hồ Tuyền Lâm
Chùa Linh Quy Pháp Ấn|Lâm Đồng|t|c|nui|tinhtam|Cổng trời giữa mây ở Bảo Lộc
Chùa Núi Tà Cú|Lâm Đồng (Bình Thuận cũ)|t|c|nui|an khoe|Có tượng Phật nằm dài trên núi
Chùa Hang Cổ Thạch|Lâm Đồng (Bình Thuận cũ)|t|c|hang|an con|Chùa giữa khe đá sát biển
Dinh Thầy Thím|Lâm Đồng (Bình Thuận cũ)|t|d|bien|hoahop an loc|Gắn với chuyện vợ chồng Thầy Thím
Chùa Pháp Hoa|Lâm Đồng (Đắk Nông cũ)|t|c|que|an|Chùa lớn ở Gia Nghĩa
Chùa Ngọc Hoàng|TP Hồ Chí Minh|n|c|pho|con duyen an|Chùa Phước Hải, nhiều người tới cầu con, cầu duyên
Chùa Vĩnh Nghiêm|TP Hồ Chí Minh|n|c|pho|an mat|Chùa lớn trên đường Nam Kỳ Khởi Nghĩa
Chùa Bà Thiên Hậu Chợ Lớn|TP Hồ Chí Minh|n|d|pho|buon loc xe|Chùa Bà của người Hoa ở Chợ Lớn
Chùa Ông Chợ Lớn|TP Hồ Chí Minh|n|d|pho|buon danh duyen|Thờ Quan Công, hội quán Nghĩa An
Chùa Giác Lâm|TP Hồ Chí Minh|n|c|pho|an khoe|Một trong những chùa cổ nhất Sài Gòn
Chùa Việt Nam Quốc Tự|TP Hồ Chí Minh|n|c|pho|an|Ngôi chùa lớn ở đường Ba Tháng Hai
Chùa Xá Lợi|TP Hồ Chí Minh|n|c|pho|an tinhtam|Có tháp chuông cao
Chùa Bửu Long|TP Hồ Chí Minh|n|c|song|tinhtam an|Chùa có tháp vàng ở Thủ Đức
Chùa Hoằng Pháp|TP Hồ Chí Minh|n|c|que|hoc tinhtam bo|Nơi có nhiều khóa tu mùa hè
Miếu Phù Châu|TP Hồ Chí Minh|n|d|song|loc an|Miếu Nổi giữa sông Vàm Thuật
Lăng Ông Bà Chiểu|TP Hồ Chí Minh|n|d|pho|an loc viec|Lăng Tả quân Lê Văn Duyệt
Chùa Bà Bình Dương|TP Hồ Chí Minh (Bình Dương cũ)|n|d|pho|buon loc no|Lễ rước Bà Rằm tháng Giêng
Chùa Hội Khánh|TP Hồ Chí Minh (Bình Dương cũ)|n|c|pho|an|Có tượng Phật nằm lớn trên mái
Chùa núi Châu Thới|TP Hồ Chí Minh (Bình Dương cũ)|n|c|nui|an duyen|Chùa cổ trên núi Châu Thới
Dinh Cô Long Hải|TP Hồ Chí Minh (Bà Rịa Vũng Tàu cũ)|n|d|bien|xe loc|Lễ hội Dinh Cô tháng Hai âm
Thích Ca Phật Đài|TP Hồ Chí Minh (Bà Rịa Vũng Tàu cũ)|n|c|nui|an|Trên sườn núi Lớn, Vũng Tàu
Miếu Bà An Sơn Côn Đảo|TP Hồ Chí Minh (Bà Rịa Vũng Tàu cũ)|n|d|bien|an xe|Thờ bà Phi Yến ở Côn Đảo
Núi Bà Đen|Tây Ninh|n|c|nui|an loc duyen|Điện Bà Linh Sơn Thánh Mẫu, núi cao nhất Nam Bộ
Chùa Gò Kén|Tây Ninh|n|c|que|an|Chùa cổ Thiền Lâm ở Tây Ninh
Chùa Tôn Thạnh|Tây Ninh (Long An cũ)|n|c|que|an hoc|Gắn với cụ Đồ Chiểu
Chùa Bửu Phong|Đồng Nai|n|c|nui|an|Chùa cổ trên núi Bửu Long
Chùa Ông Biên Hòa|Đồng Nai|n|d|song|buon loc|Thất phủ cổ miếu trên cù lao Phố
Chùa Gia Lào, núi Chứa Chan|Đồng Nai|n|c|nui|an loc|Chùa Bửu Quang, đi cáp treo lên núi
Miếu Bà Rá|Đồng Nai (Bình Phước cũ)|n|d|nui|an loc|Dưới chân núi Bà Rá
Chùa Vĩnh Tràng|Đồng Tháp (Tiền Giang cũ)|n|c|que|an gia|Kiến trúc pha Á Âu ở Mỹ Tho
Chùa Kiến An Cung|Đồng Tháp|n|d|song|buon an|Chùa Ông Quách ở Sa Đéc
Chùa Phước Kiển|Đồng Tháp|n|c|song|an|Có loài sen lá khổng lồ
Khu di tích Gò Tháp|Đồng Tháp|n|d|que|nongdan an|Có miếu Bà Chúa Xứ Gò Tháp
Miếu Bà Chúa Xứ núi Sam|An Giang|n|d|nui|loc buon no|Đông khách hành hương nhất miền Tây
Chùa Hang Châu Đốc|An Giang|n|c|nui|an|Phước Điền tự trên núi Sam
Chùa Tây An|An Giang|n|c|nui|an khoe|Chùa cổ dưới chân núi Sam
Chùa Vạn Linh núi Cấm|An Giang|n|c|nui|an tinhtam|Bên hồ trên đỉnh núi Cấm
Chùa Hộ Quốc|An Giang (Kiên Giang cũ)|n|c|bien|an xe|Nhìn ra biển Phú Quốc
Dinh Cậu Phú Quốc|An Giang (Kiên Giang cũ)|n|d|bien|xe an|Trên mỏm đá sát biển
Đình Nguyễn Trung Trực|An Giang (Kiên Giang cũ)|n|d|bien|an danh|Ở Rạch Giá, lễ hội tháng Tám âm
Chùa Tam Bảo Hà Tiên|An Giang (Kiên Giang cũ)|n|c|pho|an|Chùa cổ gắn với họ Mạc
Chùa Âng|Vĩnh Long (Trà Vinh cũ)|n|c|que|an|Chùa Khmer cổ cạnh Ao Bà Om
Chùa Hang Trà Vinh|Vĩnh Long (Trà Vinh cũ)|n|c|que|an tinhtam|Chùa Khmer giữa rừng cây
Chùa Tiên Châu|Vĩnh Long|n|c|song|an|Chùa cổ bên sông Tiền
Văn Thánh Miếu Vĩnh Long|Vĩnh Long|n|d|song|thi hoc|Nơi học trò tới trước ngày thi
Chùa Tuyên Linh|Vĩnh Long (Bến Tre cũ)|n|c|song|an hoc|Chùa cổ ở xứ dừa
Lăng Nguyễn Đình Chiểu|Vĩnh Long (Bến Tre cũ)|n|d|que|hoc thi|Thờ cụ Đồ Chiểu ở Ba Tri
Chùa Ông Cần Thơ|Cần Thơ|n|d|song|buon loc|Quảng Triệu hội quán ở bến Ninh Kiều
Thiền viện Trúc Lâm Phương Nam|Cần Thơ|n|c|que|an tinhtam|Thiền viện lớn miền Tây
Chùa Dơi|Cần Thơ (Sóc Trăng cũ)|n|c|que|an|Chùa Khmer Mahatup, nhiều dơi quạ
Chùa Đất Sét|Cần Thơ (Sóc Trăng cũ)|n|c|pho|an|Tượng, tháp bằng đất sét và đôi nến rất lớn
Chùa Som Rong|Cần Thơ (Sóc Trăng cũ)|n|c|que|an tinhtam|Có tượng Phật nằm lớn
Miếu Bà Thiên Hậu Cà Mau|Cà Mau|n|d|pho|buon an|Miếu người Hoa giữa thành phố
Quán Âm Phật Đài, Mẹ Nam Hải|Cà Mau (Bạc Liêu cũ)|n|c|bien|xe an loc|Tượng Phật Bà nhìn ra biển
Chùa Xiêm Cán|Cà Mau (Bạc Liêu cũ)|n|c|que|an|Chùa Khmer đẹp ở Bạc Liêu
Đền thờ Vua Hùng Cần Thơ|Cần Thơ|n|d|pho|an gia|Nơi người miền Tây giỗ Tổ`.split('\n').map((x,i)=>{const [ten,tinh,mien,loai,canh,cau,noi]=x.split('|');return {id:'c'+i,ten,tinh,mien,loai,canh,cau:cau.split(' '),noi}});
/* nơi có cảnh dựng riêng theo dáng ngoài đời */
ND_CHUA.NOITIENG={'Chùa Hương':'chuahuong','Chùa Trấn Quốc':'tranquoc','Chùa Một Cột':'motcot','Đền Ngọc Sơn':'ngocson','Văn Miếu Quốc Tử Giám':'vanmieu','Chùa Yên Tử':'yentu','Chùa Keo Thái Bình':'keo','Chùa Tam Chúc':'tamchuc','Chùa Bái Đính':'baidinh','Đền Hùng':'hung','Chùa Kim Sơn Bảo Thắng, Fansipan':'phatlon','Chùa Phật Tích':'phatlon','Chùa Thiên Mụ':'thienmu','Chùa Linh Ứng Sơn Trà':'linhung','Chùa Minh Đức':'quanam','Chùa Cầu':'chuacau','Chùa Ông Hội An':'hoiquan','Chùa Ông Núi, Linh Phong':'phatlon','Tháp Bà Ponagar':'ponagar','Chùa Long Sơn':'phatlon','Chùa Ngọc Hoàng':'ngochoang','Chùa Vĩnh Nghiêm':'vinhnghiem','Chùa Bà Thiên Hậu Chợ Lớn':'hoiquan','Chùa Ông Chợ Lớn':'hoiquan','Chùa Bửu Long':'buulong','Chùa Bà Bình Dương':'hoiquan','Núi Bà Đen':'nuiba','Chùa Ông Biên Hòa':'hoiquan','Chùa Kiến An Cung':'hoiquan','Miếu Bà Chúa Xứ núi Sam':'nuisam','Chùa Âng':'khmer','Chùa Hang Trà Vinh':'khmer','Chùa Ông Cần Thơ':'hoiquan','Chùa Dơi':'khmer','Chùa Som Rong':'khmer','Miếu Bà Thiên Hậu Cà Mau':'hoiquan','Quán Âm Phật Đài, Mẹ Nam Hải':'quanam','Chùa Xiêm Cán':'khmer'};
if(typeof module!=='undefined')module.exports=ND_CHUA;
