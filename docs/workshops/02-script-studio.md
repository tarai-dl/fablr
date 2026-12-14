> **历史资料** 本页说明 Fablr 仓库中剧本工坊页面的实际代码状态。当前项目请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# 剧本工坊（Fablr 源码记录）

`src/pages/script-studio/index.tsx` 使用本地确定性函数生成演示内容。生成过程不调用 AI 模型，也不会分析上传的视频、字幕或关键帧。

## 当前生成流程

页面将标题、所选类型和自定义文本传给 `multiAgentDramaPipeline.generateScreenplay`。该函数按预设规则创建角色、剧情节拍、开场 Hook 和分镜，并把自定义文本作为梗概返回。页面会显示该梗概，再将预设分镜整理成 Hook、主线、高潮和结尾卡片。

```mermaid
flowchart LR
    A[标题 类型 自定义文本] --> B[固定角色与剧情节拍]
    B --> C[按类型选择预设 Hook]
    C --> D[生成预设分镜文本]
    D --> E[整理成四类 ScriptBlock 卡片]
```

自定义文本只作为梗概内容传入并在页面显示，不会改变预设分镜或触发剧情分析。页面用约 800 毫秒延时显示生成状态。结尾卡片使用固定文案，人物和分镜也由代码预设。内容仅保存在当前页面状态中，刷新页面后不会保留。

## 卡片与时长估算

当前页面的 `ScriptBlock` 类型如下。生成卡片的 `linkedClipIds` 初始为空。

```typescript
export type ScriptBlockType = 'hook' | 'act' | 'climax' | 'ending';

export interface ScriptBlock {
  id: string;
  type: ScriptBlockType;
  title: string;
  content: string;
  durationEstimate: number;
  linkedClipIds: string[];
  collapsed: boolean;
  isExampleContent: boolean;
}
```

卡片时长是界面估算值：先移除非中英文字符和数字，再按每秒四个字符取整，最少显示一秒。它不是 TTS 测量结果。手动编辑卡片文本时，页面会重新计算此估算值。

## 尚未接入的操作

卡片上的 AI 润色和续写按钮目前只显示通知，没有改写卡片内容，也没有请求模型。页面中的模型路由 Agent 与该页面是独立实现，关系见[脚本生成架构记录](/architecture/03-multi-agent-system)。

若要恢复真实生成，需要把页面接入模型协调器，传入实际项目文本或分析结果，并将返回内容保存到项目。所有输出仍需人工校对。
