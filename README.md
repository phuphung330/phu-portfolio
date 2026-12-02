# Phú Phùng — English Teacher & Web Developer

Portfolio của Phú: giáo viên tiếng Anh với 6+ năm kinh nghiệm (IELTS, phát âm, giao tiếp, online) và web developer xây dựng các sản phẩm phục vụ học và dạy tiếng Anh. Nội dung chính tiếng Việt, headline tiếng Anh, đầy đủ sáu dự án với ảnh giao diện thực tế.

## Chạy local

Cần Node.js. Trang chạy trực tiếp từ thư mục `dist`, không cần bước build.

```sh
npm run dev
```

Mở http://localhost:4173. Kiểm tra cú pháp module, tài nguyên local, 6 ảnh dự án, anchor và liên kết liên hệ bằng:

```sh
npm run check
```

Kiểm tra màn chào, hiệu ứng cuộn và luồng dự án bằng Chromium khi server local đang chạy:

```powershell
playwright-cli -s=phu-portrait open http://localhost:4173/
playwright-cli -s=phu-portrait run-code --filename=./qa/verify-portrait-direction.js
playwright-cli -s=phu-portrait close
```

Hướng hiện tại dùng hero chân dung, chữ tên chạy ngang và màn chào vuốt lên. Phần dự án có bộ lọc, URL chi tiết và ảnh gốc có thể phóng 1:1. Xem phân tích reference, cách đưa ảnh thật vào hero và kết quả kiểm tra ở [Hướng chân dung](docs/portrait-direction-2026-12-03.md).

## Hosting

Site ID đã lưu trong `.openai/hosting.json`. Thư mục xuất bản là `dist`. Hướng chân dung hiện đã được kiểm tra local; chỉ cập nhật website đang host khi có yêu cầu triển khai riêng.
