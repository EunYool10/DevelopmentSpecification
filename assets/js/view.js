// 화면을 HTML 문자열로 만드는 함수 모음. 브라우저(app.js)와 정적 페이지 생성(tools/build.mjs)이 함께 쓴다.
import { t, L } from './i18n.js';

export const BASE_URL = 'https://eunyool10.github.io/DevelopmentSpecification/';
export const CATEGORY_ORDER = ['game', 'ai', 'web', 'android'];
const PLATFORM_ORDER = ['web', 'android', 'windows', 'mac'];

/* ── 기본 도우미 ── */
export function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  menu: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
  star: '<polygon points="12 2.5 15.1 8.8 22 9.8 17 14.7 18.2 21.5 12 18.3 5.8 21.5 7 14.7 2 9.8 8.9 8.8 12 2.5"/>',
  compare: '<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/>',
  arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  swap: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  x: '<path d="M4 4l16 16M20 4L4 20"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/><polyline points="12 7 12 12 15 14"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>'
};

export function icon(name, cls = '') {
  return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

export function fmtDate(iso, lang) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (lang === 'en') {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[m - 1]} ${d}, ${y}`;
  }
  return `${y}. ${m}. ${d}.`;
}

export function fmtBytes(bytes) {
  if (bytes == null) return '';
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function fmtExactBytes(bytes, lang) {
  return `${Number(bytes).toLocaleString(lang === 'en' ? 'en-US' : 'ko-KR')} ${lang === 'en' ? 'bytes' : '바이트'}`;
}

export const urls = {
  home: (root) => root || './',
  project: (root, id) => `${root}projects/${id}/`,
  compare: (root, a, b) => `${root}compare.html${a ? `?a=${encodeURIComponent(a)}${b ? `&b=${encodeURIComponent(b)}` : ''}` : ''}`,
  asset: (root, path) => (/^https?:/.test(path) ? path : root + path),
  canonicalProject: (id) => `${BASE_URL}projects/${id}/`
};

export function versionText(p, lang) {
  return p.version ? `v${p.version}` : t(lang, 'versionNone');
}

export function categoriesText(p, lang) {
  return p.categories.map((c) => t(lang, `cat.${c}`)).join(' · ');
}

function statusHtml(p, lang) {
  return `<span class="status status-${esc(p.status)}"><span class="status-dot" aria-hidden="true"></span>${esc(t(lang, `status.${p.status}`))}</span>`;
}

function platformsText(p, lang) {
  return PLATFORM_ORDER.filter((x) => p.platforms.includes(x)).map((x) => t(lang, `platform.${x}`)).join(' · ');
}

function runLabel(p, lang) {
  return p.demoType === 'download' ? t(lang, 'runDownload') : t(lang, 'runWeb');
}

function ext(href, cls, inner, extra = '') {
  return `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener"${extra}>${inner}</a>`;
}

/* ── 검색 · 분류 · 정렬 ── */
export function countBy(projects) {
  const counts = { all: projects.length };
  CATEGORY_ORDER.forEach((c) => { counts[c] = projects.filter((p) => p.categories.includes(c)).length; });
  return counts;
}

function haystack(p) {
  const parts = [p.id];
  ['name', 'kind', 'summary', 'description', 'purpose'].forEach((k) => { if (p[k]) parts.push(p[k].ko, p[k].en); });
  (p.highlights || []).concat(p.features || []).forEach((f) => parts.push(f.ko, f.en));
  parts.push(...(p.technologies || []));
  p.categories.forEach((c) => parts.push(t('ko', `cat.${c}`), t('en', `cat.${c}`)));
  return parts.join(' \n ').toLowerCase();
}

export function filterProjects(projects, state, lang) {
  const terms = (state.q || '').toLowerCase().split(/\s+/).filter(Boolean);
  let list = projects.filter((p) => {
    if (state.cat === 'fav') { if (!(state.favs || []).includes(p.id)) return false; }
    else if (state.cat && state.cat !== 'all' && !p.categories.includes(state.cat)) return false;
    if (!terms.length) return true;
    const text = haystack(p);
    return terms.every((term) => text.includes(term));
  });
  const byUpdated = (a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id);
  const sort = state.sort || 'updated';
  if (sort === 'updated') list.sort(byUpdated);
  else if (sort === 'name') list.sort((a, b) => L(a.name, lang).localeCompare(L(b.name, lang), lang === 'en' ? 'en' : 'ko'));
  else if (sort === 'category') list.sort((a, b) => CATEGORY_ORDER.indexOf(a.categories[0]) - CATEGORY_ORDER.indexOf(b.categories[0]) || byUpdated(a, b));
  else list.sort((a, b) => b.addedAt.localeCompare(a.addedAt) || byUpdated(a, b));
  return list;
}

/* ── 머리말 · 꼬리말 ── */
export function renderHeader(ctx) {
  const { lang, root, page } = ctx;
  const home = urls.home(root);
  const onHome = page === 'home';
  const navHref = (hash, cat) => (cat ? `${onHome ? '' : home}?cat=${cat}#projects` : `${onHome ? '' : home}#${hash}`);
  const items = [
    ['all', navHref('projects', 'all'), 'all'],
    ['android', navHref('android'), ''],
    ['journey', navHref('journey'), ''],
    ['certs', navHref('certs'), ''],
    ['about', navHref('about'), '']
  ];
  return `<header class="site-header" id="siteHeader">
  <div class="wrap header-inner">
    <a class="brand" href="${esc(onHome ? '#top' : home)}" aria-label="${esc(t(lang, 'siteName'))} — ${esc(t(lang, 'nav.home'))}">
      <span class="brand-mark" aria-hidden="true">DS</span>
      <span class="brand-text">Development<span class="brand-break"> </span>Specification</span>
    </a>
    <nav class="main-nav" id="mainNav" aria-label="${esc(t(lang, 'navLabel'))}">
      <ul>${items.map(([key, href, cat]) => `<li><a href="${esc(href)}" data-nav="${key}"${cat ? ` data-cat="${cat}"` : ''}>${esc(t(lang, `nav.${key}`))}</a></li>`).join('')}</ul>
    </nav>
    <div class="header-actions">
      <button class="icon-btn lang-btn" type="button" data-action="toggle-lang" aria-label="${esc(t(lang, 'langSwitchLabel'))}" title="${esc(t(lang, 'langSwitchLabel'))}"><span>${lang === 'en' ? 'KO' : 'EN'}</span></button>
      <button class="icon-btn theme-btn" type="button" data-action="toggle-theme" aria-label="${esc(t(lang, 'themeToDark'))}" data-label-dark="${esc(t(lang, 'themeToDark'))}" data-label-light="${esc(t(lang, 'themeToLight'))}">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}</button>
      <button class="icon-btn menu-btn" type="button" data-action="toggle-menu" aria-expanded="false" aria-controls="mainNav" aria-label="${esc(t(lang, 'menu'))}" data-label-open="${esc(t(lang, 'menu'))}" data-label-close="${esc(t(lang, 'menuClose'))}">${icon('menu', 'i-menu')}${icon('close', 'i-close')}</button>
    </div>
  </div>
</header>`;
}

