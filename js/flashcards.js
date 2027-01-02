// Bộ thẻ ôn tập riêng cho sinh viên, độc lập với ngân hàng câu hỏi trắc nghiệm.
// Mỗi thẻ gồm câu hỏi gợi nhớ và phần trả lời kèm giải thích ngắn.
const STUDENT_FLASHCARDS = {
  'it-overview': [
    { topic: 'Thông tin và máy tính', front: 'Dữ liệu khác thông tin ở điểm nào?', back: 'Dữ liệu là các sự kiện hoặc giá trị chưa được diễn giải. Thông tin là dữ liệu đã được tổ chức và đặt trong ngữ cảnh để giúp trả lời một câu hỏi.' },
    { topic: 'Thông tin và máy tính', front: 'Nêu chu trình xử lý thông tin cơ bản của máy tính.', back: 'Nhập dữ liệu → xử lý → xuất kết quả; dữ liệu và kết quả có thể được lưu trữ để dùng lại.' },
    { topic: 'Thông tin và máy tính', front: 'Bit và byte liên hệ với nhau như thế nào?', back: 'Bit nhận một trong hai giá trị 0 hoặc 1. Một byte gồm 8 bit; chữ hoa B thường biểu thị byte, chữ thường b biểu thị bit.' },
    { topic: 'Thông tin và máy tính', front: '1 kB và 1 KiB có bằng nhau không?', back: 'Không. Theo SI, 1 kB = 1.000 byte; 1 KiB = 1.024 byte. Cần đọc đúng ký hiệu khi tính dung lượng.' },
    { topic: 'Phần cứng', front: 'CPU làm nhiệm vụ chính gì?', back: 'CPU thực thi lệnh và điều phối các phép tính, thao tác logic cùng hoạt động của các thành phần máy tính.' },
    { topic: 'Phần cứng', front: 'RAM khác SSD/HDD ra sao?', back: 'RAM giữ tạm chương trình và dữ liệu đang dùng, thường mất nội dung khi tắt nguồn. SSD/HDD lưu tệp lâu dài.' },
    { topic: 'Phần cứng', front: 'Màn hình cảm ứng thuộc thiết bị nhập hay xuất?', back: 'Cả hai: màn hình hiển thị kết quả (xuất) và nhận thao tác chạm (nhập).' },
    { topic: 'Phần mềm và dữ liệu', front: 'Phần mềm hệ thống và phần mềm ứng dụng khác nhau thế nào?', back: 'Phần mềm hệ thống quản lý tài nguyên và tạo nền tảng chạy chương trình; phần mềm ứng dụng giúp người dùng làm nhiệm vụ như soạn thảo hoặc tính toán.' },
    { topic: 'Phần mềm và dữ liệu', front: 'Vì sao cần sao lưu dữ liệu theo nhiều bản?', back: 'Một bản sao có thể hỏng, bị xóa hoặc bị mã hóa cùng thiết bị gốc. Có bản sao ở vị trí khác giúp phục hồi khi xảy ra sự cố.' },
    { topic: 'Phần mềm và dữ liệu', front: 'Trước khi cài phần mềm, cần kiểm tra những gì?', back: 'Kiểm tra nguồn tải, nhà phát hành, quyền sử dụng, yêu cầu hệ thống và các quyền truy cập mà phần mềm yêu cầu.' }
  ],
  'os-files': [
    { topic: 'Hệ điều hành', front: 'Hệ điều hành là gì?', back: 'Là phần mềm hệ thống quản lý phần cứng, bộ nhớ, tệp và tiến trình; đồng thời cung cấp giao diện và dịch vụ cho ứng dụng.' },
    { topic: 'Hệ điều hành', front: 'Tiến trình khác tệp chương trình như thế nào?', back: 'Tệp chương trình là nội dung được lưu trên thiết bị. Tiến trình là chương trình đang chạy cùng trạng thái và tài nguyên được cấp.' },
    { topic: 'Hệ điều hành', front: 'Vì sao không nên kết thúc tùy tiện tiến trình hệ thống?', back: 'Tiến trình có thể đang phục vụ hệ điều hành hoặc ứng dụng khác; kết thúc sai có thể làm mất dữ liệu hoặc khiến hệ thống không ổn định.' },
    { topic: 'Quản lý tệp', front: 'Đường dẫn tuyệt đối và tương đối khác nhau ra sao?', back: 'Đường dẫn tuyệt đối xác định vị trí từ thư mục gốc hoặc ổ đĩa. Đường dẫn tương đối được tính từ thư mục hiện hành.' },
    { topic: 'Quản lý tệp', front: 'Phần mở rộng tệp cho biết điều gì?', back: 'Nó thường gợi ý định dạng hoặc ứng dụng xử lý tệp, nhưng đổi tên phần mở rộng không tự chuyển đổi nội dung bên trong.' },
    { topic: 'Quản lý tệp', front: 'Cách đặt tên tệp giúp làm việc nhóm tốt hơn?', back: 'Dùng tên mô tả, ngày hoặc phiên bản thống nhất; tránh tên mơ hồ như “final-final2” và hạn chế ký tự gây lỗi khi chia sẻ.' },
    { topic: 'Quản lý tệp', front: 'Khi nào nên dùng thư mục thay vì tìm kiếm?', back: 'Thư mục phù hợp để duy trì cấu trúc ổn định theo môn học, dự án hoặc loại tài liệu; tìm kiếm hữu ích khi đã quên vị trí cụ thể.' },
    { topic: 'Quản lý tệp', front: 'Vì sao cần dùng chức năng tháo thiết bị an toàn?', back: 'Hệ điều hành có thể còn dữ liệu chưa ghi xong. Tháo an toàn giảm nguy cơ hỏng tệp hoặc lỗi hệ thống tệp.' },
    { topic: 'Làm việc an toàn', front: 'Điều gì cần kiểm tra trước khi xóa hàng loạt?', back: 'Xác nhận đúng thư mục, lọc đúng loại tệp và xem trước danh sách; lưu bản sao nếu thao tác khó hoàn tác.' },
    { topic: 'Làm việc an toàn', front: 'Cập nhật hệ điều hành giúp ích gì?', back: 'Bản cập nhật có thể vá lỗ hổng, sửa lỗi và cải thiện tương thích. Nên lưu công việc và dùng nguồn cập nhật chính thức.' }
  ],
  word: [
    { topic: 'Soạn thảo', front: 'Styles trong Word có lợi gì hơn định dạng thủ công?', back: 'Styles giữ định dạng nhất quán và cho phép tạo mục lục, điều hướng hoặc đổi kiểu toàn tài liệu nhanh hơn.' },
    { topic: 'Soạn thảo', front: 'Muốn bắt đầu trang mới mà không chèn nhiều dòng trống, dùng gì?', back: 'Dùng Page Break hoặc phím tắt Ctrl+Enter. Cách này ổn định hơn khi nội dung phía trước thay đổi.' },
    { topic: 'Soạn thảo', front: 'Khi nào nên dùng Section Break?', back: 'Khi một phần tài liệu cần thiết lập khác phần còn lại, như hướng trang, lề, cột hoặc đánh số trang riêng.' },
    { topic: 'Bố cục', front: 'Mục lục tự động lấy dữ liệu từ đâu?', back: 'Word dựa trên cấp Heading/Styles gắn cho tiêu đề. Sau khi sửa nội dung, cần cập nhật bảng mục lục.' },
    { topic: 'Bố cục', front: 'Header/Footer phù hợp để đặt loại thông tin nào?', back: 'Thông tin lặp lại theo trang như tên báo cáo, tên chương, ngày hoặc số trang; tránh đặt nội dung thay đổi theo từng đoạn ở đó.' },
    { topic: 'Bảng và hình', front: 'Caption giúp ích gì khi tài liệu có nhiều hình và bảng?', back: 'Caption đánh số và đặt tên nhất quán; Word có thể dùng chúng để tạo danh mục hình hoặc bảng tự động.' },
    { topic: 'Rà soát', front: 'Track Changes dùng khi nào?', back: 'Dùng khi cần ghi nhận chỉnh sửa để người khác xem, chấp nhận hoặc từ chối thay đổi trong quy trình góp ý.' },
    { topic: 'Rà soát', front: 'Vì sao cần kiểm tra tệp PDF sau khi xuất từ Word?', back: 'Để phát hiện lỗi ngắt trang, font, liên kết, hình ảnh hoặc bố cục khác với bản chỉnh sửa trước khi nộp.' },
    { topic: 'Rà soát', front: 'Tìm và thay thế có rủi ro gì?', back: 'Thay thế quá rộng có thể sửa nhầm từ nằm trong ngữ cảnh khác. Hãy xem từng kết quả hoặc giới hạn phạm vi.' },
    { topic: 'Trình bày', front: 'Văn bản dễ đọc nên ưu tiên điều gì?', back: 'Thứ bậc tiêu đề rõ, cỡ chữ phù hợp, khoảng trắng nhất quán, tương phản đủ và đoạn văn không quá dài.' }
  ],
  excel: [
    { topic: 'Công thức', front: 'Công thức Excel thường bắt đầu bằng ký hiệu nào?', back: 'Bắt đầu bằng dấu bằng = để Excel nhận biết nội dung là công thức.' },
    { topic: 'Tham chiếu', front: 'A1, $A$1 và A$1 khác nhau thế nào khi sao chép công thức?', back: 'A1 thay đổi cả cột và hàng; $A$1 cố định cả hai; A$1 để cột thay đổi nhưng cố định hàng.' },
    { topic: 'Hàm cơ bản', front: 'SUMIF dùng để làm gì?', back: 'Cộng các giá trị thỏa một điều kiện. Cú pháp khái quát: SUMIF(vùng_điều_kiện, điều_kiện, vùng_cộng).' },
    { topic: 'Hàm cơ bản', front: 'IF trả về kết quả dựa trên điều gì?', back: 'IF kiểm tra một điều kiện logic và trả về giá trị khi điều kiện đúng hoặc giá trị khác khi điều kiện sai.' },
    { topic: 'Hàm tra cứu', front: 'VLOOKUP tìm kiếm theo hướng nào?', back: 'VLOOKUP tìm ở cột đầu của vùng bảng rồi trả về giá trị ở cột được chỉ định trong cùng hàng.' },
    { topic: 'Hàm tra cứu', front: 'Vì sao tra cứu chính xác thường cần đối số FALSE hoặc 0?', back: 'Đối số này yêu cầu khớp chính xác; nếu bỏ qua hoặc chọn gần đúng, kết quả có thể sai khi dữ liệu không được sắp xếp phù hợp.' },
    { topic: 'Dữ liệu', front: 'Excel Filter khác Sort thế nào?', back: 'Filter tạm ẩn các hàng không đạt điều kiện; Sort sắp xếp lại thứ tự hàng theo một hoặc nhiều khóa.' },
    { topic: 'Dữ liệu', front: 'PivotTable phù hợp với nhiệm vụ nào?', back: 'Tóm tắt dữ liệu lớn theo các nhóm, tính tổng/đếm/trung bình và thay đổi góc nhìn mà không phải viết lại bảng nguồn.' },
    { topic: 'Biểu đồ', front: 'Biểu đồ đường phù hợp khi nào?', back: 'Khi muốn thể hiện xu hướng hoặc biến động theo một trật tự liên tục, thường là theo thời gian.' },
    { topic: 'Kiểm tra', front: 'Lỗi #N/A thường báo điều gì?', back: 'Công thức không tìm thấy giá trị phù hợp. Cần kiểm tra khóa tra cứu, khoảng trắng, kiểu dữ liệu và chế độ khớp.' }
  ],
  powerpoint: [
    { topic: 'Cấu trúc', front: 'Một slide nên truyền đạt bao nhiêu ý chính?', back: 'Nên tập trung vào một thông điệp chính; nội dung phụ chỉ hỗ trợ thông điệp đó để người xem theo kịp.' },
    { topic: 'Thiết kế', front: 'Theme trong PowerPoint giúp gì?', back: 'Theme thống nhất màu, font và hiệu ứng của bộ slide, giúp bài trình bày đồng bộ và dễ chỉnh sửa.' },
    { topic: 'Thiết kế', front: 'Vì sao không nên dùng quá nhiều kiểu chữ trên một slide?', back: 'Quá nhiều font làm giảm tính nhất quán và khiến người xem khó phân biệt cấp thông tin.' },
    { topic: 'Bố cục', front: 'Khoảng trắng trong slide có tác dụng gì?', back: 'Khoảng trắng tạo vùng nghỉ, giúp nhóm nội dung và làm nổi bật thông tin quan trọng; không phải không gian bị lãng phí.' },
    { topic: 'Trình bày', front: 'Presenter View hỗ trợ người thuyết trình ra sao?', back: 'Cho phép xem ghi chú và slide kế tiếp trên màn hình người nói trong khi khán giả chỉ thấy nội dung trình chiếu.' },
    { topic: 'Trình bày', front: 'Vì sao nên dùng ít hiệu ứng chuyển cảnh?', back: 'Hiệu ứng nhất quán và tiết chế giữ sự chú ý vào nội dung, đồng thời giảm rủi ro gây phân tâm hoặc lỗi trình chiếu.' },
    { topic: 'Dữ liệu', front: 'Khi nào nên nhúng biểu đồ thay vì chụp ảnh bảng số liệu?', back: 'Biểu đồ nhúng giữ nhãn và dữ liệu rõ hơn, dễ chỉnh sửa và hỗ trợ cập nhật khi nguồn dữ liệu thay đổi.' },
    { topic: 'Truy cập', front: 'Văn bản thay thế (alt text) có ích cho ai?', back: 'Giúp người dùng trình đọc màn hình hiểu mục đích của hình ảnh hoặc biểu đồ.' },
    { topic: 'Rà soát', front: 'Trước buổi thuyết trình cần kiểm tra gì?', back: 'Mở thử tệp trên thiết bị trình chiếu, kiểm tra font, video, liên kết, thứ tự slide và bản sao dự phòng.' },
    { topic: 'Rà soát', front: 'Slide kết luận nên làm gì?', back: 'Tóm lại thông điệp và đề xuất bước tiếp theo hoặc câu hỏi thảo luận thay vì chỉ lặp nguyên văn các slide trước.' }
  ],
  network: [
    { topic: 'Internet', front: 'Internet và Web có phải cùng một thứ?', back: 'Không. Internet là hạ tầng mạng kết nối các mạng; Web là một dịch vụ chạy trên Internet, truy cập bằng trình duyệt.' },
    { topic: 'Internet', front: 'DNS làm nhiệm vụ gì?', back: 'DNS giúp tra cứu tên miền thành thông tin địa chỉ mạng cần thiết để tìm máy chủ.' },
    { topic: 'Mạng', front: 'Địa chỉ IP dùng để làm gì?', back: 'Định danh giao diện mạng trong phạm vi giao tiếp để các gói tin có thể được định tuyến đến đích.' },
    { topic: 'Mạng', front: 'Router khác switch ở vai trò cơ bản nào?', back: 'Switch kết nối thiết bị trong mạng cục bộ; router chuyển tiếp lưu lượng giữa các mạng khác nhau.' },
    { topic: 'Giao thức', front: 'TCP và UDP khác nhau khái quát ra sao?', back: 'TCP thiết lập luồng tin cậy có kiểm soát thứ tự; UDP gửi gói nhẹ hơn nhưng không bảo đảm giao hàng hoặc thứ tự.' },
    { topic: 'Giao thức', front: 'HTTPS bổ sung gì so với HTTP?', back: 'HTTPS bảo vệ kết nối HTTP bằng TLS, giúp mã hóa dữ liệu truyền và xác thực máy chủ theo chứng chỉ.' },
    { topic: 'Kết nối', front: 'DHCP thường hỗ trợ việc gì?', back: 'Tự động cấp cấu hình mạng như địa chỉ IP, gateway và máy chủ DNS cho thiết bị.' },
    { topic: 'Kết nối', front: 'Khi Wi-Fi không vào Internet, nên kiểm tra bước nào trước?', back: 'Xác định lỗi ở một thiết bị hay toàn mạng; kiểm tra Wi-Fi, kết nối router và thử dịch vụ khác trước khi đổi nhiều cài đặt.' },
    { topic: 'An toàn mạng', front: 'Wi-Fi công cộng có rủi ro nào?', back: 'Mạng giả mạo hoặc cấu hình yếu có thể tạo cơ hội theo dõi hay lừa người dùng. Tránh giao dịch nhạy cảm trên mạng không tin cậy.' },
    { topic: 'Dịch vụ web', front: 'Cookie thường được dùng để làm gì?', back: 'Lưu trạng thái hoặc tùy chọn giữa các lần truy cập; cookie có thể phục vụ đăng nhập nhưng cũng cần được quản lý vì liên quan quyền riêng tư.' }
  ],
  security: [
    { topic: 'Tài khoản', front: 'Mật khẩu mạnh cần có đặc điểm nào?', back: 'Dài, khó đoán, riêng cho từng dịch vụ và không dựa trên thông tin cá nhân dễ biết.' },
    { topic: 'Tài khoản', front: 'MFA giúp gì nếu mật khẩu bị lộ?', back: 'MFA thêm một bước xác minh độc lập, làm giảm khả năng kẻ khác đăng nhập chỉ bằng mật khẩu bị đánh cắp.' },
    { topic: 'Lừa đảo', front: 'Dấu hiệu nào có thể cho thấy email là phishing?', back: 'Yêu cầu gấp bất thường, địa chỉ người gửi không khớp, liên kết lạ, tệp đính kèm bất ngờ hoặc đòi thông tin đăng nhập.' },
    { topic: 'Lừa đảo', front: 'Cách kiểm tra liên kết trước khi mở?', back: 'Rê chuột để xem tên miền đích, kiểm tra chính tả tên miền và tự mở trang chính thức thay vì bấm liên kết đáng ngờ.' },
    { topic: 'Thiết bị', front: 'Vì sao cần cập nhật phần mềm?', back: 'Cập nhật sửa lỗi và vá lỗ hổng đã biết. Trì hoãn lâu khiến thiết bị dễ bị khai thác hơn.' },
    { topic: 'Dữ liệu', front: 'Quy tắc sao lưu 3-2-1 là gì?', back: 'Giữ 3 bản dữ liệu, trên 2 loại phương tiện, trong đó có 1 bản ở vị trí khác hoặc ngoại tuyến.' },
    { topic: 'Dữ liệu', front: 'Dữ liệu cá nhân nhạy cảm nên chia sẻ thế nào?', back: 'Chỉ chia sẻ khi có mục đích và người nhận phù hợp; dùng quyền truy cập tối thiểu, kênh an toàn và thời hạn cần thiết.' },
    { topic: 'Bản quyền', front: 'Có thể dùng mọi ảnh tìm được trên Internet trong bài nộp không?', back: 'Không. Cần kiểm tra giấy phép, điều kiện ghi công và quyền sử dụng; ưu tiên tài nguyên có giấy phép phù hợp.' },
    { topic: 'Thiết bị', front: 'Khi thiết bị thất lạc, nên làm gì sớm?', back: 'Dùng công cụ khóa hoặc định vị chính thức, đổi mật khẩu quan trọng, thu hồi phiên đăng nhập và báo đơn vị liên quan.' },
    { topic: 'AI và quyền riêng tư', front: 'Trước khi đưa dữ liệu vào công cụ AI, cần cân nhắc gì?', back: 'Kiểm tra chính sách dữ liệu và không gửi bí mật, thông tin định danh hoặc tài liệu hạn chế khi chưa được phép.' }
  ],
  'applied-it': [
    { topic: 'Quy trình làm việc', front: 'Vì sao nên xác định đầu ra trước khi chọn công cụ?', back: 'Đầu ra cần có giúp chọn đúng phần mềm, định dạng, dữ liệu và tiêu chí kiểm tra; tránh làm nhiều thao tác không phục vụ mục tiêu.' },
    { topic: 'Quy trình làm việc', front: 'Một quy trình số hóa công việc cơ bản gồm gì?', back: 'Xác định yêu cầu → thu thập dữ liệu → xử lý → kiểm tra → trình bày/chia sẻ → lưu trữ và sao lưu.' },
    { topic: 'Dữ liệu', front: 'Dữ liệu có cấu trúc là gì?', back: 'Dữ liệu được tổ chức theo trường và quy tắc rõ ràng, như hàng và cột trong bảng, nên dễ lọc, tổng hợp và kiểm tra.' },
    { topic: 'Dữ liệu', front: 'Vì sao cần kiểm tra dữ liệu đầu vào?', back: 'Giá trị thiếu, sai kiểu, trùng hoặc ngoài phạm vi có thể làm kết quả công thức và kết luận sai.' },
    { topic: 'Cộng tác', front: 'Khi chia sẻ tài liệu, nên cấp quyền nào?', back: 'Chỉ cấp mức cần thiết: xem, nhận xét hoặc chỉnh sửa. Kiểm tra người nhận và hạn chế liên kết công khai nếu không cần.' },
    { topic: 'Cộng tác', front: 'Lịch sử phiên bản giúp ích gì?', back: 'Cho biết thay đổi theo thời gian và hỗ trợ khôi phục bản trước khi có chỉnh sửa sai hoặc xung đột.' },
    { topic: 'Khả năng truy cập', front: 'Vì sao cần dùng tiêu đề có cấu trúc trong tài liệu?', back: 'Tiêu đề có cấu trúc giúp điều hướng, tạo mục lục và hỗ trợ công nghệ trợ năng hiểu thứ bậc nội dung.' },
    { topic: 'Đánh giá kết quả', front: 'Một biểu đồ tốt cần có gì?', back: 'Tiêu đề nêu câu hỏi, trục và đơn vị rõ, dữ liệu có nguồn, thang đo trung thực và loại biểu đồ phù hợp.' },
    { topic: 'Đánh giá kết quả', front: 'Làm sao giảm lỗi khi tự động hóa thao tác?', back: 'Thử trên bản sao, dùng dữ liệu mẫu đại diện, kiểm tra kết quả từng bước và giữ cách quay lại trạng thái ban đầu.' },
    { topic: 'Ứng dụng phổ thông', front: 'Khi chọn định dạng tệp để chia sẻ, cần xét gì?', back: 'Xét khả năng chỉnh sửa, tương thích, dung lượng, bảo toàn bố cục và quyền truy cập của người nhận.' }
  ]
};
