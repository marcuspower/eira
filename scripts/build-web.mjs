// Builds the web bundle and the build-info file. Used locally and by GitHub Actions.
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';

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

const code = Number(process.env.EIRA_CODE || 0);
const info = {
  version: process.env.EIRA_VERSION || 'dev',
  code,
  repo: process.env.EIRA_REPO || '',
  built: new Date().toISOString(),
};
writeFileSync('www/build-info.js', `window.EIRA_BUILD=${JSON.stringify(info)};\n`);
console.log('build-info', info);