export function renderFooter(ctx) {
  const { lang, root, data } = ctx;
  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <div class="footer-brand">
      <a class="brand brand-sm" href="${esc(urls.home(root))}"><span class="brand-mark" aria-hidden="true">DS</span><span class="brand-text">Development Specification</span></a>
      <p>${esc(t(lang, 'siteDesc'))}</p>
    </div>
    <nav class="footer-nav" aria-label="${esc(t(lang, 'breadcrumbAll'))}">
      <h2>${esc(t(lang, 'nav.all'))}</h2>
      <ul>${(data || []).map((p) => `<li><a href="${esc(urls.project(root, p.id))}">${esc(L(p.name, lang))}</a></li>`).join('')}</ul>
    </nav>
    <nav class="footer-nav" aria-label="${esc(t(lang, 'contactTitle'))}">
      <h2>${esc(t(lang, 'contactTitle'))}</h2>
      <ul>
        <li>${ext('https://github.com/EunYool10/DevelopmentSpecification', '', esc(t(lang, 'footerRepo')))}</li>
        <li>${ext('https://github.com/EunYool10/DevelopmentSpecification/issues', '', esc(t(lang, 'contactIssues')))}</li>
        <li>${ext('https://github.com/EunYool10/DevelopmentSpecification/security/advisories/new', '', esc(t(lang, 'contactSecurity')))}</li>
        <li><a href="${esc(urls.compare(root))}">${esc(t(lang, 'compareTitle'))}</a></li>
      </ul>
    </nav>
  </div>
  <div class="wrap footer-bottom"><p>${esc(t(lang, 'footerCopy'))}</p></div>
</footer>`;
}

export function renderChrome(ctx) {
  const { lang } = ctx;
  return `<button class="to-top" type="button" data-action="to-top" aria-label="${esc(t(lang, 'toTop'))}" title="${esc(t(lang, 'toTop'))}">${icon('arrowUp')}</button>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

/* ── 카드 ── */
export function renderTags(list, max, lang) {
  const shown = max ? list.slice(0, max) : list;
  const rest = list.length - shown.length;
  return shown.map((x) => `<span class="tag">${esc(x)}</span>`).join('') + (rest > 0 ? `<span class="tag tag-more">${esc(t(lang, 'techMore', { n: rest }))}</span>` : '');
}

export function renderCard(p, ctx) {
  const { lang, root, state = {} } = ctx;
  const fav = (state.favs || []).includes(p.id);
  const cmp = (state.compare || []).includes(p.id);
  const shot = p.screenshots[0];
  const name = L(p.name, lang);
  return `<article class="card" data-id="${esc(p.id)}">
  <div class="card-media"><img src="${esc(urls.asset(root, shot.src + '-sm.webp'))}" width="640" height="${Math.round(640 * shot.h / shot.w)}" loading="lazy" decoding="async" alt="${esc(L(shot.alt, lang))}"></div>
  <div class="card-body">
    <h3 class="card-title"><a class="card-link" href="${esc(urls.project(root, p.id))}">${esc(name)}</a></h3>
    <p class="card-cats">${esc(categoriesText(p, lang))}</p>
    <p class="card-summary">${esc(L(p.summary, lang))}</p>
  </div>
  <div class="card-foot">
    <p class="card-when">${p.version ? `<span class="mono">v${esc(p.version)}</span>` : ''}<time datetime="${esc(p.updatedAt)}">${esc(fmtDate(p.updatedAt, lang))}</time></p>
    <div class="card-actions">
      <button class="icon-btn card-fav fav-btn" type="button" data-action="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${esc(t(lang, fav ? 'favRemove' : 'favAdd'))}: ${esc(name)}" title="${esc(t(lang, fav ? 'favRemove' : 'favAdd'))}">${icon('star')}</button>
      <button class="icon-btn cmp-btn" type="button" data-action="compare" data-id="${esc(p.id)}" aria-pressed="${cmp}" aria-label="${esc(t(lang, cmp ? 'cmpRemove' : 'cmpAdd'))}: ${esc(name)}" title="${esc(t(lang, cmp ? 'cmpRemove' : 'cmpAdd'))}">${icon('compare')}</button>
      ${ext(p.demoUrl, 'icon-btn', icon('external'), ` aria-label="${esc(runLabel(p, lang))}: ${esc(name)}" title="${esc(runLabel(p, lang))}"`)}
    </div>
  </div>
</article>`;
}

export function renderResults(ctx) {
  const { lang, data, state } = ctx;
  const list = filterProjects(data, state, lang);
  const q = (state.q || '').trim();
  const count = q ? t(lang, 'resultCountQuery', { q, n: list.length }) : t(lang, 'resultCount', { n: list.length });
  let body;
  if (!list.length) {
    const fav = state.cat === 'fav' && !q;
    body = `<div class="empty-state">
      <p class="empty-title">${esc(t(lang, fav ? 'emptyFavTitle' : 'emptyTitle'))}</p>
      <p>${esc(t(lang, fav ? 'emptyFavBody' : 'emptyBody'))}</p>
      <button class="btn" type="button" data-action="reset-filters">${esc(t(lang, 'resetFilters'))}</button>
    </div>`;
  } else if (state.sort === 'category') {
    body = CATEGORY_ORDER.map((c) => {
      const group = list.filter((p) => p.categories[0] === c);
      if (!group.length) return '';
      return `<section class="group" aria-label="${esc(t(lang, `cat.${c}`))}"><h3 class="group-title">${esc(t(lang, `cat.${c}`))} <span class="group-count">${group.length}</span></h3><div class="grid">${group.map((p) => renderCard(p, ctx)).join('')}</div></section>`;
    }).join('');
  } else {
    body = `<div class="grid">${list.map((p) => renderCard(p, ctx)).join('')}</div>`;
  }
  return { count, body, n: list.length };
}

/* ── 홈 ── */
function renderRecent(ctx) {
  const { lang, root, data, state } = ctx;
  const items = (state.recent || []).map((r) => data.find((p) => p.id === r.id)).filter(Boolean);
  if (!items.length) return '';
  return `<div class="recent" aria-labelledby="recentTitle">
    <h3 class="recent-title" id="recentTitle">${icon('history')}${esc(t(lang, 'recentTitle'))}</h3>
    <ul class="recent-list">${items.map((p) => `<li><a href="${esc(urls.project(root, p.id))}"><img src="${esc(urls.asset(root, p.icon))}" width="24" height="24" alt="" loading="lazy">${esc(L(p.name, lang))}</a></li>`).join('')}</ul>
    <button class="link-btn" type="button" data-action="clear-recent">${esc(t(lang, 'recentClear'))}</button>
  </div>`;
}

const APK_TYPE = { game: 'apkTypeGame', native: 'apkTypeNative', webview: 'apkTypeWeb' };
const APK_DESC = { game: 'apkGroupGameDesc', native: 'apkGroupNativeDesc', webview: 'apkGroupWebDesc' };

export function renderApkRow(p, ctx, opts = {}) {
  const { lang, root } = ctx;
  const a = p.apk;
  const name = L(p.name, lang);
  return `<li class="apk-row">
    <img class="apk-icon" src="${esc(urls.asset(root, p.icon))}" width="48" height="48" alt="" loading="lazy">
    <div class="apk-main">
      <p class="apk-name">${opts.link === false ? esc(name) : `<a href="${esc(urls.project(root, p.id))}">${esc(name)}</a>`}</p>
      <p class="apk-facts"><span>${esc(t(lang, APK_TYPE[a.type]))}${a.beta ? ` · ${esc(t(lang, 'apkBeta'))}` : ''}</span><span>v${esc(a.version)}</span><span title="${esc(fmtExactBytes(a.size, lang))}">${esc(fmtBytes(a.size))}</span><span>${esc(t(lang, 'apkMinValue', { v: a.minAndroid }))}</span><time datetime="${esc(a.updatedAt)}">${esc(fmtDate(a.updatedAt, lang))}</time></p>
    </div>
    <a class="btn apk-dl" href="${esc(urls.asset(root, a.url))}"${/^https?:/.test(a.url) ? '' : ' download'} aria-label="${esc(t(lang, 'apkDownload'))}: ${esc(name)} (${esc(fmtBytes(a.size))})">${icon('download')}<span>${esc(t(lang, 'apkDownload'))}</span></a>
  </li>`;
}

export function renderInstallSteps(lang, open = false) {
  return `<details class="install-steps"${open ? ' open' : ''}>
    <summary>${esc(t(lang, 'apkHowTitle'))}</summary>
    <ol>${t(lang, 'apkHow').map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
  </details>`;
}

function renderAndroidSection(ctx) {
  const { lang, data } = ctx;
  const apps = data.filter((p) => p.apk);
  const games = apps.filter((p) => p.apk.type === 'game');
  const natives = apps.filter((p) => p.apk.type === 'native');
  const webs = apps.filter((p) => p.apk.type === 'webview');
  const group = (title, desc, list) => `<div class="apk-group">
      <div class="apk-group-head"><h3>${esc(title)}</h3><p>${esc(desc)}</p></div>
      <ul class="apk-list">${list.map((p) => renderApkRow(p, ctx)).join('')}</ul>
    </div>`;
  return `<section class="section band" id="android" aria-labelledby="androidTitle">
  <div class="wrap">
    <div class="section-head">
      <h2 id="androidTitle">${esc(t(lang, 'androidTitle'))} <span class="count">${apps.length}</span></h2>
      <p>${esc(t(lang, 'androidLead'))}</p>
    </div>
    ${group(t(lang, 'apkGroupGame'), t(lang, 'apkGroupGameDesc'), games)}
    ${group(t(lang, 'apkGroupNative'), t(lang, 'apkGroupNativeDesc'), natives)}
    ${group(t(lang, 'apkGroupWeb'), t(lang, 'apkGroupWebDesc'), webs)}
    ${renderInstallSteps(lang)}
  </div>
</section>`;
}

const JOURNEY_ICONS = {
  trophy: '<path d="M7 3h10v6a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M7 5H3.5v1.5A3.5 3.5 0 0 0 7 10M17 5h3.5v1.5A3.5 3.5 0 0 1 17 10M12 14v4"/><path d="M8 18h8v3H8z" fill="currentColor"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z" fill="currentColor"/>',
  medal: '<path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5" fill="currentColor"/><circle cx="12" cy="8.5" r="6.5" fill="currentColor"/><path d="m12 5 1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="var(--tl-bg)" stroke="none"/>',
  code: '<rect x="2" y="4" width="20" height="16" rx="2" fill="currentColor"/><path d="m9 9-3 3 3 3M15 9l3 3-3 3" stroke="var(--tl-bg)"/>',
  certificate: '<rect x="2" y="3" width="20" height="13" rx="1.5" fill="currentColor"/><path d="M6 7.5h8M6 11h5" stroke="var(--tl-bg)"/><path d="M14.5 16v6l2.5-1.8 2.5 1.8v-6" fill="currentColor"/><circle cx="17" cy="14" r="3.4" fill="currentColor" stroke="var(--tl-bg)"/>',
  rocket: '<path d="M9 15 4.5 13.5C6 10 8 9 10 9c2.5-4.500 6.500-6.500 11-6 .5 4.500-1.500 8.500-6 11 0 2-1 4-4.500 5.500z" fill="currentColor"/><circle cx="15" cy="9" r="1.9" fill="var(--tl-bg)" stroke="none"/><path d="M7 16.500c-2 .5-3 2-3.500 4.500 2.500-.5 4-1.500 4.500-3.500" fill="currentColor"/>'
};

function renderJourneySection(ctx) {
  const { lang, data } = ctx;
  const steps = ctx.journey || [];
  if (!steps.length) return '';
  const counts = countBy(data);
  const facts = [
    [data.length, 'journeyFacts.projects'],
    [steps.filter((s) => s.award).length, 'journeyFacts.awards'],
    [(ctx.certs || []).length, 'journeyFacts.certs'],
    [counts.android, 'journeyFacts.android']
  ];
  return `<section class="section" id="journey" aria-labelledby="journeyTitle">
  <div class="wrap">
    <div class="journey">
      <div class="journey-intro">
        <h2 id="journeyTitle">${esc(t(lang, 'journeyTitle'))}</h2>
        <p class="journey-sub">${esc(t(lang, 'journeySub'))}</p>
        <p>${esc(t(lang, 'journeyLead'))}</p>
        <svg class="journey-art" viewBox="0 0 300 200" aria-hidden="true">
          <g class="art-far"><path d="M14 198v-84h38v84zM112 198V92h40v106zM206 198v-88h34v88z"/><path d="M196 46a11 11 0 0 1 11-11 15 15 0 0 1 28-3 12 12 0 0 1 9 23h-40a9 9 0 0 1-8-9z"/></g>
          <g class="art-near"><path d="M44 198V44h22V24h4v20h22v154zM160 198V74h40v124zM244 198v-62h42v62z"/></g>
          <g class="art-win"><path d="M52 60h32M52 76h32M52 92h32M52 108h32M52 124h32M52 140h32M52 156h32M168 90h24M168 106h24M168 122h24M168 138h24M168 154h24M252 150h26M252 164h26M120 108h24M120 124h24M120 140h24M120 156h24"/></g>
          <path class="art-ground" d="M0 198h300"/>
        </svg>
      </div>
      <ol class="journey-line">${steps.map((s) => `<li>
        <span class="j-year">${esc(L(s.year, lang))}</span>
        <span class="j-node" aria-hidden="true"><svg viewBox="0 0 24 24">${JOURNEY_ICONS[s.icon] || ''}</svg></span>
        <div class="j-text"><h3>${esc(L(s.title, lang).replace('{n}', data.length))}</h3><p>${esc(L(s.text, lang))}</p></div>
      </li>`).join('')}</ol>
    </div>
    <dl class="journey-facts">${facts.map(([n, key]) => `<div><dt>${esc(t(lang, key))}</dt><dd>${n}</dd></div>`).join('')}</dl>
  </div>
</section>`;
}

function renderCertSection(ctx) {
  const { lang } = ctx;
  const certs = ctx.certs || [];
  if (!certs.length) return '';
  return `<section class="section" id="certs" aria-labelledby="certsTitle">
  <div class="wrap">
    <div class="section-head"><h2 id="certsTitle">${esc(t(lang, 'certsTitle'))} <span class="count">${certs.length}</span></h2></div>
    <table class="cert-table">
      <thead><tr>${['name', 'grade', 'issuer', 'date'].map((k) => `<th scope="col">${esc(t(lang, `certCols.${k}`))}</th>`).join('')}</tr></thead>
      <tbody>${certs.map((c) => `<tr><th scope="row">${esc(L(c.name, lang))}${c.note ? `<small>${esc(L(c.note, lang))}</small>` : ''}</th><td>${esc(L(c.grade, lang))}</td><td class="cert-issuer">${esc(L(c.issuer, lang))}</td><td><time datetime="${esc(c.date)}">${esc(fmtDate(c.date, lang))}</time></td></tr>`).join('')}</tbody>
    </table>
  </div>
</section>`;
}

export function renderHomeMain(ctx) {
  const { lang, root, data, state } = ctx;
  const counts = countBy(data);
  const featured = data.filter((p) => p.featured);
  const updates = data.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id.localeCompare(b.id)).slice(0, 4);
  const results = renderResults(ctx);
  const oldest = data.slice().sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0];
  const cats = ['all', 'game', 'web', 'ai', 'android'];
  const favCount = (state.favs || []).length;
  return `<main id="main" tabindex="-1">
<section class="hero" id="top" aria-labelledby="heroTitle">
  <div class="wrap">
    <div class="hero-text">
      <h1 class="hero-title" id="heroTitle"><span>DEVELOPMENT</span> <span>SPECIFICATION</span></h1>
      <div class="hero-side">
        <p class="hero-lead">${esc(t(lang, 'heroLead'))}</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="#projects" data-cat="all">${esc(t(lang, 'heroBrowse'))}</a>
          <a class="btn btn-lg" href="#android">${esc(t(lang, 'heroApps'))}</a>
        </div>
      </div>
    </div>
    <h2 class="sr-only">${esc(t(lang, 'heroFeatured'))}</h2>
    <ul class="showcase">${featured.map((p, i) => {
      const s = p.screenshots[0];
      return `<li><a href="${esc(urls.project(root, p.id))}">
        <span class="showcase-media"><img src="${esc(urls.asset(root, s.src + (i ? '-sm.webp' : '.webp')))}" width="${i ? 640 : s.w}" height="${i ? Math.round(640 * s.h / s.w) : s.h}" alt="${esc(L(s.alt, lang))}"${i ? '' : ' fetchpriority="high"'}></span>
        <span class="showcase-cap"><img src="${esc(urls.asset(root, p.icon))}" width="40" height="40" alt=""><span><strong>${esc(L(p.name, lang))}</strong><small>${esc(L(p.kind, lang))}</small></span></span>
      </a></li>`;
    }).join('')}</ul>
    <div class="updates">
      <h2>${esc(t(lang, 'heroUpdates'))}</h2>
      <ol>${updates.map((p) => `<li><a href="${esc(urls.project(root, p.id))}#changelog"><strong>${esc(L(p.name, lang))}</strong><span>${p.version ? `<span class="mono">v${esc(p.version)}</span>` : ''}<time datetime="${esc(p.updatedAt)}">${esc(fmtDate(p.updatedAt, lang))}</time></span></a></li>`).join('')}</ol>
    </div>
  </div>
</section>

<section class="section" id="projects" aria-labelledby="projectsTitle">
  <div class="wrap">
    <div class="section-head">
      <h2 id="projectsTitle">${esc(t(lang, 'projectsTitle'))} <span class="count">${data.length}</span></h2>
    </div>
    <div id="recentSlot">${renderRecent(ctx)}</div>
    <div class="toolbar" role="search">
      <div class="search">
        ${icon('search')}
        <label class="sr-only" for="q">${esc(t(lang, 'searchLabel'))}</label>
        <input id="q" type="search" name="q" autocomplete="off" spellcheck="false" placeholder="${esc(t(lang, 'searchPlaceholder'))}" value="${esc(state.q || '')}">
        <kbd class="search-kbd" aria-hidden="true">/</kbd>
        <button class="search-clear" type="button" data-action="clear-search" aria-label="${esc(t(lang, 'searchClear'))}"${state.q ? '' : ' hidden'}>${icon('close')}</button>
      </div>
      <div class="filters" role="group" aria-label="${esc(t(lang, 'catLabel'))}">
        ${cats.concat('fav').map((c) => `<button class="filter${c === 'fav' ? ' filter-fav' : ''}" type="button" data-action="cat" data-cat="${c}" aria-pressed="${(state.cat || 'all') === c}">${c === 'fav' ? icon('star') : ''}${esc(t(lang, `cat.${c}`))}<span class="filter-count">${c === 'fav' ? favCount : counts[c]}</span></button>`).join('')}
      </div>
    </div>
    <div class="result-bar">
      <p class="result-count" id="resultCount" aria-live="polite">${esc(results.count)}</p>
      <label class="sort"><span>${esc(t(lang, 'sortLabel'))}</span>
        <select id="sort" name="sort">${['updated', 'added', 'name', 'category'].map((s) => `<option value="${s}"${(state.sort || 'updated') === s ? ' selected' : ''}>${esc(t(lang, `sort.${s}`))}</option>`).join('')}</select>
      </label>
    </div>
    <div id="results" class="results">${results.body}</div>
  </div>
</section>

${renderAndroidSection(ctx)}

${renderJourneySection(ctx)}
${renderCertSection(ctx)}

<section class="section band" id="about" aria-labelledby="aboutTitle">
  <div class="wrap about">
    <div class="about-text">
      <h2 id="aboutTitle">${esc(t(lang, 'aboutTitle'))}</h2>
      ${t(lang, 'aboutBody').map((s) => `<p>${esc(s)}</p>`).join('')}
    </div>
    <dl class="about-facts">
      <div><dt>${esc(t(lang, 'aboutFacts.projects'))}</dt><dd>${data.length}</dd></div>
      <div><dt>${esc(t(lang, 'aboutFacts.first'))}</dt><dd>${esc(L(oldest.name, lang))} <small>${esc(fmtDate(oldest.startedAt, lang))}</small></dd></div>
      <div><dt>${esc(t(lang, 'aboutFacts.latest'))}</dt><dd>${esc(L(updates[0].name, lang))} <small>${esc(fmtDate(updates[0].updatedAt, lang))}</small></dd></div>
      <div><dt>${esc(t(lang, 'aboutFacts.maker'))}</dt><dd>${esc(t(lang, 'makerName'))}</dd></div>
    </dl>
  </div>
</section>
</main>
${renderCompareTray(ctx)}`;
}

