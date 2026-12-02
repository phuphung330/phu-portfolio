# Phú Portfolio V5 Implementation Plan

> **For Antigravity:** Thực hiện tuần tự theo checkbox. Nếu môi trường có Superpowers và cho phép, dùng `superpowers:executing-plans` hoặc `superpowers:subagent-driven-development`. Tự kiểm phần đang làm trước khi chuyển bước. Tệp này là yêu cầu bàn giao, không phải chỉ thị để xuất bản ngay.

**Goal:** Hoàn thiện portfolio của Phú thành trang dễ khám phá sáu dự án, dễ đọc trên mobile và có ASCII/3D mượt với cả sáng, tối và giảm chuyển động.

**Architecture:** HTML tĩnh chứa nội dung chính, CSS token chia vai trò, JS module tăng cường theo từng vùng. ASCII core đã vendor giữ quyền vẽ glyph, lifecycle app quản lý decode và cancel. Three.js dựng biểu tượng ngôn ngữ → code có fallback tĩnh. Work là danh mục dọc kèm dialog cho ảnh và case study.

**Tech Stack:** HTML/CSS, ES modules, Node static preview, GSAP/ScrollTrigger và Three.js đã vendor, ascii-reveal core đã vendor, Playwright CLI. Không cần chuyển sang React/Vite.

**Spec:** [Kết quả UX/UI audit](../../ascii-reveal-ux-audit-2026-12-02.md). Đọc thêm `docs/motion-v4.md`, `docs/assets.md`, `docs/verification.md` và `research/ascii-demo-2026-12-02/browser-evidence.json`.

## 0. Khởi động đúng workspace

- [ ] Mở `D:\coding\phu-portfolio`. Nếu nhận ZIP, giải nén ở một thư mục riêng. `docs/` và `research/` trong ZIP có cùng đường dẫn tương đối như repo. Archive nghiên cứu không chứa toàn bộ portfolio. `baseline/` chứa bản lưu thay đổi V4 áp dụng lên đúng commit nêu trong `baseline/README.md`. Nếu đã có V4 tại repo gốc, dùng repo hiện hữu.
- [ ] Chạy `git status --short`, `git rev-parse HEAD`, `git diff --stat` và đọc `AGENTS.md` nếu có. Mốc lúc bàn giao là `cc64da465f5291da2a44feca86a746ced318bbe7` + thay đổi V4 chưa commit. Đặc biệt giữ `dist/reveal.js`, `dist/theme.js`, `dist/theme.css`, `docs/motion-v4.md` đang untracked. Nếu phải tạo nhánh/worktree, bảo toàn local diff trước, đưa cả untracked files qua và xác nhận `git diff` tương ứng. Archive không phải lý do để reset working tree hiện có.
- [ ] Chạy `npm run check` và `npm run dev`. Mở `http://localhost:4173/`; chụp hero/work/dialog/contact ở 1440×1000, 768×1024, 390×844, sáng và tối. Dùng `qa/verify-portfolio.js`, `qa/verify-hero-v3.js`, `qa/verify-v4.js` nếu thư mục QA còn trong workspace. Đọc kết quả tháng 10 như lịch sử, kiểm lại trên checkout thật. Cập nhật các assert pin gallery khi thay layout có chủ đích, giữ nguyên invariant ảnh, nền, focus và reduce.
- [ ] Mở `research/ascii-demo-2026-12-02/contact-sheet.png` và ảnh 01/04/06/09/13. So sánh với audit. Đọc source upstream theo symbol được chỉ định trước khi mang một pattern sang. `deployed/` là mẫu nghiên cứu và `upstream/` thuộc repo khác, đều nằm ngoài `dist/` của portfolio.
- [ ] Tạo worksheet QA ngắn gồm cột Scenario, Width, Theme, Motion, Result, Evidence. Ghi snapshot V4 và số đo baseline trước khi sửa. Mỗi phase dưới đây phải có một diff review được và một luồng test độc lập.

## Ràng buộc và quyết định thiết kế

