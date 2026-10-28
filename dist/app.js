import { createAsciiReveal } from './vendor/ascii-reveal.js';
import { createOrbit } from './orbit.js';
import { createScene } from './scene.js';
import { createGallery } from './gallery.js';
import { createMotion } from './motion.js';
import { ScrollTrigger } from './animation.js';

const projects = {
  'ielts-lab': { title:'IELTS Lab', category:'IELTS / EDTECH', description:'Một không gian tập trung cho việc luyện IELTS: học từ vựng theo chủ đề, ôn tập theo lịch lặp lại ngắt quãng và thực hành các kỹ năng thi.', features:['Kho từ vựng với hoạt động học, nghe, nối từ và ôn tập.', 'Khu vực luyện Reading, ghi chú và xem lại kết quả.', 'Không gian Speaking và các công cụ thực hành trong Lab.'], tech:['Next.js', 'TypeScript', 'SRS'], source:'IELTS-Lab' },
  englab: { title:'EngLab', category:'COMMUNICATION / DAILY PRACTICE', description:'Ứng dụng học tiếng Anh giao tiếp dành cho người mới. Các bài học kết hợp video hội thoại, từ vựng và nói theo, cùng linh vật Quẹo đồng hành trong hành trình học mỗi ngày.', features:['Học qua video hội thoại và tình huống giao tiếp.', 'Luyện từ vựng, nói theo và nhận phản hồi phát âm.', 'Xây dựng nhịp học đều đặn với lộ trình bài học.'], tech:['Next.js', 'TypeScript', 'Supabase', 'Tailwind CSS'], url:'https://englab-app.vercel.app' },
  p101: { title:'P101', category:'PRONUNCIATION / AMERICAN ENGLISH', description:'Phòng lab ngữ âm tiếng Anh Mỹ với lộ trình bài học rõ ràng. Mỗi bài học là một không gian thực hành riêng, giúp người học tập trung vào từng phần của phát âm.', features:['Lộ trình luyện âm và các bài học tương tác.', 'Theo dõi tiến độ, bài đã hoàn thành và chuỗi ngày học.', 'Ứng dụng web tĩnh, lưu tiến độ trên trình duyệt.'], tech:['JavaScript', 'HTML / CSS', 'Local storage'], url:'https://p101-lab.vercel.app' },
  meowclass: { title:'MeowClass', category:'TOEIC / LEARNING PLATFORM', description:'Ứng dụng học tiếng Anh và luyện TOEIC với những buổi học ngắn mỗi ngày. MeowClass kết hợp luyện tập, từ vựng SRS và theo dõi tiến bộ trong một trải nghiệm có tinh thần vui chơi.', features:['Luyện nghe, đọc và từ vựng theo hướng TOEIC.', 'Flashcard SRS và các hoạt động học từ tương tác.', 'Theo dõi tiến độ, chuỗi học và sổ lỗi sai.'], tech:['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL'] },
  'english-gamfi': { title:'English Gamfi', category:'CLASSROOM TOOLS / GAMIFICATION', description:'Bộ công cụ dành cho giáo viên tiếng Anh, đưa hoạt động từ vựng, trò chơi và tương tác vào lớp học. Học sinh có thể tham gia hoạt động bằng mã PIN hoặc QR.', features:['Flashcard, trắc nghiệm, chính tả, ghép cặp và minigame.', 'Công cụ lớp học: vòng quay, bảng vẽ, đồng hồ và gameshow.', 'Quản lý lớp, giao bài và kết nối học sinh qua mã tham gia.'], tech:['Next.js', 'TypeScript', 'Web Audio API', 'Framer Motion'] },
  speakloop: { title:'SpeakLoop', category:'SPEAKING / PRONUNCIATION', description:'Ứng dụng luyện nói ngay trên trình duyệt. Người học nghe câu mẫu, đọc lại và nhận phản hồi theo từng từ để biết phần nào cần thực hành thêm.', features:['Nhận diện giọng nói và theo dõi tiến trình đọc từng từ.', 'Bài tập phát âm IPA, hướng dẫn khẩu hình và nghe câu mẫu.', 'Xem lại lượt luyện tập, từ cần ôn và tiến độ cá nhân.'], tech:['Next.js', 'TypeScript', 'Web Speech API', 'Web Audio API'] }
};

