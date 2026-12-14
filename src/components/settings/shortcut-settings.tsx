/**
 * ShortcutSettings — shortcuts currently wired to the video player
 */
import { memo } from 'react';

interface Shortcut {
  action: string;
  keys: string;
}

const SHORTCUTS: Shortcut[] = [
  { action: 'Play / Pause', keys: 'Space, K' },
  { action: 'Seek backward / forward 5 seconds', keys: '← / →' },
  { action: 'Seek backward / forward 10 seconds', keys: 'J / L' },
  { action: 'Mute / Unmute', keys: 'M' },
  { action: 'Toggle Fullscreen', keys: 'F' },
  { action: 'Raise / Lower Volume', keys: '↑ / ↓' },
];

export const ShortcutSettings = memo(() => {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
        Video Player Shortcuts
      </h3>
      <p className="text-xs text-text-secondary">
        Available while a video player is loaded. Shortcuts are ignored in text fields.
      </p>

      <div className="border border-border-subtle rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border-subtle bg-bg-tertiary">
              <th className="text-left px-4 py-2 text-[11px] font-medium text-text-secondary w-1/2">Action</th>
              <th className="text-left px-4 py-2 text-[11px] font-medium text-text-secondary">Shortcut</th>
            </tr>
          </thead>
          <tbody>
            {SHORTCUTS.map((shortcut, i) => (
              <tr
                key={shortcut.action}
                className={`border-b border-border-subtle last:border-0 ${i % 2 === 0 ? 'bg-bg-secondary' : 'bg-bg-tertiary/50'}`}
              >
                <td className="px-4 py-2 text-xs text-text-primary">{shortcut.action}</td>
                <td className="px-4 py-2 text-xs text-text-primary font-mono">
                  {shortcut.keys}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

ShortcutSettings.displayName = 'ShortcutSettings';