- Hồ sơ hiển thị **Phú**. Headline tiếng Anh, nội dung/điều khiển tiếng Việt. Có 6+ năm giảng dạy, IELTS, phát âm, giao tiếp, online và vai trò web developer. Không suy diễn năm làm dev, học viên, band score, lời chứng thực, metrics hay URL.
- Sáu dự án theo thứ tự IELTS Lab, EngLab, P101, MeowClass, English Gamfi, SpeakLoop. Giữ ảnh thật từ `dist/assets/projects/`, alt riêng, ảnh đầy đủ trong khung và liên kết ảnh gốc. Link live chỉ lấy từ dữ liệu đã xác minh, hiện có EngLab và P101. FB ghi “FB” → `https://www.facebook.com/inf.medias`; GitHub → `https://github.com/phuphung330`.
- Hướng triển khai mặc định: một hero typography + dấu hội thoại/code, tiếp đến About ngắn, Work dạng index 2 cột hoặc 1 cột, Expertise, Contact. Dùng spacing/rail/nhịp bề mặt học từ demo, và chiều sâu/scrub đã có. Không nhân bản trang demo hoặc dùng ảnh, mascot, logo và copy của nó. Chỉ ghi nâng cấp upstream là complete sau test riêng.
- Chốt visual: nền light ivory `#f5f3eb`, copy ink `#1d1d20`, cobalt `#2525e8`; nền dark `#12131a`, raised `#191a24`, copy `#f0eef5`, lilac `#b4b0ff`; lime `#efff83` là accent cho hero/CTA có chữ ink. Dùng lại Bricolage Grotesque cho display, DM Sans cho đọc, IBM Plex Mono cho nhãn trạng thái. Không đổi màu ảnh chụp bằng filter. Điều chỉnh token nếu đo tương phản chưa đạt.
- Ngân sách chấp nhận đề xuất cho V5: max-width nội dung 1320px, gutter `clamp(20px,4vw,64px)`; khoảng chuyển section 56–112px. Body 15–18px, line-height 1.55–1.75; project thumbnail/tên/CTA đọc được cả ở 320px. Control chính hướng tới hit target 44×44 CSS px; text thường 4.5:1, chữ lớn và viền focus/control 3:1.
- Chuyển động là tăng cường. Chế độ off hoặc OS reduced ưu tiên HTML tĩnh, không pin, không ticker chạy, không GIF/Canvas loop và không tự replay. Có CTA dễ thấy từ frame đầu và luôn có đường skip hero.

## File ownership

| File | Trách nhiệm sau thay đổi |
| --- | --- |
| `dist/index.html` | Landmarks, section order, nội dung căn bản và đủ 6 thẻ dưới dạng HTML, anchor/CTA, dialog shell và fallback. |
| `dist/styles.css`, `dist/hero.css`, `dist/motion.css`, `dist/theme.css` | Base, token, layout theo section và animation state. Xóa selector cũ sau khi đối chiếu HTML/chụp parity. |
| `dist/app.js` | Composition: theme/motion events, khởi tạo theo khả năng, không clone business logic. |
| `dist/projects.js` | Mới, lưu details case study hoặc đọc tóm tắt trực tiếp từ DOM; export `getProject(id)` trả record hoặc `null`. |
| `dist/gallery.js` | Đổi từ filmstrip sang index/filter. Export `createGallery({ onFilterChange })` → `{ showProject, destroy }`. `showProject(id)` xác thực trước, bỏ filter nếu cần và trả thẻ hoặc `null`. |
| `dist/project-dialog.js` | Mới, reader/dialog, focus, hash routing, zoom/ảnh gốc, cleanup. Export `createProjectDialog({ getProject, showProject, reveals })` → `{ open(id, trigger), close(), destroy() }`. |
| `dist/reveal.js` | Sửa một nơi, quản lý một run trên mỗi target, priority, cancel và kết quả. |
| `dist/theme.js` | Script classic trong head, quản lý 3 lựa chọn và event. |
| `dist/motion.js`, `dist/scene.js`, `dist/orbit.js` | Timeline, sculpture/render theo nhu cầu, fallback. Mọi factory có teardown. |
| `scripts/check.mjs`, `package.json`, `qa/` | Static checks và browser regression, tài nguyên QA nằm ngoài artifact triển khai. |

## 1. P0 — HTML, nhịp nội dung và đường đi