export function renderCompareTray(ctx) {
  const { lang, root, data, state } = ctx;
  const ids = (state.compare || []).filter((id) => data.some((p) => p.id === id));
  const items = ids.map((id) => data.find((p) => p.id === id));
  return `<div class="compare-tray" id="compareTray"${items.length ? '' : ' hidden'} role="region" aria-label="${esc(t(lang, 'cmpTray'))}">
  <div class="wrap tray-inner">
    <p class="tray-title">${esc(t(lang, 'cmpTray'))} <span class="mono">${items.length}/2</span></p>
    <ul class="tray-list">${items.map((p) => `<li><span>${esc(L(p.name, lang))}</span><button type="button" class="tray-remove" data-action="compare" data-id="${esc(p.id)}" aria-label="${esc(t(lang, 'cmpRemove'))}: ${esc(L(p.name, lang))}">${icon('close')}</button></li>`).join('')}${items.length === 1 ? `<li class="tray-hint">${esc(t(lang, 'cmpPick'))}</li>` : ''}</ul>
    <div class="tray-actions">
      <button type="button" class="btn btn-sm btn-quiet" data-action="compare-clear">${esc(t(lang, 'cmpClear'))}</button>
      <a class="btn btn-sm btn-primary${items.length === 2 ? '' : ' is-disabled'}" href="${esc(urls.compare(root, ids[0], ids[1]))}"${items.length === 2 ? '' : ' aria-disabled="true" tabindex="-1"'}>${esc(t(lang, 'cmpGo'))}${icon('arrowRight')}</a>
    </div>
  </div>
</div>`;
}

