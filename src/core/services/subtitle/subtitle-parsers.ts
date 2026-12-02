/**
 * 字幕格式解析工具
 * 单一职责：SRT / VTT 字幕文件解析为 SubtitleTrack，与 subtitle-formatters 的导出能力形成往返闭环
 *
 * 设计说明：
 * - 纯函数集合，无副作用，与 subtitle-formatters.ts 保持同一架构约定
 * - 宽容解析：跳过格式错误的 cue 块而不整体失败（现实字幕文件常见脏数据）
 * - 纯 VTT 时间戳（点号毫秒）与 SRT 时间戳（逗号毫秒）均兼容，两者可混用
 * - 时间偏移 (shiftTrack) 用于导入外部字幕后与本地素材对齐
 */

import type { SubtitleEntry } from '@/types';
import type { SubtitleTrack } from './subtitle-formatters';

/** 解析结果：track + 被跳过的坏块数量，便于 UI 提示"已跳过 N 条格式错误的字幕" */
export interface ParseResult {
  track: SubtitleTrack;
  skipped: number;
}

/**
 * 解析 SRT/VTT 时间戳为秒数
 * 支持：`HH:MM:SS,mmm`（SRT）、`HH:MM:SS.mmm`（VTT）、`MM:SS.mmm`（VTT 短格式）
 * 非法输入返回 null，由调用方决定跳过
 */
export function parseTimestamp(raw: string): number | null {
  const text = raw.trim();
  const match = text.match(/^(?:(\d{1,3}):)?(\d{1,2}):(\d{1,2})[,.](\d{1,3})$/);
  if (!match) return null;
  const [, hoursPart, minutesPart, secondsPart, millisPart] = match;
  const hours = hoursPart ? parseInt(hoursPart, 10) : 0;
  const minutes = parseInt(minutesPart, 10);
  const seconds = parseInt(secondsPart, 10);
  // 毫秒允许 1-3 位，右补零到 3 位（".5" = 500ms 与 ffmpeg/webvtt 行为一致）
  const millis = parseInt(millisPart.padEnd(3, '0'), 10);
  if (minutes >= 60 || seconds >= 60) return null;
  return hours * 3600 + minutes * 60 + seconds + millis / 1000;
}

/** 将秒数格式化为 VTT 时间戳（小时可选省略，WebVTT 规范允许） */
function splitCueBlocks(content: string): string[] {
  return content
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);
}

interface ParsedCue {
  startTime: number;
  endTime: number;
  text: string;
}

/** 解析单个 cue 块（不含序号行/标识行的处理），失败返回 null */
function parseCueBlock(block: string): ParsedCue | null {
  const lines = block.split('\n').map((line) => line.trimEnd());
  // 找到时间轴行（包含 -->），允许它前面有 SRT 序号行或 VTT cue 标识符行
  const timingIndex = lines.findIndex((line) => line.includes('-->'));
  if (timingIndex < 0) return null;
  const timingLine = lines[timingIndex];
  const [startRaw, rest] = timingLine.split(/\s*-->\s*/, 2);
  if (!rest) return null;
  // VTT 时间轴行尾部可能携带位置/对齐设置（如 "align:center position:0%"），只取第一个 token
  const endRaw = rest.trim().split(/\s+/, 1)[0];
  const startTime = parseTimestamp(startRaw);
  const endTime = parseTimestamp(endRaw);
  if (startTime === null || endTime === null) return null;
  if (endTime <= startTime) return null;
  const text = lines
    .slice(timingIndex + 1)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');
  if (!text) return null;
  return { startTime, endTime, text };
}

function cuesToTrack(cues: ParsedCue[], id: string, language: string): SubtitleTrack {
  const entries: SubtitleEntry[] = cues.map((cue, index) => ({
    id: `${id}_e${index + 1}`,
    startTime: cue.startTime,
    endTime: cue.endTime,
    text: cue.text,
  }));
  return { id, language, entries };
}

function toResult(cues: ParsedCue[], skipped: number, id: string, language: string): ParseResult {
  return { track: cuesToTrack(cues, id, language), skipped };
}

/**
 * 解析 SRT (SubRip) 内容为字幕轨道
 * 块结构：序号行 + 时间轴行 + 1..n 行文本；序号行缺失时也能解析（宽容模式）
 */
export function srtToTrack(content: string, id = 'imported', language = 'zh-CN'): ParseResult {
  const blocks = splitCueBlocks(content);
  const cues: ParsedCue[] = [];
  let skipped = 0;
  for (const block of blocks) {
    const cue = parseCueBlock(block);
    if (cue) {
      cues.push(cue);
    } else {
      skipped += 1;
    }
  }
  return toResult(cues, skipped, id, language);
}

/**
 * 解析 VTT (WebVTT) 内容为字幕轨道
 * 跳过 WEBVTT 头块、NOTE 注释块、STYLE/REGION 定义块；兼容 cue 标识符行
 */
export function vttToTrack(content: string, id = 'imported', language = 'zh-CN'): ParseResult {
  const blocks = splitCueBlocks(content);
  const cues: ParsedCue[] = [];
  let skipped = 0;
  for (const block of blocks) {
    const firstLine = block.split('\n', 1)[0].trim();
    // 头部与元数据块不是字幕 cue，静默跳过且不计入 skipped（它们不是"坏数据"）
    if (
      firstLine.startsWith('WEBVTT') ||
      firstLine.startsWith('NOTE') ||
      firstLine === 'STYLE' ||
      firstLine.startsWith('STYLE') ||
      firstLine === 'REGION' ||
      firstLine.startsWith('REGION')
    ) {
      continue;
    }
    const cue = parseCueBlock(block);
    if (cue) {
      cues.push(cue);
    } else {
      skipped += 1;
    }
  }
  return toResult(cues, skipped, id, language);
}

/**
 * 自动检测格式并解析：含 WEBVTT 头按 VTT 解析，否则按 SRT 解析
 * 两者时间戳语法在本实现中互通，主要差异在头部与元数据块处理
 */
export function parseSubtitleContent(content: string, id = 'imported', language = 'zh-CN'): ParseResult {
  const head = content.trimStart().slice(0, 32);
  if (head.startsWith('WEBVTT')) {
    return vttToTrack(content, id, language);
  }
  return srtToTrack(content, id, language);
}

/**
 * 整体平移字幕轨道时间轴（秒），用于对齐外部字幕与本地素材
 * 平移后 endTime <= 0 的字幕整条丢弃；startTime < 0 的截断到 0（保留可见部分）
 * 原 track 不被修改（不可变更新）
 */
export function shiftTrack(track: SubtitleTrack, offsetSeconds: number): SubtitleTrack {
  const entries = track.entries
    .map((entry) => ({
      ...entry,
      startTime: entry.startTime + offsetSeconds,
      endTime: entry.endTime + offsetSeconds,
    }))
    .filter((entry) => entry.endTime > 0)
    .map((entry) => (entry.startTime < 0 ? { ...entry, startTime: 0 } : entry));
  return { ...track, entries };
}

/**
 * 合并两条轨道为一条按时间排序的轨道（同时间重叠保留两者，不去做重）
 * 用于双语字幕合并或分段导入后的拼接
 */
export function mergeTracks(a: SubtitleTrack, b: SubtitleTrack, id?: string, language?: string): SubtitleTrack {
  const entries = [...a.entries, ...b.entries].sort((x, y) => x.startTime - y.startTime || x.endTime - y.endTime);
  return {
    id: id ?? a.id,
    language: language ?? a.language,
    entries,
  };
}