- [ ] Trong `dist/index.html` đặt một `h1` thật chứa tên/vai trò, ví dụ “Phú — English teacher & web developer”. Visual headline “I TEACH ENGLISH.” là phiên bản trình bày của thông điệp; tránh đọc hai H1. Cho dòng “6+ năm dạy IELTS, phát âm và giao tiếp, cả online” xuất hiện ngay frame đầu. Hai action cụ thể là “Xem dự án” đến `#work` và “Liên hệ” đến `#contact`. Bỏ nhãn trùng chức năng ở bên dưới sau khi kiểm screen reader snapshot.
- [ ] Đặt skip link thật trỏ `#work` hoặc `#main-content`, đảm bảo vùng đích có focus khi nhảy bằng bàn phím. Nav chính có Về mình, Dự án, Liên hệ và theme. Dưới 640px cho link phụ vào disclosure có `aria-expanded`, click ngoài và Escape, trả focus về trigger nếu Escape. Không để menu bị dịch ngoài màn hình khi đang mở/focus/dialog.
- [ ] Chuyển Work thành 6 `article` theo DOM order, có `id="project-<id>"` và `h3`. Desktop đủ 2 cột, đề xuất tôn vinh IELTS Lab và EngLab bằng diện tích ảnh và spacing, không đảo DOM order. Dưới 768px một cột. Mỗi card chứa mục đích, một dòng đoạn giới thiệu và một link điều hướng. About ngắn hơn Work, Expertise 3 nhóm, Contact nêu rõ dạy học và web.
- [ ] Chỉ render nút JS như filter/replay sau khi app đã bind handler; baseline không JS vẫn thấy nội dung, contact và ảnh thật. Cho mỗi project có anchor và tóm tắt usable khi JS không sẵn sàng. Nav/footer dùng hash chuẩn để Back/Forward hoạt động. Xóa focus style clipping ở các rail có `overflow`.
- [ ] Test: tắt JS → 6 `article` + FB/GitHub vẫn có; nhấn Tab ở frame đầu → skip link thấy được và dẫn đúng; resize 320/390/768/1024/1440 → `scrollWidth <= innerWidth` và CTA + tên Phú trong khung đầu. Chạy `npm run check`; đối chiếu ảnh light/dark ở 390/1440. Commit đề xuất `feat: make portfolio sections discoverable without motion`.

## 2. P0 — Project index, case study và route

- [ ] Dùng identity mẫu `{ id, title, categories, summary, context, approach, features, tech, image: { src, alt, width, height }, liveUrl }`. Lấy số liệu/kỹ thuật đúng từ `app.js` và `docs/assets.md`. Khi chỉ biết mô tả sản phẩm, bỏ phần số liệu thay vì dùng quote hoặc chức danh tự gán. Giữ `learning` = 3, `speaking` = 3, `teaching` = 1 như hiện tại trừ khi user xác nhận taxonomy mới.
- [ ] `gallery.js` nghe click filter một lần bằng delegation. Set `hidden` trên article, cập nhật `aria-pressed`, counter polite một lần, gọi `onFilterChange()` để cancel raster ảnh đang chạy. Không đặt horizontal scroll lock hay pin cho danh mục mới. Scroll anchored focus chỉ xảy ra khi user mở một deep link. Nút lọc giữ focus khi chọn. Đừng khiến mọi cạnh của card thành nút replay.
- [ ] `project-dialog.js` biến link `#project-englab` thành open có id hợp lệ. Click link thông thường mới `preventDefault`; modifier/mở tab mới giữ nguyên. Khi open từ danh mục, push một history entry có `state.portfolioProjectId` và giữ hash trước mở. Back/Forward đồng bộ UI qua một hàm `syncFromLocation()` dùng `popstate`+`hashchange` idempotent. Nếu vào URL trực tiếp và bấm Đóng, dùng `replaceState` về `#work`, tránh đưa khách về site trước. Hash khác giữ hành vi anchor bình thường.
- [ ] Dialog dùng `showModal()` và `aria-labelledby` trỏ title, focus nút Đóng, trả focus về link mở nếu còn visible. Khi không còn trigger, focus `#work-title` hoặc thẻ do deep link tìm được. Nếu `showModal` không dùng được, link vẫn nhảy vào article. Đóng bằng Escape, nút và backdrop. Close event cũ sau reopen không được unlock nền. Ảnh mở bằng fit contain, có nút “Phóng to 1:1” và “Mở ảnh gốc”; giữ scroll riêng trong khung. Không thêm giả thiết nguồn ảnh thứ hai nếu dataset chỉ có một ảnh.
- [ ] Thêm nút nhỏ “Xem hiệu ứng ASCII” trong dialog, đặt trạng thái idle/đang chạy và cho quay về ảnh thường. Gợi ý dùng segmented “Ảnh gốc / ASCII” chỉ khi người xem hiểu ASCII là hiệu ứng xem ảnh, không phải một bản ảnh khác. Nhân bản pattern Preview/Code của demo theo nhu cầu dự án. Mở dialog mặc định ảnh thật, không che nội dung trong lần mở.
- [ ] Tests: vào từ filter rồi bấm project → Back đóng tập trung đúng, Forward mở lại đúng. Dán URL `/#project-speakloop` vào tab mới → đúng ảnh, đóng ở Work. Chuyển nhanh giữa hai project → lock và focus còn đúng. 4 filter cho 6/3/3/1. Test ảnh góc trái/phải/chi tiết/zoom, URL ảnh thật; không có nút live khi `liveUrl` trống. Commit `feat: add project index and shareable case studies`.

