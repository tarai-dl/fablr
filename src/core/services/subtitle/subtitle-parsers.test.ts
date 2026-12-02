/**
 * Subtitle Parsers — 单元测试
 *
 * 覆盖：
 * - parseTimestamp 各种时间戳格式与非法输入
 * - srtToTrack / vttToTrack 正常解析、坏块跳过、元数据块忽略
 * - parseSubtitleContent 自动格式检测
 * - shiftTrack 时间平移与裁剪
 * - mergeTracks 排序合并
 * - 与 subtitle-formatters 的往返一致性（round-trip）
 */

import { describe, it, expect } from 'vitest';
import {
  parseTimestamp,
  srtToTrack,
  vttToTrack,
  parseSubtitleContent,
  shiftTrack,
  mergeTracks,
} from './subtitle-parsers';
import { trackToSRT, trackToVTT, type SubtitleTrack } from './subtitle-formatters';

// ── Fixtures ──────────────────────────────────────────────────────────────────

const SIMPLE_SRT = `1
00:00:00,000 --> 00:00:01,500
第一句

2
00:00:01,500 --> 00:00:03,000
第二句
`;

const SIMPLE_VTT = `WEBVTT

00:00.000 --> 00:01.500
第一句

00:01.500 --> 00:03.000
第二句
`;

// ── parseTimestamp ───────────────────────────────────────────────────────────

describe('parseTimestamp', () => {
  it('parses SRT comma format', () => {
    expect(parseTimestamp('00:00:01,500')).toBe(1.5);
  });

  it('parses VTT dot format', () => {
    expect(parseTimestamp('00:00:01.500')).toBe(1.5);
  });

  it('parses short MM:SS.mmm format', () => {
    expect(parseTimestamp('01:30.250')).toBe(90.25);
  });

  it('parses hours correctly', () => {
    expect(parseTimestamp('01:02:03,004')).toBe(3723.004);
  });

  it('pads short millis to the right', () => {
    expect(parseTimestamp('00:00:01.5')).toBe(1.5);
  });

  it('returns null for invalid input', () => {
    expect(parseTimestamp('not-a-time')).toBeNull();
    expect(parseTimestamp('')).toBeNull();
    expect(parseTimestamp('12:34')).toBeNull();
  });

  it('returns null for out-of-range minutes/seconds', () => {
    expect(parseTimestamp('00:61:00,000')).toBeNull();
    expect(parseTimestamp('00:00:60,000')).toBeNull();
  });
});

// ── srtToTrack ───────────────────────────────────────────────────────────────

describe('srtToTrack', () => {
  it('parses a simple two-entry file', () => {
    const { track, skipped } = srtToTrack(SIMPLE_SRT);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(2);
    expect(track.entries[0]).toMatchObject({ startTime: 0, endTime: 1.5, text: '第一句' });
    expect(track.entries[1]).toMatchObject({ startTime: 1.5, endTime: 3, text: '第二句' });
  });

  it('generates deterministic entry ids', () => {
    const { track } = srtToTrack(SIMPLE_SRT, 'myid');
    expect(track.entries[0].id).toBe('myid_e1');
    expect(track.entries[1].id).toBe('myid_e2');
  });

  it('joins multi-line cue text with newline', () => {
    const srt = `1
00:00:00,000 --> 00:00:02,000
第一行
第二行
`;
    const { track } = srtToTrack(srt);
    expect(track.entries[0].text).toBe('第一行\n第二行');
  });

  it('handles CRLF line endings', () => {
    const srt = '1\r\n00:00:00,000 --> 00:00:01,000\r\nhello\r\n';
    const { track, skipped } = srtToTrack(srt);
    expect(skipped).toBe(0);
    expect(track.entries[0].text).toBe('hello');
  });

  it('parses cues without sequence numbers', () => {
    const srt = `00:00:00,000 --> 00:00:01,000
无序号字幕
`;
    const { track, skipped } = srtToTrack(srt);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(1);
  });

  it('skips malformed blocks and counts them', () => {
    const srt = `${SIMPLE_SRT}
坏块没有时间轴

3
00:00:99,000 --> xx:xx:xx,xx
时间戳非法
`;
    const { track, skipped } = srtToTrack(srt);
    expect(track.entries).toHaveLength(2);
    expect(skipped).toBe(2);
  });

  it('skips cues where end <= start', () => {
    const srt = `1
00:00:02,000 --> 00:00:01,000
倒置
`;
    const { track, skipped } = srtToTrack(srt);
    expect(track.entries).toHaveLength(0);
    expect(skipped).toBe(1);
  });

  it('returns empty track for empty content', () => {
    const { track, skipped } = srtToTrack('');
    expect(track.entries).toHaveLength(0);
    expect(skipped).toBe(0);
  });
});

// ── vttToTrack ───────────────────────────────────────────────────────────────

