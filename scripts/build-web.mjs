// Builds the web bundle and the build-info file. Used locally and by GitHub Actions.
import { build } from 'esbuild';
import { writeFileSync, mkdirSync, cpSync } from 'node:fs';

mkdirSync('www/vendor', { recursive: true });
await build({
  entryPoints: ['src/native.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  outfile: 'www/vendor/eira-native.js',
  logLevel: 'info',
});

// PDF reader for the Books page (loaded only when a PDF is opened). Saved as .js so every web view serves it as a script.
const PDF = 'node_modules/pdfjs-dist/', PDF_OUT = 'www/vendor/pdfjs/';
mkdirSync(PDF_OUT, { recursive: true });
cpSync(`${PDF}legacy/build/pdf.min.mjs`, `${PDF_OUT}pdf.min.js`);
cpSync(`${PDF}legacy/build/pdf.worker.min.mjs`, `${PDF_OUT}pdf.worker.min.js`);
for (const d of ['cmaps', 'standard_fonts', 'wasm', 'LICENSE']) cpSync(PDF + d, PDF_OUT + d, { recursive: true });

const code = Number(process.env.EIRA_CODE || 0);
const info = {
  version: process.env.EIRA_VERSION || 'dev',
  code,
  repo: process.env.EIRA_REPO || '',
  built: new Date().toISOString(),
};
writeFileSync('www/build-info.js', `window.EIRA_BUILD=${JSON.stringify(info)};\n`);
console.log('build-info', info);

// Fonts: download once at build time so the app opens instantly and works offline.
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap';
try {
  mkdirSync('www/vendor/fonts', { recursive: true });
  const css = await (await fetch(FONT_CSS, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36' } })).text();
  const blocks = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face\s*\{[^}]+\})/g)].filter((m) => m[1] === 'latin' || m[1] === 'latin-ext');
  if (!blocks.length) throw new Error('no font blocks');
  let out = '', n = 0;
  const seen = new Map();
  for (const [, , block] of blocks) {
    const url = block.match(/url\((https:[^)]+)\)/)[1];
    if (!seen.has(url)) {
      const name = `f${n++}.woff2`;
      writeFileSync(`www/vendor/fonts/${name}`, Buffer.from(await (await fetch(url)).arrayBuffer()));
      seen.set(url, name);
    }
    out += block.replace(url, `fonts/${seen.get(url)}`) + '\n';
  }
  writeFileSync('www/vendor/fonts.css', out);
  console.log('fonts bundled:', n, 'files');
} catch (e) {
  writeFileSync('www/vendor/fonts.css', `@import url("${FONT_CSS}");\n`);
  console.log('fonts: using online fallback (' + e.message + ')');
}