const hero = document.querySelector('.hero');
const motionToggle = document.querySelector('#motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let savedMotion;
try { savedMotion = localStorage.getItem('phu-portfolio-motion'); } catch { /* Storage may be unavailable in private browsing. */ }
let motionEnabled = !reducedMotion.matches && savedMotion !== 'off';
const controllers = new Map();
const running = new WeakSet();
let scene;
try { scene = createScene(document.querySelector('#three-scene'), document.querySelector('.hero-art')); }
catch (error) {
  document.querySelector('#three-scene').hidden = true;
  document.querySelector('#ascii-orbit').hidden = false;
  scene = createOrbit(document.querySelector('#ascii-orbit'), hero);
  document.querySelector('#scene-mode').hidden = true;
  console.warn('WebGL unavailable; using the lightweight ASCII artwork.', error);
}
const replayButton = document.querySelector('#replay');
let gallery, motion;

function applyMotion() {
  document.body.classList.toggle('motion-off', !motionEnabled);
  motionToggle.setAttribute('aria-pressed', String(motionEnabled));
  motionToggle.textContent = `CHUYỂN ĐỘNG: ${motionEnabled ? 'BẬT' : 'TẮT'}`;
  replayButton.disabled = !motionEnabled;
  replayButton.setAttribute('aria-label', motionEnabled ? 'Chạy lại hiệu ứng ASCII' : 'Hiệu ứng đang tắt');
  scene.setEnabled(motionEnabled);
  motion?.setEnabled(motionEnabled);
  gallery?.setEnabled(motionEnabled);
  if (!motionEnabled) { controllers.forEach(controller => controller.destroy()); controllers.clear(); }
}
applyMotion();
motionToggle.addEventListener('click', () => {
  motionEnabled = !motionEnabled;
  savedMotion = motionEnabled ? 'on' : 'off';
  try { localStorage.setItem('phu-portfolio-motion', savedMotion); } catch { /* Optional preference only. */ }
  applyMotion();
});
reducedMotion.addEventListener('change', () => { motionEnabled = !reducedMotion.matches && savedMotion !== 'off'; applyMotion(); });

async function reveal(element, origin = 'center', preset = 'decode') {
  if (!motionEnabled || running.has(element) || element.closest('[hidden]')) return;
  running.add(element);
  try {
    let controller = controllers.get(element);
    if (!controller) {
      controller = createAsciiReveal(element, { preset, lazy:false, duration:'cinematic', speed:1.2, fallback:true });
      controllers.set(element, controller);
    }
    await controller.reveal({ origin, preset, duration:'cinematic' });
  } catch (error) {
    controllers.get(element)?.destroy(); controllers.delete(element);
    console.warn('ASCII effect unavailable; content stays visible.', error);
  } finally { running.delete(element); }
}

// Wait for the actual fonts, then animate text without remeasuring during a font swap.
document.fonts.ready.then(() => reveal(document.querySelector('.panel-teach .hero-line:last-child .hero-word'), 'top-left'));
replayButton.addEventListener('click', () => {
  const panel=['.panel-teach','.panel-build','.panel-connect'][Number(hero.dataset.beat||0)];
  reveal(document.querySelector(`${panel} .hero-line:last-child .hero-word`), 'top-left', 'terminal');
  scene.setAscii?.(1);
  const mode = document.querySelector('#scene-mode');mode.setAttribute('aria-pressed','true');
});
document.querySelector('#scene-mode').addEventListener('click', event => {
  const button = event.currentTarget;
  const next = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed',String(next));scene.setAscii?.(next ? 1 : 0);
});
gallery = createGallery(reveal);
document.querySelectorAll('.skills-list details').forEach(item=>item.open=true);
motion = createMotion({setProgress:value=>scene.setProgress?.(value)}, reveal);
document.querySelector('#three-scene').addEventListener('scene-unavailable',()=>{
  scene.destroy();
  document.querySelector('#three-scene').hidden=true;
  document.querySelector('#ascii-orbit').hidden=false;
  document.querySelector('#scene-mode').hidden=true;
  scene=createOrbit(document.querySelector('#ascii-orbit'),hero);scene.setEnabled(motionEnabled);
},{once:true});
applyMotion();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const image = entry.target.querySelector('img');
    const ready = image && !image.complete ? new Promise(resolve => { image.addEventListener('load', resolve, {once:true}); image.addEventListener('error', resolve, {once:true}); }) : Promise.resolve();
    ready.then(() => { if (entry.target.getBoundingClientRect().top < innerHeight) reveal(entry.target, 'top-left', image ? 'dither' : 'decode'); });
    observer.unobserve(entry.target);
  }
}, { threshold:.22 });
document.querySelectorAll('.about h2,.about .body-copy,.work-heading h2,.work-heading p,.expertise h2,.skills-list summary,.contact-title,.contact-bottom p,.section-kicker,.manifesto>p,.social-flaps strong,.credits').forEach(element => {
  observer.observe(element);
});
// The first gallery image decodes when the filmstrip enters; later images decode on slide changes.
const firstProject = document.querySelector('.project .screen-frame');observer.observe(firstProject);

