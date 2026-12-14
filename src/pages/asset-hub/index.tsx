/**
 * 剧工 (Fablr) — 素材列表演示页面
 * 演示界面：上传仅记录文件名，不读取媒体内容
 * 当前素材条目为组件内存示例，未接入媒体处理或素材传递
 */
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Search,
  UploadCloud,
  Sparkles,
  Scissors,
  Folder,
  FolderOpen,
  Plus,
  Video,
} from 'lucide-react';
import { withErrorBoundary } from '@/components/common/error-boundary';
import { loadProjectWithRetry } from '@/core/services/project/project-file-service';
import { notify } from '@/shared';
import styles from './asset-hub.module.less';

export interface MediaClipItem {
  id: string;
  title: string;
  duration: string;
  resolution: string;
  tags: string[];
  transcript: string;
  confidence: number;
  density: number;
  bgGradient: string;
}

export const AssetHubPage: React.FC = () => {
  const { projectId } = useParams<{ projectId?: string }>();
  const navigate = useNavigate();
  const [selectedFolder, setSelectedFolder] = useState('scenes');
  const [clips, setClips] = useState<MediaClipItem[]>([]);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [projectTitle, setProjectTitle] = useState<string>('');

  useEffect(() => {
    if (!projectId) return;
    void (async () => {
      try {
        const project = await loadProjectWithRetry(projectId);
        if (project) {
          setProjectTitle(project.name || '');
          const p = project as unknown as Record<string, unknown>;
          const videoPath = (p.videoPath as string) || ((p.videos as Array<{ path?: string }>)?.[0]?.path);
          if (videoPath || (p.videos as unknown[])?.length || project.name) {
            const initialClips: MediaClipItem[] = [
              {
                id: `clip_${projectId}_1`,
                title: `${project.name || '导入素材'} · 示例素材 1`,
                duration: '01:30',
                resolution: '4K/60fps',
                tags: ['示例素材', '演示数据'],
                transcript: '演示文本：未连接媒体分析或剧本生成服务。',
                confidence: 99,
                density: 92,
                bgGradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
              },
              {
                id: `clip_${projectId}_2`,
                title: `${project.name || '导入素材'} · 示例素材 2`,
                duration: '00:45',
                resolution: '4K/60fps',
                tags: ['示例标签'],
                transcript: '“演示文本：此内容不是视频转写。”',
                confidence: 96,
                density: 88,
                bgGradient: 'linear-gradient(135deg, #2e1065 0%, #581c87 100%)',
              },
            ];
            setClips(initialClips);
            setActiveClipId(initialClips[0].id);
          }
        }
      } catch {
        // ignore
      }
    })();
  }, [projectId]);

  const activeClip = clips.find(c => c.id === activeClipId) || clips[0] || null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newClips: MediaClipItem[] = Array.from(files).map((file, idx) => ({
      id: `clip_${Date.now()}_${idx}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      duration: '00:30',
      resolution: '4K/60fps',
      tags: ['示例素材', '演示数据'],
      transcript: '（演示文本：此文件尚未转写。）',
      confidence: 98,
      density: 85,
      bgGradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
    }));

    setClips(prev => [...newClips, ...prev]);
    setActiveClipId(newClips[0].id);
    notify.info('演示模式：文件名已加入当前页面列表，视频内容未读取、分析或保存。');
  };

  const handleAddToTimeline = () => {
    if (!activeClip) return;
    notify.info('时间轴联动尚未接入，没有添加素材。');
  };

  const handleSendToScriptStudio = () => {
    if (!activeClip) return;
    notify.info('将打开剧本工坊。当前素材不会随页面跳转传递。');
    navigate(projectId ? `/script-studio/${projectId}` : '/script-studio');
  };

  const filteredClips = clips.filter(c =>
    !searchQuery || c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.transcript.includes(searchQuery) ||
    c.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className={styles.container}>
      {/* ── 顶部流程流转与快捷操作条 ── */}
      <div className="flex items-center justify-between bg-[#111220] border border-white/8 rounded-xl px-4 py-2.5 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-white">
            {projectTitle ? `剧工 Fablr · ${projectTitle}` : '剧工 Fablr · 素材列表演示'}
          </span>
          <span className="text-[10px] text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded-full font-semibold">
            演示列表｜未接入媒体分析
          </span>
        </div>

        {/* 页面导航步骤条 */}
        <div className="flex items-center gap-1 bg-[#18192a] p-1 rounded-lg border border-white/5">
          <button className="px-2.5 py-1 text-xs font-semibold text-purple-300 bg-purple-950/60 rounded border border-purple-800/40">
            1. 素材演示 (当前)
          </button>
          <button
            className="px-2.5 py-1 text-xs text-text-tertiary hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
            onClick={() => navigate(projectId ? `/script-studio/${projectId}` : '/script-studio')}
          >
            2. 剧本研磨
          </button>
          <button
            className="px-2.5 py-1 text-xs text-text-tertiary hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
            onClick={() => navigate(projectId ? `/workspace/${projectId}` : '/workspace')}
          >
            3. 剪辑合成
          </button>
          <button
            className="px-2.5 py-1 text-xs text-text-tertiary hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
            onClick={() => navigate(projectId ? `/export-hub/${projectId}` : '/export-hub')}
          >
            4. 消重发布
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="text-xs bg-white/5 hover:bg-white/10 text-text-secondary hover:text-white font-semibold px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
            onClick={() => navigate(projectId ? `/script-studio/${projectId}` : '/script-studio')}
          >
            <Sparkles size={13} className="text-purple-400" />
            <span>打开剧本示例</span>
          </button>
          <button
            className="text-xs bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
            onClick={() => navigate(projectId ? `/workspace/${projectId}` : '/workspace')}
          >
            <Scissors size={13} />
            <span>打开剪辑工作区 →</span>
          </button>
        </div>
      </div>

      {/* ── 检索与台词情感标签过滤条 ── */}
      <div className="flex items-center justify-between bg-[#111220]/80 border border-white/6 rounded-xl px-4 py-2 flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-[#18192a] border border-white/8 rounded-lg px-3 py-1.5 flex-1 max-w-md focus-within:border-purple-600 transition-colors">
          <Search size={14} className="text-text-tertiary flex-shrink-0" />
          <input
            type="text"
            className="bg-transparent border-0 text-xs text-white placeholder-white/25 outline-none w-full"
            placeholder="搜索素材标题、台词关键词（如：真相/拔枪）..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="text-xs text-text-tertiary hover:text-white px-1 cursor-pointer"
              onClick={() => setSearchQuery('')}
            >
              ×
            </button>
          )}
        </div>

        {/* 情感与高光标签滤镜 */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-text-tertiary mr-1">高光情绪:</span>
          {['全部', '打斗 🥊', '悬疑 🔍', '反转 🔄', '高潮 💥'].map(tag => (
            <button
              key={tag}
              className={`text-xs px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                (tag === '全部' && !searchQuery) || searchQuery === tag.split(' ')[0]
                  ? 'bg-purple-950/80 text-purple-300 border-purple-700/60 font-semibold shadow-sm'
                  : 'bg-[#18192a] text-text-tertiary border-white/5 hover:text-white hover:border-white/15'
              }`}
              onClick={() => setSearchQuery(tag === '全部' ? '' : tag.split(' ')[0])}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* ── 三栏核心工作台 ── */}
      <div className={styles.threeColumnLayout}>
        {/* ── 1. 左栏：项目文件目录树 + 批量上传 ── */}
        <aside className={styles.leftSidebar}>
          <div className={styles.panelTitle}>
            {projectTitle ? `素材目录 · ${projectTitle}` : '素材目录'}
          </div>

          <div className={styles.folderTree}>
            <div
              className={`${styles.folderItem} ${selectedFolder === 'scenes' ? styles.activeFolder : ''}`}
              onClick={() => setSelectedFolder('scenes')}
            >
              {selectedFolder === 'scenes' ? (
                <FolderOpen size={14} className="text-purple-400" />
              ) : (
                <Folder size={14} className="text-text-tertiary" />
              )}
              <span>素材示例 ({clips.length})</span>
            </div>

            <div
              className={`${styles.folderItem} ${selectedFolder === 'roles' ? styles.activeFolder : ''}`}
              onClick={() => setSelectedFolder('roles')}
            >
              <Folder size={14} className="text-text-tertiary" />
              <span>角色特写 (0)</span>
            </div>

            <div
              className={`${styles.folderItem} ${selectedFolder === 'broll' ? styles.activeFolder : ''}`}
              onClick={() => setSelectedFolder('broll')}
            >
              <Folder size={14} className="text-text-tertiary" />
              <span>空镜素材 (0)</span>
            </div>

            <div
              className={`${styles.folderItem} ${selectedFolder === 'audio' ? styles.activeFolder : ''}`}
              onClick={() => setSelectedFolder('audio')}
            >
              <Folder size={14} className="text-text-tertiary" />
              <span>字幕示例 (0)</span>
            </div>
          </div>

          {/* 批量上传拖拽区 */}
          <label className={styles.uploadDropzone}>
            <input
              type="file"
              multiple
              accept="video/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <div className={styles.uploadTitle}>批量导入</div>
            <div className={styles.dropContent}>
              <UploadCloud size={24} className="text-purple-400 mb-1" />
              <div className="text-xs font-semibold text-white">点击导入素材</div>
              <div className="text-[10px] text-text-tertiary">选择视频文件并添加演示条目</div>
            </div>
          </label>
        </aside>

        {/* ── 2. 中栏：视频素材流网格 ── */}
        <main className={styles.centerGridArea}>
          <div className={styles.gridHeaderRow}>
            <div className="flex items-center gap-2">
              <span className={styles.gridHeaderTitle}>视频素材演示列表</span>
              <span className={styles.clipCountTag}>共 {filteredClips.length} 条示例素材</span>
            </div>
            <label className="text-xs text-purple-400 hover:text-purple-300 cursor-pointer flex items-center gap-1">
              <Plus size={12} />
              <span>添加视频演示项</span>
              <input
                type="file"
                multiple
                accept="video/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {filteredClips.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-[#111220] rounded-xl border border-white/5 text-center min-h-[360px]">
              <div className="w-12 h-12 rounded-xl bg-purple-950/40 border border-purple-800/40 flex items-center justify-center text-purple-400 mb-3">
                <Video size={24} />
              </div>
              <div className="text-sm font-semibold text-white mb-1">暂无示例素材</div>
              <div className="text-xs text-text-tertiary max-w-sm mb-4">
                选择文件只会在本页面添加示例条目。当前未接入视频分析、切片提取或字幕转写。
              </div>
              <label className={styles.pipelinePrimaryBtn}>
                <UploadCloud size={14} />
                <span>添加演示条目</span>
                <input
                  type="file"
                  multiple
                  accept="video/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          ) : (
            <div className={styles.clipsGrid}>
              {filteredClips.map(clip => {
                const isActive = clip.id === (activeClip?.id || '');
                return (
                  <div
                    key={clip.id}
                    className={`${styles.clipCard} ${isActive ? styles.activeCard : ''}`}
                    onClick={() => setActiveClipId(clip.id)}
                  >
                    <div
                      className={styles.aspectRatioThumb}
                      style={{ background: clip.bgGradient }}
                    >
                      <span className={styles.resolutionBadge}>示例 · {clip.resolution}</span>
                      <span className={styles.durationBadge}>{clip.duration}</span>
                      <div className={styles.hoverPlayMask}>
                        <span className="text-xs text-white">预览未接入</span>
                      </div>
                    </div>

                    <div className={styles.cardInfo}>
                      <div className={styles.cardTitle}>{clip.title}</div>
                      <div className={styles.tagRow}>
                        {clip.tags.map((t, idx) => (
                          <span key={idx} className={styles.tagPill}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* ── 3. 右栏：切片属性检查官 + 语音转写 + 工坊流转 ── */}
        <aside className={styles.rightInspector}>
          {activeClip ? (
            <>
              <div className={styles.inspectorHeader}>
                <span>示例属性与字幕文本</span>
                <span className={styles.activeTag}>已选中</span>
              </div>

              {/* 实时监视视口 */}
              <div className={styles.monitorViewBox}>
                <div
                  className={styles.monitorScreen}
                  style={{ background: activeClip.bgGradient }}
                >
                  <span className="rounded-md bg-black/50 px-2 py-1 text-xs text-white">视频预览未接入</span>
                </div>
              </div>

              {/* 核心指标 */}
              <div className={styles.metricsGroup}>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>示例置信度</span>
                  <span className={styles.metricValue}>{activeClip.confidence}%</span>
                </div>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>示例密度</span>
                  <span className={styles.metricValue}>{activeClip.density} pts</span>
                </div>
              </div>

              {/* ASR 语音转写 */}
              <div className={styles.asrSection}>
                <div className={styles.asrHeader}>
                  <span>示例字幕文本</span>
                  <span className="text-[10px] text-purple-400">演示内容</span>
                </div>
                <div className={styles.asrBubble}>
                  {activeClip.transcript}
                </div>
              </div>

              {/* 底部业务流转按钮组 */}
              <div className={styles.inspectorActions}>
                <button className={styles.addToTimelineBtn} onClick={handleAddToTimeline}>
                  <Scissors size={13} /> 时间轴联动（未接入）
                </button>
                <button className={styles.sendToScriptBtn} onClick={handleSendToScriptStudio}>
                  <Sparkles size={13} /> 打开剧本工坊（不传素材）
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center text-text-tertiary">
              <Sparkles size={24} className="mb-2 opacity-40 text-purple-400" />
              <div className="text-xs font-semibold text-white mb-1">未选中素材切片</div>
              <div className="text-[10px] text-text-tertiary">导入素材并在中栏点击任意切片查看属性</div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default withErrorBoundary(AssetHubPage, { name: 'AssetHubPage' });
