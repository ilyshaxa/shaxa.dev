// Builds public/cv/shaxriyor-jabborov-cv-<locale>.pdf from cv/content/<locale>.json.
// Usage: node cv/build.mjs [en|ru|uz ...]   (no arguments builds all three; needs Google Chrome)
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const repo = join(root, '..');
const LOCALES = ['en', 'ru', 'uz'];
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';
const FONT_FILES = ['latin', 'latin-ext', 'cyrillic'].map((s) => `inter-${s}-wght-normal.woff2`);

// Same drawing as src/components/icons/telegram-icon.tsx.
const TELEGRAM_ICON = `<svg viewBox="0 0 32 32" role="img" aria-label="Telegram"><path d="M26.07 3.996a2.974 2.974 0 0 0-.933.223h-.004c-.285.113-1.64.683-3.7 1.547l-7.382 3.109c-5.297 2.23-10.504 4.426-10.504 4.426l.062-.024s-.359.118-.734.375a2.03 2.03 0 0 0-.586.567c-.184.27-.332.683-.277 1.11.09.722.558 1.155.894 1.394.34.242.664.355.664.355h.008l4.883 1.645c.219.703 1.488 4.875 1.793 5.836.18.574.355.933.574 1.207.106.14.23.257.379.351a1.119 1.119 0 0 0 .246.106l-.05-.012c.015.004.027.016.038.02.04.011.067.015.118.023.773.234 1.394-.246 1.394-.246l.035-.028 2.883-2.625 4.832 3.707.11.047c1.007.442 2.027.196 2.566-.238.543-.437.754-.996.754-.996l.035-.09 3.734-19.129c.106-.472.133-.914.016-1.343a1.807 1.807 0 0 0-.781-1.047 1.872 1.872 0 0 0-1.067-.27Zm-.101 2.05c-.004.063.008.056-.02.177v.011l-3.699 18.93c-.016.027-.043.086-.117.145-.078.062-.14.101-.465-.028l-5.91-4.531-3.57 3.254.75-4.79 9.656-9c.398-.37.265-.448.265-.448.028-.454-.601-.133-.601-.133l-12.176 7.543-.004-.02-5.836-1.965v-.004l-.015-.003a.27.27 0 0 0 .03-.012l.032-.016.031-.011s5.211-2.196 10.508-4.426c2.652-1.117 5.324-2.242 7.379-3.11 2.055-.863 3.574-1.496 3.66-1.53.082-.032.043-.032.102-.032Z"/></svg>`;
// Outline icons with strokes about as heavy as the Telegram one. Drawings from Lucide (the globe is simplified).
const outlineIcon = (label, shapes) => `<svg class="stroked" viewBox="0 0 24 24" role="img" aria-label="${label}">${shapes}</svg>`;
const LOCATION_ICON = outlineIcon('Location', '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>');
const EMAIL_ICON = outlineIcon('Email', '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>');
const PHONE_ICON = outlineIcon('Phone', '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>');
const LINKEDIN_ICON = outlineIcon('LinkedIn', '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>');
const GITHUB_ICON = outlineIcon('GitHub', '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>');
const WEBSITE_ICON = outlineIcon('Website', '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>');

