import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { marked } from 'marked';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const FORCE_PUBLIC = args.has('--public');
const SITE_ONLY = args.has('--site-only');

const DOCS_DIR = path.join(ROOT, 'docs');
const TEMPLATES_DIR = path.join(ROOT, 'templates');
const DIST_DIR = path.join(ROOT, 'dist');
const SITE_DIR = path.join(DIST_DIR, 'site');
const BINDER_DIR = path.join(DIST_DIR, 'binder');

const SECTIONS = [
  {
    file: '00-quick-start.md',
    slug: 'index.html',
    tab: 'TAB 0',
    shortTitle: 'Pre-Service Quick-Start',
    audience: 'For Everyone',
    badgeClass: 'badge-everyone',
    bannerClass: 'everyone',
  },
  {
    file: '01-troubleshooting-everyone.md',
    slug: 'troubleshooting-everyone.html',
    tab: 'TAB 1',
    shortTitle: 'Troubleshooting (Everyone)',
    audience: 'For Everyone',
    badgeClass: 'badge-everyone',
    bannerClass: 'everyone',
  },
  {
    file: '02-support.md',
    slug: 'support.html',
    tab: 'TAB 2',
    shortTitle: 'Support & Contacts',
    audience: 'Who to Call',
    badgeClass: 'badge-support',
    bannerClass: 'support',
  },
  {
    file: '03-system-states.md',
    slug: 'system-states.html',
    tab: 'TAB 3',
    shortTitle: 'System Architecture & History',
    audience: 'System Docs',
    badgeClass: 'badge-system',
    bannerClass: 'system',
  },
  {
    file: '04-wire-diagrams.md',
    slug: 'wire-diagrams.html',
    tab: 'TAB 4',
    shortTitle: 'Detailed Wire Diagrams',
    audience: 'Wire Diagrams',
    badgeClass: 'badge-diagrams',
    bannerClass: 'diagrams',
  },
  {
    file: '05-expert-guide.md',
    slug: 'expert-guide.html',
    tab: 'TAB 5',
    shortTitle: 'Expert Troubleshooting & M32C',
    audience: 'Audio Techs Only',
    badgeClass: 'badge-expert',
    bannerClass: 'expert',
  },
  {
    file: '06-remote-access.md',
    slug: 'remote-access.html',
    tab: 'TAB 6',
    shortTitle: 'Remote-Access Audio Bridge',
    audience: 'Audio Techs Only',
    badgeClass: 'badge-expert',
    bannerClass: 'expert',
  },
];

function deepMerge(base, override) {
  const result = { ...base };
  for (const [key, val] of Object.entries(override || {})) {
    if (val && typeof val === 'object' && !Array.isArray(val) && base[key] && typeof base[key] === 'object') {
      result[key] = deepMerge(base[key], val);
    } else {
      result[key] = val;
    }
  }
  return result;
}

function readJsonSafe(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function loadContacts() {
  const examplePath = path.join(DOCS_DIR, 'data', 'contacts.example.json');
  const localPath = path.join(DOCS_DIR, 'data', 'contacts.local.json');
  const baseData = readJsonSafe(examplePath);
  let usedLocal = false;

  if (!FORCE_PUBLIC && fs.existsSync(localPath)) {
    const localData = readJsonSafe(localPath);
    usedLocal = true;
    return { contacts: deepMerge(baseData, localData), usedLocal };
  }
  return { contacts: baseData, usedLocal };
}

function lookupPath(obj, dotted) {
  return dotted.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

function substituteTemplates(markdown, contacts) {
  return markdown.replace(/\{\{\s*contacts\.([a-zA-Z0-9_.-]+)\s*\}\}/g, (match, keyPath) => {
    const val = lookupPath(contacts, keyPath);
    if (val === undefined) {
      throw new Error(`Unresolved contact placeholder: ${match}`);
    }
    return String(val);
  });
}

function preprocessMarkdown(md) {
  const inlineSvgs = [];

  // Replace SVG diagram embeds with placeholders so marked & postprocessHtml never mutate SVG markup
  const out = md.replace(/!\[([^\]]*)\]\((diagrams\/[^)]+\.svg)\)/g, (match, alt, relPath) => {
    const svgPath = path.join(DOCS_DIR, relPath);
    if (!fs.existsSync(svgPath)) {
      throw new Error(`Missing SVG diagram: ${svgPath}`);
    }
    const svgContent = fs.readFileSync(svgPath, 'utf8').trim();
    const idx = inlineSvgs.length;
    inlineSvgs.push(
      `<figure class="diagram-frame" aria-label="${alt.replace(/"/g, '&quot;')}">\n${svgContent}\n<div class="diagram-hint">Click diagram to enlarge</div>\n</figure>`
    );
    return `\n\n<!--INLINE_SVG_${idx}-->\n\n`;
  });

  return { md: out, inlineSvgs };
}

