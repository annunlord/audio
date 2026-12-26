import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE = path.join(DIST, 'site');
const BINDER = path.join(DIST, 'binder');

const errors = [];

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

const expectedPages = [
  'index.html',
  'troubleshooting-everyone.html',
  'support.html',
  'system-states.html',
  'wire-diagrams.html',
  'expert-guide.html',
  'remote-access.html',
];

for (const page of expectedPages) {
  const full = path.join(SITE, page);
  assert(fs.existsSync(full), `Missing site page: ${page}`);
  if (fs.existsSync(full)) {
    const html = fs.readFileSync(full, 'utf8');
    assert(!/unifi/i.test(html), `Forbidden UniFi reference found in ${page}`);
    assert(!/\{\{contacts\./.test(html), `Unresolved contact placeholder in ${page}`);
    assert(!/<code class="language-mermaid">/.test(html), `Unrendered Mermaid block in ${page}`);

    // Verify all local img src files exist
    for (const m of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      const src = m[1];
      if (!src.startsWith('http') && !src.startsWith('data:')) {
        assert(fs.existsSync(path.join(SITE, src)), `Missing image ${src} referenced in ${page}`);
      }
    }
  }
}

const binderHtml = path.join(BINDER, 'binder.html');
const binderPdf = path.join(BINDER, 'Annunciation-Audio-System-Binder.pdf');
assert(fs.existsSync(binderHtml), 'Missing binder.html');
assert(fs.existsSync(binderPdf), 'Missing Annunciation-Audio-System-Binder.pdf');

if (fs.existsSync(binderHtml)) {
  const html = fs.readFileSync(binderHtml, 'utf8');
  assert(!/unifi/i.test(html), 'Forbidden UniFi reference found in binder.html');
  assert(!/\{\{contacts\./.test(html), 'Unresolved contact placeholder in binder.html');
  assert(html.includes('id="current-state-wiring"'), 'Current State SVG wire diagram missing from binder.html');
  assert(html.includes('id="future-state-wiring"'), 'Future State SVG wire diagram missing from binder.html');
}

if (fs.existsSync(binderPdf)) {
  const stat = fs.statSync(binderPdf);
  assert(stat.size > 50_000, `Binder PDF unexpectedly small (${stat.size} bytes)`);
}

if (errors.length > 0) {
  console.error('Verification FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log('All verification checks passed!');
