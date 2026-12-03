import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const work = await readFile(path.join(root, 'work', 'index.html'), 'utf8');

const references = [...html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)].map(match => match[1]);
for (const reference of references) {
  await stat(path.resolve(root, reference));
}

const projectIds = ['ielts-lab', 'englab', 'p101', 'meowclass', 'english-gamfi', 'speakloop'];
for (const id of projectIds) {
  const file = await stat(path.join(root, 'assets/projects', `${id}.png`));
  if (file.size < 1000) throw new Error(`Invalid project capture: ${id}`);
  if (!work.includes(`id="project-${id}"`)) {
    throw new Error(`Missing project article landmark: project-${id}`);
  }
  const detail = await readFile(path.join(root, 'work', id, 'index.html'), 'utf8');
  if (!detail.includes('class="case-mockup"') || !detail.includes('class="wrap case-story"')) {
    throw new Error(`Incomplete project page: ${id}`);
  }
}

for (const match of html.matchAll(/href="#([^"]+)"/g)) {
  if (!html.includes(`id="${match[1]}"`)) {
    throw new Error(`Broken section anchor: #${match[1]}`);
  }
}

const h1Count = [...html.matchAll(/<h1\b/gi)].length;
if (h1Count !== 1) {
  throw new Error(`Expected exactly 1 <h1> landmark, found ${h1Count}`);
}

if (
  !html.includes('https://www.facebook.com/inf.medias') ||
  !html.includes('https://github.com/phuphung330')
) {
  throw new Error('Confirmed contact links missing');
}

console.log(
  `Checked ${references.length} local references, ${projectIds.length} project images & articles, single H1, section anchors, and contact links.`
);