function postprocessHtml(html, inlineSvgs) {
  // Convert landscape wrapper comments AFTER marked has parsed headings/markdown inside them
  let out = html
    .replace(/<!--\s*landscape-start\s*-->/g, '<div class="landscape-section">')
    .replace(/<!--\s*landscape-end\s*-->/g, '</div>');

  // Convert GitHub-style alert blockquotes into styled callouts
  out = out.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*([\s\S]*?)<\/blockquote>/gi,
    (_, kind, rest) => {
      const k = kind.toLowerCase();
      const titles = {
        note: 'Note',
        tip: 'Tip',
        important: 'Important',
        warning: 'Warning',
        caution: 'Caution',
      };
      return `<div class="callout callout-${k}"><div class="callout-title">${titles[k]}</div><p>${rest}</div>`;
    }
  );

  // Convert [VERIFY] or [VERIFY: ...] into pill badges (safe because SVGs are still placeholders)
  out = out.replace(/\[VERIFY(?::\s*([^\]]+))?\]/g, (_, detail) => {
    const label = detail ? `VERIFY: ${detail}` : 'VERIFY';
    return `<span class="verify-badge">${label}</span>`;
  });

  // Restore inline SVGs untouched
  out = out.replace(/<!--INLINE_SVG_(\d+)-->/g, (_, idx) => inlineSvgs[Number(idx)]);

  return out;
}

