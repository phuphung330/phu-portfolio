# Motion & theme V4

Phạm vi: làm mượt trải nghiệm hiện tại, thêm giao diện tối và sửa ASCII ảnh. Giữ nội dung tiếng Việt, headline tiếng Anh, sáu ảnh sản phẩm gốc và cấu trúc hero ba chương.

## ASCII

Trước sửa, gallery dùng progress cuộn thô để chọn ảnh chạy hiệu ứng, trong khi track vẫn đang chạy scrub. Tái hiện bằng chuyển từ IELTS Lab sang EngLab: sự kiện active bắt đầu với frame ở x=1747px trên viewport rộng 1440px (0% ảnh trong viewport), rồi ảnh thật đã bị ẩn khi trượt vào. Thư viện raster hóa vùng nhìn thấy tại thời điểm bắt đầu nên thiếu phần ảnh mới vào khung.

Gallery nay lấy index từ progress của tween đang hiển thị, chờ slide ổn định và kiểm tra frame nằm trong viewport. Không chạy reveal giữa hai slide. Mọi chuyển động tiếp theo hủy raster cũ. Resize chỉ thay chiều cao trên mobile không khởi tạo lại gallery.

`reveal.js` giữ quyền sở hữu theo từng run, kiểm tra lại sau `image.decode()`, hủy controller và giải phóng overlay khi xong. Dialog có generation riêng; zoom, scroll nội bộ và close hủy trước khi đổi hình học. Origin `bottom-right` được chuyển thành tọa độ hợp lệ thay vì chuỗi thư viện không hỗ trợ. Ảnh dùng thời lượng ngắn; lớp ảnh gốc mờ 16% nằm dưới glyph đầu tiên để tránh chớp trắng.

## Nhịp chuyển động

Hero tăng scrub lên 0.75s, gallery 0.8s; các dòng chữ dùng power3 thay cho overshoot và giảm góc lật. Skew khi cuộn giới hạn ±0.65 độ với tween tái sử dụng. Con trỏ 3D dùng nội suy theo delta thời gian; renderer dùng requestAnimationFrame khi có thay đổi, dừng khi pose ổn định hoặc ngoài màn hình. Không đặt cam kết FPS vì còn tùy thiết bị.

Tắt chuyển động dọn cả tween tương tác ngoài GSAP context và trả transform về trạng thái ban đầu. Section chuyên môn chặn phần thẻ xoay tràn ra ngang ở màn hình nhỏ.

## Giao diện tối

Theme script chạy trước CSS để tránh nháy sáng lúc tải. Nền xanh đen, chữ sáng, accent tím nhạt và chanh; screenshot giữ nguyên pixel. Tôn trọng lựa chọn hệ điều hành khi chưa lưu tùy chọn, đồng bộ thay đổi giữa tab, và hoạt động khi storage không khả dụng. Nút có nhãn tiếng Việt, trạng thái aria-pressed và icon tương ứng. Thay theme hủy raster có màu cũ.
