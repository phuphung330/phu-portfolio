# Kiểm tra V5 — 2026-12-02

- **Mốc nền tảng (HEAD)**: `cc64da465f5291da2a44feca86a746ced318bbe7` + thay đổi V4 local đã được bảo toàn, nâng cấp lên V5 theo `docs/superpowers/plans/2026-12-02-portfolio-antigravity.md`.
- **Trạng thái hosting**: **Chưa triển khai lên hosting** (chỉ triển khai và nghiệm thu local theo yêu cầu gói bàn giao).
- **`npm run check` & `git diff --check`**: Đạt (`node --check` 11 module JS trong `dist/`, 20 tài nguyên local, 6 ảnh & landmark dự án, đúng 1 thẻ `<h1>`, toàn bộ anchor và liên kết FB/GitHub đã xác minh).
- **`qa/verify-v5.js`**: **66/66** assertion qua, 0 `pageerror` runtime.
- **`qa/verify-v5-resilience.js`**: **12/12** assertion qua, 0 `pageerror` runtime.
- **Tổng V5**: **78/78** kiểm tra tự động qua trên Chromium (Playwright CLI), kết hợp kiểm tra trực quan các ảnh chụp tại `qa/v5-qa/` và đối chiếu baseline tại `qa/v5-baseline/`.

## Ma trận nghiệm thu V5 (M01–M08)

| ID | Hạng mục kiểm tra | Kết quả | Bằng chứng đo thực tế |
| --- | --- | --- | --- |
| M01 | 320×568, 390×844, 768×1024, 1024×768, 1440×1000, desktop thấp 1366×750, mobile xoay ngang 844×390 | Pass | 0px tràn ngang trên cả 7 viewport; H1 + 2 CTA hiện rõ trong khung đầu; menu mobile disclosure đóng bằng Escape và trả focus về `#nav-toggle`. |
| M02 | Theme Hệ thống / Sáng / Tối, refresh, đổi OS live, chặn `localStorage` | Pass | Mặc định `system` theo OS; chọn thủ công lưu vào `phu-portfolio-theme` và giữ qua reload; quay về `system` xóa key và bắt sự kiện đổi OS trực tiếp; chặn `localStorage.setItem` vẫn đổi theme an toàn; ảnh chụp giữ `filter: none` và `object-fit: contain`. |
| M03 | 6 dự án theo thứ tự, 4 bộ lọc, deep link `#project-<slug>`, Back/Forward, Escape, zoom 1:1 | Pass | Đủ 6 dự án (`ielts-lab`, `englab`, `p101`, `meowclass`, `english-gamfi`, `speakloop`); bộ lọc trả 6/3/3/1 và giữ focus nút lọc; Back đóng dialog & mở khóa cuộn, Forward mở lại; vào thẳng `/#project-speakloop` đóng về `#work`; chỉ EngLab & P101 hiện link live. |
| M04 | Vòng đời ASCII ảnh: chậm mạng/hủy race, pixel glyph thật, zoom/filter/theme cleanup | Pass | Fixture trì hoãn `englab.png` hủy trước khi decode → 0 `[data-ar-m]` và 0 `.ar-overlay`; xác nhận pixel alpha vẽ thật: **316.552 px** (dialog) và **136.522 px** (thẻ IELTS Lab); zoom/Escape/filter/theme hủy tức thì và trả `opacity: 1`. |
| M05 | Hero 2 chiều, pin ≤ 1.4vh, Three.js demand render, desktop thấp | Pass | Pin desktop `1350px` (≤ `1400px` = 1.4vh); `p = 0.08 / 0.50 / 0.91` xuôi và ngược hội tụ cùng pose (≤ 1px); bấm nav `#work` không bị kẹt pin; Three.js idle 0 `drawElements` trong 500ms, vẽ lại khi hover; `1366×750` tự bỏ pin. |
| M06 | Reduced motion, tắt JS, mất WebGL, chặn Google Fonts, ảnh lỗi | Pass | Reduced motion không tải `three.module.js`, bỏ pin, hiện SVG fallback, 0 ASCII chạy; tắt JS vẫn đọc đủ 6 dự án + FB/GitHub và ẩn toàn bộ `[data-js-only]`; `webglcontextlost` rơi về `#ascii-orbit`; chặn font 0px overflow; ảnh lỗi giữ khung tỉ lệ (`h=339px`) và ASCII tự skip sạch. |
| M07 | Tương phản WCAG, skip link, vùng bấm ≥ 44×44px, zoom 200% | Pass | Light contrast: `6.71:1`–`15.46:1`; Dark contrast: `8.37:1`–`16.42:1` (tất cả ≥ 4.5:1); Tab đầu tiên focus `.skip-link` hiện ngay lập tức; các nút chính đều ≥ `44×44px`; viewport zoom 200% (`720×500`) đạt 0px overflow. |
| M08 | Cold run 3 lần (CLS, LCP, JS payload), `pagehide` | Pass | JS khởi tạo trước 3D: **84.9 KiB gzip** (`230.1 KiB raw`, mục tiêu ≤ 160 KiB); Three.js (`413.6 KiB gzip`) defer sau first paint; Desktop median **CLS `0.0102`**, **LCP `492ms`** (`docHeight` giảm từ `13.328px` ở V4 xuống `8.461px`); Mobile 390px median **CLS `0.0325`**, **LCP `288ms`**; `pagehide` giải phóng sạch ASCII. |

