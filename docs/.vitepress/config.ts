import { defineConfig } from 'vitepress';

export default defineConfig({
  base: '/fablr/',
  title: 'Fablr (剧工)',
  description: 'Fablr（剧工）历史项目文档。当前后续项目 soli-lume（剧枢）的源码、发布版和文档请访问官方仓库。',
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#08080C' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:site_name', content: 'Fablr (剧工) 文档中心' }],
    ['meta', { name: 'description', content: 'Fablr（剧工）历史项目文档与源码说明。查看后续项目 soli-lume（剧枢）的最新版本和使用资料。' }],
    ['meta', { name: 'keywords', content: 'Fablr, 剧工, soli-lume, 剧枢, 历史项目, Tauri, Rust, React' }],
  ],

  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'Fablr (剧工)',

    nav: [
      { text: '项目迁移', link: '/migration' },
      { text: '历史文档', link: '/getting-started/01-introduction' },
      { text: '开发者资料', link: '/developer/01-development-guide' },
      { text: '当前项目', link: 'https://github.com/Agions/soli-lume' },
    ],

    sidebar: {
      '/getting-started/': [
        {
          text: 'Fablr 历史使用资料',
          items: [
            { text: '项目介绍（历史版）', link: '/getting-started/01-introduction' },
            { text: '安装资料（历史版）', link: '/getting-started/02-installation' },
            { text: '快速上手（历史版）', link: '/getting-started/03-quick-start' },
          ],
        },
      ],
      '/workshops/': [
        {
          text: '历史功能说明',
          items: [
            { text: '素材整理（旧版）', link: '/workshops/01-asset-hub' },
            { text: '剧本编辑（旧版）', link: '/workshops/02-script-studio' },
            { text: '工作台（旧版）', link: '/workshops/03-workspace' },
            { text: '导出与剪映草稿（旧版）', link: '/workshops/04-export-dedup' },
          ],
        },
      ],
      '/architecture/': [
        {
          text: '历史架构记录',
          items: [
            { text: '系统模块概览', link: '/architecture/01-system-overview' },
            { text: '项目写入队列与缓存', link: '/architecture/02-atomic-file-driver' },
            { text: 'AI 工作流记录', link: '/architecture/03-multi-agent-system' },
            { text: 'Rust 后端模块', link: '/architecture/04-rust-native-backend' },
          ],
        },
      ],
      '/developer/': [
        {
          text: '4. 开发者与扩展指南',
          items: [
            { text: '本地开发与环境搭建', link: '/developer/01-development-guide' },
            { text: '质量门禁与测试规范', link: '/developer/02-testing-and-standards' },
            { text: '自定义模型与 Agent 扩展', link: '/developer/03-custom-agent-engine' },
          ],
        },
      ],
      '/reference/': [
        {
          text: '历史参考资料',
          items: [
            { text: '键盘快捷键', link: '/reference/01-keyboard-shortcuts' },
            { text: '配置与运行依赖', link: '/reference/02-configuration' },
            { text: '常见问题', link: '/reference/03-faq' },
          ],
        },
      ],
    },

    editLink: {
      pattern: 'https://github.com/tarai-dl/fablr/edit/main/docs/:path',
      text: '查看本页历史源码',
    },

    socialLinks: [{ icon: 'github', link: 'https://github.com/Agions/soli-lume' }],

    footer: {
      message: 'Fablr 历史文档 · 本仓库采用 MIT License',
      copyright: '当前项目与支持信息请查看 soli-lume（剧枢）',
    },

    search: {
      provider: 'local',
      options: {
        detailedView: true,
      },
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
  },
});
