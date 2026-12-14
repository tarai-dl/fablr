# Rust 后端模块（历史记录）

> **历史资料** 本页描述 Fablr 旧版源码中的 Rust 模块。当前项目请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

## 1. Rust 架构定位与职责

在 Fablr 中，Rust 通过 Tauri 命令向前端提供媒体处理、项目数据和系统能力接口。具体任务由不同模块和外部工具完成：

- **媒体处理**：Rust 模块会启动 FFmpeg / FFprobe 等外部程序；
- **语音转写**：通过 Python 环境调用 faster-whisper，模型和依赖需按运行环境配置；
- **项目元数据**：SQLite 用于部分项目和任务数据，项目 JSON 也保存在应用数据目录；
- **并发资源管理**：部分媒体任务通过 ResourceLimiter 控制并发。

---

## 2. 核心架构分层与 Crates 模块模型

```
src-tauri/
├── crates/
│   ├── models/           # 1. 核心模型与工作流定义 (Models & Workflows)
│   │   ├── src/lib.rs
│   │   ├── src/job.rs
│   │   └── src/platform.rs
│   ├── db/               # 2. 基础设施数据层 (SQLite Repository & Migrations)
│   │   ├── src/lib.rs
│   │   └── src/job.rs
│   └── media/            # 3. 多媒体与音频处理 (Audio, Subtitles, Semaphores)
│       └── src/utils/
├── src/
│   ├── commands/         # 4. 接口表示层 (Tauri IPC Commands / DTO)
│   │   ├── project.rs    #    项目持久化与查询接口
│   │   ├── video.rs      #    视听解码与切片接口
│   │   └── subtitle.rs   #    ASR 与字幕处理接口
│   └── lib.rs            #    Tauri 应用入口与路由注册
```

---

## 3. 错误处理与崩溃记录

仓库包含媒体资源限流和崩溃报告读取、清理等模块。它们提供错误管理能力，不代表每种崩溃都能被拦截或自动恢复，也不保证未保存的数据可以找回。