## Quyết định kỹ thuật & giới hạn còn lại

- **Core `ascii-reveal`**: Giữ bản đã vendor `dist/vendor/ascii-reveal.js` (SHA-256 `AA39C57B...`, revision `f602e20`) thay vì thay bằng `upstream/dist/core.js` (`8BFF869F...`), vì toàn bộ bài test P0/M04 về decode, dither pixel thật, cancel và cleanup đều đã pass ổn định qua lớp lifecycle mới ở `dist/reveal.js`.
- **Ảnh nguồn**: Đã chỉnh `meowclass.png` về đúng kích thước thật `1280×720` trong HTML và `projects.js`. Giữ nguyên 6 ảnh chụp thật trong `dist/assets/projects/` (không cắt xén hay nén mất chi tiết chữ; lưu ý `english-gamfi.png` là byte JPEG mang đuôi `.png` từ nguồn gốc, trình duyệt giải mã bình thường).
- **Thiết bị/trình duyệt chưa kiểm thực tế**: Chưa kiểm trên iPhone/iPad Safari vật lý, Firefox thực tế, hoặc screen reader thật (NVDA/VoiceOver); đo CLS/LCP là số liệu lab trên Chromium local, không phải dữ liệu người dùng thực (RUM).

---

## Kiểm tra V4 — 2026-10-29

- `npm run check`: cú pháp 8 module, 15 tài nguyên local, sáu ảnh dự án, anchor và liên hệ đều qua. `git diff --check` không có lỗi whitespace.
- `qa/verify-portfolio.js`: **33/33** kiểm tra gallery, bộ lọc, dialog, ảnh gốc, bàn phím và giảm chuyển động.
- `qa/verify-hero-v3.js`: **32/32** kiểm tra hero ba chương, cuộn ngược, menu và viewport 390/768/1440px trên source V4.
- `qa/verify-v4.js`: **30/30** kiểm tra theme theo OS/lưu lựa chọn, pixel glyph thực sự được vẽ, ảnh chỉ chạy ASCII khi dừng trong khung, hủy raster khi di chuyển/zoom, đổi dự án nhanh, cleanup khi tắt motion, không tràn ngang ở 360/390px và giữ slide khi mobile chỉ đổi chiều cao.

Tổng **95 assertion qua**, không ghi nhận lỗi JavaScript trong các lượt. Sau chỉnh sửa cuối ở close handler, đã chạy lại toàn bộ 30 kiểm tra V4. Bằng chứng EngLab bắt đầu ASCII tại x=424..1343 trên viewport rộng 1440px, toàn bộ frame trong màn hình; trước sửa bắt đầu tại x=1747px, ngoài màn hình. Kiểm tra dữ liệu alpha canvas xác nhận glyph thực sự có pixel, không chỉ dựa vào sự tồn tại của overlay.

Đếm lời gọi WebGL drawElements xác nhận renderer không vẽ thêm khi pose đứng yên và tiếp tục vẽ khi con trỏ tương tác. Đây không phải benchmark FPS. Capture sáng/tối, ảnh glyph giữa hiệu ứng, dialog, about, footer và mobile ở `qa/v4-*.png`; log kết quả V4 và hero ở `qa/verify-*-result.log` (local, không đưa lên site).

Đã kiểm tra trực quan các capture. Chưa kiểm tra Safari/iOS vật lý. Cảnh báo compiler precision shader trên GPU Windows vẫn không làm mất cảnh Three.js. Chi tiết thay đổi ở [motion-v4.md](motion-v4.md).

## Kiểm tra V3 — 2026-10-29

Đã chạy lại `npm run check` và hai lượt browser QA trên source V3:

- `qa/verify-portfolio.js`: **33/33** kiểm tra gallery, bộ lọc, dialog, ảnh gốc, bàn phím, liên hệ và tùy chọn chuyển động.
- `qa/verify-hero-v3.js`: **32/32** kiểm tra ba cảnh hero, trạng thái và vị trí chữ khi cuộn xuống/cuộn ngược, menu theo chiều cuộn, bàn phím, tắt hiệu ứng và bố cục ở 390/768/1440px.

Tổng cộng **65 assertion qua**, không có lỗi JavaScript runtime trong hai lượt. Ảnh hero mới ở `qa/v3-final-*.png`. Các capture xác nhận không còn ảnh app thả trôi, dấu hội thoại chuyển thành code, và chữ nằm trong khung. Một lỗi menu còn nằm ngoài màn hình sau khi tắt motion đã được sửa bằng dọn tween và khôi phục transform; regression check đã qua.

Chuyển cảnh hero được kiểm tra cả hai hướng ở cùng vị trí cuộn; transform chữ trở về đúng trạng thái tương ứng. Gallery mobile vẫn dùng vuốt native; hero dùng timeline cuộn ngắn riêng và bỏ pin khi giảm chuyển động. Chưa kiểm tra trên Safari/iOS vật lý. Cảnh báo precision shader của GPU Windows vẫn có thể xuất hiện, nhưng render được và không có lỗi runtime.

## Lượt kiểm tra trước — 2026-10-26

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
