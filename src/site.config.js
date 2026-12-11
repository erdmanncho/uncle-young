// 站点全局配置 —— 独立实现，无主题/框架依赖
module.exports = {
  // 站点地址与子路径（GitHub Pages 项目站）
  url: 'https://erdmanncho.github.io',
  base: '/uncle-young',

  // 站名与简介
  title: '青年大叔 Uncle Young',
  shortTitle: 'Uncle Young',
  tagline: '读点书，带点娃，掰扯点日子。',
  description: '一个普通爸爸的碎碎念。读书、养娃、折腾点小工具，把平常日子过得明白一点。',

  // 作者信息（守信息红线：不涉及职业、单位、学历、行业经历）
  author: '青年大叔',
  email: 'erdmanncho@gmail.com',
  github: 'erdmanncho',

  // 无需头像：用文字徽标代替
  useAvatar: false,
  monogram: 'UY',

  // 社交链接（按顺序显示在导航底部）
  social: [
    { label: 'GitHub', icon: 'github', url: 'https://github.com/erdmanncho' },
    { label: '邮箱', icon: 'envelope', url: 'mailto:erdmanncho@gmail.com' },
    { label: 'RSS', icon: 'rss', url: '/feed.xml' },
  ],

  // 导航项
  nav: [
    { label: '文章', url: '/', icon: 'home' },
    { label: '归档', url: '/archives/', icon: 'archive' },
    { label: '分类', url: '/categories/', icon: 'folder' },
    { label: '标签', url: '/tags/', icon: 'tag' },
    { label: '关于', url: '/about/', icon: 'user' },
    { label: '朋友', url: '/friends/', icon: 'link' },
  ],

  // 评论系统（giscus）——仓库建好后填入 repo-id / category-id 即生效
  comments: {
    enabled: true,
    repo: 'erdmanncho/uncle-young',
    repoId: '',        // 形如 R_kgDOxxxxxx，仓库创建后获取
    category: 'General',
    categoryId: '',    // 形如 DIC_kwDOxxxxxx，Discussions 分类 ID
    theme: 'preferred_color_scheme',
    lang: 'zh-CN',
  },

  // 每页文章数（预留分页）
  perPage: 10,

  // 日期格式
  dateFormat: 'YYYY-MM-DD',
};
