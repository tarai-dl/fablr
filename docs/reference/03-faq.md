> **历史资料** 本页记录 Fablr 旧版。当前版本、发布包与支持信息请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# 常见问题

Fablr 是历史项目，旧版安装包和依赖组合可能与当前操作系统不完全匹配。排查时请先记录 Fablr 版本、操作系统、错误提示和对应依赖版本。不要向公开问题区粘贴 API 密钥、私人素材路径或原始媒体内容。

## 程序无法安装或启动

先确认下载文件来自 [Fablr GitHub Releases](https://github.com/tarai-dl/fablr/releases/latest)，并且对应当前操作系统和处理器架构。检查该版本发布说明中的要求。不要通过关闭操作系统安全功能来运行不明安装程序。旧版文件无法在当前系统运行时，可查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)的独立安装说明。

Windows 桌面运行依赖系统 WebView。若出现 WebView 相关错误，请先查看系统错误详情和对应 Fablr 发行包的说明，再从 [Microsoft 官方渠道](https://developer.microsoft.com/en-us/microsoft-edge/webview2/)检查 WebView2 Runtime。

## 视频无法读取或处理

Fablr 的媒体功能调用外部 FFmpeg / FFprobe。检查应用系统诊断结果，并确认程序找到的路径指向可执行文件。必要时设置 FABLR_FFMPEG_PATH 和 FABLR_FFPROBE_PATH，重启应用后重新检查。

若工具可以运行但单个文件仍失败，先确认媒体文件未损坏、磁盘仍可访问，并尝试较短的测试素材。不同编解码器、FFmpeg 构建和硬件驱动可能造成结果差异。

## 语音转写不可用或模型下载失败

转写需要 Python 环境和 faster-whisper。确保 FABLR_PYTHON_PATH 指向安装了 faster-whisper 的 Python，再检查应用诊断中显示的 Python 和 Whisper 状态。首次使用模型时可能需要网络下载和额外磁盘空间。诊断显示 Python 可用并不等于 faster-whisper 已安装。

## AI 文本请求失败

检查应用中所选服务商、模型、API 凭据和网络连通性。服务商可能有区域、账号额度、模型名称或接口地址限制。不要将密钥贴到错误报告中。如密钥可能泄露，请通过服务商控制台撤销并重新生成。

## 项目或自动保存文件找不到

项目数据通常位于应用数据目录，SQLite 数据库名为 fablr.db，项目 JSON 和自动保存文件位于 fablr 子目录。旧项目可能位于应用配置目录。关闭应用后检查这些位置和系统日志中的 App 数据目录信息。

如果准备恢复备份，先复制一份当前目录，再在副本上恢复。项目文件可能只保留媒体路径，因此还要确认视频、音频等原始素材仍在原位置。

## 剪映草稿提示素材缺失或无法打开

草稿可能引用导出电脑上的媒体路径。恢复原素材路径，或在剪映中按其提示重新定位素材。草稿与剪映的兼容程度会受双方版本和导出功能影响。先用测试项目和素材副本验证，避免覆盖现有草稿。

## 应该从哪里获取当前版本和支持

本仓库资料仅描述 Fablr 历史版本。后续项目的当前版本、安装包、文档和问题反馈入口请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。Fablr 与 soli-lume 属于不同仓库，迁移前请查阅后续项目说明并保留原始备份。
