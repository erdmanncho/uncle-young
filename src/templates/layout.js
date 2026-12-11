// 布局模板 —— 整站 HTML 骨架 + 内联 SVG 图标（零外部依赖）
const cfg = require('../site.config');

const B = cfg.base;

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8"/><path d="M10 12h4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  tag: '<path d="M20.6 13.4 12 22l-9-9V4h9Z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bars: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cancel: '<path d="M6 6l12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
  arrowup: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  github: '<path d="M9 19c-4.5 1.4-4.5-2.5-6-3M15 22v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.6A5.2 5.2 0 0 0 18.8 4 4.9 4.9 0 0 0 18.7.5S17.6.1 15 1.9a13 13 0 0 0-7 0C5.4.1 4.3.5 4.3.5A4.9 4.9 0 0 0 4.2 4 5.2 5.2 0 0 0 2.8 8.9c0 5 3 6.3 6 6.6A3.4 3.4 0 0 0 8 18.2V22"/>',
  envelope: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  rss: '<path d="M5 12a7 7 0 0 1 7 7"/><path d="M5 5a14 14 0 0 1 14 14"/><circle cx="5" cy="19" r="1.4"/>',
  quote: '<path d="M9 7H5a2 2 0 0 0-2 2v3h5v5H3v-5"/><path d="M20 7h-4a2 2 0 0 0-2 2v3h5v5h-5v-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  comments: '<path d="M21 11a8 8 0 0 1-8 8H7l-4 2v-5a8 8 0 0 1 8-8h2a8 8 0 0 1 8 3Z"/>',
};

function icon(name, cls = '') {
  const p = ICONS[name] || '';
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

function navItems(active) {
  return cfg.nav.map(n => {
    const href = B + (n.url === '/' ? '/' : n.url);
    const isActive = active === n.url || (n.url !== '/' && active.startsWith(n.url));
    return `<a class="nav-item${isActive ? ' active' : ''}" href="${href}">${icon(n.icon)}<span>${n.label}</span></a>`;
  }).join('');
}

function socialItems() {
  return cfg.social.map(s => {
    const href = s.url.startsWith('/') ? B + s.url : s.url;
    return `<a class="social-item" href="${href}" aria-label="${s.label}" title="${s.label}"${s.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${icon(s.icon)}</a>`;
  }).join('');
}

function head({ title, description, active }) {
  const fullTitle = title && title !== cfg.title ? `${title} · ${cfg.title}` : cfg.title;
  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="${(description || cfg.description).replace(/"/g, '&quot;')}">
  <meta property="og:title" content="${fullTitle.replace(/"/g, '&quot;')}">
  <meta property="og:description" content="${(description || cfg.description).replace(/"/g, '&quot;')}">
  <meta property="og:type" content="website">
  <meta name="theme-color" content="#2e405b">
  <title>${fullTitle.replace(/</g, '&lt;')}</title>
  <link rel="stylesheet" href="${B}/assets/css/style.css">
  <link rel="alternate" type="application/rss+xml" title="${cfg.title}" href="${B}/feed.xml">
  <script>
    (function(){try{var t=localStorage.getItem('uy-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();
  </script>
</head>`;
}

function sidebar(active) {
  const brand = cfg.useAvatar
    ? `<img class="brand-avatar" src="${B}/assets/img/avatar.jpg" alt="${cfg.shortTitle}">`
    : `<span class="brand-mono">${cfg.monogram}</span>`;
  return `<aside class="sidebar" id="sidebar">
  <div class="sidebar-inner">
    <a class="brand" href="${B}/">
      ${brand}
      <span class="brand-text"><strong>${cfg.shortTitle}</strong><em>${cfg.tagline}</em></span>
    </a>
    <nav class="nav" aria-label="主导航">${navItems(active)}</nav>
    <div class="sidebar-foot">
      <div class="social">${socialItems()}</div>
      <p class="copy">© ${new Date().getFullYear()} ${cfg.author}</p>
    </div>
  </div>
</aside>`;
}

function topbar() {
  return `<header class="topbar">
  <button class="icon-btn sidebar-trigger" id="sidebar-trigger" type="button" aria-label="打开菜单">${icon('bars')}</button>
  <span class="topbar-title">${cfg.shortTitle}</span>
  <div class="top-actions">
    <button class="icon-btn" id="search-trigger" type="button" aria-label="搜索">${icon('search')}</button>
    <button class="icon-btn" id="theme-toggle" type="button" aria-label="切换主题">${icon('moon')}</button>
  </div>
  <div class="search-box" id="search-box">
    <span class="search-ico">${icon('search')}</span>
    <input id="search-input" type="text" placeholder="搜索文章标题、摘要、标签…" autocomplete="off" aria-label="搜索文章">
    <button id="search-cancel" class="icon-btn" type="button" aria-label="关闭搜索">${icon('cancel')}</button>
  </div>
</header>
<div class="search-results" id="search-results" hidden>
  <div class="search-results-inner" id="search-results-inner"></div>
</div>
<div class="sidebar-overlay" id="sidebar-overlay"></div>`;
}

function page({ title, description, active = '/', content, extraHead = '', extraScript = '' }) {
  return `${head({ title, description, active })}
<body>
  ${topbar()}
  <div class="layout">
    ${sidebar(active)}
    <main class="main" id="main">
      <div class="main-col">${content}</div>
    </main>
  </div>
  <button class="backtop" id="backtop" type="button" aria-label="回到顶部">${icon('arrowup')}</button>
  ${extraHead}
  <script src="${B}/assets/js/app.js"></script>
  ${extraScript}
</body>
</html>`;
}

module.exports = { page, icon, ICONS, B, cfg };
