# Fablr 历史代码开发指南

> Fablr 已停止独立维护。本页只记录历史代码和开发方式。当前版本、发布和支持信息请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

## 开发环境

- Node.js 20 或更高版本。仓库工作流使用 Node.js 20。
- npm。依赖应根据 `package-lock.json` 使用 `npm ci` 安装。
- Rust stable 工具链，用于 Tauri 桌面端和 Rust 后端。
- 当前操作系统对应的 Tauri 系统依赖。请参阅 [Tauri 2 前置条件](https://v2.tauri.app/start/prerequisites/)。

视频相关功能会调用系统可找到的 FFmpeg / FFprobe。语音识别依赖 Python 和 `faster-whisper`。TTS 调用外部 `edge-tts` 命令。它们属于运行时依赖，并不等同于 npm 安装的前端依赖。

## 获取源码和安装依赖

```bash
git clone https://github.com/tarai-dl/fablr.git
cd fablr
npm ci
```

## 启动和构建

```bash
# 启动 Vite 前端开发服务器
npm run dev

# 启动 Tauri 桌面开发环境
npm run tauri -- dev

# 构建前端
npm run build

# 构建桌面应用
npm run tauri -- build
```

若运行时找不到 FFmpeg 或 Python，可使用源码中的环境变量配置路径：`FABLR_FFMPEG_PATH` 和 `FABLR_PYTHON_PATH`。`edge-tts` 可通过 `FABLR_EDGE_TTS_PATH` 指定。变量解析逻辑位于 `src-tauri/crates/media/src/binary/resolver.rs`、`src-tauri/crates/media/src/subtitle/transcribe.rs` 和 `src-tauri/crates/media/src/ai_engine/tts_core.rs`。

## 常用 npm 脚本

| 命令 | 用途 |
| --- | --- |
| `npm run type-check` | TypeScript 类型检查 |
| `npm run lint` | ESLint 检查 |
| `npm run test:run` | 运行 Vitest 测试 |
| `npm run test:ci` | 运行带覆盖率的 Vitest 测试 |
| `npm run verify:all` | 运行仓库定义的静态检查脚本 |
| `npm run docs:dev` | 本地预览 VitePress 文档 |
| `npm run docs:build` | 构建 VitePress 文档 |

具体脚本定义见仓库根目录的 `package.json`。项目工作流和依赖版本可能调整，运行前可先查看 `.github/workflows/`。
