/* 개발 명세서 페이지를 사이트와 잇는다: 최근 본 프로젝트 기록, 다크 모드 전환, 영어 안내 */
(function () {
  'use strict';
  var root = document.documentElement;
  var id = document.body.getAttribute('data-project');

  function get(key) {
    try { return JSON.parse(localStorage.getItem('devspec:' + key) || 'null'); } catch (e) { return null; }
  }
  function set(key, value) {
    try { localStorage.setItem('devspec:' + key, JSON.stringify(value)); } catch (e) { /* 저장 못 해도 화면은 그대로 */ }
  }

  /* 최근 본 프로젝트 (사이트와 같은 기록) */
  if (id) {
    var recent = get('recent');
    if (!Array.isArray(recent)) recent = [];
    recent = [{ id: id, t: Date.now() }].concat(recent.filter(function (r) { return r && r.id !== id; })).slice(0, 6);
    set('recent', recent);
  }

  /* 다크 모드 전환 */
  var btn = document.getElementById('themeBtn');
  function syncButton() {
    if (!btn) return;
    var dark = root.dataset.theme === 'dark';
    var text = dark ? '라이트 모드로 전환' : '다크 모드로 전환';
    btn.setAttribute('aria-label', text);
    btn.title = text;
  }
  if (btn) {
    syncButton();
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      set('theme', next);
      syncButton();
    });
  }

  /* 사이트를 영어로 보고 있었다면 안내 */
  if (id && get('lang') === 'en') {
    var bar = document.querySelector('.topbar');
    if (bar) {
      var note = document.createElement('p');
      note.className = 'lang-note';
      note.lang = 'en';
      note.innerHTML = 'This specification is written in Korean. <a href="projects/' + id + '/?lang=en">Read the project overview in English</a>';
      bar.insertAdjacentElement('afterend', note);
    }
  }
})();
