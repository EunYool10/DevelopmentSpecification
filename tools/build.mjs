// data/projects.json 하나로 정적 페이지를 만든다: index.html, projects/<id>/index.html, compare.html, 404.html, sitemap.xml
// 실행: node tools/build.mjs   (프로젝트를 더하거나 고친 뒤 한 번 실행하고 결과 파일을 함께 올린다)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { t, L } from '../assets/js/i18n.js';
import {
  BASE_URL, esc, renderHeader, renderFooter, renderChrome, renderHomeMain, renderProjectMain,
  renderCompareMain, renderNotFoundMain, pageMeta, versionText
} from '../assets/js/view.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const write = (p, s) => {
  fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, p), s.replace(/\r\n/g, '\n'));
  console.log('  wrote', p);
};

const json = JSON.parse(read('data/projects.json'));
const data = json.projects;

/* ── 데이터 점검: 빠진 값, 없는 파일, APK 크기 ── */
const problems = [];
const need = ['id', 'name', 'kind', 'summary', 'description', 'purpose', 'categories', 'status', 'startedAt', 'addedAt', 'updatedAt',
  'platforms', 'technologies', 'environment', 'highlights', 'features', 'details', 'stats', 'icon', 'screenshots', 'demoUrl',
  'githubUrl', 'changelog'];
const ids = new Set();
for (const p of data) {
  need.forEach((k) => { if (p[k] == null) problems.push(`${p.id}: ${k} 없음`); });
  if (ids.has(p.id)) problems.push(`${p.id}: id 중복`);
  ids.add(p.id);
  if (!exists(p.icon)) problems.push(`${p.id}: 아이콘 파일 없음 ${p.icon}`);
  if (p.specificationUrl && !exists(p.specificationUrl.split('#')[0])) problems.push(`${p.id}: 명세서 파일 없음 ${p.specificationUrl}`);
  if (p.historyUrl && !read(p.historyUrl.split('#')[0]).includes(`id="${p.historyUrl.split('#')[1]}"`)) problems.push(`${p.id}: 명세서에 ${p.historyUrl} 없음`);
  p.screenshots.forEach((s) => ['.webp', '-sm.webp'].forEach((suf) => { if (!exists(s.src + suf)) problems.push(`${p.id}: 사진 없음 ${s.src}${suf}`); }));
  if (p.apk && !/^https?:/.test(p.apk.url)) {
    if (!exists(p.apk.url)) problems.push(`${p.id}: APK 없음 ${p.apk.url}`);
    else if (fs.statSync(path.join(ROOT, p.apk.url)).size !== p.apk.size) problems.push(`${p.id}: APK 크기가 데이터와 다름`);
  }
  [p.updatedAt, p.addedAt, p.startedAt, ...p.changelog.map((c) => c.date)].forEach((d) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) problems.push(`${p.id}: 날짜 형식 ${d}`); });
  const newest = p.changelog.map((c) => c.date).sort().pop();
  if (newest && newest > p.updatedAt) problems.push(`${p.id}: 변경 이력(${newest})이 updatedAt(${p.updatedAt})보다 늦음`);
}
if (problems.length) {
  console.error('데이터 문제:\n- ' + problems.join('\n- '));
  process.exit(1);
}

/* ── 캐시 꼬리표: 데이터 · 스크립트 · 스타일이 바뀌면 바뀐다 ── */
const build = crypto.createHash('sha1')
  .update(['data/projects.json', 'assets/js/app.js', 'assets/js/view.js', 'assets/js/i18n.js', 'assets/site.css'].map(read).join('\n'))
  .digest('hex').slice(0, 10);

const THEME_INIT = `(function(){try{var d=document.documentElement,s=JSON.parse(localStorage.getItem('devspec:theme')||'null');d.dataset.theme=s==='dark'||s==='light'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var q=new URLSearchParams(location.search).get('lang'),l=q||JSON.parse(localStorage.getItem('devspec:lang')||'null');if(l==='en'){d.lang='en';d.classList.add('lang-pending')}}catch(e){}})();`;

