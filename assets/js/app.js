// 브라우저 동작: 테마 · 언어 · 검색 · 즐겨찾기 · 최근 본 프로젝트 · 비교 · 공유 · 사진 보기 · 미리보기.
import { t, L } from './i18n.js';
import {
  renderHeader, renderFooter, renderChrome, renderHomeMain, renderResults, renderProjectMain,
  renderCompareMain, renderCompareResult, renderCompareTray, renderNotFoundMain, renderLoading, renderError,
  pageMeta, urls, esc
} from './view.js';

const doc = document.documentElement;
const body = document.body;
const page = body.dataset.page || 'home';
const root = body.dataset.root || '';
const projectId = body.dataset.project || '';
const build = body.dataset.build || '';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ── 저장 (다른 github.io 앱과 같은 저장소를 쓰므로 devspec: 접두사) ── */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('devspec:' + key); return v == null ? fallback : JSON.parse(v); } catch (_) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('devspec:' + key, JSON.stringify(value)); } catch (_) { /* 저장 불가 환경 */ }
  }
};

const params = new URLSearchParams(location.search);
const state = {
  lang: 'ko',
  data: null,
  favs: store.get('favorites', []),
  recent: store.get('recent', []),
  compare: store.get('compare', []),
  q: params.get('q') || '',
  cat: params.get('cat') || 'all',
  sort: params.get('sort') || 'added'
};
if (!['all', 'game', 'web', 'ai', 'android', 'fav'].includes(state.cat)) state.cat = 'all';
if (!['added', 'updated', 'name', 'category'].includes(state.sort)) state.sort = 'added';

function readLang() {
  let pref = params.get('lang');
  if (pref === 'ko' || pref === 'en') { store.set('lang', pref); return pref; }
  pref = store.get('lang', null);
  return pref === 'en' ? 'en' : 'ko';
}
state.lang = readLang();

/* ── 테마 ── */
function currentTheme() { return doc.dataset.theme === 'dark' ? 'dark' : 'light'; }
function applyThemeLabel() {
  const btn = document.querySelector('.theme-btn');
  if (!btn) return;
  const label = currentTheme() === 'dark' ? btn.dataset.labelLight : btn.dataset.labelDark;
  btn.setAttribute('aria-label', label);
  btn.title = label;
}
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
systemDark.addEventListener('change', (e) => {
  if (store.get('theme', null)) return;
  doc.dataset.theme = e.matches ? 'dark' : 'light';
  applyThemeLabel();
});

/* ── 토스트 ── */
let toastTimer = 0;
function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* 아래 방법 */ }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
  area.remove();
  return ok;
}

/* ── 렌더링 ── */
const ctx = () => ({
  lang: state.lang, root, page, data: state.data, certs: state.certs,
  project: state.data && projectId ? state.data.find((p) => p.id === projectId) : null,
  state
});

function setMeta() {
  const c = ctx();
  const meta = pageMeta(page, state.lang, state.data, c.project);
  document.title = meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);
  doc.lang = state.lang;
}

function compareSelection() {
  const data = state.data;
  const find = (id) => data.find((p) => p.id === id);
  const q = new URLSearchParams(location.search);
  let a = find(q.get('a'));
  let b = find(q.get('b'));
  if (!a || !b) {
    const picked = state.compare.map(find).filter(Boolean);
    const featured = data.filter((p) => p.featured);
    a = a || picked[0] || featured[0] || data[0];
    b = b || picked.find((p) => p !== a) || featured.find((p) => p !== a) || data.find((p) => p !== a);
  }
  return [a, b];
}

function renderAll() {
  const c = ctx();
  document.getElementById('hdr').innerHTML = renderHeader(c);
  document.getElementById('ftr').innerHTML = renderFooter(c);
  document.getElementById('chrome').innerHTML = renderChrome(c);
  const pageEl = document.getElementById('page');
  if (page === 'home') pageEl.innerHTML = renderHomeMain(c);
  else if (page === 'project' && c.project) pageEl.innerHTML = renderProjectMain(c);
  else if (page === 'compare') { const [a, b] = compareSelection(); pageEl.innerHTML = renderCompareMain(c, a, b); }
  else if (page === '404') pageEl.innerHTML = renderNotFoundMain(c);
  setMeta();
  applyThemeLabel();
  afterRender();
}

function afterRender() {
  const share = document.querySelectorAll('.native-share');
  if (navigator.share) share.forEach((b) => { b.hidden = false; });
  if (page === 'home') bindHeroUpdates();
  if (page === 'project') observeToc();
  onScroll();
}