## 3. P0 — ASCII lifecycle và công thức reveal từng vùng

- [ ] Bắt đầu bằng fixture Playwright trì hoãn riêng ảnh project (dùng `page.route('**/assets/projects/englab.png', ...)` trong localhost). Mở EngLab → đổi filter/bấm Escape hoặc zoom trước khi ảnh decode → cho request hoàn thành, assert không còn `.ar-overlay` hoặc `[data-ar-m]` thuộc run cũ. Sau đó mở lại và chụp giữa hiệu ứng, assert số pixel có alpha khác 0 của canvas > 500 tại desktop 1440×1000. Kiểm case reset theme và resize lúc effect. Đừng dùng riêng `canvas.count()` để chứng minh hiệu ứng.
- [ ] Trích options trong `dist/reveal.js`, dùng hợp đồng `play(target, { kind, preset, origin, signal }) → Promise<'done'|'canceled'|'skipped'>`, `cancel(target)`, `cancelAll()`. `kind` là `'hero'|'heading'|'image'|'detail'`. Chuẩn hóa origin thành `center`, `top-left`, `pointer` hoặc `{x,y}` theo viewport. Dùng center trên touch. Caller lấy kết quả để phân biệt một effect thực sự hoàn tất với run bị ngắt hoặc không đủ điều kiện.
- [ ] Mỗi target có một run object, token, source ảnh, controller và chức năng cleanup. Nếu ảnh chưa sẵn sàng, tối đa một wait có thể cancel; race giữa decode, abort và deadline 700ms kể từ lúc request effect. Sau resolve kiểm lại token, signal, `isConnected`, hidden, motion policy, `naturalWidth` và `currentSrc`. Check geometry cuối ngay trước controller: ảnh nằm trong viewport và clip scroller, rect không thay >2px giữa hai RAF. Nếu không đạt thì resolve skipped và ảnh vẫn đọc được. Chỉ một media reveal đồng thời. Dialog user-triggered ưu tiên hơn heading tự động và cancel media đang chạy.
- [ ] Trình tự triển khai:

```js
// Thiết kế thuật toán, nối biến với hợp đồng phía trên.
const run = claim(target, options);
try {
  if (options.kind === 'image') await waitUntilDecoded(run, 700);
  if (!owns(run) || !eligible(run)) return 'skipped';
  const snapshot = await stableRect(run, 2);
  if (!owns(run)) return 'canceled';
  if (!snapshot || !eligible(run, snapshot)) return 'skipped';
  run.controller = createAsciiReveal(target, controllerOptions(run));
  await run.controller.reveal(runOptions(run));
  return owns(run) ? 'done' : 'canceled';
} finally {
  disposeOwnedRun(run);
}
```

  `claim` đăng ký hoặc thay run cũ. `owns` so sánh reference trong map và abort. `eligible` kiểm điều kiện đọc ở bước trước. `stableRect` đo hai RAF và trả rect hoặc null. `disposeOwnedRun` hủy controller của run đó và chỉ xóa map nếu cùng owner. Cài `catch` hẹp: lỗi decode/timeout → skipped, abort → canceled, lỗi engine → skipped với fallback ảnh gốc. Tránh destroy controller hai lần bằng cách lấy reference ra và gán null trước khi destroy.

