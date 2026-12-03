import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PROJECTS, PROJECT_ORDER } from '../dist/projects.js';
import { projectWordmarkParts } from '../dist/project-wordmarks.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const home = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const header = home.slice(home.indexOf('  <header'), home.indexOf('  <main'));
const drawer = home.match(/<dialog class="site-menu"[\s\S]*?<\/dialog>/)[0];
const withPaths = (html, base) => html.replaceAll('href="./', `href="${base}`).replaceAll('href="#top"', `href="${base}"`);
const renderWordmark = project => projectWordmarkParts(project)
  .map(part => `<span aria-hidden="true">${escape(part)}</span>`).join('');

function render(project, next) {
  const title = escape(project.title);
  const image = '../../' + escape(project.image.src.slice(2));
  const live = project.liveUrl
    ? `<a href="${escape(project.liveUrl)}" target="_blank" rel="noopener noreferrer">Mở sản phẩm ↗</a>`
    : '';
  return `<!doctype html>
<html lang="vi" data-project="${project.id}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(project.summary)}">
  <title>${title} | Phú Phùng</title>
  <script src="../../theme.js"></script>
  <script src="../../scrollbar.js"></script>
  <script src="../../case-entry.js"></script>
  <script type="module" src="../../subpage.js"></script>
  <link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../portrait.css">
  <link rel="stylesheet" href="../../case.css">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap">
</head>
<body class="subpage case-page">
  <div class="case-curtain route-surface" aria-hidden="true"><span class="route-word project-wordmark">${renderWordmark(project)}</span></div>
  ${withPaths(header, '../../')}
  <main>
    <section class="case-lead"><div class="wrap case-intro">
      <a class="case-back" href="../../#main-content">← Về trang chủ</a>
      <p class="section-caption">${escape(project.categoryLabel)}</p>
      <h1 class="project-wordmark" aria-label="${title}">${renderWordmark(project)}</h1>
      <p class="case-summary">${escape(project.summary)}</p>
      <div class="case-actions">${live}<a href="${image}" target="_blank" rel="noopener noreferrer">Mở ảnh gốc ↗</a></div>
      <figure class="case-mockup">
        <div class="case-window"><span aria-hidden="true"></span>${title}</div>
        <img src="${image}" alt="${escape(project.image.alt)}" width="${project.image.width}" height="${project.image.height}" fetchpriority="high">
      </figure>
    </div></section>
    <div class="wrap case-story">
      <section><h2 data-ascii-text>Dự án là gì?</h2><p>${escape(project.context)}</p></section>
      <section><h2 data-ascii-text>Cách tiếp cận</h2><p>${escape(project.approach)}</p></section>
      <section><h2 data-ascii-text>Tính năng chính</h2><ul>${project.features.map(feature => `<li>${escape(feature)}</li>`).join('')}</ul></section>
      <section><h2 data-ascii-text>Công nghệ</h2><ul class="case-tech">${project.tech.map(tech => `<li>${escape(tech)}</li>`).join('')}</ul></section>
    </div>
  </main>
  <footer class="case-footer"><div class="wrap">
    <a href="../${next.id}/index.html"><span>Dự án tiếp theo</span><strong>${escape(next.title)} ↗</strong></a>
    <a href="../index.html">Tất cả dự án</a>
  </div></footer>
  ${withPaths(drawer, '../../')}
</body>
</html>
`;
}

function projectCard(project) {
  const title = escape(project.title);
  const href = `./${project.id}/index.html`;
  const { src, alt, width, height } = project.image;
  return `<article class="project-card" id="project-${project.id}" data-project="${project.id}">
      <a class="project-image" href="${href}" aria-label="Xem chi tiết ${title}">
        <div class="screen-stage"><img src="../${escape(src.slice(2))}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy"></div>
      </a>
      <div class="project-info"><div>
        <p class="project-category">${escape(project.categoryLabel)}</p>
        <h3><a href="${href}">${title}</a></h3>
        <p class="project-summary">${escape(project.summary)}</p>
      </div><a class="project-arrow" href="${href}" aria-label="Mở ${title}">↗</a></div>
    </article>`;
}

function page(title, content) {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} | Phú Phùng</title>
  <script src="../theme.js"></script>
  <script src="../scrollbar.js"></script>
  <script src="../case-entry.js"></script>
  <script type="module" src="../subpage.js"></script>
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../portrait.css">
  <link rel="stylesheet" href="../case.css">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap">
</head>
<body class="subpage">
  <div class="case-curtain route-surface" aria-hidden="true"><span class="route-word">${title}</span></div>
  ${withPaths(header, '../')}
  <main>${content}</main>
  <footer class="case-footer"><div class="wrap">${title === 'Liên hệ' ? '<a href="../">← Trang chủ</a>' : '<a href="../contact/index.html"><strong>Let’s talk. ↗</strong></a>'}</div></footer>
  ${withPaths(drawer, '../')}
</body>
</html>
`;
}

const sections = {
  work: page('Dự án', `<section class="wrap case-intro case-section">
    <h1>Selected work.</h1>
    <div class="project-index" id="project-index">${PROJECT_ORDER.map(id => projectCard(PROJECTS[id])).join('\n')}</div>
  </section>`),
  about: page('Về mình', `<div class="wrap case-intro"><h1 class="about-heading" data-about-effect><span data-ascii-text>From the classroom</span> <span data-ascii-text>to the web.</span></h1>
    <p class="case-summary">Mình là Phú Phùng, giáo viên tiếng Anh và web developer.</p></div>
    <div class="wrap case-story">
      <section><h2>Giảng dạy tiếng Anh</h2><p>Mình có hơn 6 năm dạy IELTS, phát âm và giao tiếp, cả trực tiếp lẫn online.</p></section>
      <section><h2>Phát triển web</h2><p>Mình xây ứng dụng để học từ vựng, luyện nói và tổ chức hoạt động tương tác trong lớp.</p><p><a class="case-back" href="../work/index.html">Xem các dự án ↗</a></p></section>
    </div>`),
  contact: page('Liên hệ', `<div class="wrap case-intro case-section">
    <h1>Let’s talk.</h1>
    <p class="case-summary">Trao đổi về học tiếng Anh, dạy học hoặc xây một sản phẩm web.</p>
    <div class="case-actions">
      <a href="https://www.facebook.com/inf.medias" target="_blank" rel="noopener noreferrer">Facebook ↗</a>
      <a href="https://github.com/phuphung330" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    </div>
  </div>`)
};

for (const [slug, html] of Object.entries(sections)) {
  const directory = new URL(`../dist/${slug}/`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html);
}

for (const [index, id] of PROJECT_ORDER.entries()) {
  const directory = new URL(`../dist/work/${id}/`, import.meta.url);
  const next = PROJECTS[PROJECT_ORDER[(index + 1) % PROJECT_ORDER.length]];
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), render(PROJECTS[id], next));
}
