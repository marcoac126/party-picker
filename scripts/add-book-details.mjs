// Adds a typical page count ("p") to book-club-picker/library.json,
// so the result card can show them. Run by hand after adding books: node scripts/add-book-details.mjs
//  - Read-only public API (Open Library search), no key. Sends only the title and author.
//  - Only fills books that don't have one yet; never overwrites hand-checked values.
// Publish years are not stored: Open Library often returns a later edition's year (checked 2026-12-14).
//  - Skips a book when Open Library's top match doesn't have the same title and author last name.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../book-club-picker/library.json', import.meta.url);
const UA = 'ThePartyWheel/1.0 (+https://thepartywheel.com/about/)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => String(s || '').toLowerCase().replace(/[‘’']/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const shortTitle = (t) => norm(String(t).replace(/\s*[(\[].*?[)\]]\s*/g, ' ').split(/:\s/)[0]);
const lastName = (a) => norm(String(a).split(/\s+(?:&|and)\s+|,\s*/i)[0]).split(' ').pop();

const books = JSON.parse(readFileSync(FILE, 'utf8'));
let filled = 0, skipped = [];
for (const b of books) {
  if (b.p) continue;
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(shortTitle(b.t))}&author=${encodeURIComponent(lastName(b.a))}&fields=title,author_name,number_of_pages_median&limit=5`;
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const docs = (await res.json()).docs || [];
    const hit = docs.find((d) => shortTitle(d.title) === shortTitle(b.t) && (d.author_name || []).some((n) => lastName(n) === lastName(b.a)));
    if (hit) {
      if (hit.number_of_pages_median >= 40 && hit.number_of_pages_median <= 2000) b.p = hit.number_of_pages_median;
      if (b.p) filled++; else skipped.push(b.t);
    } else skipped.push(b.t);
  } catch (e) { skipped.push(`${b.t} (${e.message})`); }
  await sleep(1000);
}
// Keep the file's layout: only add "p" to the end of each book's own line.
const pages = new Map(books.filter((b) => b.p).map((b) => [`${b.t}|${b.a}`, b.p]));
const src = readFileSync(FILE, 'utf8');
writeFileSync(FILE, src.replace(/^(\s*)(\{.*\})(,?)(\r?)$/gm, (line, sp, obj, comma, cr) => {
  const o = JSON.parse(obj);
  const p = pages.get(`${o.t}|${o.a}`);
  return p && !o.p ? `${sp}${obj.slice(0, -1)},"p":${p}}${comma}${cr}` : line;
}));
console.log(`filled ${filled}, skipped ${skipped.length}${skipped.length ? ': ' + skipped.join('; ') : ''}`);