const escapeHtml = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Renders one locale's CV as a complete HTML document (fonts, stylesheet and photo are referenced relatively). */
export function renderHtml(c) {
  const e = escapeHtml;
  const { contact: k, labels: l } = c;
  const link = (href, text) => `<a href="${e(href)}">${e(text)}</a>`;
  const iconLink = (href, icon, text) => `<a class="with-icon" href="${e(href)}">${icon}${e(text)}</a>`;
  // Two fixed rows, so a separator never dangles at a line break.
  const contact = [
    [
      `<span class="with-icon">${LOCATION_ICON}${e(k.location)}</span>`,
      iconLink(`mailto:${k.email}`, EMAIL_ICON, k.email),
      iconLink(`tel:${k.phone.replace(/[^\d+]/g, '')}`, PHONE_ICON, k.phone),
      iconLink(`https://t.me/${k.telegram.replace(/^@/, '')}`, TELEGRAM_ICON, k.telegram),
    ],
    [
      iconLink(`https://${k.linkedin}`, LINKEDIN_ICON, k.linkedin),
      iconLink(`https://${k.github}`, GITHUB_ICON, k.github),
      iconLink(`https://${k.site}`, WEBSITE_ICON, k.site),
    ],
  ];
  const role = (x) => `
    <article class="job">
      <div class="job-head">
        <h3><span class="role">${e(x.role)}</span><span class="company">${e(x.company)}</span><span class="badge">${e(l[x.type])}</span></h3>
        <span class="dates">${e(x.dates)}</span>
      </div>
      <ul>${x.bullets.map((b) => `<li>${e(b)}</li>`).join('')}</ul>
    </article>`;
  const skills = c.skills
    .map((s) => `<dt>${e(s.label)}</dt><dd>${s.items.map(e).join(', ')}</dd>`)
    .join('');
  const certificates = c.certifications.items.map((x) => link(x.url, x.title)).join(' · ');
  const allCertificates = `${k.site}/${c.lang}/about#certifications`;
  const body = `
  <header class="top">
    <div class="id">
      <h1>${e(c.name)}</h1>
      <p class="titles">${e(c.titles)}</p>
      ${contact.map((row) => `<p class="contact">${row.join('')}</p>`).join('')}
    </div>
    <img class="photo" src="photo.jpg" alt="">
  </header>
  <section><h2>${e(l.summary)}</h2><p class="summary">${e(c.summary)}</p></section>
  <section><h2>${e(l.experience)}</h2>${c.experience.map(role).join('')}</section>
  <section><h2>${e(l.skills)}</h2><dl class="skills">${skills}</dl></section>
  <section class="certificates">
    <h2>${e(l.certifications)}</h2>
    <p>${certificates} <span class="source">(${e(c.certifications.source)})</span></p>
    <p class="all">${e(l.allCertificates)}: ${link(`https://${allCertificates}`, allCertificates)}</p>
  </section>
  <section class="pair">
    <div><h2>${e(l.education)}</h2>
      <p><strong>${e(c.education.school)}</strong><br>${e(c.education.degree)}<br><span class="dates">${e(c.education.dates)}</span></p>
    </div>
    <div><h2>${e(l.languages)}</h2><p>${c.languages.map(e).join('<br>')}</p></div>
  </section>`;
  return readFileSync(join(root, 'template.html'), 'utf8')
    .replace('{{lang}}', e(c.lang))
    .replace('{{title}}', `${e(c.name)} – ${e(l.cv)}`)
    .replace('{{author}}', e(c.name))
    .replace('{{body}}', body);
}

/** Counts the page objects of a PDF (Chrome writes them uncompressed as "/Type /Page"). */
export function countPages(pdf) {
  return (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

function fontFaces() {
  const ranges = {
    latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    'latin-ext': 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  };
  return Object.entries(ranges)
    .map(([s, r]) => `@font-face{font-family:"Inter";font-weight:100 900;font-style:normal;src:url(inter-${s}-wght-normal.woff2) format("woff2");unicode-range:${r}}`)
    .join('\n');
}

function build(locale) {
  const content = JSON.parse(readFileSync(join(root, 'content', `${locale}.json`), 'utf8'));
  const dir = mkdtempSync(join(tmpdir(), `cv-${locale}-`));
  try {
    writeFileSync(join(dir, 'index.html'), renderHtml(content));
    writeFileSync(join(dir, 'cv.css'), `${fontFaces()}\n${readFileSync(join(root, 'cv.css'), 'utf8')}`);
    copyFileSync(join(root, 'photo.jpg'), join(dir, 'photo.jpg'));
    for (const f of FONT_FILES) copyFileSync(join(repo, 'node_modules/@fontsource-variable/inter/files', f), join(dir, f));
    const out = join(repo, 'public/cv', `shaxriyor-jabborov-cv-${locale}.pdf`);
    const draft = join(dir, 'draft.pdf');
    mkdirSync(dirname(out), { recursive: true });
    const run = spawnSync(
      CHROME,
      ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=5000', `--print-to-pdf=${draft}`, pathToFileURL(join(dir, 'index.html')).href],
      { encoding: 'utf8' },
    );
    if (run.status !== 0) throw new Error(`Chrome failed for ${locale}: ${run.stderr}`);
    const pages = countPages(readFileSync(draft));
    if (pages !== 1) throw new Error(`${locale} CV is ${pages} pages, expected 1`);
    copyFileSync(draft, out); // only a one-page PDF replaces the shipped file
    console.log(`${locale}: ${out} (1 page)`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wanted = process.argv.slice(2);
  const targets = wanted.length ? wanted : LOCALES;
  for (const t of targets) if (!LOCALES.includes(t)) throw new Error(`unknown locale "${t}"`);
  let failed = false;
  for (const t of targets) {
    try { build(t); } catch (error) { failed = true; console.error(String(error.message ?? error)); }
  }
  process.exit(failed ? 1 : 0);
}
