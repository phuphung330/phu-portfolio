# Bắt đầu bàn giao cho Antigravity

**Cập nhật 2026-12-03:** Đọc [hướng chân dung và chuyển động hiện tại](portrait-direction-2026-12-03.md) trước. Phần hướng dẫn V5 bên dưới là mốc tham khảo cho dữ liệu dự án và các bài kiểm tra cũ.

Mở workspace `D:\coding\phu-portfolio`, hoặc bản sao đầy đủ của repo nếu dùng máy khác. Đưa cho Antigravity yêu cầu dưới đây:

> Tiếp quản Phú Portfolio và triển khai V5 theo `docs/superpowers/plans/2026-12-02-portfolio-antigravity.md`. Đọc audit và ảnh đối chiếu được link từ plan. Chạy và ghi baseline trước, bảo toàn thay đổi V4 local chưa commit. Làm các pha P0 trước. Mỗi pha cần code chạy được, ảnh minh họa hoặc test cho hành vi thay đổi. Dùng nguyên bản sáu ảnh dự án và thông tin đã xác minh của Phú. Làm giao diện riêng, học cơ chế từ demo. Hoàn tất bằng bản local đã QA và báo rõ các ca chưa kiểm. Chỉ triển khai hosting khi được yêu cầu.

| Mở trước | Bạn sẽ thấy gì |
| --- | --- |
| [Kế hoạch từng pha](superpowers/plans/2026-12-02-portfolio-antigravity.md) | File ownership, hợp đồng component, hành vi, commands và cổng nghiệm thu. |
| [UX/UI audit](ascii-reveal-ux-audit-2026-12-02.md) | Đối chiếu live/source, bản đồ hiệu ứng và điểm cần cải thiện. |
| [Asset provenance của Phú](assets.md) | Nguồn sáu ảnh dự án có thể dùng làm dữ liệu release. |
| `research/ascii-demo-2026-12-02/contact-sheet.png` | 14 trạng thái live demo cùng các ảnh gốc trong `screens/`. |
| `research/ascii-demo-2026-12-02/resource-manifest.json` | 42 resource kèm URL, HTTP status, byte count, SHA-256. |
| `research/ascii-demo-2026-12-02/deployed/` và `upstream/` | Bytes của bản live và source GitHub tại commit ghi trong audit. |
| `baseline/` trong ZIP | Bản lưu patch V4 và bốn file untracked của portfolio, dành cho checkout thực sự thiếu V4. |

Đường dẫn bên trong ZIP giữ bố cục tương đối của workspace. Archive bàn giao là tài liệu và dữ liệu nghiên cứu. Code portfolio vẫn ở repo chính.
