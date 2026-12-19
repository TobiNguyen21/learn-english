// Dựng study/index.html từ các file markdown trong ../vocabulary
// Chạy:  node study/build.mjs   (từ thư mục F:\ENGLISH)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const vocabDir = join(here, '..', 'vocabulary');

const clean = (s) => {
  s = (s || '').trim();
  if (/^\(.*(không có|chưa có).*\)$/i.test(s)) return '';
  return s;
};

const files = readdirSync(vocabDir)
  .filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'index.md')
  .sort();

const sets = [];
let totalWords = 0;
let warnings = 0;

for (const file of files) {
  const text = readFileSync(join(vocabDir, file), 'utf8').replace(/\r\n/g, '\n');
  const title = (text.match(/^# (.+)$/m) || [, file])[1].trim();
  const id = (text.match(/set id `(\d+)`/) || [, ''])[1];
  const group = /Nhóm:\*\*\s*TOEIC \(Openquiz/.test(text) ? 'TOEIC' : 'Bộ tự tạo';
  const words = [];
  for (const line of text.split('\n')) {
    if (!/^\|\s*\d+\s*\|/.test(line)) continue;
    const cells = line.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim());
    if (cells.length < 8) continue;
    const [, wordRaw, pos, ipa, meaning, syn, example, st] = cells;
    // Bỏ phần chú thích trong ngoặc ở cuối: "treasure (n)", "treatment (điều trị)"
    const word = wordRaw.replace(/\s*\((?:n|v|cách đối xử|điều trị|bản có IPA)\)\s*$/i, '').trim();
    words.push({
      w: word,
      p: clean(pos),
      i: clean(ipa),
      m: meaning,
      s: clean(syn),
      e: clean(example),
      d: st.includes('✅') ? 1 : 0, // 1 = đã thành thạo trên OpenQuiz
    });
  }
  totalWords += words.length;
  // Kiểm tra: số từ ghi ở đầu file phải khớp số dòng trong bảng
  const declared = +((text.match(/Số từ:\*\*\s*(\d+)/) || [, ''])[1] || 0);
  if (declared && declared !== words.length) {
    console.warn(`CẢNH BÁO ${file}: đầu file ghi ${declared} từ nhưng bảng có ${words.length} dòng`);
    warnings++;
  }
  if (!id) { console.warn(`CẢNH BÁO ${file}: thiếu dòng "set id \`...\`"`); warnings++; }
  sets.push({ f: file.replace(/\.md$/, ''), t: title, id, g: group, words });
}

const template = readFileSync(join(here, 'template.html'), 'utf8');
const stamp = new Date().toISOString().slice(0, 10);
// Dùng hàm thay thế để ký tự "$" trong dữ liệu không bị hiểu nhầm là mẫu thay thế
const json = JSON.stringify(sets).replace(/</g, '\\u003c');
const html = template
  .replace('/*__DATA__*/[]', () => json)
  .replace('__BUILT__', () => stamp);
writeFileSync(join(here, 'index.html'), html, 'utf8');
console.log(`Đã dựng study/index.html: ${sets.length} bộ, ${totalWords} từ/cụm.`);
for (const g of ['Bộ tự tạo', 'TOEIC']) {
  const gs = sets.filter((s) => s.g === g);
  console.log(`  ${g}: ${gs.length} bộ, ${gs.reduce((n, s) => n + s.words.length, 0)} từ/cụm`);
}
if (warnings) { console.error(`Có ${warnings} cảnh báo, hãy sửa trước khi push.`); process.exitCode = 1; }
