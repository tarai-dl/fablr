> **历史资料** 本页记录 Fablr 旧版。当前版本、发布包与支持信息请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# Fablr 项目简介

## 项目是什么

Fablr（剧工）是一个以桌面端视频创作为目标的历史开源项目。仓库包含基于 Tauri 2、Rust、React 18 和 TypeScript 的应用代码，涉及视频素材处理、字幕转写、AI 文本辅助、时间线编辑与导出等功能。具体可用能力取决于使用的源码或发布版本、系统环境以及外部依赖。

本仓库目前主要用于查看历史代码和资料。它与后续项目 [soli-lume（剧枢）](https://github.com/Agions/soli-lume) 是不同的仓库。不要把 Fablr 的版本号、安装包、配置说明或兼容性直接套用到 soli-lume。

## 使用前需要了解

- 视频处理会调用外部 FFmpeg / FFprobe。程序能否找到它们取决于本机安装、环境变量和可执行文件路径。
- 语音转写调用本机 Python 环境中的 faster-whisper。首次使用某个模型时可能需要下载模型文件。
- AI 文本生成功能需要配置服务商凭据并连接相应服务。具体网络请求以所选服务商的政策和配置为准。
- 导出的剪映草稿和媒体兼容性受剪映版本、操作系统与素材路径影响。请先用副本验证，不要把草稿导出视作兼容保证。
- 项目描述或界面中出现的“智能”“自动”“消重”等字样不代表平台合规、版权安全或处理结果保证。

## 本地数据与备份

Fablr 使用 Tauri 应用数据目录保存数据。代码会在该目录中创建 SQLite 数据库 fablr.db 和 fablr 子目录。项目 JSON 文件保存于 fablr 子目录，自动保存文件使用项目 ID 加 .autosave.json 后缀。启动日志会打印 App 数据目录，若 logs 子目录存在也会记录其路径。旧版项目文件也可能位于应用配置目录。

API 凭据由应用存储在 api_keys.json 中。备份前请先关闭 Fablr，将项目数据和数据库复制到安全位置，并将 api_keys.json 排除在分享或公开备份之外。导入的视频、音频、字幕等源文件通常仍位于原来的路径，不会因为备份项目数据而自动复制。请单独备份这些素材以及最终导出文件。

## 继续阅读

- [安装与环境指南](./02-installation.md)
- [快速开始](./03-quick-start.md)
- [全局配置与依赖](../reference/02-configuration.md)
- [常见问题](../reference/03-faq.md)
- [Fablr 历史发布页](https://github.com/tarai-dl/fablr/releases/latest)
- [soli-lume（剧枢）项目](https://github.com/Agions/soli-lume)
