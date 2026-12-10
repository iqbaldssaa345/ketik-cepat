// Syncs Vite production output into root index.html, ketik.html, and assets/
// so Apache (AppServ http://localhost/ketik%20cepat/) serves the exact Konsta UI React build immediately,
// while `pnpm dev` still works seamlessly via dualStaticAndDevPlugin in vite.config.ts!
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const distAssets = path.join(distDir, 'assets');
const rootAssets = path.join(root, 'assets');

if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found.');
  process.exit(1);
}

fs.mkdirSync(rootAssets, { recursive: true });

// Remove previous hashed/bundled kk-* assets so assets/ stays ultra-clean
for (const f of fs.readdirSync(rootAssets)) {
  if (f.startsWith('kk-')) {
    fs.rmSync(path.join(rootAssets, f), { force: true });
  }
}

if (fs.existsSync(distAssets)) {
  for (const f of fs.readdirSync(distAssets)) {
    fs.copyFileSync(path.join(distAssets, f), path.join(rootAssets, f));
  }
}

const builtHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
fs.writeFileSync(path.join(root, 'index.html'), builtHtml, 'utf8');
fs.writeFileSync(path.join(root, 'ketik.html'), builtHtml, 'utf8');

console.log('Synced Konsta UI React build -> index.html, ketik.html, and assets/');
