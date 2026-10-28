# Hero V3 — language to code

Phản hồi được áp dụng: bỏ ảnh app trôi và ngôi sao không liên quan; tập trung vào typography, cuộn hai chiều và ý nghĩa giáo viên tiếng Anh × web developer.

## Ba cảnh

1. **I TEACH ENGLISH.** Dấu hội thoại 3D và mô tả 6+ năm dạy IELTS, phát âm, giao tiếp.
2. **I BUILD THE WEB.** Dấu hội thoại xoay thành `</>`; nội dung nối vấn đề trong lớp học với sản phẩm web.
3. **MAKE IT click.** Grotesque đậm phối serif nghiêng; nhấn vào việc hiểu người học và người dùng.

Chữ đi qua các khung cắt với xoay theo chiều sâu, lệch nhịp từng dòng và điểm dừng có độ nảy. Timeline dựa vào vị trí cuộn nên quay ngược được. Độ nghiêng nhẹ của chữ phản hồi vận tốc cuộn, rồi trở về vị trí cân bằng. Chỉ báo chương và caption cùng đổi theo timeline.

## Chuyển động xuyên trang

- Menu ẩn khi cuộn xuống, hiện lại khi cuộn lên hoặc nhận focus bàn phím.
- Ticker đổi hướng theo chiều cuộn.
- Nét kẻ section được vẽ theo cuộn; nhãn section vào khung và quay lại khi cuộn ngược.
- Câu giới thiệu đổi từ màu nhạt sang màu chữ chính theo tiến độ đọc.
- ASCII vẫn xuất hiện ở các heading, nội dung, ảnh dự án và contact; heading được giải mã lại khi quay về từ phía dưới.
- Gallery giữ ảnh nguyên khung; nút phản hồi con trỏ. Thẻ chuyên môn, dòng manifesto và panel contact có chuyển động riêng.

## Tham chiếu

Quan sát live Clipo: hero dùng Phonk/PhonkSansHeavy, supporting face Ronzino; chữ vào theo hàng, đẩy hàng trước và có overshoot/elastic settle. Portfolio dùng Bricolage Grotesque qua Google Fonts và Georgia để tạo nhịp tương tự với câu chuyện riêng. Không phân phối font/model của Clipo.

Thư viện ascii-reveal được dùng trực tiếp. Cảnh Three.js và fallback canvas được viết cho các dấu hội thoại/code, không dùng tài nguyên model bên ngoài.

## Kiểm tra

Xem `verification.md` cho kết quả 65 assertion và các giới hạn đã ghi nhận. Header và chữ được dọn transform khi tắt chuyển động; reduced motion bỏ pin và nội dung vẫn đọc được.