function updateResults() {
  const c = ctx();
  const r = renderResults(c);
  document.getElementById('results').innerHTML = r.body;
  document.getElementById('resultCount').textContent = r.count;
  document.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  const favCount = document.querySelector('.filter-fav .filter-count');
  if (favCount) favCount.textContent = state.favs.length;
  const clear = document.querySelector('.search-clear');
  if (clear) clear.hidden = !state.q;
  syncUrl();
}

function syncUrl() {
  if (page !== 'home') return;
  const q = new URLSearchParams(location.search);
  state.q ? q.set('q', state.q) : q.delete('q');
  state.cat && state.cat !== 'all' ? q.set('cat', state.cat) : q.delete('cat');
  state.sort && state.sort !== 'added' ? q.set('sort', state.sort) : q.delete('sort');
  const s = q.toString();
  history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
}

function refreshTray() {
  const tray = document.getElementById('compareTray');
  if (!tray) return;
  tray.outerHTML = renderCompareTray(ctx());
  body.classList.toggle('has-tray', state.compare.length > 0);
}

function refreshToggles() {
  document.querySelectorAll('[data-action="fav"]').forEach((b) => {
    const on = state.favs.includes(b.dataset.id);
    b.setAttribute('aria-pressed', String(on));
    const p = state.data.find((x) => x.id === b.dataset.id);
    const label = t(state.lang, on ? 'favRemove' : 'favAdd');
    b.setAttribute('aria-label', b.classList.contains('card-fav') && p ? `${label}: ${L(p.name, state.lang)}` : label);
    b.title = label;
  });
  document.querySelectorAll('.cmp-btn').forEach((b) => {
    const on = state.compare.includes(b.dataset.id);
    b.setAttribute('aria-pressed', String(on));
    const label = t(state.lang, on ? 'cmpRemove' : 'cmpAdd');
    b.setAttribute('aria-label', label);
    b.title = label;
  });
}

/* ── 홈: 최근 업데이트에 맞춰 큰 화면 바꾸기 ── */
function bindHeroUpdates() {
  const img = document.getElementById('heroShot');
  const cap = document.getElementById('heroShotCaption');
  if (!img) return;
  document.querySelectorAll('.hero-updates a[data-shot]').forEach((a) => {
    const show = () => {
      if (img.getAttribute('src') === a.dataset.shot) return;
      img.src = a.dataset.shot;
      img.width = Number(a.dataset.shotW);
      img.height = Number(a.dataset.shotH);
      img.alt = a.dataset.shotAlt;
      cap.textContent = a.dataset.shotName;
      document.querySelectorAll('.hero-updates a').forEach((x) => x.classList.toggle('is-current', x === a));
    };
    a.addEventListener('mouseenter', show);
    a.addEventListener('focus', show);
  });
  const first = document.querySelector('.hero-updates a');
  if (first) first.classList.add('is-current');
}

