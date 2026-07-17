import type React from 'react';
import { Paintbrush, RotateCcw, Type } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '../common';
import { cn } from '../../utils/cn';
import {
  DEFAULT_VISUAL_APPEARANCE_SETTINGS,
  VISUAL_ACCENT_PRESETS,
  VISUAL_FONT_PRESETS,
  loadVisualAppearanceSettings,
  resetVisualAppearanceSettings,
  saveVisualAppearanceSettings,
  type VisualAccentPreset,
  type VisualAppearanceSettings,
  type VisualFontPreset,
} from '../../utils/visualAppearance';

const ACCENT_OPTIONS = Object.entries(VISUAL_ACCENT_PRESETS) as Array<[
  VisualAccentPreset,
  typeof VISUAL_ACCENT_PRESETS[VisualAccentPreset],
]>;
const FONT_OPTIONS = Object.entries(VISUAL_FONT_PRESETS) as Array<[
  VisualFontPreset,
  typeof VISUAL_FONT_PRESETS[VisualFontPreset],
]>;

export const AppearanceSettingsCard: React.FC = () => {
  const [settings, setSettings] = useState(loadVisualAppearanceSettings);
  const [message, setMessage] = useState('');

  const updateSettings = (patch: Partial<VisualAppearanceSettings>) => {
    const nextSettings = { ...settings, ...patch };
    setSettings(nextSettings);
    saveVisualAppearanceSettings(nextSettings);
    setMessage('界面质感已更新');
  };

  const previewStyle = useMemo<React.CSSProperties>(() => ({
    fontFamily: VISUAL_FONT_PRESETS[settings.font].cssValue,
    fontSize: `${settings.fontScale}rem`,
  }), [settings.font, settings.fontScale]);

  const handleReset = () => {
    resetVisualAppearanceSettings();
    setSettings(DEFAULT_VISUAL_APPEARANCE_SETTINGS);
    setMessage('已恢复默认界面质感');
  };

  return (
    <section className="rounded-lg border settings-border bg-card/90 p-4 shadow-soft-card backdrop-blur-sm md:p-5">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Paintbrush className="h-4 w-4 text-cyan" aria-hidden="true" />
            <h2 className="text-base font-semibold tracking-tight text-foreground">界面质感</h2>
          </div>
          <p className="mt-1 text-sm leading-6 text-muted-text">
            调整强调色、字体、字号和卡片色彩强度，让原有工具界面更有自己的味道。
          </p>
        </div>
        <Button type="button" variant="settings-secondary" size="sm" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          恢复默认
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">强调色</p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
              {ACCENT_OPTIONS.map(([value, option]) => (
                <button
                  key={value}
                  type="button"
                  className={cn(
                    'flex min-h-16 flex-col justify-between rounded-xl border p-3 text-left text-sm transition-all',
                    settings.accent === value
                      ? 'border-[hsl(var(--primary)/0.72)] bg-[hsl(var(--primary)/0.12)] shadow-[0_12px_30px_hsl(var(--primary)/0.14)]'
                      : 'settings-button-secondary'
                  )}
                  onClick={() => updateSettings({ accent: value })}
                >
                  <span className="font-semibold text-foreground">{option.label}</span>
                  <span className="mt-2 flex gap-1.5">
                    <span className="h-4 w-8 rounded-full" style={{ backgroundColor: `hsl(${option.primary})` }} />
                    <span className="h-4 w-8 rounded-full" style={{ backgroundColor: `hsl(${option.secondary})` }} />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">字体风格</p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {FONT_OPTIONS.map(([value, option]) => (
                <button
                  key={value}
                  type="button"
                  className={cn(
                    'rounded-xl border px-3 py-3 text-left text-sm transition-all',
                    settings.font === value ? 'settings-button-primary' : 'settings-button-secondary'
                  )}
                  style={{ fontFamily: option.cssValue }}
                  onClick={() => updateSettings({ font: value })}
                >
                  <Type className="mb-2 h-4 w-4" aria-hidden="true" />
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">界面字号 {Math.round(settings.fontScale * 100)}%</span>
              <input
                type="range"
                min="90"
                max="112"
                value={Math.round(settings.fontScale * 100)}
                className="w-full accent-cyan"
                onChange={(event) => updateSettings({ fontScale: Number(event.target.value) / 100 })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">框框色彩 {Math.round(settings.surfaceTint * 100)}%</span>
              <input
                type="range"
                min="0"
                max="22"
                value={Math.round(settings.surfaceTint * 100)}
                className="w-full accent-cyan"
                onChange={(event) => updateSettings({ surfaceTint: Number(event.target.value) / 100 })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">玻璃模糊 {settings.glassBlur}px</span>
              <input
                type="range"
                min="0"
                max="22"
                value={settings.glassBlur}
                className="w-full accent-cyan"
                onChange={(event) => updateSettings({ glassBlur: Number(event.target.value) })}
              />
            </label>
          </div>

          {message ? <p className="text-xs font-medium text-cyan">{message}</p> : null}
        </div>

        <div className="rounded-2xl border settings-border bg-card/80 p-4 shadow-soft-card backdrop-blur-sm">
          <div className="space-y-3" style={previewStyle}>
            <p className="text-xs font-semibold uppercase text-muted-text">Preview</p>
            <h3 className="text-lg font-semibold text-foreground">如意金股视觉面板</h3>
            <p className="text-sm leading-6 text-muted-text">
              框框可以有颜色，文字可以更大或更克制，但阅读优先。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[hsl(var(--primary)/0.38)] bg-[hsl(var(--primary)/0.12)] p-3">
                <p className="text-xs text-muted-text">趋势</p>
                <p className="font-semibold text-[hsl(var(--primary))]">偏强</p>
              </div>
              <div className="rounded-xl border border-[hsl(var(--color-purple)/0.38)] bg-[hsl(var(--color-purple)/0.12)] p-3">
                <p className="text-xs text-muted-text">风险</p>
                <p className="font-semibold text-[hsl(var(--color-purple))]">中性</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