describe('vttToTrack', () => {
  it('parses a simple two-entry file with short timestamps', () => {
    const { track, skipped } = vttToTrack(SIMPLE_VTT);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(2);
    expect(track.entries[0]).toMatchObject({ startTime: 0, endTime: 1.5, text: '第一句' });
  });

  it('ignores WEBVTT header and NOTE blocks without counting them as skipped', () => {
    const vtt = `WEBVTT - 注释测试

NOTE 这是制作备注
可以跨行

00:00.000 --> 00:01.000
正文
`;
    const { track, skipped } = vttToTrack(vtt);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(1);
    expect(track.entries[0].text).toBe('正文');
  });

  it('ignores STYLE and REGION blocks', () => {
    const vtt = `WEBVTT

STYLE
::cue { color: white }

REGION
id:foo

00:00.000 --> 00:01.000
正文
`;
    const { track, skipped } = vttToTrack(vtt);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(1);
  });

  it('handles cue identifier lines', () => {
    const vtt = `WEBVTT

cue-001
00:00.000 --> 00:01.000
带标识符
`;
    const { track } = vttToTrack(vtt);
    expect(track.entries[0].text).toBe('带标识符');
  });

  it('ignores trailing positioning settings on timing line', () => {
    const vtt = `WEBVTT

00:00.000 --> 00:01.000 align:center position:0%
定位字幕
`;
    const { track } = vttToTrack(vtt);
    expect(track.entries[0].endTime).toBe(1);
  });
});

// ── parseSubtitleContent 自动检测 ────────────────────────────────────────────

describe('parseSubtitleContent', () => {
  it('detects VTT by header', () => {
    const { track } = parseSubtitleContent(SIMPLE_VTT);
    expect(track.entries).toHaveLength(2);
  });

  it('falls back to SRT without header', () => {
    const { track } = parseSubtitleContent(SIMPLE_SRT);
    expect(track.entries).toHaveLength(2);
  });

  it('detects VTT with leading whitespace', () => {
    const { track } = parseSubtitleContent('\n\n  WEBVTT\n\n00:00.000 --> 00:01.000\nx\n');
    expect(track.entries).toHaveLength(1);
  });
});

// ── shiftTrack ───────────────────────────────────────────────────────────────

describe('shiftTrack', () => {
  const base: SubtitleTrack = {
    id: 't1',
    language: 'zh-CN',
    entries: [
      { id: 'e1', startTime: 0, endTime: 1, text: '一' },
      { id: 'e2', startTime: 2, endTime: 3, text: '二' },
    ],
  };

  it('shifts forward without mutating the original', () => {
    const shifted = shiftTrack(base, 1.5);
    expect(shifted.entries[0].startTime).toBe(1.5);
    expect(base.entries[0].startTime).toBe(0);
  });

  it('shifts backward and clamps partially visible entries to zero', () => {
    const shifted = shiftTrack(base, -0.5);
    expect(shifted.entries[0]).toMatchObject({ startTime: 0, endTime: 0.5 });
  });

  it('drops entries shifted entirely before zero', () => {
    const shifted = shiftTrack(base, -1.5);
    expect(shifted.entries).toHaveLength(1);
    expect(shifted.entries[0].text).toBe('二');
  });

  it('handles zero offset as identity', () => {
    const shifted = shiftTrack(base, 0);
    expect(shifted.entries).toHaveLength(2);
  });
});

// ── mergeTracks ──────────────────────────────────────────────────────────────

describe('mergeTracks', () => {
  it('merges and sorts entries by start time', () => {
    const a: SubtitleTrack = {
      id: 'a',
      language: 'zh-CN',
      entries: [
        { id: 'a1', startTime: 0, endTime: 1, text: '甲1' },
        { id: 'a2', startTime: 4, endTime: 5, text: '甲2' },
      ],
    };
    const b: SubtitleTrack = {
      id: 'b',
      language: 'en',
      entries: [
        { id: 'b1', startTime: 2, endTime: 3, text: '乙1' },
      ],
    };
    const merged = mergeTracks(a, b);
    expect(merged.entries.map((e) => e.text)).toEqual(['甲1', '乙1', '甲2']);
    expect(merged.id).toBe('a');
    expect(merged.language).toBe('zh-CN');
  });

  it('respects explicit id and language overrides', () => {
    const a: SubtitleTrack = { id: 'a', language: 'zh-CN', entries: [] };
    const b: SubtitleTrack = { id: 'b', language: 'en', entries: [] };
    const merged = mergeTracks(a, b, 'merged', 'multi');
    expect(merged.id).toBe('merged');
    expect(merged.language).toBe('multi');
  });
});

// ── 与 formatters 的往返一致性 ───────────────────────────────────────────────

describe('round-trip with subtitle-formatters', () => {
  const source: SubtitleTrack = {
    id: 'rt',
    language: 'zh-CN',
    entries: [
      { id: 'e1', startTime: 0, endTime: 1.5, text: '第一句' },
      { id: 'e2', startTime: 61.25, endTime: 63.75, text: '跨分钟' },
    ],
  };

  it('SRT export → import preserves times and text', () => {
    const srt = trackToSRT(source);
    const { track, skipped } = srtToTrack(srt);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(2);
    expect(track.entries[0]).toMatchObject({ startTime: 0, endTime: 1.5, text: '第一句' });
    expect(track.entries[1]).toMatchObject({ startTime: 61.25, endTime: 63.75, text: '跨分钟' });
  });

  it('VTT export → import preserves times and text', () => {
    const vtt = trackToVTT(source);
    const { track, skipped } = vttToTrack(vtt);
    expect(skipped).toBe(0);
    expect(track.entries).toHaveLength(2);
    expect(track.entries[1]).toMatchObject({ startTime: 61.25, endTime: 63.75 });
  });
});
