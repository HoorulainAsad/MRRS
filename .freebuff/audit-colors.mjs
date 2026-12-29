import fs from 'node:fs';
import path from 'node:path';

const map = {};
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(jsx|js|css)$/.test(entry.name)) {
      const text = fs.readFileSync(p, 'utf8');
      for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
        const key = m[0].toUpperCase();
        map[key] ??= { n: 0, files: new Set() };
        map[key].n += 1;
        map[key].files.add(p.replaceAll('\\', '/').replace('src/', ''));
      }
    }
  }
}
walk('src');
for (const [key, value] of Object.entries(map).sort((a, b) => b[1].n - a[1].n)) {
  console.log(key, value.n, [...value.files].join(','));
}