async function renderMermaidBlocks(html, browser) {
  const regex = /<pre><code class="language-mermaid">([\s\S]*?)<\/code><\/pre>/g;
  const matches = [...html.matchAll(regex)];
  if (matches.length === 0) return html;

  const mermaidScriptPath = require.resolve('mermaid/dist/mermaid.min.js');
  const page = await browser.newPage();
  await page.setContent('<!DOCTYPE html><html><body><div id="stage"></div></body></html>');
  await page.addScriptTag({ path: mermaidScriptPath });
  await page.evaluate(() => {
    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'strict',
      themeVariables: {
        fontFamily: 'Liberation Sans, DejaVu Sans, Arial, sans-serif',
        primaryColor: '#eff6ff',
        primaryTextColor: '#0f172a',
        primaryBorderColor: '#1d4ed8',
        lineColor: '#334155',
        secondaryColor: '#f0fdf4',
        tertiaryColor: '#fffbeb',
      },
      flowchart: { htmlLabels: false, useMaxWidth: true },
    });
  });

  let result = html;
  let idx = 0;
  for (const m of matches) {
    const rawCode = m[1]
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");

    const svg = await page.evaluate(
      async ({ code, id }) => {
        const { svg } = await window.mermaid.render(id, code);
        return svg;
      },
      { code: rawCode, id: `mmd-${++idx}` }
    );

    const wrapped = `<figure class="diagram-frame mermaid-diagram">${svg}<div class="diagram-hint">Click diagram to enlarge</div></figure>`;
    result = result.replace(m[0], () => wrapped);
  }

  await page.close();
  return result;
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(SITE_DIR, { recursive: true });
  fs.mkdirSync(BINDER_DIR, { recursive: true });

  const { contacts, usedLocal } = loadContacts();
  const buildDate = new Date().toISOString().slice(0, 10);
  const editionLabel = usedLocal ? 'Local Parish Binder (Includes Private Contacts)' : 'Public Reference Edition';

  console.log(`Building documentation (${editionLabel})...`);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    marked.setOptions({ gfm: true, breaks: false });

    const renderedSections = [];
    for (const sec of SECTIONS) {
      const mdPath = path.join(DOCS_DIR, sec.file);
      const rawMd = fs.readFileSync(mdPath, 'utf8');
      const withContacts = substituteTemplates(rawMd, contacts);
      const { md: preprocessed, inlineSvgs } = preprocessMarkdown(withContacts);
      let html = marked.parse(preprocessed);
      html = postprocessHtml(html, inlineSvgs);
      html = await renderMermaidBlocks(html, browser);
      renderedSections.push({ ...sec, html });
    }

    // Copy shared assets (photos & routing screenshots)
    copyDirRecursive(path.join(DOCS_DIR, 'assets'), path.join(SITE_DIR, 'assets'));
    copyDirRecursive(path.join(DOCS_DIR, 'assets'), path.join(BINDER_DIR, 'assets'));

    // Copy stylesheets
    fs.copyFileSync(path.join(TEMPLATES_DIR, 'site.css'), path.join(SITE_DIR, 'site.css'));
    fs.copyFileSync(path.join(TEMPLATES_DIR, 'binder.css'), path.join(BINDER_DIR, 'binder.css'));

    // 1. Build GitHub Pages static HTML site (always using public-safe contacts if local was used? Wait: build:public is used for GH Pages)
    const siteTpl = fs.readFileSync(path.join(TEMPLATES_DIR, 'site.html'), 'utf8');
    renderedSections.forEach((sec, i) => {
      const navItems = renderedSections
        .map(
          (item) =>
            `<li><a class="nav-link${item.slug === sec.slug ? ' active' : ''}" href="${item.slug}"><span class="tab-pill">${item.tab}</span><span>${item.shortTitle}</span></a></li>`
        )
        .join('\n          ');

      const prev = i > 0 ? `<a href="${renderedSections[i - 1].slug}">&larr; ${renderedSections[i - 1].tab}: ${renderedSections[i - 1].shortTitle}</a>` : '';
      const next = i < renderedSections.length - 1 ? `<a href="${renderedSections[i + 1].slug}">${renderedSections[i + 1].tab}: ${renderedSections[i + 1].shortTitle} &rarr;</a>` : '';

      const pageHtml = siteTpl
        .replace(/\{\{pageTitle\}\}/g, sec.shortTitle)
        .replace(/\{\{navItems\}\}/g, navItems)
        .replace(/\{\{buildDate\}\}/g, buildDate)
        .replace(/\{\{tabLabel\}\}/g, sec.tab)
        .replace(/\{\{badgeClass\}\}/g, sec.badgeClass)
        .replace(/\{\{audienceLabel\}\}/g, sec.audience)
        .replace(/\{\{content\}\}/g, sec.html)
        .replace(/\{\{prevLink\}\}/g, prev)
        .replace(/\{\{nextLink\}\}/g, next);

      fs.writeFileSync(path.join(SITE_DIR, sec.slug), pageHtml, 'utf8');
    });

    // 2. Build combined Printable Binder HTML & PDF
    const binderTpl = fs.readFileSync(path.join(TEMPLATES_DIR, 'binder.html'), 'utf8');
    const coverToc = renderedSections
      .map(
        (sec) =>
          `<div class="cover-toc-row"><span class="cover-toc-tab">${sec.tab}</span><span class="cover-toc-name">${sec.shortTitle}</span><span class="cover-toc-aud">${sec.audience}</span></div>`
      )
      .join('\n        ');

    const binderSections = renderedSections
      .map(
        (sec) => `
  <section class="binder-section">
    <div class="tab-banner ${sec.bannerClass}">
      <div class="tab-banner-left">
        <span class="tab-number">${sec.tab}</span>
        <span class="tab-title">${sec.shortTitle}</span>
      </div>
      <span class="tab-audience">${sec.audience}</span>
    </div>
    ${sec.html}
  </section>`
      )
      .join('\n');

    const binderHtml = binderTpl
      .replace(/\{\{coverToc\}\}/g, coverToc)
      .replace(/\{\{editionLabel\}\}/g, editionLabel)
      .replace(/\{\{buildDate\}\}/g, buildDate)
      .replace(/\{\{sections\}\}/g, binderSections);

    const binderHtmlPath = path.join(BINDER_DIR, 'binder.html');
    fs.writeFileSync(binderHtmlPath, binderHtml, 'utf8');

    if (!SITE_ONLY) {
      const pdfPath = path.join(BINDER_DIR, 'Annunciation-Audio-System-Binder.pdf');
      const page = await browser.newPage();
      await page.goto(`file://${binderHtmlPath}`, { waitUntil: 'networkidle' });
      await page.pdf({
        path: pdfPath,
        preferCSSPageSize: true,
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: `
          <div style="width:100%; font-size:7.5pt; color:#64748b; padding:0 0.55in 0 0.85in; display:flex; justify-content:space-between; font-family:Liberation Sans, Arial, sans-serif;">
            <span>Annunciation of the Lord &mdash; Audio System Documentation Binder</span>
            <span>${editionLabel}</span>
          </div>`,
        footerTemplate: `
          <div style="width:100%; font-size:7.5pt; color:#64748b; padding:0 0.55in 0 0.85in; display:flex; justify-content:space-between; font-family:Liberation Sans, Arial, sans-serif;">
            <span>Generated ${buildDate}</span>
            <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
          </div>`,
      });
      await page.close();
      console.log(`Generated binder PDF: ${pdfPath}`);

      // Only copy the PDF into dist/site when building in public mode (so private contacts never land in dist/site)
      if (!usedLocal) {
        fs.copyFileSync(pdfPath, path.join(SITE_DIR, 'Annunciation-Audio-System-Binder.pdf'));
      }
    }

    console.log(`Generated static site: ${SITE_DIR}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