- [ ] Cho CSS một ảnh gốc mờ khoảng .16 hoặc overlay-only trên screenshot làm baseline kiểm tượng chớp trống. Với ảnh rất sáng hoặc dark capture ảnh đối chứng. Ảnh đạt opacity 1 sau kết thúc/hủy, glyph không chồng browser chrome. Cực đoan như transform hiện thân, opening navigator bar, lọc nhanh → bỏ lượt đó. Không block page load để đợi webfont hoặc ảnh.
- [ ] Lịch hiệu ứng theo vùng: (a) hero decode chữ nhấn một lần kinh nghiệm 350–600ms tiếp theo intro; (b) chapter build terminal nhẹ chỉ khi chapter settled, cooldown ≥900ms, tối đa một lần mỗi hướng/cycle; (c) About và Expertise decode một h2 mỗi vùng khi đủ trong viewport; (d) thumbnail có dither tự động chỉ trên ảnh nổi bật đầu tiên khi đứng yên hoặc user yêu cầu; (e) modal chủ động dither ảnh; (f) Contact decode một từ hoặc một burst hữu hạn. Paragraph/CTA/focus label giữ glyph thật. Không replay khi đang cuộn nhanh. Không thêm fake skeleton delay cho ảnh đã cache.
- [ ] Kiểm từ `data-ar-m` bằng real test, skin màu, `objectFit==='contain'`, `filter==='none'`, zoom return, scroll/reduced/theme change. Test media timeout, cache hit, lỗi ảnh, stale src và reuse target. Sau tất cả `[data-ar-m],.ar-overlay` phải hết với các test surfaces. Commit `fix: make ASCII image rendering safe across view changes`.

## 4. P1 — Hero nghệ thuật, lập ngữ pháp motion

- [ ] Trong `dist/hero.css` và `dist/motion.js`, dùng 3 cảnh sẵn “I TEACH ENGLISH → I BUILD THE WEB → MAKE IT CLICK”. Giữ H1/CTA hợp nghĩa từ đầu, minh họa 3D ở khoảng rỗng bên phải desktop, tránh chồng chữ khi tới connect. Chọn branch thử `pin <= 1.4 × viewport height` trên desktop cao ≥760px. Mobile và desktop quá thấp bỏ pin, chỉ giữ intro + sculpture + CTA và cuộn dọc tự nhiên. Tránh chỉ giải quyết chiều rộng.
- [ ] Chốt keyframes để test deterministic: teach rest tại p=.08, build rest p=.50, connect rest p=.91. Transition text out/in bằng translate Y + clip dòng, góc lật khoảng ±20°, không overshoot. GSAP scrub ~.55–.7s, easing entry power3.out. Không thêm smooth scroll JS thứ hai. Một phản hồi velocity nhỏ chỉ bật khi active, reset về 0 và tối đa khoảng ±.6°. Nếu có hysteresis thì dùng cho label trạng thái, không thay kết quả pose ở cùng progress.
- [ ] Để quote → code là visual chủ đạo. `scene.js` giữ renderer demand theo visibility/dirty và damp delta time. `orbit.js` vẽ fallback ở cùng kích thước. Dùng CSS/HTML hoặc ảnh preview tự tạo nằm ngay first paint, chỉ nâng lên 3D bằng `import('./scene.js')` sau paint khi hero visible, và bỏ import khi reduce/off. Không gỡ fallback cho đến khi renderer render thành công frame đầu. Khi `webglcontextlost` hoặc init throw, fallback đọc được. Giữ pointer drag trong canvas, touch pan-y, có nút chuyển 3D/ASCII cho cả bàn phím.
- [ ] Tận dụng reference Currents ở Contact chỉ bằng đường nhịp theo chữ hoặc một canvas 2D burst tự tạo. Không được che link, surface tĩnh ở reduced. Chỉ một cảnh nền động lớn đang chạy. Không tạo canvas cho từng link hoặc nhập lại scene dragon.
- [ ] Test: p .08/.50/.91 rồi về .50/.08 khớp pose (dung sai translate 1px/rotation .2° sau settle), không chồng CTA; canh scroll target Work không bị pin kẹt. Giới hạn desktop thấp 1366×768, mobile landscape 844×390, Android/iOS mô phỏng; disable WebGL và verify fallback; giữ idle scene 1s → drawElements không tăng. Hero phải đọc được khi block font và thư viện 3D tải chậm. Commit `feat: refine the scroll story and language-to-code scene`.

## 5. P1 — System theme, type, layout và tương phản