/* ── 상세: 목차 현재 위치 ── */
let tocObserver = null;
function observeToc() {
  if (tocObserver) tocObserver.disconnect();
  const links = new Map();
  document.querySelectorAll('[data-toc]').forEach((a) => links.set(a.dataset.toc, a));
  if (!links.size || !('IntersectionObserver' in window)) return;
  const visible = new Set();
  tocObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
    const order = Array.from(links.keys());
    const current = order.find((id) => visible.has(id));
    links.forEach((a, id) => {
      const on = id === current;
      a.classList.toggle('is-active', on);
      on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-80px 0px -55% 0px' });
  links.forEach((_, id) => { const s = document.getElementById(id); if (s) tocObserver.observe(s); });
}

/* ── 상세: 사진 크게 보기 ── */
let shotIndex = 0;
function showShot(i) {
  const p = ctx().project;
  const shots = p.screenshots;
  shotIndex = (i + shots.length) % shots.length;
  const s = shots[shotIndex];
  const img = document.getElementById('lightboxImg');
  img.src = urls.asset(root, s.src + '.webp');
  img.width = s.w;
  img.height = s.h;
  img.alt = L(s.alt, state.lang);
  img.classList.toggle('is-mobile', s.kind === 'mobile');
  document.getElementById('lightboxCaption').textContent = L(s.alt, state.lang);
  document.getElementById('lightboxCount').textContent = t(state.lang, 'shotOf', { i: shotIndex + 1, n: shots.length });
}
function openLightbox(i) {
  const dlg = document.getElementById('lightbox');
  if (!dlg) return;
  showShot(i);
  if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
}

/* ── 동작 ── */
function toggleFav(id) {
  const on = !state.favs.includes(id);
  state.favs = on ? [id].concat(state.favs) : state.favs.filter((x) => x !== id);
  store.set('favorites', state.favs);
  refreshToggles();
  if (page === 'home') {
    if (state.cat === 'fav') updateResults();
    const favCount = document.querySelector('.filter-fav .filter-count');
    if (favCount) favCount.textContent = state.favs.length;
  }
  toast(t(state.lang, on ? 'favAdded' : 'favRemoved'));
}

function toggleCompare(id) {
  if (state.compare.includes(id)) {
    state.compare = state.compare.filter((x) => x !== id);
  } else {
    if (state.compare.length >= 2) { toast(t(state.lang, 'cmpFull')); return; }
    state.compare = state.compare.concat(id);
    toast(t(state.lang, 'cmpAdded'));
  }
  store.set('compare', state.compare);
  refreshToggles();
  refreshTray();
}

function setCategory(cat, { scroll = true, clearQuery = false } = {}) {
  state.cat = cat;
  if (clearQuery) {
    state.q = '';
    const input = document.getElementById('q');
    if (input) input.value = '';
  }
  updateResults();
  if (scroll) {
    const target = document.getElementById('projects');
    if (target) {
      history.replaceState(null, '', location.pathname + location.search + '#projects');
      target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }
}

function closeMenu() {
  const header = document.getElementById('siteHeader');
  if (!header || !header.classList.contains('nav-open')) return;
  header.classList.remove('nav-open');
  const btn = header.querySelector('.menu-btn');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-label', btn.dataset.labelOpen);
}

document.addEventListener('click', async (e) => {
  const header = document.getElementById('siteHeader');
  if (header && header.classList.contains('nav-open') && !e.target.closest('#siteHeader')) closeMenu();

  // 홈 안에서 분류 링크는 새로고침 없이 거르기
  const catLink = e.target.closest('a[data-cat]');
  if (catLink && page === 'home' && state.data && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
    e.preventDefault();
    closeMenu();
    setCategory(catLink.dataset.cat, { clearQuery: true });
    return;
  }
  const navLink = e.target.closest('.main-nav a');
  if (navLink) closeMenu();

  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  switch (action) {
    case 'toggle-theme': {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      doc.dataset.theme = next;
      store.set('theme', next);
      applyThemeLabel();
      break;
    }
    case 'toggle-lang': {
      state.lang = state.lang === 'en' ? 'ko' : 'en';
      store.set('lang', state.lang);
      const q = new URLSearchParams(location.search);
      if (q.has('lang')) { q.delete('lang'); const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); }
      const y = window.scrollY;
      renderAll();
      window.scrollTo(0, y);
      const btn = document.querySelector('.lang-btn');
      if (btn) btn.focus({ preventScroll: true });
      break;
    }
    case 'toggle-menu': {
      const open = !header.classList.contains('nav-open');
      header.classList.toggle('nav-open', open);
      el.setAttribute('aria-expanded', String(open));
      el.setAttribute('aria-label', open ? el.dataset.labelClose : el.dataset.labelOpen);
      if (open) { const first = header.querySelector('.main-nav a'); if (first) first.focus(); }
      break;
    }
    case 'to-top':
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      document.getElementById('main')?.focus({ preventScroll: true });
      break;
    case 'fav': toggleFav(el.dataset.id); break;
    case 'compare': toggleCompare(el.dataset.id); break;
    case 'compare-clear': state.compare = []; store.set('compare', []); refreshToggles(); refreshTray(); break;
    case 'cat': setCategory(el.dataset.cat, { scroll: false }); break;
    case 'clear-search': {
      state.q = '';
      const input = document.getElementById('q');
      input.value = '';
      input.focus();
      updateResults();
      break;
    }
    case 'reset-filters': {
      state.q = ''; state.cat = 'all';
      const input = document.getElementById('q');
      if (input) input.value = '';
      updateResults();
      break;
    }
    case 'clear-recent':
      state.recent = [];
      store.set('recent', []);
      document.getElementById('recentSlot').innerHTML = '';
      toast(t(state.lang, 'recentCleared'));
      break;
    case 'copy-link': {
      const ok = await copyText(el.dataset.url);
      toast(t(state.lang, ok ? 'shareCopied' : 'shareCopyFail'));
      break;
    }
    case 'native-share':
      try { await navigator.share({ title: el.dataset.title, text: el.dataset.text, url: el.dataset.url }); } catch (_) { /* 취소 */ }
      break;
    case 'load-preview': {
      const box = document.getElementById('preview');
      const stage = box.querySelector('.preview-stage');
      const p = ctx().project;
      stage.innerHTML = `<iframe src="${esc(box.dataset.src)}" title="${esc(L(p.name, state.lang))} — ${esc(t(state.lang, 'labPreview'))}" allow="fullscreen; clipboard-write" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      box.classList.add('is-loaded');
      break;
    }
    case 'preview-size': {
      const box = document.getElementById('preview');
      box.dataset.size = el.dataset.size;
      box.querySelectorAll('[data-action="preview-size"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
      break;
    }
    case 'open-shot': openLightbox(Number(el.dataset.index)); break;
    case 'shot-prev': showShot(shotIndex - 1); break;
    case 'shot-next': showShot(shotIndex + 1); break;
    case 'close-lightbox': document.getElementById('lightbox').close(); break;
    case 'compare-swap': {
      const a = document.getElementById('cmpA');
      const b = document.getElementById('cmpB');
      [a.value, b.value] = [b.value, a.value];
      updateCompare();
      break;
    }
    case 'retry': boot(); break;
    default: break;
  }
});

// 사진 창 바깥(배경)을 누르면 닫기
document.addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') e.target.close();
});

document.addEventListener('input', (e) => {
  if (e.target.id !== 'q') return;
  state.q = e.target.value;
  clearTimeout(document.__qTimer);
  document.__qTimer = setTimeout(updateResults, 80);
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'sort') { state.sort = e.target.value; updateResults(); }
  if (e.target.id === 'cmpA' || e.target.id === 'cmpB') updateCompare();
});

function updateCompare() {
  const data = state.data;
  const a = data.find((p) => p.id === document.getElementById('cmpA').value);
  const b = data.find((p) => p.id === document.getElementById('cmpB').value);
  document.getElementById('compareResult').innerHTML = renderCompareResult(ctx(), a, b);
  const q = new URLSearchParams(location.search);
  q.set('a', a.id); q.set('b', b.id);
  history.replaceState(null, '', location.pathname + '?' + q.toString());
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
  const dlg = document.getElementById('lightbox');
  if (dlg && dlg.open) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); showShot(shotIndex - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); showShot(shotIndex + 1); }
    return;
  }
  const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable]');
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const input = document.getElementById('q');
    if (input) {
      e.preventDefault();
      input.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      input.focus({ preventScroll: true });
    }
  }
});

/* ── 스크롤 ── */
let ticking = false;
function onScroll() {
  ticking = false;
  const y = window.scrollY;
  const header = document.getElementById('siteHeader');
  if (header) header.classList.toggle('is-scrolled', y > 4);
  const top = document.querySelector('.to-top');
  if (top) top.classList.toggle('show', y > 640);
}
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(onScroll);
}, { passive: true });

/* ── 시작 ── */
function recordRecent() {
  if (page !== 'project' || !projectId) return;
  state.recent = [{ id: projectId, t: Date.now() }].concat(state.recent.filter((r) => r.id !== projectId)).slice(0, 6);
  store.set('recent', state.recent);
}

async function boot() {
  if (page === 'compare') {
    const result = document.getElementById('compareResult');
    if (result) result.innerHTML = renderLoading(state.lang);
  }
  try {
    const res = await fetch(`${root}data/projects.json${build ? '?v=' + build : ''}`);
    if (!res.ok) throw new Error(res.status);
    const json = await res.json();
    state.data = json.projects;
    state.certs = json.certificates || [];
  } catch (err) {
    doc.classList.remove('lang-pending');
    const target = document.getElementById('compareResult') || (page === 'home' && !document.querySelector('#results .card') ? document.getElementById('results') : null);
    if (target) target.innerHTML = renderError(state.lang);
    else toast(t(state.lang, 'errorTitle'));
    return;
  }
  state.compare = state.compare.filter((id) => state.data.some((p) => p.id === id)).slice(0, 2);
  state.favs = state.favs.filter((id) => state.data.some((p) => p.id === id));
  recordRecent();
  const hash = location.hash;
  renderAll();
  doc.classList.remove('lang-pending');
  body.classList.toggle('has-tray', state.compare.length > 0);
  if (hash && hash.length > 1) {
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target) target.scrollIntoView({ block: 'start' });
  }
}

boot();
