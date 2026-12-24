'use strict';
/* Cung hoàng đạo phương Tây. Lời viết mới. Mỗi cung: tên, ký hiệu, nguyên tố, sao chủ, nhịp; các đoạn luận */
const ND_HD={
nto:{Lửa:'Nguyên tố Lửa: sống bằng nhiệt tình, thích hành động, truyền được hứng khởi cho người khác.',Đất:'Nguyên tố Đất: thực tế, bền bỉ, tin vào thứ cầm nắm được và kết quả thật.',Khí:'Nguyên tố Khí: sống bằng ý nghĩ và trò chuyện, cần tự do và người hiểu mình.',Nước:'Nguyên tố Nước: sống bằng cảm xúc và trực giác, thấu hiểu người khác rất nhanh.'},
nhip:{'mở đầu':'Thuộc nhóm cung mở đầu, giỏi khởi xướng.','giữ vững':'Thuộc nhóm cung giữ vững, đã theo việc gì là theo tới cùng.','linh hoạt':'Thuộc nhóm cung linh hoạt, dễ thích nghi với chỗ mới.'},
cung:[
{ten:'Bạch Dương',kh:'♈',nt:'Lửa',sao:'Hỏa tinh',nh:'mở đầu',
 tinh:'Bạch Dương là cung đầu tiên của vòng hoàng đạo, mang sức bật của mùa xuân. Người cung này thẳng thắn, can đảm, nghĩ là làm. Họ thích được đi trước, thích thử thách và không ngại bắt đầu lại. Ở gần họ dễ thấy có năng lượng.',
 manh:'Dám quyết, nhanh nhẹn, trung thực, không để bụng lâu. Lúc mọi người còn chần chừ thì họ đã bước.',yeu:'Nóng, vội, dễ chán giữa chừng. Hay quên hỏi ý người khác trước khi hành động.',
 cv:'Hợp việc cần tốc độ và sáng kiến: kinh doanh, bán hàng, thể thao, tự làm chủ, quản lý dự án. Nên đi cùng một người kỹ tính để lo phần cuối. Muốn tiến xa thì tập hoàn thành thay vì chỉ khởi đầu.',
 tt:'Kiếm nhanh, tiêu cũng nhanh. Đặt lệnh để dành ngay khi nhận tiền, và chờ một ngày trước mọi món mua lớn.',
 tc:'Yêu là nói, thích là tới. Cần người có cá tính và cũng thẳng thắn. Điều nên tập là lắng nghe hết câu, vì người kia cần được hiểu hơn là được giải quyết giúp.',
 sk:'Năng lượng cao nên cần vận động để xả. Để ý vùng đầu, giấc ngủ và chuyện va chạm khi chơi thể thao.',nen:['Đếm tới mười trước khi trả lời lúc giận','Làm xong một việc rồi mới mở việc mới'],tranh:['Quyết khi đang nóng','Coi thử thách nào cũng phải thắng'],
 gd:'Từ nay về sau, bài học lớn là kiên nhẫn. Càng biết chờ đúng lúc, sức bật của cung này càng thành kết quả lâu dài.'},
{ten:'Kim Ngưu',kh:'♉',nt:'Đất',sao:'Kim tinh',nh:'giữ vững',
 tinh:'Kim Ngưu yêu sự ổn định, cái đẹp và những niềm vui thật như món ngon, căn nhà ấm. Họ chậm mà chắc, đã hứa là giữ. Người khác thường tìm đến họ khi cần một chỗ dựa yên ổn.',
 manh:'Bền bỉ, đáng tin, có gu, giỏi giữ gìn. Áp lực đến họ vẫn đi đều.',yeu:'Cố chấp, ngại thay đổi, đôi khi giữ chặt quá cả đồ vật lẫn con người.',
 cv:'Hợp tài chính, ẩm thực, thiết kế, nông nghiệp, bất động sản, việc cần kỹ và lâu dài. Làm một nghề nhiều năm sẽ thành người khó thay. Nên chủ động học công cụ mới để khỏi bị bỏ lại.',
 tt:'Có khiếu tích lũy. Hợp tài sản giữ lâu. Điểm cần canh là chi cho sự thoải mái, từng chút một mà thành lớn.',
 tc:'Yêu chậm, sâu và chung thủy. Thể hiện bằng chăm sóc hơn là lời hoa mỹ. Đừng coi người kia là của riêng, cho nhau khoảng thở thì tình bền hơn.',
 sk:'Để ý cổ, họng, cân nặng và chuyện ít vận động. Đi bộ sau bữa ăn rất hợp.',nen:['Mỗi tháng thử một điều mới nhỏ','Nói ra điều khó chịu sớm'],tranh:['Giữ ý chỉ vì đã trót nói','Ăn uống để giải buồn'],
 gd:'Từ nay về sau, sự vững vàng là vốn quý. Chỉ cần mở cửa cho thay đổi vừa sức, cuộc sống sẽ vừa chắc vừa rộng hơn.'},
{ten:'Song Tử',kh:'♊',nt:'Khí',sao:'Thủy tinh',nh:'linh hoạt',
 tinh:'Song Tử tò mò, nói chuyện có duyên, bắt nhịp nhanh với người mới và việc mới. Trong họ như có hai người: một người muốn biết mọi thứ, một người mau chán. Ở cạnh họ ít khi buồn.',
 manh:'Nhanh trí, linh hoạt, học nhanh, kết nối giỏi.',yeu:'Thiếu tập trung, đổi ý, dễ nói trước khi nghĩ xong.',
 cv:'Hợp truyền thông, viết, dạy, tiếp thị, công nghệ, việc phải gặp nhiều người. Làm hai việc bổ sung nhau lại tốt hơn một việc đơn điệu. Dùng lịch và danh sách để giữ lời hẹn.',
 tt:'Có nhiều ý kiếm tiền. Nên chọn một nguồn chính rồi mới thêm nguồn phụ. Kiểm tra các khoản đăng ký nhỏ tự trừ tiền.',
 tc:'Cần người nói chuyện hợp. Im lặng lâu làm họ xa dần. Điều nên tập là ở lại với cảm xúc khó, đừng lảng sang chuyện vui.',
 sk:'Đầu óc chạy liên tục nên dễ mất ngủ. Để ý vai, tay, hô hấp. Tắt màn hình một giờ trước khi ngủ.',nen:['Chọn ba việc chính mỗi ngày','Giữ kín điều người khác tin mình mà kể'],tranh:['Hứa rồi quên','Lan truyền tin chưa chắc'],
 gd:'Từ nay về sau, chiều sâu sẽ đem lại nhiều hơn chiều rộng. Giỏi hẳn một thứ, cái duyên sẵn có sẽ nâng nó lên.'},
{ten:'Cự Giải',kh:'♋',nt:'Nước',sao:'Mặt Trăng',nh:'mở đầu',
 tinh:'Cự Giải sống bằng tình cảm và gia đình. Bên ngoài có vẻ dè dặt, bên trong rất ấm và nhớ lâu. Họ biết ai đang buồn trước cả khi người đó nói ra.',
 manh:'Tận tâm, trực giác tốt, che chở người thân, trí nhớ tốt.',yeu:'Dễ tủi thân, giữ trong lòng, tâm trạng lên xuống theo người khác.',
 cv:'Hợp chăm sóc, giáo dục, ẩm thực, nhân sự, nhà đất, việc cần sự tin cậy. Làm tốt nhất ở nơi như một gia đình. Nên học cách nhận góp ý mà không coi là bị chê.',
 tt:'Biết lo xa, hay để dành cho nhà. Đừng để cảm giác thương mà cho vay quá sức.',
 tc:'Yêu là muốn chăm và muốn được an tâm. Nói thẳng điều mình cần sẽ tốt hơn chờ người kia đoán. Có được sự yên lòng, họ là người bạn đời rất ấm.',
 sk:'Lo nghĩ dễ dồn xuống dạ dày. Ăn đúng bữa, ngủ đủ, có người tâm sự.',nen:['Nói ra điều mình cần','Dành thời gian cho riêng mình'],tranh:['Dỗi trong im lặng','Ôm nỗi buồn của người khác'],
 gd:'Từ nay về sau, biết đặt giới hạn cho lòng tốt là điều quan trọng nhất. Chăm mình đủ thì mới chăm được người lâu.'},
{ten:'Sư Tử',kh:'♌',nt:'Lửa',sao:'Mặt Trời',nh:'giữ vững',
 tinh:'Sư Tử ấm áp, tự tin, hào phóng và có sức hút. Họ muốn được nhìn thấy, và khi được tin thì làm hết mình. Có họ, cuộc vui sáng hơn.',
 manh:'Lãnh đạo, sáng tạo, trung thành, rộng lượng.',yeu:'Tự ái cao, thích được khen, khó nhận mình sai.',
 cv:'Hợp đứng đầu nhóm, sân khấu, giảng dạy, thương hiệu, sự kiện, kinh doanh. Chia ánh đèn cho người khác thì ê kíp theo lâu. Nên hỏi góp ý từ một người dám nói thật.',
 tt:'Kiếm được, tiêu đẹp. Đặt ngân sách cho phần thể hiện, phần còn lại cho vào quỹ dài hạn.',
 tc:'Yêu nồng nhiệt, chung tình, thích sự bất ngờ. Cần được trân trọng mỗi ngày. Nhớ rằng người kia cũng cần được khen.',
 sk:'Để ý tim, lưng và chuyện làm quá sức. Ngủ đủ là cách giữ phong độ.',nen:['Khen người khác cụ thể','Nhận sai nhanh và nhẹ'],tranh:['Tiêu để gây ấn tượng','Giận vì không được chú ý'],
 gd:'Từ nay về sau, dẫn dắt bằng sự ấm áp sẽ đưa cung này đi xa hơn dẫn dắt bằng uy thế.'},
{ten:'Xử Nữ',kh:'♍',nt:'Đất',sao:'Thủy tinh',nh:'linh hoạt',
 tinh:'Xử Nữ kỹ lưỡng, chăm chỉ, thích mọi thứ rõ ràng và có ích. Họ thấy lỗi nhỏ mà người khác bỏ qua. Sự quan tâm của họ thường nằm trong việc làm lặng lẽ.',
 manh:'Phân tích tốt, trách nhiệm, khiêm tốn, giúp người thật lòng.',yeu:'Cầu toàn, hay lo, dễ chê mình và chê người.',
 cv:'Hợp phân tích, y tế, kế toán, biên tập, kiểm định, tổ chức. Là người giữ chất lượng cho cả nhóm. Nên đặt mức đủ tốt để việc còn được hoàn thành.',
 tt:'Quản lý chi tiêu giỏi. Đôi khi cẩn thận quá mà lỡ dịp, thử dành một phần nhỏ cho cơ hội mới.',
 tc:'Yêu bằng sự chu đáo. Bớt sửa người kia, thêm lời động viên. Họ cần một người kiên nhẫn và gọn gàng trong cách sống.',
 sk:'Tiêu hóa và căng thẳng là hai chỗ cần để ý. Ăn đơn giản, thở chậm, đừng tự tra bệnh trên mạng.',nen:['Dừng ở mức đủ tốt','Khen mình một điều mỗi tối'],tranh:['Soi lỗi khi người khác đang mệt','Làm thay việc của mọi người'],
 gd:'Từ nay về sau, học cách thả lỏng sẽ mở thêm nhiều cửa. Sự chính xác vẫn ở đó, chỉ là lòng nhẹ hơn.'},
{ten:'Thiên Bình',kh:'♎',nt:'Khí',sao:'Kim tinh',nh:'mở đầu',
 tinh:'Thiên Bình yêu cái đẹp, sự công bằng và hòa khí. Họ khéo cư xử, biết nhìn từ hai phía, nên hay được nhờ đứng giữa.',
 manh:'Ngoại giao, tinh tế, công tâm, có gu thẩm mỹ.',yeu:'Do dự, sợ mất lòng, hay để người khác quyết thay.',
 cv:'Hợp luật, thiết kế, đối ngoại, tư vấn, thời trang, nhân sự. Làm cùng một người quyết đoán sẽ rất hợp. Đặt hạn cho mỗi quyết định để khỏi cân nhắc mãi.',
 tt:'Thích đồ đẹp nên dễ chi quá. Mua ít mà tốt, và so sánh trong một thời hạn rõ ràng.',
 tc:'Cần sự hài hòa và lãng mạn. Đừng nén chuyện không vui chỉ để giữ yên. Nói sớm, nói nhẹ thì hòa khí mới thật.',
 sk:'Để ý thận, lưng dưới, uống đủ nước. Mất cân bằng giữa làm và nghỉ là thấy mệt ngay.',nen:['Đặt hạn chót cho quyết định','Nói không một cách lịch sự'],tranh:['Chiều lòng tất cả','Né cuộc nói chuyện khó'],
 gd:'Từ nay về sau, mỗi lần dám chọn là một lần lớn lên. Người thật lòng vẫn ở lại khi mình nói ra ý mình.'},
{ten:'Bọ Cạp',kh:'♏',nt:'Nước',sao:'Hỏa tinh và Diêm Vương tinh',nh:'giữ vững',
 tinh:'Bọ Cạp sâu sắc, mạnh về ý chí và nhìn thấu người. Họ ít nói về mình, nhưng đã tin ai là tin hết lòng. Bên ngoài lặng, bên trong là cả dòng nước mạnh.',
 manh:'Kiên cường, tập trung, trung thành, giữ kín được chuyện.',yeu:'Đa nghi, ghen, khó tha thứ, thích kiểm soát.',
 cv:'Hợp nghiên cứu, tài chính, tâm lý, điều tra, y khoa, chiến lược. Gặp khủng hoảng lại càng sáng suốt. Nên chia sẻ thông tin với đồng đội để được tin lại.',
 tt:'Nhìn ra giá trị ẩn, chịu được chờ đợi. Tránh dồn hết vào một chỗ chỉ vì quá tin mình.',
 tc:'Yêu sâu và muốn trọn vẹn. Sự tin tưởng là tất cả. Hỏi thẳng thay vì thử lòng, tình cảm sẽ nhẹ và bền hơn.',
 sk:'Dồn nén lâu gây mệt. Cần chỗ xả như bơi, chạy, viết. Khám định kỳ đầy đủ.',nen:['Hỏi thẳng khi nghi ngờ','Tập buông một chuyện nhỏ'],tranh:['Thử lòng người thân','Trả đũa'],
 gd:'Từ nay về sau, sức mạnh nằm ở chỗ dám mở lòng. Buông được điều nặng, cung này đổi mới rất nhanh.'},
{ten:'Nhân Mã',kh:'♐',nt:'Lửa',sao:'Mộc tinh',nh:'linh hoạt',
 tinh:'Nhân Mã yêu tự do, thích đi, thích học và luôn tin ngày mai tốt hơn. Họ thật thà, vui tính, nói ra điều mình nghĩ.',
 manh:'Lạc quan, rộng mở, ham học, truyền cảm hứng.',yeu:'Thiếu kiên nhẫn, hứa lớn, nói thẳng quá làm người khác đau.',
 cv:'Hợp du lịch, giáo dục, xuất bản, ngoại thương, thể thao, việc được đi. Tầm nhìn rộng cần có người lo chi tiết. Chia mục tiêu lớn thành từng tháng.',
 tt:'Hay gặp may nhưng cũng hay chủ quan. Có quỹ dự phòng rồi hãy phiêu lưu.',
 tc:'Cần một người bạn đồng hành hơn là người giữ. Cam kết không làm mất tự do, nếu hai người cùng đi một hướng.',
 sk:'Để ý hông, đùi, gan và cân nặng. Vận động ngoài trời là hợp nhất.',nen:['Chọn lời khi nói thật','Hoàn thành khóa học đang dở'],tranh:['Hứa quá sức','Bỏ đi khi gặp khó'],
 gd:'Từ nay về sau, đi xa vẫn tốt, nhưng có một nơi để về sẽ làm chuyến đi có nghĩa hơn.'},
{ten:'Ma Kết',kh:'♑',nt:'Đất',sao:'Thổ tinh',nh:'mở đầu',
 tinh:'Ma Kết chín chắn, có kỷ luật, đặt mục tiêu xa và leo từng bậc. Họ ít than, ít khoe, để kết quả nói. Càng có tuổi càng thoải mái và hài hước.',
 manh:'Trách nhiệm, bền chí, thực tế, biết tổ chức.',yeu:'Cứng, lo xa, làm việc quá nhiều, khó nhờ người khác.',
 cv:'Hợp quản lý, tài chính, kỹ thuật, xây dựng, hành chính, tự gây dựng cơ nghiệp. Lên chậm mà vững. Nên học cách giao việc, vì một mình không leo hết núi.',
 tt:'Giỏi kế hoạch dài hạn. Nhớ dành một khoản cho niềm vui, tiền cũng cần được sống.',
 tc:'Tình cảm kín mà thật. Họ chứng minh bằng sự có mặt lâu dài. Nói lời thương nhiều hơn một chút, người kia sẽ yên tâm hơn nhiều.',
 sk:'Để ý xương khớp, đầu gối, răng và chuyện thiếu nghỉ. Đặt lịch nghỉ như lịch họp.',nen:['Nghỉ thật một ngày mỗi tuần','Nhờ giúp khi cần'],tranh:['Đo giá trị mình bằng công việc','Giữ mọi lo lắng một mình'],
 gd:'Từ nay về sau, thành quả sẽ đến với người đi đều. Đừng quên mời người mình thương cùng ngắm cảnh trên đường.'},
{ten:'Bảo Bình',kh:'♒',nt:'Khí',sao:'Thổ tinh và Thiên Vương tinh',nh:'giữ vững',
 tinh:'Bảo Bình độc lập, khác lạ, nghĩ trước thời đại và quan tâm tới điều chung. Họ thân thiện với mọi người nhưng cần khoảng trời riêng.',
 manh:'Sáng tạo, khách quan, nhân ái, dám khác biệt.',yeu:'Xa cách về cảm xúc, bướng trong ý tưởng, khó đoán.',
 cv:'Hợp công nghệ, khoa học, cộng đồng, thiết kế, khởi nghiệp, việc cần ý mới. Làm tốt nhất khi được tự chọn cách làm. Kiên nhẫn giải thích ý mình bằng ví dụ dễ hiểu.',
 tt:'Không quá coi trọng tiền nên dễ lơ là. Đặt mọi thứ tự động: trả hóa đơn, để dành, đầu tư nhỏ đều.',
 tc:'Bắt đầu từ tình bạn là hợp nhất. Cần người tôn trọng tự do. Nói ra cảm xúc dù thấy vụng, người kia sẽ hiểu hơn mình tưởng.',
 sk:'Để ý tuần hoàn, cổ chân, giấc ngủ thất thường. Giữ giờ giấc cố định.',nen:['Nói cảm xúc bằng câu ngắn','Giữ một nếp sinh hoạt đều'],tranh:['Phản đối chỉ để khác','Biến mất khi buồn'],
 gd:'Từ nay về sau, ý tưởng hay cần người cùng làm. Gần người hơn một chút, điều mình tin sẽ thành thật.'},
{ten:'Song Ngư',kh:'♓',nt:'Nước',sao:'Mộc tinh và Hải Vương tinh',nh:'linh hoạt',
 tinh:'Song Ngư mơ mộng, nhân hậu, nhạy cảm và giàu tưởng tượng. Họ cảm được nỗi lòng người khác như của mình. Thế giới bên trong của họ rất rộng.',
 manh:'Thấu cảm, sáng tạo, bao dung, trực giác mạnh.',yeu:'Dễ trốn tránh, cả tin, thiếu ranh giới, hay để người khác dẫn.',
 cv:'Hợp nghệ thuật, âm nhạc, chăm sóc, tâm lý, công việc thiện nguyện, thiết kế. Cần khung giờ rõ để ý tưởng thành sản phẩm. Có người quản lý giúp phần giấy tờ là tốt nhất.',
 tt:'Hay cho đi, dễ quên khoản của mình. Để một người tin cậy cùng xem sổ, tránh các lời mời đầu tư nghe quá đẹp.',
 tc:'Yêu bằng cả tâm hồn. Đừng lý tưởng hóa, hãy nhìn người ta qua việc họ làm. Người biết trân trọng sự dịu dàng sẽ được yêu rất sâu.',
 sk:'Để ý bàn chân, miễn dịch, giấc ngủ. Tránh dùng rượu để quên buồn. Nước, âm nhạc và thiên nhiên giúp hồi lại nhanh.',nen:['Đặt giới hạn rõ ràng','Biến giấc mơ thành một việc nhỏ mỗi ngày'],tranh:['Cứu người đến quên mình','Lảng tránh chuyện tiền nong'],
 gd:'Từ nay về sau, giấc mơ có khung giờ sẽ thành hiện thực. Dịu dàng và vững vàng có thể đi cùng nhau.'}],
/* Mặt Trăng đi qua nhà thứ mấy tính từ cung của mình: tên, tổng quan, công việc, tiền, tình cảm, sức khỏe, nên, tránh */
nha:[
['Mặt Trăng ở ngay cung của mình','Cảm xúc và sức hút đều mạnh. Đây là lúc bắt đầu điều mới, chăm dáng vẻ, nói ra điều mình muốn. Người khác dễ để ý tới mình.','Chủ động đề xuất, đừng đợi ai gọi. Ý của mình đang có sức nặng.','Dễ mua đồ cho bản thân. Chọn một thứ thật cần.','Mình cần được quan tâm hơn bình thường. Nói ra thay vì chờ đoán.','Cơ thể phản ứng rõ với cảm xúc. Ăn nhẹ, ngủ đủ.','Bắt đầu một điều mới','Phản ứng vội'],
['Mặt Trăng ở nhà tiền bạc','Trọng tâm là tiền và cảm giác an toàn. Hợp kiểm tra tài khoản, sắp lại đồ đạc, nghĩ xem mình thật sự quý điều gì.','Hợp việc cần chắc tay, làm từ từ. Bàn chuyện lương, phí cũng được.','Ghi lại thu chi, trả khoản đến hạn. Mua đồ dùng lâu thì hợp.','Thể hiện bằng món nhỏ có ích hoặc bữa ăn ngon.','Dễ ăn nhiều hơn cần. Uống đủ nước.','Xem lại chi tiêu','Mua để tự an ủi'],
['Mặt Trăng ở nhà giao tiếp','Tin nhắn, cuộc gọi, chuyến đi ngắn nhiều lên. Đầu óc nhanh, hợp học, viết, hỏi, làm thủ tục.','Gửi thư, đăng bài, họp ngắn đều thuận. Đọc lại trước khi gửi.','Có thể biết thêm một mối hay nhờ trò chuyện.','Nói chuyện là cách gần nhau. Rủ đi dạo một vòng.','Đầu óc dễ quá tải. Nghỉ mắt, giãn vai.','Gọi cho anh chị em, bạn cũ','Bàn tán chuyện người khác'],
['Mặt Trăng ở nhà gia đình','Lòng hướng về nhà. Hợp nấu ăn, dọn dẹp, nói chuyện với cha mẹ. Cần yên tĩnh hơn là đông vui.','Làm việc tại nhà hoặc ở chỗ quen sẽ hiệu quả hơn.','Chi cho nhà cửa hợp lý. Bàn chung trước khi mua thứ lớn.','Ấm và kín. Ở nhà cùng nhau là đủ vui.','Dễ mệt nhẹ, cần ngủ sớm.','Về nhà sớm, dọn một góc','Nhận thêm hẹn'],
['Mặt Trăng ở nhà niềm vui','Vui, sáng tạo, thích chơi. Hợp làm nghệ thuật, chơi với trẻ nhỏ, hẹn hò, thể thao nhẹ.','Ý tưởng mới tới dễ. Trình bày bằng hình ảnh sẽ được thích.','Dễ chi cho vui chơi. Đừng thử vận may bằng tiền.','Lãng mạn, dễ rung động. Rủ người mình thích đi đâu đó.','Tinh thần tốt. Chơi một môn mình thích.','Làm điều mình thích một tiếng','Cờ bạc, khoe khoang'],
['Mặt Trăng ở nhà công việc hằng ngày','Hợp dọn việc tồn, sắp lịch, chăm sức khỏe. Không rực rỡ nhưng rất có ích.','Làm dứt các việc nhỏ. Quy trình gọn lại thì cả tuần nhẹ.','Xem lại các khoản đều đặn, cắt bớt thứ thừa.','Giúp nhau việc cụ thể hơn là nói lời hay.','Ngày tốt để đặt lịch khám, chỉnh bữa ăn, tập nhẹ.','Dọn bàn, lên lịch tuần','Bới lỗi nhỏ của người khác'],
['Mặt Trăng ở nhà đối tác','Chuyện hai người lên hàng đầu: vợ chồng, người yêu, người làm chung. Hợp lắng nghe, thỏa thuận, làm hòa.','Làm cùng người khác tốt hơn làm một mình. Hợp thương lượng.','Tiền chung nên bàn trong ngày, giọng nhẹ nhàng.','Dành trọn một khoảng thời gian cho người kia. Người một mình dễ có cuộc gặp hay.','Mệt vì chiều người khác. Giữ sức cho mình.','Hỏi: mình có thể làm gì cho bạn','Hơn thua đúng sai'],
['Mặt Trăng ở nhà chiều sâu','Cảm xúc sâu, dễ nghĩ tới chuyện riêng tư, nợ nần, điều chưa nói. Hợp buông bớt, dọn bỏ, nói thật với người mình tin.','Hợp nghiên cứu, kiểm tra kỹ, làm việc kín. Chưa hợp ra mắt ồn ào.','Xem lại nợ, bảo hiểm, giấy tờ chung. Không ký vội.','Gần nhau hơn nếu dám nói thật. Tránh ghen và dò xét.','Dễ căng thẳng. Tắm nước ấm, thở sâu, ngủ sớm.','Bỏ một thứ không còn cần','Vay mượn, thử lòng nhau'],
['Mặt Trăng ở nhà đi xa và học hỏi','Lòng muốn đi, muốn học, muốn nhìn rộng ra. Hợp đọc sách, học khóa mới, lên kế hoạch chuyến đi, gặp người ở nơi khác.','Nhìn bức tranh lớn, nói về mục tiêu dài. Việc với người ở xa thuận.','Chi cho học hành là đáng. So giá vé, giá khóa học.','Cùng mơ về một chuyến đi. Người ở xa có thể nhắn tin.','Ra ngoài trời giúp tinh thần lên nhanh.','Học hoặc đọc 30 phút','Hứa xa quá sức'],
['Mặt Trăng ở nhà sự nghiệp','Mình dễ được nhìn thấy trong công việc. Hợp làm việc quan trọng, gặp cấp trên, giữ hình ảnh chỉn chu.','Ngày hợp trình bày kết quả, nhận trách nhiệm. Đến sớm mười phút.','Tiền đi theo uy tín. Đừng tranh lợi nhỏ.','Bận nên dễ lạnh nhạt. Báo trước cho người thân một câu.','Căng vì trách nhiệm. Đứng dậy sau mỗi tiếng.','Làm việc quan trọng nhất trước','Trút áp lực về nhà'],
['Mặt Trăng ở nhà bạn bè','Vui vì có bạn, có nhóm. Hợp gặp gỡ, tham gia hoạt động chung, nói về ước mơ.','Việc nhóm thuận. Có người giới thiệu cơ hội.','Có mối tốt nhờ quen biết. Đi chơi thì chia tiền rõ ràng.','Tình bạn có thể ấm lên thành hơn. Có đôi thì đi cùng bạn bè.','Tinh thần tốt, nhưng đừng về quá khuya.','Nhắn cho một người bạn quý','Theo số đông mà bỏ ý mình'],
['Mặt Trăng ở nhà nghỉ ngơi','Cần yên, cần ngủ, cần ở một mình. Trực giác mạnh, sức làm yếu hơn. Hợp khép việc cũ, chuẩn bị cho vòng mới.','Làm việc hậu trường, đừng bắt đầu việc lớn.','Dễ hao vì lơ đãng. Kiểm tra ví, khóa, hóa đơn.','Dịu dàng và im lặng. Nói trước là mình cần nghỉ.','Cơ thể đòi nghỉ thật. Ngủ sớm hơn một tiếng.','Thiền, viết, ngủ sớm','Ép mình phải vui']],
/* Pha trăng */
pha:['Trăng non: hợp gieo ý định mới, viết ra điều mình muốn trong tháng này.','Trăng lưỡi liềm đầu tháng: hợp bắt tay làm bước đầu, còn nhỏ cũng được.','Trăng thượng huyền: gặp cản trở nhỏ, chỉnh cách làm rồi đi tiếp.','Trăng gần tròn: hợp hoàn thiện, rà lại chi tiết.','Trăng tròn: cảm xúc cao, việc lộ kết quả. Hợp kết thúc và cảm ơn.','Trăng khuyết dần: hợp chia sẻ, dạy lại, thu dọn.','Trăng hạ huyền: hợp bỏ bớt, trả nợ, dứt điểm.','Trăng tàn: hợp nghỉ ngơi, khép lại, chờ vòng mới.'],
/* Ngày trong tuần theo hành tinh, từ Chủ Nhật */
thu:['Chủ Nhật là ngày của Mặt Trời: hợp nghỉ, vui chơi, làm điều khiến mình thấy sáng lên.','Thứ Hai là ngày của Mặt Trăng: hợp khởi động nhẹ, chăm nhà cửa và cảm xúc.','Thứ Ba là ngày của Hỏa tinh: hợp việc cần sức và quyết đoán, tránh nóng nảy.','Thứ Tư là ngày của Thủy tinh: hợp họp, viết, học, đi lại.','Thứ Năm là ngày của Mộc tinh: hợp mở rộng, xin giúp đỡ, tính chuyện lớn.','Thứ Sáu là ngày của Kim tinh: hợp gặp gỡ, làm đẹp, tình cảm.','Thứ Bảy là ngày của Thổ tinh: hợp dọn việc tồn, sắp xếp, nghỉ có kế hoạch.'],
/* Mặt Trăng và nguyên tố của mình */
hop:{cung:'Mặt Trăng đi qua cung cùng nguyên tố với mình nên mọi thứ khá trôi chảy.',ban:'Mặt Trăng đi qua cung có nguyên tố bạn với mình, dễ được người khác hỗ trợ.',khac:'Mặt Trăng đi qua cung khác nguyên tố nên có chút lệch nhịp. Chậm lại, đừng ép.'},
/* Mộc tinh (mở rộng) và Thổ tinh (bài học) đi qua nhà thứ mấy */
moc:['Mộc tinh ở chính cung của mình: thêm tự tin, thêm cơ hội, hợp bắt đầu chặng mới và chăm hình ảnh. Tránh nhận quá nhiều.','Mộc tinh ở nhà tiền bạc: dễ thêm thu nhập, hợp bàn lương, xây quỹ. Tránh tiêu theo đà.','Mộc tinh ở nhà giao tiếp: hợp học thêm, viết, mở quan hệ, đi gần. Chọn lọc để khỏi loãng.','Mộc tinh ở nhà gia đình: hợp chuyện nhà cửa, đón người, làm ấm lại quan hệ trong nhà.','Mộc tinh ở nhà niềm vui: hợp tình yêu, con cái, sáng tạo. Tránh đánh cược.','Mộc tinh ở nhà công việc hằng ngày: việc nhiều và tốt lên, hợp xây thói quen khỏe. Tránh ôm quá.','Mộc tinh ở nhà đối tác: hợp kết hôn, hợp tác, ký kết. Chọn người cùng hướng.','Mộc tinh ở nhà tài chính chung: hợp trả nợ, tính bảo hiểm, thay đổi bên trong. Đọc kỹ giấy tờ.','Mộc tinh ở nhà đi xa: hợp du học, đi xa, học lên, mở tầm nhìn.','Mộc tinh ở nhà sự nghiệp: dễ lên vị trí, được biết tới. Đây là lúc nên nhận việc lớn.','Mộc tinh ở nhà bạn bè: có nhóm tốt, ước mơ có người ủng hộ. Hợp làm cộng đồng.','Mộc tinh ở nhà nghỉ ngơi: lớn lên từ bên trong, hợp nghỉ, học, chuẩn bị cho vòng mới.'],
tho:['Thổ tinh ở chính cung của mình: chặng rèn mình. Việc nặng hơn nhưng nền chắc hơn. Giữ sức khỏe và kỷ luật.','Thổ tinh ở nhà tiền bạc: học quản tiền thật chặt. Chi gọn, trả nợ, chọn việc bền.','Thổ tinh ở nhà giao tiếp: học nói kỹ, học có hệ thống. Giữ lời hứa nhỏ.','Thổ tinh ở nhà gia đình: trách nhiệm với nhà cửa, cha mẹ nhiều hơn. Sửa nền trước khi xây thêm.','Thổ tinh ở nhà niềm vui: nghiêm túc hơn với tình yêu, con cái, đam mê. Kiên nhẫn sẽ có thành quả.','Thổ tinh ở nhà công việc hằng ngày: chỉnh lại nếp làm, nếp ăn ngủ. Khám sức khỏe đều.','Thổ tinh ở nhà đối tác: thử độ bền của quan hệ. Rõ cam kết thì càng vững.','Thổ tinh ở nhà tài chính chung: cẩn thận vay mượn, làm chung. Dọn dần khoản cũ.','Thổ tinh ở nhà đi xa: học bài bản, đi có mục đích. Bằng cấp, giấy tờ cần kiên trì.','Thổ tinh ở nhà sự nghiệp: trách nhiệm lớn, thành quả đến với người làm thật. Đừng đi tắt.','Thổ tinh ở nhà bạn bè: bớt bạn xã giao, giữ bạn thật. Nhìn lại mục tiêu dài.','Thổ tinh ở nhà nghỉ ngơi: khép dần chặng cũ, học ở một mình, dọn bớt gánh nặng trong lòng.']
};
const HOANGDAO=(()=>{const L=typeof LICH!=='undefined'?LICH:require('./lich.js'),B=typeof BANG_HD!=='undefined'?BANG_HD:require('./bang-hd.js'),r=Math.PI/180,m=x=>((x%360)+360)%360;
 // thời điểm: ngày Julius (số ngày j lúc 0h UTC = j-0.5), giờ địa phương Việt Nam
 const T=(j,h)=>(j-.5+(h-(j<L.jd(1,1,1968)?8:7))/24-2451545)/36525;
 const troi=(j,h=12)=>{const t=T(j,h),M=357.52911+35999.05029*t,l=280.46646+36000.76983*t+(1.914602-.004817*t)*Math.sin(M*r)+.019993*Math.sin(2*M*r)+.00029*Math.sin(3*M*r)-.00569-.00478*Math.sin((125.04-1934.136*t)*r);return m(l)};
 const trang=(j,h=12)=>{const t=T(j,h),l=218.3164477+481267.88123421*t,D=297.8501921+445267.1114034*t,M=357.5291092+35999.0502909*t,N=134.9633964+477198.8675055*t,F=93.272095+483202.0175233*t,s=x=>Math.sin(x*r);
  return m(l+6.288774*s(N)+1.274027*s(2*D-N)+.658314*s(2*D)+.213618*s(2*N)-.185116*s(M)-.114332*s(2*F)+.058793*s(2*D-2*N)+.057066*s(2*D-M-N)+.053322*s(2*D+N)+.045758*s(2*D-M)-.040923*s(M-N)-.03472*s(D)-.030383*s(M+N)+.015327*s(2*D-2*F)-.012528*s(N+2*F)+.01098*s(N-2*F))};
 const cung=x=>Math.floor(x/30);
 /* Cung Mặt Trời lúc sinh; hai: ngày giao cung mà không rõ giờ */
 function cua(p){const j=L.jd(p.d,p.m,p.y),g=p.gio,h=!g?null:g.includes(':')?+g.split(':')[0]+ +g.split(':')[1]/60:g==='k0a'?.5:g==='k0b'?23.5:+g.slice(1)*2,a=cung(troi(j,0)),b=cung(troi(j,24));
  if(a===b)return {c:a,hai:null};if(h===null)return {c:cung(troi(j,12)),hai:[a,b]};const kh=!g.includes(':')&&cung(troi(j,h-1))!==cung(troi(j,h+1));return {c:cung(troi(j,h)),hai:kh?[a,b]:null}}
 /* ngày bắt đầu, kết thúc của cung c trong năm y */
 const khoang=(c,y)=>{const f=k=>{let j=L.jd(20,3,y)+Math.round(k*30.44)-3;if(k>=10)j-=0;while(cung(troi(j,24))!==(k%12))j++;return j};const a=f(c),b=f(c+1)-1;return [a,b]};
 const mo=s=>{let j=0;return s.split(',').map(x=>{const [a,b]=x.split(':');j+=+a;return [j,+b]})},MOC=mo(B.moc),THO=mo(B.tho);
 /* các chặng từ ngày j trở đi: [từ, đến, nhà] */
 const chang=(b,c,j,n)=>{const q=b==='moc'?MOC:THO,r=[];for(let i=0;i<q.length&&r.length<n;i++){const den=q[i+1]?q[i+1][0]-1:L.JD_CUOI;if(den<j||(den-Math.max(j,q[i][0])<45&&q[i+1]))continue;r.push([Math.max(j,q[i][0]),den,(q[i][1]-c+12)%12])}return r};
 return {troi,trang,cung,cua,khoang,chang,pha:j=>Math.floor(m(trang(j)-troi(j)+22.5)/45)}})();
if(typeof module!=='undefined')module.exports={ND_HD,HOANGDAO};
