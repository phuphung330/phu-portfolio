# Kiểm tra — 2026-10-26

Đã chạy kiểm tra tương tác trên Chromium bằng Playwright CLI với viewport desktop 1440×1000 và mobile 390×844. Script local `qa/verify-portfolio.js` có 33 assertion đã qua; ảnh bằng chứng ở `qa/final-*.png`. Thư mục QA được giữ local, không xuất bản.

Các nhóm kiểm tra:

- Three.js khởi tạo; nút 3D ⇄ ASCII đổi trạng thái.
- Thứ tự các section sau hero và gallery được ghim theo cuộn.
- Nút chuyển dự án desktop/mobile; số lượng thẻ và tab đúng với cả bốn bộ lọc.
- Dialog đúng dự án, ảnh 1:1, liên kết ảnh gốc, focus nằm trong dialog, Escape đóng và trả focus về nút mở.
- Ảnh P101 có dữ liệu ảnh, dùng contain và nằm trong khung; ảnh mobile được kiểm tra trực quan.
- Mobile không tràn ngang trang, không dùng pin gallery, mở được dialog.
- Liên kết FB và GitHub đúng thông tin xác nhận.
- Chế độ giảm chuyển động bỏ pin/ticker/replay, bộ lọc vẫn hoạt động; tùy chọn chuyển động được lưu qua reload.
- Không ghi nhận lỗi JavaScript runtime trong lượt kiểm tra.

`npm run check` kiểm tra cú pháp các module ứng dụng, tài nguyên local được HTML tham chiếu, sáu ảnh dự án, anchor section và liên kết liên hệ.

Giới hạn: chưa chạy trên thiết bị iOS/Safari vật lý. GPU Windows có một cảnh báo compiler về precision của shader Three.js nhưng cảnh vẫn render; không có lỗi runtime trong lượt kiểm tra. Không đo điểm Lighthouse hoặc cam kết tốc độ khung hình trên mọi thiết bị.
