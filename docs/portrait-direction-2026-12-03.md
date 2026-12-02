# Hướng chân dung cho portfolio Phú Phùng

Tham chiếu chuyển động và nhịp bố cục: [Dennis Snellenberg](https://dennissnellenberg.com/). Tham chiếu ánh sáng và màu ảnh: ảnh mockup do Phú gửi, với chân dung bán thân ở giữa, da ấm, nền tối và ánh sáng mềm.

## Kết quả quan sát

Khảo sát frontend công khai theo quy trình Observe → Capture → đối chiếu source của `reverse-skill-router` (nhánh JS frontend). Dùng Playwright và HTTP GET. Bản chụp và các đoạn CSS/JS gốc chỉ dùng để nghiên cứu trong `research/dennis-motion-2026-12-03/`.

| Chi tiết | Bằng chứng ở trang tham chiếu | Bản Phú |
| --- | --- | --- |
| Màn chào mỗi lần tải lại | `initLoaderHome` trong [index-new.js](https://dennissnellenberg.com/assets/js/index-new.js) đổi các câu chào và kéo panel ra khỏi viewport. | “Phú Phùng” → “English Teacher” → “Web Developer” → “6+ năm giảng dạy”. Một tấm nền cùng tông với hero vuốt lên, lộ mép cong. Có thể bỏ qua bằng Tab, Escape hoặc chạm màn chào. Đường dẫn thẳng tới dự án và thao tác Back/Forward mở ngay vào nội dung. |
| Hero và dòng tên | Hình người ở giữa, thông tin vai trò ngoài vùng mặt, tên chữ sans rất lớn chạy ngang phần thân dưới. `initScrollLetters` lặp hai bản liền nhau và đổi timescale theo chiều cuộn. | Hai cột thông tin quanh ảnh Phú Phùng. Dòng tên chạy phía trước phần thân áo và tự đổi tương phản ở light mode. “Web Developer” có một đợt quét ASCII ngắn mỗi giây khi còn trong vùng nhìn. |
| Cuộn, link và phần việc | Locomotive Scroll cấp vị trí cho ScrollTrigger trên desktop. Chữ đổi chiều theo cuộn. | Lenis làm mượt con lăn và trackpad, giữ cuộn gốc cho cảm ứng và bàn phím. Chữ tăng tốc theo vận tốc cuộn và trở lại nhịp nền khi dừng. Ảnh, tiêu đề và thẻ dự án dịch chuyển theo vị trí trong khung nhìn. |
| Footer | Mép trắng hình cung co chiều cao khi footer vào màn hình. | Mép nền sáng co lên theo tiến độ cuộn, còn một dải mỏng ở đáy trang. Cuộn ngược mở lại đường cong. Footer dùng xanh navy. |
| Menu bên phải | Tấm menu trượt ngang, nền phía sau tối dần, các liên kết vào lệch nhịp. | Nút Menu cố định, panel xanh nhạt trượt hai chiều. Bấm nền, Escape hoặc nút đóng để thoát. Liên kết cuộn đến mục tương ứng. |
| Kiểu chữ và nền | Trang dùng font riêng “Dennis Sans”, màu trung tính, cỡ chữ lớn để tự tạo điểm nhấn. | DM Sans và nút đổi theme. Light mode mặc định dùng nền xám sáng `#dfe2e2` và chữ tối cho cả hero lẫn màn chào. |

ASCII dùng core [ascii-reveal](https://github.com/quanhoangindex/ascii-reveal) đang có trong repo. Tiêu đề, đoạn giới thiệu, tên và mô tả dự án chạy decode khi vào khung nhìn. Ảnh dự án chạy dither lấy màu từ ảnh thật, theo từng ảnh. Lưới ưu tiên khung lớn cho IELTS Lab và SpeakLoop trên desktop.

## Ảnh chân dung

Ảnh `dist/assets/phu-phung-portrait.webp` dùng ảnh gốc do Phú gửi. ImageGen tách nền và tạo bù hai mép vai, tay áo bị cắt, giữ suit navy, sơ mi xanh nhạt, cà vạt đỏ rượu, kính và tư thế. Ảnh có viền trong suốt hai bên, mép dưới nối với đáy hero. CSS đặt ảnh trên nền xám sáng và điều khiển phần chuyển động. Ảnh nằm trong HTML để hiển thị ngay cả khi JavaScript tắt.

Prompt chỉnh ảnh trong ImageGen:

> Precision OUTPAINT of the single attached original portrait of Phú Phùng. This is an image edit of only this person wearing his exact original navy three-piece suit, original light blue shirt, original burgundy tie and thin wire glasses. Preserve his identity, head, original expression, forward gaze, pose, neck proportions, suit lapel, pocket and chest as photographed. Do not replace anything with another person's clothes, do not change his body orientation. The input was cut flat down both vertical edges through the navy jacket. EXPAND the canvas to the left and right, extending the existing jacket material at those edges, painting only the missing outer shoulder slopes and anatomically natural rounded upper sleeves continuing from the existing shoulder lines. Arms in a relaxed posture down at the sides. Reconstruct enough of each outer sleeve that it genuinely curves along its existing human body outline; never an unnaturally straight vertical clipping line. Neither shoulder nor either outer upper arm should touch the picture's left or right boundary: leave at least 7% of the frame width as genuine transparent breathing room on each side below the shoulders. Frame a centered half-length portrait with exactly ONE intentional crop edge across lower torso and sleeves at the bottom. Keep the whole hair outline, 3% transparent headroom. Result ideally closely square 5:6 portrait, width around 80–90% of height. The face is roughly one third the width of the combined shoulders, keep face size and anatomy relative to the original subject. Isolate the complete figure with clean alpha and no tinted halo, nothing in the background. Preserve original near-front studio look with only soft neutral tonal grading, subtle warm skin and a navy suit; no glamour retouch, no grin, no printed words, graphics, splashes, props or glow. The final subject silhouette with transparencies will be laid behind foreground typography on a website. The source photo, identity, suit and original pixels are the priority. Outpaint visibly missing left and right garment edges only.

## Kiểm tra local

`npm run dev` tại repo; mở `http://localhost:4173/`. Đã chạy `npm run check` và `qa/verify-portrait-direction.js` bằng Playwright. Đã thử mở màn chào và hero, cuộn hai hướng, các khổ 320–3840px, đổi theme, giảm chuyển động, JavaScript tắt, lọc dự án, deep link, Escape và zoom 1:1. Bài kiểm tra viền ảnh và lớp chữ chạy đạt ở 320, 390, 768, 1024, 1440 và 1920px. Ảnh kiểm tra nằm ở `qa/portrait-*.png`.
