/**
 * ShortcutOverlay — 快捷键覆盖层
 *
 * 触发方式：
 *  - 按 ? 键
 *  - 点击布局栏中的快捷键按钮
 */
import React, { useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import styles from '././shortcut-overlay.module.less';

export interface ShortcutOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ShortcutItem {
  key: string;
  desc: string;
}

interface ShortcutCategory {
  category: string;
  items: ShortcutItem[];
}

const KEYBOARD_SHORTCUTS: ShortcutCategory[] = [
  {
    category: '视频播放器',
    items: [
      { key: 'Space', desc: '播放 / 暂停' },
      { key: 'K', desc: '播放 / 暂停' },
      { key: '← / →', desc: '后退 / 前进 5 秒' },
      { key: 'J / L', desc: '后退 / 前进 10 秒' },
      { key: 'M', desc: '静音 / 取消静音' },
      { key: 'F', desc: '切换全屏' },
      { key: '↑ / ↓', desc: '提高 / 降低音量' },
    ],
  },
];

function KbdBadge({ children }: { children: React.ReactNode }) {
  return (
    <kbd className={styles.kbdBadge}>
      {children}
    </kbd>
  );
}

export const ShortcutOverlay = React.memo<ShortcutOverlayProps>(
  ({ open, onOpenChange }) => {
    const handleKeyDown = useCallback(
      (e: KeyboardEvent) => {
        if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const target = e.target as HTMLElement;
          if (
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable
          ) {
            return;
          }
          e.preventDefault();
          onOpenChange(true);
        }
        if (e.key === 'Escape' && open) {
          onOpenChange(false);
        }
      },
      [open, onOpenChange]
    );

    useEffect(() => {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton
          className={`max-w-lg w-full p-0 overflow-hidden ${styles.overlay}`}
        >
          <DialogHeader className={`px-6 pt-5 pb-4 ${styles.header}`}>
            <DialogTitle className={styles.title}>
              键盘快捷键
            </DialogTitle>
            <DialogDescription className={styles.description}>
              仅在视频播放器已加载时生效。按 <kbd className={styles.inlineKbd}>?</kbd> 打开此清单
            </DialogDescription>
          </DialogHeader>

          <div className={styles.scrollArea}>
            {KEYBOARD_SHORTCUTS.map((group) => (
              <div key={group.category} className={styles.category}>
                <div className={styles.categoryTitle}>
                  {group.category}
                </div>
                <table className={styles.table}>
                  <tbody>
                    {group.items.map((item, i) => (
                      <tr
                        key={item.key}
                        className={`${styles.row} ${i % 2 === 0 ? styles.rowEven : styles.rowOdd}`}
                      >
                        <td className={`${styles.cell} ${styles.cellKey}`}>
                          <div className={styles.keyGroup}>
                            {item.key.split('/').map((part, j) => (
                              <React.Fragment key={j}>
                                {j > 0 && (
                                  <span className={styles.separator}>/</span>
                                )}
                                {part.trim().split('+').map((keyPart, k) => (
                                  <React.Fragment key={k}>
                                    {k > 0 && (
                                      <span className={styles.separator}>+</span>
                                    )}
                                    <KbdBadge>
                                      {keyPart.trim()}
                                    </KbdBadge>
                                  </React.Fragment>
                                ))}
                              </React.Fragment>
                            ))}
                          </div>
                        </td>
                        <td className={`${styles.cell} ${styles.cellDesc}`}>
                          {item.desc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    );
  }
);

ShortcutOverlay.displayName = 'ShortcutOverlay';
export default ShortcutOverlay;
