// 轻量 Markdown 解析器 —— 零依赖，覆盖本站所用 CommonMark 子集
// 支持：标题/段落/粗体/斜体/行内代码/代码块/引用/列表/表格/链接/图片/分割线

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(src) {
  // 先转义全文，再生成标签并暂存，最后统一还原——避免生成的标签被二次转义
  let s = escapeHtml(src);
  const stash = [];
  const keep = (html) => {
    stash.push(html);
    return `\u0000${stash.length - 1}\u0000`;
  };

  // 行内代码（最高优先级，内部不做其他解析）
  s = s.replace(/`([^`]+)`/g, (_, code) => keep(`<code>${code}</code>`));
  // 图片
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_, alt, url) =>
    keep(`<img src="${url}" alt="${alt}" loading="lazy">`));
  // 链接
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (_, text, url) =>
    keep(`<a href="${url}" rel="noopener noreferrer">${text}</a>`));
  // 自动链接（裸 URL）
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s)<]+)/g, (_, pre, url) =>
    keep(`${pre}<a href="${url}" rel="noopener noreferrer">${url}</a>`));
  // 粗体 + 斜体（在已转义文本上生成标签，不再转义）
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  // 还原占位
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)]);
  return s;
}

function slug(text, used) {
  let base = String(text).toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, '')
    .trim().replace(/\s+/g, '-');
  if (!base) base = 'section';
  let out = base, n = 2;
  while (used.has(out)) out = `${base}-${n++}`;
  used.add(out);
  return out;
}

function render(md, opts = {}) {
  const usedHeadings = new Set();
  const headings = []; // { level, text, id }
  const lines = String(md).replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out = [];
  let i = 0;
  let inList = null; // 'ul' | 'ol'
  let inCode = false, codeLang = '', codeBuf = [];
  let inQuote = false, quoteBuf = [];

  const closeList = () => { if (inList) { out.push(`</${inList}>`); inList = null; } };
  const closeQuote = () => {
    if (inQuote) {
      out.push(`<blockquote>${inline(quoteBuf.join(' '))}</blockquote>`);
      inQuote = false; quoteBuf = [];
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // 代码块
    if (/^\s*```/.test(line)) {
      if (!inCode) {
        closeList(); closeQuote();
        inCode = true; codeLang = line.trim().replace(/^```/, '').trim();
        codeBuf = [];
      } else {
        const langCls = codeLang ? ` class="language-${escapeHtml(codeLang)}" data-lang="${escapeHtml(codeLang)}"` : '';
        out.push(`<pre><code${langCls}>${escapeHtmlText(codeBuf.join('\n'))}</code></pre>`);
        inCode = false; codeLang = ''; codeBuf = [];
      }
      i++; continue;
    }
    if (inCode) { codeBuf.push(line); i++; continue; }

    // 空行
    if (!line.trim()) { closeList(); closeQuote(); i++; continue; }

    // 标题
    const hm = line.match(/^(#{1,6})\s+(.*)$/);
    if (hm) {
      closeList(); closeQuote();
      const level = hm[1].length;
      const text = hm[2].replace(/\s+#+\s*$/, '').trim();
      const id = slug(text, usedHeadings);
      if (level >= 2 && level <= 3) headings.push({ level, text, id });
      out.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      i++; continue;
    }

    // 引用
    const qm = line.match(/^\s*>\s?(.*)$/);
    if (qm) {
      closeList();
      inQuote = true; quoteBuf.push(qm[1]);
      i++; continue;
    }
    if (inQuote) closeQuote();

    // 分割线
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      closeList(); closeQuote();
      out.push('<hr>'); i++; continue;
    }

    // 表格（当前行含 | 且下一行是分隔行）
    if (/\|/.test(line) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) {
      closeList(); closeQuote();
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = cells(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /\|/.test(lines[i]) && lines[i].trim()) {
        rows.push(cells(lines[i])); i++;
      }
      out.push('<div class="table-wrap"><table><thead><tr>' +
        head.map(c => `<th>${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }

    // 无序列表
    const um = line.match(/^\s*[-*+]\s+(.*)$/);
    if (um) {
      closeQuote();
      if (inList !== 'ul') { closeList(); out.push('<ul>'); inList = 'ul'; }
      out.push(`<li>${inline(um[1])}</li>`);
      i++; continue;
    }

    // 有序列表
    const om = line.match(/^\s*\d+\.\s+(.*)$/);
    if (om) {
      closeQuote();
      if (inList !== 'ol') { closeList(); out.push('<ol>'); inList = 'ol'; }
      out.push(`<li>${inline(om[1])}</li>`);
      i++; continue;
    }

    // 普通段落（合并连续行）
    closeList();
    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() &&
           !/^(#{1,6})\s/.test(lines[i]) && !/^\s*```/.test(lines[i]) &&
           !/^\s*>/.test(lines[i]) && !/^\s*[-*+]\s/.test(lines[i]) &&
           !/^\s*\d+\.\s/.test(lines[i]) &&
           !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])) {
      // 表格行不被并入段落
      if (/\|/.test(lines[i]) && i + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[i + 1])) break;
      para.push(lines[i].trim()); i++;
    }
    out.push(`<p>${inline(para.join(' '))}</p>`);
  }

  closeList(); closeQuote();
  if (inCode) out.push(`<pre><code>${escapeHtmlText(codeBuf.join('\n'))}</code></pre>`);

  return { html: out.join('\n'), headings };
}

function escapeHtmlText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 纯文本摘要（用于列表卡片与SEO）
function excerpt(md, max = 120) {
  const text = String(md)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^---[\s\S]*?---/, '')
    .replace(/[#>*`_\[\]()!|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? text.slice(0, max) + '…' : text;
}

module.exports = { render, excerpt, escapeHtml };
