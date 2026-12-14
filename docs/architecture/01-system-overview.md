> **历史资料** 本页描述 Fablr 旧版源码中的模块划分。当前项目和文档请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# 系统整体架构与分层设计

## 1. 架构总览与清晰分层

Fablr (剧工) 采用标准现代化的 **清晰模块化架构 (Modular Clean Architecture)**，将全域强类型契约、共享工具库、领域核心服务、UI 组件与桌面原生运行时严格分层解耦：

```mermaid
graph TD
    classDef typePkg fill:#3b0764,stroke:#a855f7,stroke-width:2px,color:#fff;
    classDef utilPkg fill:#083344,stroke:#06b6d4,stroke-width:2px,color:#fff;
    classDef corePkg fill:#1e1b4b,stroke:#6366f1,stroke-width:2px,color:#fff;
    classDef uiPkg fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#fff;
    classDef appPkg fill:#18192a,stroke:#e2e8f0,stroke-width:2px,color:#fff;

    TYPES["src/types<br/>(全域强类型契约 / DTO)"]:::typePkg
    SHARED["src/shared<br/>(共享工具 / 格式化 / 常量 / 错误处理)"]:::utilPkg
    CORE["src/core<br/>(项目数据服务 / AI 工作流 / 导出 / 版本检查)"]:::corePkg
    UI["src/components<br/>(页面组件与通用界面)"]:::uiPkg
    APP["src/pages & stores<br/>(路由页面与应用状态)"]:::appPkg

    TYPES --> SHARED
    TYPES --> CORE
    TYPES --> UI
    SHARED --> CORE
    SHARED --> UI
    CORE --> APP
    UI --> APP
    TYPES --> APP
    SHARED --> APP
```

---

## 2. 各模块职责边界与规范

| 模块目录 | 职责范围 | 典型模块 / 导出品 | 依赖约束 |
| :--- | :--- | :--- | :--- |
| **`src/types`** | TypeScript 数据类型与接口 | `Project`, `TimelineClip`, `AppUpdateInfo` | 类型定义随代码版本变化 |
| **`src/shared`** | 日志、格式化、错误提示等共用功能 | `notify`, `logger`, 格式化工具 | 以实际导入关系为准 |
| **`src/core`** | 项目数据、AI 服务、导出、版本检查等功能 | `AtomicProjectFileDriver`, `DramaWorkflowCoordinator`, `UpdaterService` | 模块依赖以当前源码为准 |
| **`src/components`** | 应用界面、播放器、时间轴和通用组件 | `VideoPlayer`, `MultiTrackTimeline`, `Dialog` | 组件由页面组合使用 |
| **`src/pages` & `src/stores`** | 路由页面与应用状态 | `AssetHubPage`, `ScriptStudioPage`, `WorkspaceStudioPage` | 页面调用服务和界面组件 |

---

## 3. 全链路数据流转模型

```mermaid
sequenceDiagram
    autonumber
    participant UI as React 页面与工坊
    participant Store as Zustand 全局状态
    participant Service as project-file-service.ts
    participant Driver as AtomicProjectFileDriver
    participant Disk as 本地文件系统 (SQLite/JSON)

    UI->>Service: 调用 saveProjectToFile(projectId, data)
    Service->>Driver: writeAtomic(projectId, data, writerFn)
    Driver->>Driver: 等待同项目上一个写入任务
    Driver->>Service: 执行 writerFn
    Service->>Disk: 写入 SQLite 元数据和 JSON 项目文件
    Disk-->>Service: 返回写入结果
    Service-->>UI: 返回保存状态
```

---

## 4. 技术栈与运行边界

本仓库使用 Tauri 2、Rust、React 和 TypeScript。媒体文件由本地程序处理，语音识别会调用本机 Python 环境，AI 文本功能可向用户配置的服务发送请求。项目使用“本地优先”描述数据处理方式，但这不代表所有功能都离线运行或任何数据都不会发送到外部服务。

目录结构展示的是代码组织方式，不构成性能、安全性或无循环依赖的保证。实际表现会受到设备、依赖、配置和所选外部服务影响。
