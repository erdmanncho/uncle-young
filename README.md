# 青年大叔 Uncle Young

一个独立实现的静态博客，视觉风格参考 ooowl.net（方格纸底纹、藏青衬线标题、大留白），内容与结构完全独立。

## 特点

- **零依赖**：纯 Node.js 内置模块手写解析器与构建脚本，无主题、无框架、无第三方包
- **完整功能**：文章 / 归档 / 分类 / 标签 / 关于 / 朋友 / 搜索 / 深浅色 / 响应式 / RSS / giscus 评论
- **原生产物**：输出标准 HTML/CSS/JS，任意静态托管均可部署

## 本地构建

```bash
node scripts/build.js
```

产物在 `_site/`。本地预览：

```bash
cd _site && python -m http.server 8000
```

## 目录结构

```
src/
  site.config.js          # 站点配置：站名、简介、社交、导航、评论等
  content/posts/*.md      # 文章（front matter + Markdown）
  content/pages/*.md      # 单页（关于、朋友）
  lib/markdown.js         # 手写 Markdown 解析器
  lib/content.js          # 内容加载与索引
  templates/layout.js     # 页面骨架与图标
  assets/css/style.css    # 样式
  assets/js/app.js        # 交互
scripts/build.js          # 构建脚本
_site/                    # 构建产物（部署此目录）
```

## 修改内容

- **改站名/简介/社交/评论**：编辑 `src/site.config.js`
- **写文章**：在 `src/content/posts/` 新建 `.md`，front matter 示例：

```markdown
---
title: 文章标题
date: 2026-12-11 20:00:00 +0800
categories: [随笔]
tags: [标签一, 标签二]
description: 一句话摘要
---

正文……
```

- **改单页**：编辑 `src/content/pages/about.md`、`friends.md`

## 部署

推送到 `main` 分支后，GitHub Actions 自动构建并部署到 GitHub Pages。需在仓库 Settings → Pages 中把 Source 设为 **GitHub Actions**。

## 启用评论（giscus）

1. 仓库需为 Public，并安装 [giscus 应用](https://github.com/apps/giscus)、开启 Discussions
2. 打开 https://giscus.app/ ，填入仓库名，获取 `repository ID` 与 `category ID`
3. 把两个 ID 填入 `src/site.config.js` 的 `comments.repoId` / `comments.categoryId`
4. 重新构建推送，评论区自动生效
