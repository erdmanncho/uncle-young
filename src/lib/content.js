// 内容加载器 —— 解析 front matter，构建文章索引与分类/标签/归档数据
const fs = require('fs');
const path = require('path');
const { render, excerpt } = require('./markdown');

function parseFrontMatter(raw) {
  const text = String(raw).replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split('\n')) {
    const mm = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!mm) continue;
    let val = mm[2].trim();
    // 行内数组 [a, b, c]
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    } else {
      val = val.replace(/^['"]|['"]$/g, '').replace(/\\\+/g, '+').replace(/\\\[/g, '[').replace(/\\\]/g, ']');
    }
    data[mm[1]] = val;
  }
  return { data, body: m[2] };
}

function fmtDate(d) {
  const s = String(d || '');
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : s.slice(0, 10);
}

function loadPosts(postsDir) {
  const files = fs.readdirSync(postsDir).filter(f => f.endsWith('.md')).sort().reverse();
  return files.map(file => {
    const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
    const { data, body } = parseFrontMatter(raw);
    const { html, headings } = render(body);
    const date = fmtDate(data.date);
    // 输出文件名：日期 + slug 化的标题（保留中文）
    const titleSlug = String(data.title || file)
      .replace(/[\\/:*?"<>|+]/g, '-')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    const outName = `${date}-${titleSlug}.html`;
    return {
      file, title: data.title || '无标题', date,
      categories: Array.isArray(data.categories) ? data.categories : (data.categories ? [data.categories] : []),
      tags: Array.isArray(data.tags) ? data.tags : (data.tags ? [data.tags] : []),
      description: data.description || excerpt(body),
      cover: data.cover || '',
      body, html, headings,
      outName,
      url: `/posts/${outName}`,
      wordCount: body.replace(/\s/g, '').length,
    };
  });
}

function loadPage(pagesDir, name) {
  const file = path.join(pagesDir, `${name}.md`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, 'utf8');
  const { data, body } = parseFrontMatter(raw);
  const { html } = render(body);
  return { title: data.title || name, html, data };
}

function buildIndexes(posts) {
  const byCategory = new Map();
  const byTag = new Map();
  const byYear = new Map();
  for (const p of posts) {
    for (const c of p.categories) {
      if (!byCategory.has(c)) byCategory.set(c, []);
      byCategory.get(c).push(p);
    }
    for (const t of p.tags) {
      if (!byTag.has(t)) byTag.set(t, []);
      byTag.get(t).push(p);
    }
    const y = p.date.slice(0, 4);
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y).push(p);
  }
  const toList = m => [...m.entries()].map(([name, list]) => ({
    name, slug: encodeURIComponent(name), count: list.length,
    posts: list.slice().sort((a, b) => b.date.localeCompare(a.date)),
  })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
  return {
    categories: toList(byCategory),
    tags: toList(byTag),
    archive: [...byYear.entries()].map(([year, list]) => ({
      year, posts: list.slice().sort((a, b) => b.date.localeCompare(a.date)),
    })).sort((a, b) => b.year.localeCompare(a.year)),
  };
}

module.exports = { loadPosts, loadPage, buildIndexes, parseFrontMatter, fmtDate };
