const LAB_EXERCISES = [
  {
    id: 'lab-word-01', tool: 'Word', level: 'Cơ bản', duration: '15 phút', interactive: true,
    title: 'Chuẩn hóa tiêu đề báo cáo', objective: 'Tạo tiêu đề rõ ràng, đúng trọng tâm và định dạng nhất quán.',
    steps: ['Mở bản nháp báo cáo và chọn dòng tiêu đề chính.', 'Sửa nội dung tiêu đề cho ngắn gọn; bật đậm và căn giữa.', 'Đảm bảo tiêu đề không bị gõ toàn bộ bằng dấu cách hoặc nhiều dòng trống.', 'Đối chiếu kết quả trên vùng mô phỏng và lưu tệp theo tên có phiên bản.'],
    deliverable: 'Một trang báo cáo có tiêu đề đậm, căn giữa và phần thông tin người thực hiện.',
    commonMistake: 'Chỉ nhấn Enter hoặc thêm dấu cách để căn tiêu đề; cách này dễ lệch khi đổi font hoặc mở trên máy khác.'
  },
  {
    id: 'lab-word-02', tool: 'Word', level: 'Trung cấp', duration: '25 phút',
    title: 'Tạo cấu trúc báo cáo bằng Styles và mục lục', objective: 'Tổ chức tài liệu nhiều phần để có thể điều hướng và cập nhật tự động.',
    steps: ['Tạo các phần Mở đầu, Nội dung, Kết luận và Tài liệu tham khảo.', 'Áp dụng Heading 1 cho phần lớn và Heading 2 cho tiểu mục; dùng Normal cho đoạn văn.', 'Chèn ngắt trang trước phần cần bắt đầu trang mới thay vì nhấn Enter liên tục.', 'Chèn mục lục tự động dựa trên Heading styles.', 'Đổi tên một tiêu đề, cập nhật toàn bộ mục lục và kiểm tra số trang.'],
    deliverable: 'Tệp DOCX có ít nhất hai cấp tiêu đề, mục lục hoạt động và bố cục dễ đọc.',
    commonMistake: 'Tự gõ mục lục hoặc chỉ phóng to tiêu đề bằng tay khiến Word không nhận diện được cấu trúc.'
  },
  {
    id: 'lab-word-03', tool: 'Word', level: 'Trung cấp', duration: '30 phút',
    title: 'Trình bày bảng và hình minh họa có nguồn', objective: 'Kết hợp bảng, hình, caption và văn bản thay thế trong một trang báo cáo.',
    steps: ['Tạo bảng so sánh ba công cụ học tập; thêm tiêu đề cột và đơn vị nếu có.', 'Áp dụng kiểu bảng dễ đọc; căn số liệu đồng nhất và không gộp ô không cần thiết.', 'Chèn một hình hoặc biểu đồ liên quan; giữ tỷ lệ khi đổi kích thước.', 'Thêm caption và ghi nguồn; viết alt text mô tả thông tin quan trọng.', 'Xem Print Preview và kiểm tra bảng không bị cắt hoặc tách hàng bất hợp lý.'],
    deliverable: 'Một trang có bảng so sánh và hình có caption, nguồn cùng alt text.',
    commonMistake: 'Dùng màu làm dấu hiệu duy nhất, bỏ nguồn hình hoặc chèn ảnh có chữ quá nhỏ.'
  },
  {
    id: 'lab-word-04', tool: 'Word', level: 'Nâng cao', duration: '40 phút',
    title: 'Mail Merge, rà soát thay đổi và xuất bản', objective: 'Tạo tài liệu cá nhân hóa từ dữ liệu mẫu và phát hành bản sạch.',
    steps: ['Tạo bảng nguồn giả lập gồm họ tên, lớp và email; mỗi hàng là một người, không gộp ô.', 'Tạo thư mời mẫu và nối nguồn dữ liệu bằng Mail Merge.', 'Chèn trường trộn, xem trước tối thiểu ba bản ghi và xử lý ô trống.', 'Bật Track Changes, thực hiện một chỉnh sửa mẫu rồi chấp nhận hoặc từ chối thay đổi.', 'Xuất PDF, mở lại để kiểm tra font, tên người nhận, số trang và metadata cần loại bỏ.'],
    deliverable: 'DOCX mẫu, bản trộn thử và PDF cuối đã rà soát.',
    commonMistake: 'Gửi hàng loạt trước khi xem trước từng bản ghi hoặc dùng dữ liệu cá nhân thật trong bài tập.'
  },
  {
    id: 'lab-excel-01', tool: 'Excel', level: 'Cơ bản', duration: '15 phút', interactive: true,
    title: 'Tính thành tiền và tổng doanh thu', objective: 'Dùng phép nhân và SUM để tính kết quả từ bảng dữ liệu nhỏ.',
    steps: ['Kiểm tra cột số lượng và đơn giá đang là số, không phải văn bản.', 'Tính thành tiền từng dòng bằng số lượng nhân đơn giá.', 'Cộng cột thành tiền để có tổng doanh thu.', 'Thay đổi một số lượng và tính lại; đối chiếu xem tổng thay đổi đúng mức không.'],
    deliverable: 'Bảng có thành tiền từng dòng và tổng được tính lại từ dữ liệu đầu vào.',
    commonMistake: 'Nhập sẵn tổng bằng tay hoặc dùng máy tính ngoài nhưng không tạo công thức trong bảng.'
  },
  {
    id: 'lab-excel-02', tool: 'Excel', level: 'Trung cấp', duration: '25 phút',
    title: 'Dùng tham chiếu tuyệt đối và hàm IF', objective: 'Sao chép công thức ổn định và phân loại kết quả theo tiêu chí.',
    steps: ['Tạo bảng điểm gồm mã, điểm và một ô chứa ngưỡng đạt.', 'Viết công thức phân loại bằng IF; khóa ô ngưỡng bằng tham chiếu tuyệt đối.', 'Sao chép công thức xuống các dòng còn lại.', 'Thử điểm thấp hơn, bằng và cao hơn ngưỡng; kiểm tra ô trống hoặc điểm ngoài miền.', 'Dùng Conditional Formatting để làm nổi bật kết quả cần chú ý nhưng vẫn giữ nhãn chữ.'],
    deliverable: 'Bảng phân loại có công thức sao chép đúng và định dạng cảnh báo dễ đọc.',
    commonMistake: 'Quên khóa ô ngưỡng, dùng màu mà không có nhãn hoặc không thử trường hợp đúng bằng ngưỡng.'
  },
  {
    id: 'lab-excel-03', tool: 'Excel', level: 'Trung cấp', duration: '30 phút',
    title: 'Lọc dữ liệu và chọn biểu đồ phù hợp', objective: 'Tìm nhóm cần phân tích và biểu diễn kết quả không gây hiểu nhầm.',
    steps: ['Chuẩn hóa bảng khảo sát: một hàng tiêu đề, mỗi dòng một phản hồi, không có dòng tổng ở giữa.', 'Lọc theo lớp hoặc trạng thái; ghi lại điều kiện lọc và số dòng còn lại.', 'Tổng hợp số lượng theo nhóm bằng hàm phù hợp hoặc bảng tóm tắt.', 'Chọn biểu đồ cột để so sánh nhóm hoặc đường nếu dữ liệu là chuỗi thời gian.', 'Thêm tiêu đề, đơn vị, nhãn cần thiết; xóa bộ lọc và kiểm tra dữ liệu gốc còn nguyên.'],
    deliverable: 'Bảng dữ liệu có bộ lọc và biểu đồ có tiêu đề, nhãn, đơn vị phù hợp.',
    commonMistake: 'Chỉ sắp xếp một cột làm lệch hàng dữ liệu hoặc dùng biểu đồ tròn cho quá nhiều nhóm.'
  },
  {
    id: 'lab-excel-04', tool: 'Excel', level: 'Nâng cao', duration: '45 phút',
    title: 'Làm sạch khảo sát và lập báo cáo tổng hợp', objective: 'Ghi lại quy tắc làm sạch, phân tích và tạo sản phẩm có thể kiểm tra.',
    steps: ['Giữ bản dữ liệu thô riêng và tạo bản làm việc.', 'Kiểm tra bản ghi trùng, ô trống, kiểu ngày, khoảng trắng và giá trị ngoài miền.', 'Ghi từng quy tắc sửa/xử lý; không xóa ngoại lệ khi chưa xác định đó là lỗi.', 'Tạo bảng tổng hợp theo câu hỏi nghiên cứu; đối chiếu một số kết quả bằng phép tính tay.', 'Tạo biểu đồ và viết một kết luận kèm giới hạn của dữ liệu.', 'Thiết lập vùng in, cố định tiêu đề và kiểm tra bản PDF.'],
    deliverable: 'Workbook có dữ liệu thô, dữ liệu làm sạch, bảng tổng hợp, biểu đồ và ghi chú phương pháp.',
    commonMistake: 'Ghi đè dữ liệu gốc, xóa giá trị lạ không giải thích hoặc kết luận nguyên nhân từ dữ liệu chỉ thể hiện tương quan.'
  },
  {
    id: 'lab-ppt-01', tool: 'PowerPoint', level: 'Cơ bản', duration: '15 phút', interactive: true,
    title: 'Thiết kế slide mở đầu', objective: 'Tạo trang mở đầu nêu rõ chủ đề, nhóm thực hiện và có độ tương phản tốt.',
    steps: ['Nhập tiêu đề ngắn mô tả đề tài và phụ đề gồm nhóm/lớp.', 'Chọn một bảng màu có tương phản giữa chữ và nền.', 'Kiểm tra nội dung cân đối, dễ đọc từ xa và không bị tràn.', 'Thử ít nhất hai theme rồi chọn phương án phù hợp với chủ đề.'],
    deliverable: 'Một slide mở đầu có tiêu đề, thông tin nhóm và theme nhất quán.',
    commonMistake: 'Dùng quá nhiều màu, chữ nhỏ hoặc trang trí làm lu mờ tên đề tài.'
  },
  {
    id: 'lab-ppt-02', tool: 'PowerPoint', level: 'Trung cấp', duration: '30 phút',
    title: 'Xây dàn ý thành bài trình chiếu năm slide', objective: 'Kể một câu chuyện ngắn bằng luận điểm, bằng chứng và kết luận.',
    steps: ['Xác định người nghe, mục tiêu và một thông điệp chính.', 'Tạo năm phần: vấn đề, bối cảnh, bằng chứng, đề xuất và kết luận.', 'Đặt một ý chính cho mỗi slide; dùng tiêu đề thể hiện nội dung, không chỉ ghi tên mục.', 'Dùng Slide Master để thống nhất font, màu, logo và chân trang.', 'Tập trình bày trong thời gian giới hạn và bỏ phần chữ không hỗ trợ thông điệp.'],
    deliverable: 'Bài trình chiếu năm slide có cấu trúc thống nhất và lời trình bày vừa thời lượng.',
    commonMistake: 'Chép nguyên văn báo cáo lên slide hoặc dùng nhiều phông chữ và layout không nhất quán.'
  },
  {
    id: 'lab-ppt-03', tool: 'PowerPoint', level: 'Trung cấp', duration: '35 phút',
    title: 'Kết hợp sơ đồ, biểu đồ và khả năng tiếp cận', objective: 'Chọn đúng hình thức minh họa và giúp nhiều người xem hiểu được nội dung.',
    steps: ['Dùng SmartArt cho quy trình hoặc quan hệ có cấu trúc rõ; rút gọn nhãn.', 'Tạo biểu đồ từ dữ liệu Excel, ghi tiêu đề, đơn vị và nguồn.', 'Căn chỉnh và nhóm các đối tượng liên quan; giữ khoảng trắng.', 'Thêm alt text cho ảnh mang thông tin và không dùng màu làm tín hiệu duy nhất.', 'Xem thử trên màn hình nhỏ hoặc chế độ trình chiếu để rà chữ, tương phản và bố cục.'],
    deliverable: 'Hai slide: một slide sơ đồ quy trình và một slide biểu đồ có nguồn, nhãn rõ.',
    commonMistake: 'Dùng ảnh chụp bảng số liệu thay cho biểu đồ hoặc trình bày số liệu không có đơn vị.'
  },
  {
    id: 'lab-ppt-04', tool: 'PowerPoint', level: 'Nâng cao', duration: '45 phút',
    title: 'Hoàn thiện buổi trình bày và bản phát hành', objective: 'Dùng hiệu ứng tiết chế, chuẩn bị diễn giả và kiểm tra tệp trên môi trường khác.',
    steps: ['Chỉ thêm Transition/Animation khi chúng giúp giải thích trình tự hoặc dẫn hướng chú ý.', 'Ghi ghi chú ngắn cho người trình bày và mở Presenter View để thử.', 'Kiểm tra video, âm thanh, font, liên kết và thời lượng.', 'Lưu tệp PPTX và xuất PDF dự phòng; mở cả hai trên thiết bị khác.', 'Rà nguồn hình, dữ liệu, thông tin riêng tư và slide cuối trước khi chia sẻ.'],
    deliverable: 'PPTX hoàn chỉnh, PDF dự phòng và checklist kiểm tra đã đánh dấu.',
    commonMistake: 'Phụ thuộc hiệu ứng hoặc liên kết trực tuyến mà không thử trên máy sẽ trình chiếu.'
  }
];
