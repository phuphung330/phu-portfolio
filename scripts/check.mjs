import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve('dist');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const references = [...html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)].map(match => match[1]);
for (const reference of references) await stat(path.resolve(root, reference));
for (const id of ['ielts-lab','englab','p101','meowclass','english-gamfi','speakloop']) {
  const file = await stat(path.join(root, 'assets/projects', `${id}.png`));
  if (file.size < 1000) throw new Error(`Invalid project capture: ${id}`);
}
for (const match of html.matchAll(/href="#([^"]+)"/g)) {
  if (!html.includes(`id="${match[1]}"`)) throw new Error(`Broken section anchor: ${match[1]}`);
}
if (!html.includes('https://www.facebook.com/inf.medias') || !html.includes('https://github.com/phuphung330')) throw new Error('Confirmed contact links missing');
console.log(`Checked ${references.length} local references, six project images, section anchors and contact links.`);
