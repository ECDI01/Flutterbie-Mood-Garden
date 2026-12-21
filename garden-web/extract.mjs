// Pulls the approved garden drawing code out of the clickable preview, so the app's
// garden looks exactly like the preview. Run: node garden-web/extract.mjs <preview index.html>
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8');
const script = src.slice(src.indexOf('<script>\n{') + 10, src.lastIndexOf('</script>'));
const lines = script.split('\n');
const chunks = [];
let cur = null;
for (const ln of lines) {
  const m = ln.match(/^(?:function\s+([A-Za-z0-9_]+)|const\s+([A-Za-z0-9_]+)\s*=|let\s+([A-Za-z0-9_]+)\s*=|\/\*|\{|V\.|[a-zA-Z$])/);
  if (m && !ln.startsWith(' ')) {
    cur = { name: m[1] || m[2] || m[3] || null, text: [] };
    chunks.push(cur);
  }
  if (cur) cur.text.push(ln);
}
const want = process.argv.slice(3).join(' ').split(/\s+/).filter(Boolean);
const out = [];
for (const w of want) {
  const c = chunks.find((x) => x.name === w);
  if (!c) { console.error('MISSING', w); process.exit(1); }
  out.push(c.text.join('\n'));
}
const css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
fs.writeFileSync(new URL('./preview-garden.js', import.meta.url), '/* Extracted from the approved preview. Do not edit by hand. */\n' + out.join('\n') + '\n');
fs.writeFileSync(new URL('./preview.css', import.meta.url), css);
console.log('ok', out.length, 'chunks');