/* ── 프로젝트 상세 ── */
function renderChangelog(p, ctx) {
  const { lang, root } = ctx;
  const groups = [['added', 'chAdded'], ['fixed', 'chFixed'], ['improved', 'chImproved']];
  const item = (c) => `<li class="tl-item">
      <div class="tl-head">${c.version ? `<span class="tl-ver mono">v${esc(c.version)}</span>` : ''}<time datetime="${esc(c.date)}">${esc(fmtDate(c.date, lang))}</time></div>
      <div class="tl-body">${groups.filter(([k]) => c[k] && c[k].length).map(([k, label]) => `<div class="tl-group tl-${k}"><p class="tl-label">${esc(t(lang, label))}</p><ul>${c[k].map((x) => `<li>${esc(L(x, lang))}</li>`).join('')}</ul></div>`).join('')}</div>
    </li>`;
  const recent = p.changelog.slice(0, 4);
  const older = p.changelog.slice(4);
  const links = [];
  if (p.historyUrl) links.push(`<a href="${esc(urls.asset(root, p.historyUrl))}">${icon('doc')}${esc(t(lang, 'linkHistory'))}</a>`);
  if (p.releasesUrl) links.push(ext(p.releasesUrl, '', `${icon('github')}${esc(t(lang, 'linkReleases'))}`));
  return `<ol class="timeline">${recent.map(item).join('')}</ol>${older.length ? `<details class="older"><summary>${esc(t(lang, 'chOlder', { n: older.length }))}</summary><ol class="timeline">${older.map(item).join('')}</ol></details>` : ''}${links.length ? `<p class="more-links">${links.join('')}</p>` : ''}`;
}

