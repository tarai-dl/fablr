# 历史 AI 与语音代码参考

> Fablr 已停止独立维护。本页只记录历史代码和实现位置。当前版本、发布和支持信息请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

## 剧本模板流水线

`src/core/services/ai/script/drama-agents.ts` 定义了 Fablr 的 `DramaDeconstructAgent`、`HookCraftAgent`、`CommentaryWriterAgent`、`StoryboardAlignerAgent` 和 `multiAgentDramaPipeline`。当前实现使用固定示例内容和模板逻辑。该文件中的流水线本身不会调用大语言模型，也不会根据 `transcriptList` 或 `keyFramesDescriptions` 执行模型推理。

相关行为可以从 `src/core/services/ai/script/drama-agents.test.ts` 查看。修改这部分历史代码时，先更新或补充对应测试，再核对调用方对输出结构的依赖。

## 模型请求代码

模型服务由另一组代码处理。Rust 侧入口位于 `src-tauri/src/commands/llm.rs`，模型目录及提供者实现位于 `src-tauri/crates/media/src/llm/`，其中 `providers/` 包含路由和各提供者请求实现。前端请求适配代码位于 `src/core/services/providers/`。

这些文件共同构成 Fablr 历史版本的实现参考。请以现有类型、调用链和测试为准，不要把模板流水线描述为会自动协调多个在线 Agent。

## 语音合成代码

前端服务位于 `src/core/services/ai/voice-synthesis-service.ts`，Tauri 调用封装位于 `src/core/tauri/methods/tts.ts`，Rust 实现位于 `src-tauri/crates/media/src/ai_engine/tts_core.rs`。当前 Rust 实现通过外部 `edge-tts` 命令完成语音合成；需要时可使用 `FABLR_EDGE_TTS_PATH` 指定命令位置。它不提供旧版示例中描述的通用 `ITTSEngine` 插件接口或内置本地 TTS 引擎。

## 查看变更前后的实现

```bash
git log --oneline -- src/core/services/ai/script/drama-agents.ts
git log --oneline -- src-tauri/crates/media/src/llm
git log --oneline -- src-tauri/crates/media/src/ai_engine/tts_core.rs
```
