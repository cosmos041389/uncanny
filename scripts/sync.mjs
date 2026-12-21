// Registers images in /images into data/gallery.json.
// - New files are added (source left blank for you to fill in).
// - Existing entries keep whatever you wrote (source, alt, ...).
// - Entries whose file no longer exists are removed.
// - Sorted newest first by "added".
//
// Usage: npm run sync   (npm run dev also runs this automatically)

import { readdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const imageDir = path.join(root, 'images');
const galleryPath = path.join(root, 'data', 'gallery.json');
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

export async function sync({ quiet = false } = {}) {
  const files = (await readdir(imageDir, { withFileTypes: true }))
    .filter((d) => d.isFile() && EXT.has(path.extname(d.name).toLowerCase()))
    .map((d) => d.name);

  let gallery = [];
  try {
    gallery = JSON.parse(await readFile(galleryPath, 'utf8'));
    if (!Array.isArray(gallery)) throw new Error('gallery.json must be an array');
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw new Error(`data/gallery.json을 읽을 수 없습니다: ${err.message}`);
    }
  }

  const onDisk = new Set(files);
  const known = new Set(gallery.map((g) => g.file));

  const removed = gallery.filter((g) => !onDisk.has(g.file));
  const kept = gallery.filter((g) => onDisk.has(g.file));

  const added = [];
  for (const file of files) {
    if (known.has(file)) continue;
    const { mtime } = await stat(path.join(imageDir, file));
    added.push({ file, source: '', alt: '', added: mtime.toISOString() });
  }

  if (!added.length && !removed.length) {
    if (!quiet) console.log(`✔ 변경 없음 · 총 ${kept.length}장`);
    return;
  }

  const result = [...kept, ...added].sort(
    (a, b) =>
      String(b.added || '').localeCompare(String(a.added || '')) ||
      b.file.localeCompare(a.file, undefined, { numeric: true }),
  );

  await writeFile(galleryPath, JSON.stringify(result, null, 2) + '\n', 'utf8');

  added.forEach((g) => console.log(`+ ${g.file}`));
  removed.forEach((g) => console.log(`- ${g.file} (파일 없음, 목록에서 제거)`));
  console.log(`✔ 총 ${result.length}장 · 추가 ${added.length} · 제거 ${removed.length}`);
  if (added.length) console.log('  외부 이미지라면 data/gallery.json의 "source"에 출처를 적어주세요.');
}

// Run directly: node scripts/sync.mjs
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  sync().catch((err) => {
    console.error(`✖ ${err.message}`);
    process.exit(1);
  });
}
