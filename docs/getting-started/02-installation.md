> **历史资料** 本页记录 Fablr 旧版。当前版本、发布包与支持信息请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# 安装与运行环境

## 获取 Fablr 历史版本

请在 [Fablr GitHub Releases](https://github.com/tarai-dl/fablr/releases/latest) 查看实际发布的版本、Assets 和对应系统的安装包。截至 2026 年 12 月 14 日，该页面最新发行版为 v2.2.0，发布于 2026 年 6 月 22 日。下载时核对仓库、版本和文件名，不要从第三方网盘或来历不明的镜像获取安装程序。

仓库源码中的 package.json 和 Tauri 配置版本号为 2.2.1。源码版本号不等于 GitHub 上一定有相同版本的发布包，请以 Releases 页面实际列出的版本和附件为准。Fablr 与 soli-lume 使用独立仓库和发布页，当前产品的安装信息请查看 soli-lume 的[项目主页](https://github.com/Agions/soli-lume)。

根据发布附件的实际格式安装。若当前平台没有对应的安装包，就不要尝试使用其他系统的安装文件。macOS 或 Windows 对未签名、来源不明文件的安全提示也不应通过关闭系统保护来绕过。

## 运行时依赖

桌面程序本身并不包含所有媒体和 AI 运行时。可按需要准备以下依赖。

| 功能 | 依赖与注意事项 |
| --- | --- |
| 视频信息读取、抽帧、剪辑或导出 | 系统可执行的 FFmpeg 和 FFprobe。程序会检查环境变量、PATH 和部分常见安装目录。 |
| 语音转写 | Python、该 Python 环境中的 faster-whisper，以及所选模型文件。faster-whisper 未安装时，转写功能不可用。 |
| AI 文本生成 | 在应用设置中配置所选服务商所需的 API 凭据，并确保网络可以访问该服务。 |
| 剪映草稿使用 | 本机安装的剪映及仍可访问的素材源文件。不同剪映版本的兼容性需要自行验证。 |

语音转写的模型可能在首次使用时下载，因此需要相应的网络连接和磁盘空间。硬件加速能力取决于本机设备、驱动、FFmpeg 构建方式与 Fablr 调用参数，不应仅凭设备型号推定已启用。

## 从源码运行

以下命令根据仓库 package.json 中的 npm 脚本整理。源码构建还需要匹配当前平台的 Node.js、npm、Rust 工具链和 Tauri 系统依赖。详细要求以仓库开发指南和 Tauri 对应平台文档为准。

1. 克隆或下载本仓库源码。
2. 在仓库根目录执行 **npm ci**，按已提交的 lockfile 安装 JavaScript 依赖。
3. 执行 **npm run tauri -- dev** 启动桌面开发版本。
4. 需要构建前端时执行 **npm run build**。具体打包配置和产物取决于本机平台。

源码开发命令不是已签名的用户安装包。构建失败时，请先核对 Node.js、npm、Rust 与系统级 Tauri 依赖版本。

## 更新和产品归属

旧版资料曾提及 [ghproxy.net](https://ghproxy.net) 作为下载代理，但当前源码不能证实它是 Fablr 官方镜像或更新通道。请直接核对 Fablr Releases 页面中的历史版本附件。后续版本、安装包、使用文档和支持信息请前往 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。