function renderLab(p, ctx) {
  const { lang, root } = ctx;
  const shots = p.screenshots;
  const gallery = `<ul class="gallery">${shots.map((s, i) => `<li style="--r:${(s.w / s.h).toFixed(3)}"><button type="button" class="shot" data-action="open-shot" data-index="${i}" aria-label="${esc(t(lang, 'shotOpen'))}: ${esc(L(s.alt, lang))}"><img src="${esc(urls.asset(root, s.src + '-sm.webp'))}" width="${s.kind === 'mobile' ? 240 : 640}" height="${s.kind === 'mobile' ? Math.round(240 * s.h / s.w) : Math.round(640 * s.h / s.w)}" loading="lazy" decoding="async" alt="${esc(L(s.alt, lang))}"></button><p class="shot-caption">${esc(L(s.alt, lang))}</p></li>`).join('')}</ul>`;
  if (!p.embed) return gallery;
  const preview = `<div class="preview" id="preview" data-src="${esc(p.demoUrl)}" data-size="pc">
      <div class="preview-bar">
        <div class="seg" role="group" aria-label="${esc(t(lang, 'labPreviewDevice'))}">
          <button type="button" data-action="preview-size" data-size="pc" aria-pressed="true">${icon('monitor')}${esc(t(lang, 'labPc'))}</button>
          <button type="button" data-action="preview-size" data-size="mobile" aria-pressed="false">${icon('phone')}${esc(t(lang, 'labMobile'))}</button>
        </div>
        ${ext(p.demoUrl, 'btn btn-sm', `${esc(t(lang, 'labOpenNew'))}${icon('external')}`)}
      </div>
      <div class="preview-stage">
        <div class="preview-placeholder">
          <img src="${esc(urls.asset(root, shots[0].src + '-sm.webp'))}" alt="" loading="lazy" width="640" height="${Math.round(640 * shots[0].h / shots[0].w)}">
          <div class="preview-cta"><button type="button" class="btn btn-primary" data-action="load-preview">${icon('play')}${esc(t(lang, 'labPreviewLoad'))}</button><p>${esc(t(lang, 'labPreviewNote'))}</p></div>
        </div>
      </div>
    </div>`;
  return `<h3 class="sub-title">${esc(t(lang, 'labGallery'))} <span class="count">${shots.length}</span></h3>
    ${gallery}
    <h3 class="sub-title">${esc(t(lang, 'labPreview'))}</h3>
    ${preview}`;
}