const cards = [...document.querySelectorAll('.project')];
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active); item.setAttribute('aria-pressed', String(active));
    });
    let count = 0;
    cards.forEach(card => {
      const show = filter === 'all' || card.dataset.category.split(' ').includes(filter);
      const visual = card.querySelector('.screen-frame');
      controllers.get(visual)?.destroy(); controllers.delete(visual);
      card.hidden = !show; if (show) count++;
    });
    document.querySelector('.project-grid').classList.toggle('is-filtered', filter !== 'all');
    document.querySelector('#project-count').textContent = `${String(count).padStart(2,'0')} PROJECT${count === 1 ? '' : 'S'}`;
    gallery.refresh();
  });
});

const dialog = document.querySelector('#project-dialog');
let trigger;
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.open, project = projects[key];
  if (!project) return;
  trigger = button;
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-category').textContent = project.category;
  document.querySelector('#dialog-index').textContent = `SELECTED WORK / ${String(Object.keys(projects).indexOf(key) + 1).padStart(2,'0')}`;
  document.querySelector('#dialog-description').textContent = project.description;
  const image = document.querySelector('#dialog-image');
  image.src = `./assets/projects/${key}.png`;
  image.alt = button.closest('.project').querySelector('img').alt;
  document.querySelector('#image-original').href = image.src;
  document.querySelector('.dialog-image-wrap').classList.remove('zoomed');
  document.querySelector('#image-zoom').setAttribute('aria-pressed','false');
  document.querySelector('#image-zoom').textContent='Phóng to 1:1 ⤢';
  const features = document.querySelector('#dialog-features'); features.replaceChildren();
  project.features.forEach(text => { const item = document.createElement('li'); item.textContent = text; features.append(item); });
  const tech = document.querySelector('#dialog-tech'); tech.replaceChildren();
  project.tech.forEach(text => { const item = document.createElement('span'); item.textContent = text; tech.append(item); });
  const link = document.querySelector('#dialog-link');
  link.hidden = !project.url;
  if (project.url) link.href = project.url; else link.removeAttribute('href');
  dialog.showModal(); dialog.scrollTop = 0;
  document.body.classList.add('dialog-open');
  document.querySelector('#dialog-close').focus();
  image.decode().then(()=>reveal(document.querySelector('.dialog-image-wrap'),'center','dither')).catch(()=>{});
}));
document.querySelector('#image-zoom').addEventListener('click',event=>{
  const zoomed=document.querySelector('.dialog-image-wrap').classList.toggle('zoomed');
  event.currentTarget.setAttribute('aria-pressed',String(zoomed));
  event.currentTarget.textContent=zoomed?'Thu về vừa khung ⤡':'Phóng to 1:1 ⤢';
});
document.querySelector('#dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
dialog.addEventListener('close', () => { const wrapper=document.querySelector('.dialog-image-wrap');controllers.get(wrapper)?.destroy();controllers.delete(wrapper);document.body.classList.remove('dialog-open'); trigger?.focus({preventScroll:true}); });
document.querySelector('#year').textContent = new Date().getFullYear();
const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
const updateProgress=()=>{const distance=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${distance>0?scrollY/distance:0})`;};
window.addEventListener('scroll',updateProgress,{passive:true});
document.fonts.ready.then(()=>ScrollTrigger.refresh());
// Pause, rather than destroy, on pagehide so browser back/forward-cache restores still work.
window.addEventListener('pagehide', () => scene.setEnabled(false));
window.addEventListener('pageshow', () => scene.setEnabled(motionEnabled));
