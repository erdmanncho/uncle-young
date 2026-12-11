window.__UY_BASE__ = "/uncle-young";
/* Uncle Young — 交互脚本（零依赖） */
(function () {
  'use strict';
  var B = window.__UY_BASE__ || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 主题切换 ---------- */
  var root = document.documentElement;
  var toggle = $('#theme-toggle');
  function sunIcon() { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'; }
  function moonIcon() { return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>'; }
  function syncThemeIcon() {
    if (!toggle) return;
    toggle.innerHTML = root.getAttribute('data-theme') === 'dark' ? sunIcon() : moonIcon();
  }
  syncThemeIcon();
  if (toggle) toggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('uy-theme', next); } catch (e) {}
    syncThemeIcon();
    if (window.__giscusSetTheme) window.__giscusSetTheme(next);
  });

  /* ---------- 侧栏（移动端） ---------- */
  var sbTrigger = $('#sidebar-trigger');
  var overlay = $('#sidebar-overlay');
  function closeSidebar() { document.body.classList.remove('sidebar-open'); }
  if (sbTrigger) sbTrigger.addEventListener('click', function () { document.body.classList.toggle('sidebar-open'); });
  if (overlay) overlay.addEventListener('click', closeSidebar);
  $$('.nav-item').forEach(function (a) { a.addEventListener('click', closeSidebar); });

  /* ---------- 搜索 ---------- */
  var sTrigger = $('#search-trigger');
  var sBox = $('#search-box');
  var sInput = $('#search-input');
  var sCancel = $('#search-cancel');
  var sPanel = $('#search-results');
  var sInner = $('#search-results-inner');
  var index = [];
  function openSearch() { document.body.classList.add('searching'); if (sInput) sInput.focus(); }
  function closeSearch() {
    document.body.classList.remove('searching');
    if (sPanel) sPanel.hidden = true;
    if (sInput) sInput.value = '';
  }
  if (sTrigger) sTrigger.addEventListener('click', openSearch);
  if (sCancel) sCancel.addEventListener('click', closeSearch);
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape') { closeSearch(); closeSidebar(); }
  });
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function hi(text, q) {
    if (!q) return esc(text);
    var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return esc(text).replace(re, '<mark>$1</mark>');
  }
  function doSearch(q) {
    q = (q || '').trim().toLowerCase();
    if (!index.length || !q) {
      sPanel.hidden = false;
      sInner.innerHTML = '<p class="sr-hint">' + (q ? '没有匹配的文章。' : '输入关键词搜索文章标题、摘要或标签…（Ctrl+K 唤起）') + '</p>';
      return;
    }
    var hits = index.filter(function (p) {
      var hay = (p.title + ' ' + p.description + ' ' + (p.tags || []).join(' ') + ' ' + (p.categories || []).join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    sPanel.hidden = false;
    if (!hits.length) { sInner.innerHTML = '<p class="sr-hint">没有匹配的文章。</p>'; return; }
    sInner.innerHTML = '<p class="sr-hint">找到 ' + hits.length + ' 篇</p>' + hits.map(function (p) {
      return '<a class="sr-item" href="' + esc(p.url) + '"><h4>' + hi(p.title, q) + '</h4><p>' + hi(p.description.slice(0, 90), q) + '</p></a>';
    }).join('');
  }
  if (sInput) {
    var timer;
    sInput.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { doSearch(sInput.value); }, 120); });
  }
  fetch(B + '/assets/js/search-index.json').then(function (r) { return r.json(); }).then(function (d) { index = d || []; }).catch(function () {});

  /* ---------- TOC 滚动高亮 ---------- */
  var tocLinks = $$('.toc-list a');
  if (tocLinks.length) {
    var targets = tocLinks.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').split('#')[1] || '')); }).filter(Boolean);
    function onScrollToc() {
      var cur = '';
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].getBoundingClientRect().top <= 120) cur = targets[i].id;
      }
      tocLinks.forEach(function (a) {
        a.classList.toggle('active', decodeURIComponent(a.getAttribute('href').split('#')[1] || '') === cur);
      });
    }
    window.addEventListener('scroll', onScrollToc, { passive: true });
    onScrollToc();
  }

  /* ---------- 回到顶部 ---------- */
  var backtop = $('#backtop');
  if (backtop) {
    window.addEventListener('scroll', function () {
      backtop.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });
    backtop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* ---------- giscus 评论 ---------- */
  var gcHost = $('#giscus');
  if (gcHost && gcHost.getAttribute('data-enabled') === '1') {
    var s = document.createElement('script');
    s.src = 'https://giscus.app/client.js';
    s.setAttribute('data-repo', gcHost.getAttribute('data-repo'));
    s.setAttribute('data-repo-id', gcHost.getAttribute('data-repo-id'));
    s.setAttribute('data-category', gcHost.getAttribute('data-category'));
    s.setAttribute('data-category-id', gcHost.getAttribute('data-category-id'));
    s.setAttribute('data-mapping', 'pathname');
    s.setAttribute('data-reactions-enabled', '1');
    s.setAttribute('data-emit-metadata', '0');
    s.setAttribute('data-input-position', 'top');
    s.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    s.setAttribute('data-lang', 'zh-CN');
    s.setAttribute('crossorigin', 'anonymous');
    s.async = true;
    gcHost.appendChild(s);
    window.__giscusSetTheme = function (theme) {
      var f = document.querySelector('iframe.giscus-frame');
      if (f) f.contentWindow.postMessage({ giscus: { setConfig: { theme: theme } } }, 'https://giscus.app');
    };
  }
})();