export function renderShare(p, ctx) {
  const { lang } = ctx;
  const url = urls.canonicalProject(p.id);
  const text = `${L(p.name, lang)} — ${L(p.summary, lang)}`;
  return `<div class="share" role="group" aria-label="${esc(t(lang, 'share'))}">
    <button type="button" class="icon-btn" data-action="copy-link" data-url="${esc(url)}" aria-label="${esc(t(lang, 'shareCopy'))}" title="${esc(t(lang, 'shareCopy'))}">${icon('link')}</button>
    ${ext(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, 'icon-btn', icon('x'), ` aria-label="${esc(t(lang, 'shareX'))}" title="${esc(t(lang, 'shareX'))}"`)}
    ${ext(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, 'icon-btn', icon('facebook'), ` aria-label="${esc(t(lang, 'shareFacebook'))}" title="${esc(t(lang, 'shareFacebook'))}"`)}
    <button type="button" class="icon-btn native-share" data-action="native-share" data-url="${esc(url)}" data-title="${esc(L(p.name, lang))}" data-text="${esc(L(p.summary, lang))}" aria-label="${esc(t(lang, 'shareNative'))}" title="${esc(t(lang, 'shareNative'))}" hidden>${icon('share')}</button>
  </div>`;
}

export function renderProjectMain(ctx) {
  const { lang, root, data, project: p, state = {} } = ctx;
  const name = L(p.name, lang);
  const fav = (state.favs || []).includes(p.id);
  const cmp = (state.compare || []).includes(p.id);
  const hero = p.screenshots.find((s) => s.kind !== 'mobile') || p.screenshots[0];
  const idx = data.findIndex((x) => x.id === p.id);
  const prev = data[(idx - 1 + data.length) % data.length];
  const next = data[(idx + 1) % data.length];
  const secs = [['overview', 'sec.overview'], ['features', 'sec.features'], ['details', 'sec.details'], ['lab', p.embed ? 'sec.lab' : 'labGallery'], ['tech', 'sec.tech'], ['changelog', 'sec.changelog']];
  if (p.apk) secs.push(['android-app', 'sec.android']);
  if (p.specificationUrl) secs.push(['spec', 'sec.spec']);
  const infoRows = [
    ['kind', esc(L(p.kind, lang))],
    ['category', esc(categoriesText(p, lang))],
    ['status', statusHtml(p, lang) + (p.statusNote ? `<small>${esc(L(p.statusNote, lang))}</small>` : '')],
    ['version', `<span${p.version ? ' class="mono"' : ''}>${esc(versionText(p, lang))}</span>`],
    ['platforms', esc(platformsText(p, lang))],
    ['updated', `<time datetime="${esc(p.updatedAt)}">${esc(fmtDate(p.updatedAt, lang))}</time>`],
    ['started', `<time datetime="${esc(p.startedAt)}">${esc(fmtDate(p.startedAt, lang))}</time>`],
    ['added', `<time datetime="${esc(p.addedAt)}">${esc(fmtDate(p.addedAt, lang))}</time>`]
  ];
  return `<main id="main" class="project-page" tabindex="-1">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><ol>
      <li><a href="${esc(urls.home(root))}">${esc(t(lang, 'breadcrumbHome'))}</a></li>
      <li><a href="${esc(urls.home(root))}?cat=all#projects">${esc(t(lang, 'breadcrumbAll'))}</a></li>
      <li aria-current="page">${esc(name)}</li>
    </ol></nav>
    <header class="p-head" id="top">
      <img class="p-icon" src="${esc(urls.asset(root, p.icon))}" width="72" height="72" alt="">
      <div class="p-head-text">
        <p class="p-kind">${esc(L(p.kind, lang))} · ${esc(categoriesText(p, lang))}</p>
        <h1>${esc(name)}</h1>
        <p class="p-summary">${esc(L(p.summary, lang))}</p>
        <p class="p-meta">${statusHtml(p, lang)}<span${p.version ? ' class="mono"' : ''}>${esc(versionText(p, lang))}</span><span>${esc(t(lang, 'updated'))} <time datetime="${esc(p.updatedAt)}">${esc(fmtDate(p.updatedAt, lang))}</time></span></p>
      </div>
      <div class="p-actions">
        <div class="p-actions-main">
          ${ext(p.demoUrl, 'btn btn-primary', `${esc(runLabel(p, lang))}${icon('external')}`)}
          ${p.specificationUrl ? `<a class="btn" href="${esc(urls.asset(root, p.specificationUrl))}">${icon('doc')}${esc(t(lang, 'specFull'))}</a>` : ''}
          ${p.playUrl ? ext(p.playUrl, 'btn', `${icon('play')}${esc(t(lang, 'runPlayWeb'))}`) : ''}
          ${ext(p.githubUrl, 'btn', `${icon('github')}GitHub`, ` aria-label="${esc(t(lang, 'linkGithub'))}"`)}
          ${p.apk ? `<a class="btn" href="#android-app">${icon('download')}APK</a>` : ''}
        </div>
        <div class="p-actions-sub">
          <button type="button" class="btn btn-quiet fav-btn" data-action="fav" data-id="${esc(p.id)}" aria-pressed="${fav}" aria-label="${esc(t(lang, fav ? 'favRemove' : 'favAdd'))}">${icon('star')}<span>${esc(t(lang, 'cat.fav'))}</span></button>
          <button type="button" class="btn btn-quiet cmp-btn" data-action="compare" data-id="${esc(p.id)}" aria-pressed="${cmp}" aria-label="${esc(t(lang, cmp ? 'cmpRemove' : 'cmpAdd'))}">${icon('compare')}<span>${esc(t(lang, 'cmpGo'))}</span></button>
          ${renderShare(p, ctx)}
        </div>
      </div>
    </header>
  </div>

  <div class="wrap p-layout">
    <div class="p-main">
      <figure class="p-hero-shot"><img src="${esc(urls.asset(root, hero.src + '.webp'))}" width="${hero.w}" height="${hero.h}" alt="${esc(L(hero.alt, lang))}" fetchpriority="high"></figure>
      ${p.notice ? `<p class="notice" role="note">${esc(L(p.notice, lang))}</p>` : ''}

      <section class="p-sec" id="overview" aria-labelledby="h-overview">
        <h2 id="h-overview">${esc(t(lang, 'sec.overview'))}</h2>
        <p class="lead-text">${esc(L(p.description, lang))}</p>
        <h3 class="sub-title">${esc(t(lang, 'sec.purpose'))}</h3>
        <p>${esc(L(p.purpose, lang))}</p>
        <ul class="p-stats">${p.stats.map((s) => `<li><span class="stat-value">${esc(lang === 'en' && s.valueEn ? s.valueEn : s.value)}</span><span class="stat-label">${esc(L(s.label, lang))}</span></li>`).join('')}</ul>
      </section>

      <section class="p-sec" id="features" aria-labelledby="h-features">
        <h2 id="h-features">${esc(t(lang, 'sec.features'))}</h2>
        <ol class="feature-list">${p.features.map((f) => `<li>${esc(L(f, lang))}</li>`).join('')}</ol>
      </section>

      <section class="p-sec" id="details" aria-labelledby="h-details">
        <h2 id="h-details">${esc(t(lang, 'sec.details'))}</h2>
        ${p.details.map((d) => `<div class="detail"><h3>${esc(L(d.title, lang))}</h3><p>${esc(L(d.body, lang))}</p></div>`).join('')}
      </section>

      <section class="p-sec" id="lab" aria-labelledby="h-lab">
        <h2 id="h-lab">${esc(t(lang, p.embed ? 'sec.lab' : 'labGallery'))}</h2>
        ${renderLab(p, ctx)}
      </section>

      <section class="p-sec" id="tech" aria-labelledby="h-tech">
        <h2 id="h-tech">${esc(t(lang, 'sec.tech'))}</h2>
        <p class="tag-row">${renderTags(p.technologies, 0, lang)}</p>
        ${p.techNote ? `<p class="muted">${esc(L(p.techNote, lang))}</p>` : ''}
        <h3 class="sub-title">${esc(t(lang, 'techEnv'))}</h3>
        <ul class="plain-list">${p.environment.map((e) => `<li>${esc(L(e, lang))}</li>`).join('')}</ul>
        <h3 class="sub-title">${esc(t(lang, 'techPlatforms'))}</h3>
        <p>${esc(platformsText(p, lang))}${p.statusNote ? ` <span class="muted">(${esc(L(p.statusNote, lang))})</span>` : ''}</p>
      </section>

      <section class="p-sec" id="changelog" aria-labelledby="h-changelog">
        <h2 id="h-changelog">${esc(t(lang, 'sec.changelog'))}</h2>
        ${renderChangelog(p, ctx)}
      </section>

      ${p.apk ? `<section class="p-sec" id="android-app" aria-labelledby="h-android">
        <h2 id="h-android">${esc(t(lang, 'sec.android'))}</h2>
        <p class="muted">${esc(t(lang, APK_DESC[p.apk.type]))}</p>
        <ul class="apk-list">${renderApkRow(p, ctx, { link: false })}</ul>
        ${renderInstallSteps(lang)}
      </section>` : ''}

      ${p.specificationUrl ? `<section class="p-sec" id="spec" aria-labelledby="h-spec">
        <h2 id="h-spec">${esc(t(lang, 'sec.spec'))}</h2>
        <a class="spec-card" href="${esc(urls.asset(root, p.specificationUrl))}">
          ${icon('doc', 'spec-card-icon')}
          <span class="spec-card-text"><strong>${esc(name)} ${esc(t(lang, 'sec.spec'))}</strong><span>${esc(t(lang, 'specCardBody'))}</span><small>${esc(p.specVersion ? t(lang, 'specBasis', { v: p.specVersion }) : t(lang, 'specBasisNone'))}</small></span>
          ${icon('arrowRight', 'spec-card-arrow')}
        </a>
      </section>` : ''}
    </div>

    <aside class="p-aside" aria-labelledby="h-info">
      <div class="info-box">
        <h2 id="h-info">${esc(t(lang, 'sec.info'))}</h2>
        <dl class="info-list">${infoRows.map(([k, v]) => `<div class="info-${k}"><dt>${esc(t(lang, `info.${k}`))}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <ul class="info-links">
          <li>${ext(p.demoUrl, '', `${icon('external')}${esc(runLabel(p, lang))}`)}</li>
          ${p.playUrl ? `<li>${ext(p.playUrl, '', `${icon('play')}${esc(t(lang, 'runPlayWeb'))}`)}</li>` : ''}
          ${p.specificationUrl ? `<li><a href="${esc(urls.asset(root, p.specificationUrl))}">${icon('doc')}${esc(t(lang, 'specFull'))}</a></li>` : ''}
          <li>${ext(p.githubUrl, '', `${icon('github')}${esc(t(lang, 'linkGithub'))}`)}</li>
          ${p.apk ? `<li><a href="${esc(urls.asset(root, p.apk.url))}"${/^https?:/.test(p.apk.url) ? '' : ' download'}>${icon('download')}APK · ${esc(fmtBytes(p.apk.size))}</a></li>` : ''}
        </ul>
      </div>
      <nav class="toc" aria-label="${esc(t(lang, 'sec.overview'))}">
        <ul>${secs.map(([id, key]) => `<li><a href="#${id}" data-toc="${id}">${esc(t(lang, key))}</a></li>`).join('')}</ul>
      </nav>
    </aside>
  </div>

  <nav class="wrap pager" aria-label="${esc(t(lang, 'nextProject'))}">
    <a class="pager-link" href="${esc(urls.project(root, prev.id))}">${icon('arrowLeft')}<span><small>${esc(t(lang, 'prevProject'))}</small>${esc(L(prev.name, lang))}</span></a>
    <a class="pager-link pager-next" href="${esc(urls.project(root, next.id))}"><span><small>${esc(t(lang, 'nextProject'))}</small>${esc(L(next.name, lang))}</span>${icon('arrowRight')}</a>
  </nav>
</main>
<dialog class="lightbox" id="lightbox" aria-label="${esc(t(lang, 'labGallery'))}">
  <div class="lightbox-inner">
    <img id="lightboxImg" alt="">
    <div class="lightbox-bar">
      <p id="lightboxCaption"></p>
      <span class="mono" id="lightboxCount"></span>
      <button type="button" class="icon-btn" data-action="shot-prev" aria-label="${esc(t(lang, 'shotPrev'))}">${icon('chevronLeft')}</button>
      <button type="button" class="icon-btn" data-action="shot-next" aria-label="${esc(t(lang, 'shotNext'))}">${icon('chevronRight')}</button>
      <button type="button" class="icon-btn" data-action="close-lightbox" aria-label="${esc(t(lang, 'close'))}">${icon('close')}</button>
    </div>
  </div>
</dialog>
${renderCompareTray(ctx)}`;
}

/* ── 비교 ── */
export function renderCompareResult(ctx, a, b) {
  const { lang, root } = ctx;
  if (!a || !b || a.id === b.id) return `<div class="empty-state"><p class="empty-title">${esc(t(lang, 'compareSame'))}</p></div>`;
  const cell = (p, html) => `<td>${html}</td>`;
  const row = (key, fa, fb = fa, cls = '') => `<tr class="${cls}"><th scope="row">${esc(t(lang, `compareRows.${key}`))}</th>${cell(a, fa(a))}${cell(b, fb(b))}</tr>`;
  const shared = new Set(a.technologies.filter((x) => b.technologies.includes(x)));
  const techCell = (p) => `<p class="tag-row">${p.technologies.map((x) => `<span class="tag${shared.has(x) ? ' tag-shared' : ''}">${esc(x)}</span>`).join('')}</p>${p.techNote ? `<p class="muted small">${esc(L(p.techNote, lang))}</p>` : ''}`;
  const platformCell = (p) => `<ul class="platform-checks">${PLATFORM_ORDER.map((x) => `<li class="${p.platforms.includes(x) ? 'yes' : 'no'}"><span>${esc(t(lang, `platform.${x}`))}</span><span>${esc(p.platforms.includes(x) ? t(lang, 'compareYes') : t(lang, 'compareNo'))}</span></li>`).join('')}</ul>${p.statusNote ? `<p class="muted small">${esc(L(p.statusNote, lang))}</p>` : ''}`;
  const head = (p) => `<th scope="col"><a class="cmp-head" href="${esc(urls.project(root, p.id))}"><img src="${esc(urls.asset(root, p.icon))}" width="40" height="40" alt=""><span><strong>${esc(L(p.name, lang))}</strong><small>${esc(t(lang, 'compareOpen'))}</small></span></a></th>`;
  return `<div class="table-scroll"><table class="compare-table">
    <colgroup><col class="col-label"><col><col></colgroup>
    <thead><tr><td></td>${head(a)}${head(b)}</tr></thead>
    <tbody>
      ${row('kind', (p) => esc(L(p.kind, lang)))}
      ${row('category', (p) => esc(categoriesText(p, lang)))}
      ${row('status', (p) => statusHtml(p, lang))}
      ${row('version', (p) => `<span${p.version ? ' class="mono"' : ''}>${esc(versionText(p, lang))}</span>`)}
      ${row('updated', (p) => esc(fmtDate(p.updatedAt, lang)))}
      ${row('started', (p) => esc(fmtDate(p.startedAt, lang)))}
      ${row('platforms', platformCell)}
      ${row('tech', techCell)}
      ${row('features', (p) => `<ul class="plain-list">${p.features.map((f) => `<li>${esc(L(f, lang))}</li>`).join('')}</ul>`)}
      ${row('stats', (p) => `<ul class="mini-stats">${p.stats.map((s) => `<li><strong>${esc(lang === 'en' && s.valueEn ? s.valueEn : s.value)}</strong> ${esc(L(s.label, lang))}</li>`).join('')}</ul>`)}
      ${row('apk', (p) => (p.apk ? `${esc(t(lang, APK_TYPE[p.apk.type]))} · ${esc(fmtBytes(p.apk.size))}` : `<span class="muted">${esc(t(lang, 'apkNone'))}</span>`))}
      ${row('links', (p) => `<p class="link-col">${ext(p.demoUrl, '', `${esc(runLabel(p, lang))}${icon('external')}`)}${p.specificationUrl ? `<a href="${esc(urls.asset(root, p.specificationUrl))}">${esc(t(lang, 'specFull'))}</a>` : ''}${ext(p.githubUrl, '', `GitHub${icon('external')}`)}</p>`)}
    </tbody>
  </table></div>
  <p class="muted small compare-legend"><span class="tag tag-shared">${esc(t(lang, 'compareCommon'))}</span> ${esc(t(lang, 'compareRows.tech'))}</p>`;
}

export function renderCompareMain(ctx, a, b) {
  const { lang, root, data } = ctx;
  const options = (sel) => data.map((p) => `<option value="${esc(p.id)}"${sel && sel.id === p.id ? ' selected' : ''}>${esc(L(p.name, lang))}</option>`).join('');
  return `<main id="main" class="compare-page" tabindex="-1">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="breadcrumb"><ol>
      <li><a href="${esc(urls.home(root))}">${esc(t(lang, 'breadcrumbHome'))}</a></li>
      <li aria-current="page">${esc(t(lang, 'compareTitle'))}</li>
    </ol></nav>
    <div class="section-head page-head" id="top">
      <h1>${esc(t(lang, 'compareTitle'))}</h1>
      <p>${esc(t(lang, 'compareLead'))}</p>
    </div>
    <form class="compare-pick" onsubmit="return false">
      <label><span>${esc(t(lang, 'comparePickA'))}</span><select id="cmpA" name="a">${options(a)}</select></label>
      <button type="button" class="icon-btn" data-action="compare-swap" aria-label="${esc(t(lang, 'compareSwap'))}" title="${esc(t(lang, 'compareSwap'))}">${icon('swap')}</button>
      <label><span>${esc(t(lang, 'comparePickB'))}</span><select id="cmpB" name="b">${options(b)}</select></label>
    </form>
    <div id="compareResult" aria-live="polite">${renderCompareResult(ctx, a, b)}</div>
  </div>
</main>`;
}

export function renderNotFoundMain(ctx) {
  const { lang, root } = ctx;
  return `<main id="main" class="wrap notfound" tabindex="-1">
  <p class="mono notfound-code">404</p>
  <h1>${esc(t(lang, 'notFoundTitle'))}</h1>
  <p>${esc(t(lang, 'notFoundBody'))}</p>
  <p class="notfound-actions"><a class="btn btn-primary" href="${esc(urls.home(root))}">${esc(t(lang, 'notFoundHome'))}</a><a class="btn" href="${esc(urls.home(root))}?cat=all#projects">${esc(t(lang, 'nav.all'))}</a></p>
</main>`;
}

export function renderLoading(lang) {
  return `<div class="loading" role="status"><span class="spinner" aria-hidden="true"></span>${esc(t(lang, 'loading'))}</div>`;
}

export function renderError(lang) {
  return `<div class="error-state" role="alert"><p class="empty-title">${esc(t(lang, 'errorTitle'))}</p><p>${esc(t(lang, 'errorBody'))}</p><button class="btn" type="button" data-action="retry">${esc(t(lang, 'retry'))}</button></div>`;
}

/* ── 페이지 메타 ── */
export function pageMeta(page, lang, data, project) {
  const site = t(lang, 'siteName');
  if (page === 'project') {
    const name = L(project.name, lang);
    return { title: `${name} — ${L(project.kind, lang)} | ${site}`, description: L(project.summary, lang) };
  }
  if (page === 'compare') return { title: `${t(lang, 'compareTitle')} | ${site}`, description: t(lang, 'compareLead') };
  if (page === '404') return { title: `${t(lang, 'notFoundTitle')} | ${site}`, description: t(lang, 'siteDesc') };
  return { title: lang === 'en' ? `${site} — Projects by EunYool` : `${site} — 은율의 프로젝트 포트폴리오`, description: t(lang, 'siteDesc') };
}
