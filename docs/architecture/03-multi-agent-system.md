> **历史资料** 本页记录 Fablr 仓库中两套脚本生成实现的代码关系。当前项目请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# 脚本生成流程（Fablr 源码记录）

此代码快照保留了两条独立路径。ScriptStudioPage 接入本地确定性演示流程，模型协调器单独存在于另一套服务与 Store 中。页面生成结果来自演示流程，真实模型请求由协调器通过模型路由器发送。

## 剧本工坊页面使用的流程

`src/pages/script-studio/index.tsx` 调用 `src/core/services/ai/script/drama-agents.ts` 中的 `multiAgentDramaPipeline.generateScreenplay`。这条路径同步调用本地函数，按预设内容生成角色、剧情节拍、Hook 和分镜。页面中的延时只用于展示生成状态，不会请求模型。

```mermaid
flowchart LR
    A[固定输入参数] --> B[预设角色与剧情节拍]
    B --> C[预设 Hook 与旁白]
    C --> D[按文本长度估算时长并对齐]
    D --> E[DramaScreenplay 示例数据]
```

页面随后把分镜整理成四类 `ScriptBlock` 卡片。卡片时长根据文本长度估算。当前页面的 AI 润色和续写操作只显示提示消息，没有调用模型。

## 另一个模型路由流程

仓库还包含 `src/core/services/ai/agents/drama-workflow-coordinator.ts`。`DramaWorkflowCoordinator` 顺序调用四个组件：

1. `DramaDeconstructAgent` 提取梗概、角色和剧情节拍。
2. `HookCraftAgent` 生成开场 Hook。
3. `CommentaryWriterAgent` 生成分镜解说草稿。
4. `StoryboardAlignerAgent` 对齐分镜时间轴并组装 `DramaScreenplayIR`。

前三个组件通过 `HybridModelRouter` 发送文本请求。第四个组件在本地整理输出、估算时长并校验数据结构。协调器会报告阶段和百分比进度，进度事件不代表模型逐字流式输出。

此协调器接入 `src/stores/screenplay-store.ts`，但当前 `ScriptStudioPage` 没有使用该 Store。查看或修改这两条实现时，应分别核对相应源码。

## 数据与时长

模型路由流程的输出类型是 `DramaScreenplayIR`，包含项目标题、梗概、人物、剧情节拍、Hook 和场景分镜。时长由文本长度和时间轴逻辑估算，不能当作实际配音时长。模型输出可能因配置和服务不同而变化，生成内容需要人工核对。
