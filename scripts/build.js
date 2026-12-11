#!/usr/bin/env node
/* 构建脚本 —— 零第三方依赖，把 src/ 组装为 _site/ 静态站点 */
const fs = require('fs');
const path = require('path');
const cfg = require('../src/site.config');
const { loadPosts, loadPage, buildIndexes } = require('../src/lib/content');
const { icon, page, B } = require('../src/templates/layout');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, '_site');

function ensureDir(d) { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); }
function cleanDir(d) {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { cleanDir(p); fs.rmdirSync(p); }
    else fs.unlinkSync(p);
  }
}
function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
function write(rel, html) {
  const p = path.join(OUT, rel);
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, html, 'utf8');
}
function abs(u) { return B + u; }

const posts = loadPosts(path.join(SRC, 'content/posts'));
const indexes = buildIndexes(posts);
const about = loadPage(path.join(SRC, 'content/pages'), 'about');
const friends = loadPage(path.join(SRC, 'content/pages'), 'friends');

/* ---------- 组件 ---------- */
function postMeta(p, withTags) {
  return `<div class="post-meta">
    <span>${icon('calendar')}${p.date}</span>
    <span>${icon('clock')}约 ${Math.max(1, Math.round(p.wordCount / 400))} 分钟</span>
    ${p.categories.length ? `<span>${icon('folder')}${p.categories.join('、')}</span>` : ''}
  </div>` + (withTags && p.tags.length
    ? `<div class="post-tags">${p.tags.map(t => `<a href="${abs('/tags/' + encodeURIComponent(t) + '/')}">#${t}</a>`).join('')}</div>`
    : '');
}
function postCard(p) {
  return `<article class="post-card">
    ${postMeta(p, false)}
    <h2><a href="${abs(p.url)}">${p.title}</a></h2>
    <p>${p.description}</p>
    <div class="post-tags">
      ${p.tags.map(t => `<a href="${abs('/tags/' + encodeURIComponent(t) + '/')}">#${t}</a>`).join('')}
      <a class="read-more" href="${abs(p.url)}">继续读 ${icon('chevron')}</a>
    </div>
  </article>`;
}
function pageHead(title, desc) {
  return `<div class="page-head"><h1 class="page-title">${title}</h1>${desc ? `<p class="page-desc">${desc}</p>` : ''}</div>`;
}

/* ---------- 首页 ---------- */
function buildHome() {
  const content = pageHead('最近写的', cfg.tagline) +
    `<div class="post-list">${posts.map(postCard).join('')}</div>`;
  write('index.html', page({ title: cfg.title, active: '/', content }));
}

/* ---------- 文章详情页 ---------- */
function buildPosts() {
  posts.forEach((p, i) => {
    const prev = posts[i - 1], next = posts[i + 1];
    const toc = p.headings.length
      ? `<nav class="toc"><div class="toc-title">目录</div><div class="toc-list">${p.headings.map(h => `<a class="lvl-${h.level}" href="#${h.id}">${h.text}</a>`).join('')}</div></nav>`
      : '';
    const c = cfg.comments;
    const giscusReady = c.enabled && c.repoId && c.categoryId;
    const comments = `<div class="comments-box">
      <h3 class="comments-title">${icon('comments')}留言</h3>
      ${giscusReady
        ? `<div id="giscus" data-enabled="1" data-repo="${c.repo}" data-repo-id="${c.repoId}" data-category="${c.category}" data-category-id="${c.categoryId}"></div>`
        : `<div class="comment-pending">评论区待接入（仓库建好后填好 repo-id 与 category-id 即自动生效）。有话想说也可以直接发邮件给我。</div>`}
    </div>`;
    const postNav = `<div class="post-nav" style="display:flex;justify-content:space-between;gap:16px;margin-top:48px;padding-top:24px;border-top:1px solid var(--line)">
      ${prev ? `<a href="${abs(prev.url)}">← 上一篇：${prev.title}</a>` : '<span></span>'}
      ${next ? `<a href="${abs(next.url)}" style="text-align:right">下一篇：${next.title} →</a>` : '<span></span>'}
    </div>`;
    const content = `<div class="post-header">
        <h1 class="post-title">${p.title}</h1>
        ${postMeta(p, true)}
      </div>
      ${toc}
      <article class="article">${p.html}</article>
      ${postNav}
      ${comments}`;
    write(p.outName.replace(/^[^/]*\//, '') && `posts/${p.outName}`,
      page({ title: p.title, description: p.description, active: '/', content }));
  });
}

/* ---------- 归档 ---------- */
function buildArchive() {
  const content = pageHead('归档', `共 ${posts.length} 篇文章`) +
    indexes.archive.map(g => `<h2 class="archive-year">${g.year}</h2>
      <ul class="archive-list">${g.posts.map(p => `<li><span class="archive-date">${p.date.slice(5)}</span><a class="archive-title" href="${abs(p.url)}">${p.title}</a></li>`).join('')}</ul>`).join('');
  write('archives/index.html', page({ title: '归档', active: '/archives/', content }));
}

/* ---------- 分类 ---------- */
function buildCategories() {
  const list = indexes.categories.map(c => `<a class="group-card" href="${abs('/categories/' + c.slug + '/')}"><strong>${c.name}</strong><span>${c.count} 篇</span></a>`).join('');
  const idx = page({ title: '分类', active: '/categories/', content: pageHead('分类', '按主题翻找') + `<div class="group-grid">${list}</div>` });
  write('categories/index.html', idx);

  indexes.categories.forEach(c => {
    const content = pageHead(`分类：${c.name}`, `共 ${c.count} 篇`) + `<div class="post-list">${c.posts.map(postCard).join('')}</div>`;
    write(`categories/${c.slug}/index.html`, page({ title: `分类：${c.name}`, active: '/categories/', content }));
  });
}

/* ---------- 标签 ---------- */
function buildTags() {
  const pills = indexes.tags.map(t => `<a class="tag-pill" href="${abs('/tags/' + t.slug + '/')}">#${t.name}<b>${t.count}</b></a>`).join('');
  write('tags/index.html', page({ title: '标签', active: '/tags/', content: pageHead('标签', '所有关键词') + `<div>${pills}</div>` }));

  indexes.tags.forEach(t => {
    const content = pageHead(`标签：${t.name}`, `共 ${t.count} 篇`) + `<div class="post-list">${t.posts.map(postCard).join('')}</div>`;
    write(`tags/${t.slug}/index.html`, page({ title: `标签：${t.name}`, active: '/tags/', content }));
  });
}