function page({ file, pageType, root, lang = 'ko', main, project = null, canonical, ogImage, ogAlt, jsonld }) {
  const ctx = { lang, root, page: pageType, data, journey: json.journey || [], certs: json.certificates || [], project, state: { favs: [], recent: [], compare: [], q: '', cat: 'all', sort: 'updated' } };
  const meta = pageMeta(pageType, lang, data, project);
  const rel = root || './';
  const asset = (p) => `${rel}${p}?v=${build}`;
  const importMap = { imports: {
    [`${rel}assets/js/view.js`]: asset('assets/js/view.js'),
    [`${rel}assets/js/i18n.js`]: asset('assets/js/i18n.js')
  } };
  const html = `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}${pageType === '404' ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1115" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${project ? 'article' : 'website'}">
<meta property="og:site_name" content="Development Specification">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">\n` : ''}<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${root}assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${root}assets/apple-touch-icon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="${asset('assets/site.css')}">
<link rel="preload" href="${root}data/projects.json?v=${build}" as="fetch" crossorigin>
<script>${THEME_INIT}</script>
<script type="importmap">${JSON.stringify(importMap)}</script>
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body data-page="${pageType}" data-root="${root}" data-build="${build}"${project ? ` data-project="${project.id}"` : ''}>
<a class="skip-link" href="#main">${esc(t(lang, 'skip'))}</a>
<div id="hdr">${renderHeader(ctx)}</div>
<div id="page">${main(ctx)}</div>
<div id="ftr">${renderFooter(ctx)}</div>
<div id="chrome">${renderChrome(ctx)}</div>
<script type="module" src="${asset('assets/js/app.js')}"></script>
</body>
</html>
`;
  write(file, html);
}

// A project without its own share picture uses the home one.
const og = (name) => `${BASE_URL}assets/og/${exists(`assets/og/${name}.jpg`) ? name : 'home'}.jpg`;
['home', ...data.map((p) => p.id)].forEach((n) => { if (!exists(`assets/og/${n}.jpg`)) console.warn(`  (공유 그림 없음: assets/og/${n}.jpg)`); });

console.log(`build ${build}`);

page({
  file: 'index.html', pageType: 'home', root: '', main: renderHomeMain,
  canonical: BASE_URL, ogImage: og('home'), ogAlt: 'Development Specification — 프로젝트 포트폴리오',
  jsonld: {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Development Specification', url: BASE_URL,
    description: t('ko', 'siteDesc'), inLanguage: ['ko', 'en'],
    author: { '@type': 'Person', name: '은율', url: 'https://github.com/EunYool10' },
    mainEntity: { '@type': 'ItemList', itemListElement: data.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${BASE_URL}projects/${p.id}/`, name: p.name.ko })) }
  }
});

for (const p of data) {
  const os = { web: 'Web', android: 'Android', windows: 'Windows', mac: 'macOS' };
  page({
    file: `projects/${p.id}/index.html`, pageType: 'project', root: '../../', project: p, main: renderProjectMain,
    canonical: `${BASE_URL}projects/${p.id}/`, ogImage: og(p.id), ogAlt: `${p.name.ko} — ${p.kind.ko}`,
    jsonld: {
      '@context': 'https://schema.org',
      '@type': p.categories.includes('game') ? 'VideoGame' : p.platforms.includes('web') ? 'WebApplication' : 'MobileApplication',
      name: p.name.ko, alternateName: p.name.en, description: p.summary.ko, url: p.demoUrl,
      applicationCategory: p.categories.includes('game') ? 'GameApplication' : p.platforms.includes('web') ? 'WebApplication' : 'UtilitiesApplication',
      operatingSystem: p.platforms.map((x) => os[x]).join(', '),
      ...(p.version ? { softwareVersion: p.version } : {}),
      dateModified: p.updatedAt,
      image: `${BASE_URL}${p.screenshots[0].src}.webp`,
      author: { '@type': 'Person', name: '은율' },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }
    }
  });
}

page({
  file: 'compare.html', pageType: 'compare', root: '', canonical: `${BASE_URL}compare.html`,
  ogImage: og('home'), ogAlt: 'Development Specification — 프로젝트 비교',
  main: (ctx) => {
    const featured = data.filter((p) => p.featured);
    return renderCompareMain(ctx, featured[0], featured[1]);
  }
});

page({
  file: '404.html', pageType: '404', root: '/DevelopmentSpecification/', main: renderNotFoundMain,
  canonical: null, ogImage: og('home'), ogAlt: 'Development Specification'
});

const specPages = data.map((p) => p.specificationUrl).filter(Boolean);
const urlsList = [
  [BASE_URL, data.map((p) => p.updatedAt).sort().pop()],
  ...data.map((p) => [`${BASE_URL}projects/${p.id}/`, p.updatedAt]),
  [`${BASE_URL}compare.html`, json.updated],
  ...specPages.map((s) => [BASE_URL + s, null])
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsList.map(([u, d]) => `  <url><loc>${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);

console.log(`done: ${data.length} projects · ${data.map((p) => `${p.id} ${versionText(p, 'ko')}`).join(', ')}`);
