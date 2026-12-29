// assemble-site.mjs — Cloudflare Pages git-build 병합 스크립트
// 홈페이지 정적파일(루트 *.html + robots.txt + sitemap.xml + _headers + assets/)을 dist/ 로,
// Astro 블로그 빌드(blog-app/dist/*)를 dist/blog/ 로 합친다.
// 실행: (blog-app에서 npm run build 후) `node scripts/assemble-site.mjs`
// Cloudflare 설정: Build output directory = dist
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SHOW_PRICES, withPrices, leakedPrice } from './catalog-prices.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const blogDist = join(root, 'blog-app', 'dist');

if (!existsSync(blogDist)) {
  console.error('[assemble] blog-app/dist 없음 — 먼저 blog-app에서 `npm run build` 하세요.');
  process.exit(1);
}

// 1) 깨끗한 출력 폴더
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// 안쪽 링크에서 .html을 뗀다(?area=... 쿼리와 #해시 모두 유지).
// 원본 파일은 .html이 있어야 이 PC에서 바로 열어도 넘어가고,
// Cloudflare Pages는 .html 주소를 한 번 더 넘기므로 올릴 때는 없는 쪽이 맞다.
const cleanLinks = (html) =>
  html.replace(/href="(?:\.?\/)?([\w-]+)\.html(\?[^"#]*)?(#[\w-]*)?"/g, (all, page, query = '', hash = '') => `href="/${page === 'index' ? '' : page}${query}${hash}"`);

// css와 js 주소 뒤에 내용으로 만든 짧은 값(?v=...)을 붙인다.
// 전에 다녀간 브라우저가 옛 파일을 최대 4시간 들고 있어, 새 판을 올리면 모양과 기능이 섞여 보이는 것을 막는다.
const versioned = (html) =>
  html.replace(/((?:href|src)=")(\/?assets\/[^"?#]+\.(?:css|js))"/g, (all, head, path) => {
    const file = join(root, path);
    if (!existsSync(file)) return all;
    return `${head}${path}?v=${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10)}"`;
  });

// 2) 홈페이지 정적자산: 루트의 *.html 전부 + assets/ 디렉터리
let copied = [];
for (const name of readdirSync(root)) {
  const src = join(root, name);
  if (name.endsWith('.html') && statSync(src).isFile()) {
    writeFileSync(join(out, name), versioned(cleanLinks(withPrices(name, readFileSync(src, 'utf8')))));
    copied.push(name);
  }
}
// 필수 HTML 페이지 확인 (404.html과 새 로컬 AI 카탈로그 포함)
for (const requiredHtml of [
  'index.html',
  'catalog-local-ai.html',
  'catalog-manufacturing.html',
  'catalog-office.html',
  'catalog-hospitality.html',
  'catalog-home.html',
  'catalog-farm.html',
  'privacy.html',
  '404.html',
]) {
  if (!copied.includes(requiredHtml)) {
    console.error(`[assemble] ${requiredHtml} 없음 — 저장소 루트에 있어야 합니다.`);
    process.exit(1);
  }
}
// 검색 안내 파일과 캐시 규칙(_headers). 404.html이 없으면 Cloudflare Pages가 없는 주소에도 첫 페이지를 200으로 보낸다.
for (const name of ['robots.txt', 'sitemap.xml', '_headers']) {
  const src = join(root, name);
  if (!existsSync(src)) {
    console.error(`[assemble] ${name} 없음 — 저장소 루트에 있어야 합니다.`);
    process.exit(1);
  }
  cpSync(src, join(out, name));
  copied.push(name);
}
const assets = join(root, 'assets');
if (existsSync(assets)) {
  cpSync(assets, join(out, 'assets'), { recursive: true });
  copied.push('assets/');
}

// 금액을 숨긴 상태인데 올릴 파일(블로그 제외)에 금액이 남아 있으면 멈춘다.
for (const name of readdirSync(out, { recursive: true })) {
  if (!/\.(html|js|css|xml|txt|json)$/.test(name)) continue;
  const found = leakedPrice(readFileSync(join(out, name), 'utf8'));
  if (found) {
    console.error(`[assemble] 숨긴 금액 ${found}이(가) ${name}에 남아 있습니다.`);
    rmSync(out, { recursive: true, force: true });
    process.exit(1);
  }
}
console.log(`[assemble] 카탈로그 금액: ${SHOW_PRICES ? '보임' : '숨김'}`);

// 3) 블로그 빌드를 /blog 아래로 (base=/blog 이므로 dist 루트가 블로그 콘텐츠)
cpSync(blogDist, join(out, 'blog'), { recursive: true });
copied.push('blog/ (from blog-app/dist)');

console.log('[assemble] dist/ 생성 완료:', copied.join(', '));