/* ---------- 关于 / 朋友 ---------- */
function buildPages() {
  if (about) write('about/index.html', page({ title: '关于', active: '/about/', content: `<div class="about-card article">${about.html}</div>` }));
  if (friends) write('friends/index.html', page({ title: '朋友', active: '/friends/', content: pageHead('朋友', '一些值得逛的地方') + `<div class="friend-card article">${friends.html}</div>` }));
}

/* ---------- 搜索索引 ---------- */
function buildSearchIndex() {
  const data = posts.map(p => ({
    title: p.title, description: p.description, url: abs(p.url),
    tags: p.tags, categories: p.categories, date: p.date,
  }));
  const p = path.join(OUT, 'assets/js/search-index.json');
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, JSON.stringify(data, 'utf8'), 'utf8');
}

/* ---------- RSS ---------- */
function buildFeed() {
  const items = posts.map(p => `  <item>
    <title>${xml(p.title)}</title>
    <link>${cfg.url}${abs(p.url)}</link>
    <guid>${cfg.url}${abs(p.url)}</guid>
    <pubDate>${new Date(p.date.replace(' ', 'T') + '+08:00').toUTCString()}</pubDate>
    <description>${xml(p.description)}</description>
  </item>`).join('\n');
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>${xml(cfg.title)}</title>
  <link>${cfg.url}${B}/</link>
  <description>${xml(cfg.description)}</description>
  <language>zh-CN</language>
${items}
</channel>
</rss>`;
  fs.writeFileSync(path.join(OUT, 'feed.xml'), feed, 'utf8');
}
function xml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/* ---------- 注入 base 到脚本 ---------- */
function injectBase() {
  const p = path.join(OUT, 'assets/js/app.js');
  let s = fs.readFileSync(p, 'utf8');
  s = `window.__UY_BASE__ = ${JSON.stringify(B)};\n` + s;
  fs.writeFileSync(p, s, 'utf8');
}

/* ---------- 执行 ---------- */
console.log('清空输出目录…');
cleanDir(OUT);
ensureDir(OUT);

console.log('复制静态资源…');
copyDir(path.join(SRC, 'assets'), path.join(OUT, 'assets'));
injectBase();

console.log('生成页面…');
buildHome();
buildPosts();
buildArchive();
buildCategories();
buildTags();
buildPages();
buildSearchIndex();
buildFeed();

const htmlCount = (function count(d) {
  let n = 0;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) n += count(p);
    else if (e.name.endsWith('.html')) n++;
  }
  return n;
})(OUT);

console.log(`构建完成：${posts.length} 篇文章，${htmlCount} 个 HTML 页面 → ${OUT}`);