- [ ] `dist/theme.js`: `'system'|'light'|'dark'` là preference, `'light'|'dark'` là resolved. Key cũ `phu-portfolio-theme` giữ tương thích. `system` lưu bằng removeItem; dữ liệu invalid về system. Áp `documentElement.dataset.theme=resolved`, cập nhật `colorScheme` và meta trước CSS, phát `themechange` với `detail:{theme,preference}` khi state đổi. Bắt storage lỗi và media listener, cleanup theo lifetime. Không phụ thuộc Google Fonts.
- [ ] Header dùng popover nhỏ hoặc `fieldset`+radio bản địa với “Hệ thống”, “Sáng”, “Tối”. Accessible name của trigger nêu lựa chọn hiện tại. Quyền focus/Escape như menu, không khóa cả trang. Lưu khi thay option, mở lại giữ giá trị. Chủ động hủy ASCII đang chạy khi đổi màu. Dùng màu direct từ tokens, transition background/border/color 180–240ms có preference guard và fallback nếu filter/blend không hỗ trợ.
- [ ] Gom token `--surface`, `--surface-raised`, `--text-primary`, `--text-muted`, `--focus-ring`, `--divider`, `--brand-bg`, `--brand-ink`, `--ascii-accent`. Ghi rõ nhóm screenshot backdrop giữ màu riêng. Bỏ CSS V1 cũ của hero floating/shots/experience-sticker sau `rg` xác nhận không dùng. Giữ độ dày glyph của IBM Plex Mono ở mức vừa. Ưu tiên body dễ đọc, bớt uppercase nhỏ và caption trùng.
- [ ] Layout QA: rail không nhảy khi chuyển theme; desktop 2 cột, mobile 1 cột; xem zoom trình duyệt 200%; dark screenshot giữ màu. Playwright emulate light/dark, test thủ công thắng OS, chọn Hệ thống rồi đổi OS, refresh không nháy, localStorage bị chặn vẫn đổi được. Check contrast các token text/CTA vs nền. Commit `feat: add system theme and tighten the visual system`.

## 6. P1 — Loading, ảnh, performance và progressive enhancement

- [ ] Kiểm PNG thật theo natural width/height so với markup. Nếu tạo derivative preview, đặt `assets/projects/previews/<slug>-640.webp` và `...-1200.webp`, xuất từ file gốc, kiểm visual chữ trong ảnh, giữ PNG đường “Mở ảnh gốc”. Test gallery dùng contain. Đừng thêm derivative nếu không giảm bytes hoặc làm thiếu chi tiết. Gán `width,height,srcset,sizes,decoding` và lazy cho ảnh dưới fold; hero không dùng thumbnail app. Skeleton CSS chỉ cho duy nhất khung ảnh thật đang chờ nếu decode >150ms, có reserve tỉ lệ và status lỗi có fallback link.
- [ ] Đo baseline và candidate cùng một cấu hình máy/Chrome, 3 lần cold run, 1440 và mobile 390; lưu median, preset CPU/network, trace có tương tác Work/Filter/Modal. Budget đề xuất: CLS ≤.1, LCP ≤2.5s trên mobile mô phỏng và JS gửi trước CTA/hero usable ≤160KiB gzip (không tính JS 3D tải sau). Đo INP bằng test tương tác hoặc Event Timing, mục tiêu lab ≤200ms; không gọi lab score là dữ liệu người dùng thật. Nếu miss, tìm top long task bằng trace rồi cắt bundle khởi tạo hoặc hoãn font/scene; ghi số thực và chặn regression cảm nhận, đừng sửa UX mù theo số.
- [ ] Chạy scroll → đứng yên → chuyển tab → quay lại; ổn định bằng bằng chứng canvas frames. Tabs hidden dừng render/timers, pagehide release ASCII, pageshow restore nếu BFCache; resize orientation không clone controller hoặc observer. Hover chỉ bật chuột chính xác, touch dùng nút. Test ảnh lỗi, font không load, JS init fail; container size giữ nguyên, không xuất hiện overlay che link.
- [ ] So sánh JS cũ `dist/vendor/ascii-reveal.js` và `upstream/dist/core.js` bằng SHA/API. Nâng version là tùy chọn độc lập, chỉ làm nếu cần tính năng/fix cụ thể và toàn bộ QA P0 pass trên core mới. Nếu thay, copy từ upstream commit ghim, lưu SHA/license/change rationale trong `dist/vendor/THIRD-PARTY.txt`. Không ship JS/CSS Vite của demo. Commit `perf: defer 3D and preserve stable project image geometry`.

