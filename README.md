# Phú — Teach. Build. Repeat.

Portfolio của Phú: giáo viên tiếng Anh với 6+ năm kinh nghiệm và web developer. Nội dung tiếng Việt, headline tiếng Anh, sáu dự án giáo dục với ảnh giao diện thực tế.

## Chạy local

Cần Node.js. Trang đã có các thư viện trình duyệt trong `dist/vendor`, không cần cài dependency để xem.

```sh
npm run dev
```

Mở http://localhost:4173. Kiểm tra source và đường dẫn tài nguyên bằng `npm run check`. Có thể đưa nguyên thư mục `dist` lên một static host; không có backend hoặc bước build bắt buộc.

## Trải nghiệm

- Hero V3 kể câu chuyện qua ba nhịp: **I TEACH ENGLISH → I BUILD THE WEB → MAKE IT CLICK**. Chữ lớn dùng Bricolage Grotesque, phối serif nghiêng ở từ “click”; phần mô tả và chỉ báo chương đổi theo cảnh.
- Dấu hội thoại 3D tự tạo chuyển thành `</>` theo cuộn, nối việc dạy ngôn ngữ với viết code. Có tương tác kéo và nút 3D ⇄ ASCII chuyển chính cảnh 3D thành các ký tự bằng shader. Hero không còn ngôi sao hay ảnh app thả trôi.
- Cuộn ngược đưa hero trở lại các cảnh trước; chữ phản hồi theo tốc độ cuộn, ticker đổi chiều, menu ẩn khi cuộn xuống và hiện khi cuộn lên. Tiêu đề các section có thể giải mã ASCII lại khi quay về từ phía dưới.
- Chữ đổi cảnh có độ nảy, nét kẻ section chạy theo cuộn, câu giới thiệu sáng dần theo tiến độ đọc và nút phản hồi con trỏ.
- Tiêu đề, đoạn giới thiệu, ảnh dự án và phần liên hệ dùng thư viện ascii-reveal.
- Gallery desktop giữ khung và di chuyển ngang theo cuộn. Mobile vuốt ngang; cả hai có nút, tab dự án và bộ lọc.
- Ảnh dự án hiển thị toàn bộ bằng `object-fit: contain`. Dialog có chế độ 1:1 và liên kết ảnh gốc.
- Thẻ chuyên môn bật vào khung, dòng chữ chuyển động, mắt theo con trỏ và thẻ liên hệ lật theo chiều sâu.
- Hỗ trợ bàn phím, Escape, khôi phục focus, `prefers-reduced-motion`, nút tắt hiệu ứng và canvas dự phòng khi WebGL không khả dụng.

## Chỉnh sửa

| File | Nội dung |
| --- | --- |
| `dist/index.html` | Giới thiệu, chuyên môn, liên hệ, metadata |
| `dist/app.js` | Sáu dự án, bộ lọc, dialog, ASCII reveal, cài đặt chuyển động |
| `dist/styles.css`, `dist/motion.css` | Bố cục, responsive, gallery và hình thức |
| `dist/hero.css` | Typography, ba cảnh hero, menu theo chiều cuộn và bố cục hero responsive |
| `dist/scene.js` | Cảnh Three.js, vật liệu và bộ chuyển ASCII |
| `dist/gallery.js` | Gallery desktop/mobile và điều hướng |
| `dist/motion.js` | Các chuyển động theo cuộn và con trỏ |
| `dist/orbit.js` | Canvas ASCII dự phòng với dấu hội thoại và ký hiệu code |
| `dist/assets/projects` | Ảnh thực tế của sáu sản phẩm |

Facebook: https://www.facebook.com/inf.medias. GitHub: https://github.com/phuphung330.

Xem [nguồn ảnh](docs/assets.md), [ghi nhận kiểm tra](docs/verification.md), [thiết kế hero và chuyển động V3](docs/hero-v3.md) và [thư viện bên thứ ba](dist/vendor/THIRD-PARTY.txt).

## Hosting

Site ID đã lưu trong `.openai/hosting.json`. Thư mục xuất bản là `dist`. Giữ Site ID này khi cập nhật. Các bản nghiên cứu và ảnh QA nằm ngoài artifact xuất bản. Google Fonts có font hệ thống dự phòng khi mất mạng.