## 7. P0 — Nghiệm thu và bàn giao bản candidate

- [ ] Chuẩn bị một browser script cho ca chưa có trong QA cũ. Dùng `page.waitForFunction` theo trạng thái, không rely vào sleep làm assertion duy nhất. Ví dụ lệnh và kiểm tối thiểu:

```powershell
npm run check
git diff --check
npm run dev
# Cửa sổ PowerShell khác
playwright-cli -s=phu-v5 open http://localhost:4173/
playwright-cli -s=phu-v5 run-code --filename=./qa/verify-v5.js
```

```js
async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('http://localhost:4173/');
  const count = await page.locator('#work article[data-project]').count();
  if (count !== 6) throw new Error('Work must expose six project articles');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  if (overflow) throw new Error('Mobile page overflows horizontally');
  await page.goto('http://localhost:4173/#project-speakloop');
  await page.locator('#project-dialog[open]').waitFor();
  if ((await page.locator('#dialog-title').textContent()).trim() !== 'SpeakLoop') {
    throw new Error('A direct project link opened the wrong case study');
  }
  await page.keyboard.press('Escape');
  await page.locator('#project-dialog[open]').waitFor({ state: 'detached' });
  if (await page.locator('[data-ar-m]').count()) {
    throw new Error('An ASCII run remained active under reduced motion');
  }
}
```

- [ ] Nghiệm thu với bảng ma trận bên dưới. Chụp ảnh sau settle và clip/video ngắn riêng cho 3D/ASCII nếu cần nhìn chuyển động. Lưu báo cáo `docs/verification.md` thêm ngày, commit/hash, đầy đủ design exceptions và test chưa chạy. Cập nhật README chỉ ở chỗ cách chạy hoặc hành vi thay đổi.
- [ ] Handoff lại cho Phú gồm đường link local đang chạy nếu cần, thay đổi chính, screenshot light/dark, các ca pass/fail và trạng thái hosting. Kế hoạch hiện tại chỉ yêu cầu tài liệu bàn giao. Nếu một lượt tiếp theo yêu cầu triển khai hosting, đọc `.openai/hosting.json`, dùng project ID hiện có, kiểm audience và version ở Sites trước khi package/deploy. Không giả định local V4 đã lên live và không đổi quyền truy cập.

| ID | Kiểm | Cổng pass |
| --- | --- | --- |
| M01 | 320/390/768/1024/1440px, desktop thấp, mobile xoay | Không overflow; không che H1/CTA/chrome dialog; thứ tự visual khớp focus. |
| M02 | Light/Dark/System, refresh, OS đổi và storage blocked | Đúng preference, controls báo trạng thái, ảnh gốc cùng pixel. |
| M03 | Sáu project, đủ 4 filter, direct hash, Back/Forward, Escape, zoom | Đúng project/ảnh/link, focus và khóa scroll đúng. |
| M04 | Raster trước/sau, chuyển filter/zoom/resize/theme, cached/decode chậm/lỗi | Có glyph pixel trong lượt hợp lệ, ảnh luôn phục hồi, không orphan canvas. |
| M05 | Cuộn hai chiều, click nav trong scrub, keyboard/touch | Không pin kẹt, spotlight có ý nghĩa, cả hai hướng hội tụ cùng pose. |
| M06 | Reduce/off, no JS, WebGL no/context lost, font blocked | Nội dung/CTA đọc và truy cập được, fallback ổn định, không loop nền. |
| M07 | Tương phản, focus, tab order, 200% zoom, click-area | Tên accessible, focus thấy được, contrast và target size đạt. |
| M08 | Traces, cache cold/ấm, quay lại tab, idle và pack | So được ngân sách, release assets đều tồn tại, không đóng gói research. |

### Thứ tự giao bản

`Baseline → 1 (HTML) → 2 (Work và dialog) → 3 (ASCII) → 4 (Hero) → 5 (Theme) → 6 (perf) → 7 (QA)`. Mỗi phase giữ repo xem được. Một lỗi ở P0 chặn phase polish. Nếu không đủ thời gian, defer nâng core và cảnh phụ, hoàn tất các ca P0. Hoàn thành khi Phú có thể mở trang, chọn chế độ sáng/tối, quét cả sáu dự án, mở ảnh đủ chi tiết và đi tới FB/GitHub ngay cả khi hiệu ứng không chạy.
