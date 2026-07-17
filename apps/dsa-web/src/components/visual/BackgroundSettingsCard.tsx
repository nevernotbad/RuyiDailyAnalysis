import type React from 'react';
import { useMemo, useRef, useState } from 'react';
import { Image, RotateCcw, Upload } from 'lucide-react';
import { Button } from '../common';
import {
  DEFAULT_VISUAL_BACKGROUND_SETTINGS,
  loadVisualBackgroundSettings,
  resetVisualBackgroundSettings,
  saveVisualBackgroundSettings,
  type VisualBackgroundFit,
  type VisualBackgroundMode,
  type VisualBackgroundPosition,
  type VisualBackgroundSettings,
} from '../../utils/visualBackground';
import { cn } from '../../utils/cn';

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const PREVIEW_MODES: Array<{ value: VisualBackgroundMode; label: string }> = [
  { value: 'default', label: '默认玄幻背景' },
  { value: 'custom', label: '自定义图片' },
  { value: 'none', label: '关闭背景' },
];
const FIT_OPTIONS: Array<{ value: VisualBackgroundFit; label: string }> = [
  { value: 'cover', label: '铺满' },
  { value: 'contain', label: '完整显示' },
  { value: 'fill', label: '拉伸填充' },
];
const POSITION_OPTIONS: Array<{ value: VisualBackgroundPosition; label: string }> = [
  { value: 'center', label: '居中' },
  { value: 'top', label: '顶部' },
  { value: 'bottom', label: '底部' },
];

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error ?? new Error('图片读取失败'));
    reader.readAsDataURL(file);
  });
}

function canvasToDataUrl(canvas: HTMLCanvasElement) {
  const webp = canvas.toDataURL('image/webp', 0.88);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.86);
}

async function normalizeUploadedImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('请选择图片文件');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('图片不能超过 8MB');
  }

  const dataUrl = await readImageAsDataUrl(file);
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return dataUrl;
  }

  const imageElement = document.createElement('img');
  imageElement.decoding = 'async';
  imageElement.src = dataUrl;
  await imageElement.decode();

  const maxSide = 1920;
  const scale = Math.min(1, maxSide / Math.max(imageElement.naturalWidth, imageElement.naturalHeight));
  const width = Math.max(1, Math.round(imageElement.naturalWidth * scale));
  const height = Math.max(1, Math.round(imageElement.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    return dataUrl;
  }
  context.drawImage(imageElement, 0, 0, width, height);
  return canvasToDataUrl(canvas);
}

export const BackgroundSettingsCard: React.FC = () => {
  const [settings, setSettings] = useState(loadVisualBackgroundSettings);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const updateSettings = (patch: Partial<VisualBackgroundSettings>) => {
    const nextSettings = { ...settings, ...patch };
    setSettings(nextSettings);
    saveVisualBackgroundSettings(nextSettings);
    setMessage('视觉背景已更新');
    setError('');
  };

  const previewStyle = useMemo<React.CSSProperties>(() => {
    const customImage = settings.mode === 'custom' && settings.customImageDataUrl
      ? settings.customImageDataUrl
      : '';
    return {
      backgroundImage: customImage ? `url("${customImage}")` : undefined,
      backgroundSize: settings.fit === 'fill' ? '100% 100%' : settings.fit,
      backgroundPosition: settings.position === 'top'
        ? 'center top'
        : settings.position === 'bottom'
          ? 'center bottom'
          : 'center center',
    };
  }, [settings]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const customImageDataUrl = await normalizeUploadedImage(file);
      updateSettings({ mode: 'custom', customImageDataUrl });
    } catch (uploadError: unknown) {
      setError(uploadError instanceof Error ? uploadError.message : '图片处理失败');
      setMessage('');
    }
  };

  const handleReset = () => {
    resetVisualBackgroundSettings();
    setSettings(DEFAULT_VISUAL_BACKGROUND_SETTINGS);
    setMessage('已恢复默认背景');
    setError('');
  };

  return (
    <section className="rounded-lg border settings-border bg-card/90 p-4 shadow-soft-card backdrop-blur-sm md:p-5">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Image className="h-4 w-4 text-cyan" aria-hidden="true" />
            <h2 className="text-base font-semibold tracking-tight text-foreground">视觉背景</h2>
          </div>
          <p className="mt-1 text-sm leading-6 text-muted-text">
            替换页面底层的浅色/深色背景，并用透明度、模糊和遮罩保证文字不被图片干扰。
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => void handleFileChange(event)}
          />
          <Button type="button" variant="settings-secondary" size="sm" onClick={() => inputRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            上传背景
          </Button>
          <Button type="button" variant="settings-secondary" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            恢复默认
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PREVIEW_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                className={cn(
                  'h-9 rounded-lg border px-3 text-sm font-medium transition-colors',
                  settings.mode === mode.value
                    ? 'settings-button-primary'
                    : 'settings-button-secondary'
                )}
                onClick={() => updateSettings({ mode: mode.value })}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">背景透明度 {Math.round(settings.opacity * 100)}%</span>
              <input
                type="range"
                min="0"
                max="75"
                value={Math.round(settings.opacity * 100)}
                className="w-full accent-cyan"
                onChange={(event) => updateSettings({ opacity: Number(event.target.value) / 100 })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">背景模糊 {settings.blur}px</span>
              <input
                type="range"
                min="0"
                max="20"
                value={settings.blur}
                className="w-full accent-cyan"
                onChange={(event) => updateSettings({ blur: Number(event.target.value) })}
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">可读遮罩 {Math.round(settings.dim * 100)}%</span>
              <input
                type="range"
                min="0"
                max="72"
                value={Math.round(settings.dim * 100)}
                className="w-full accent-cyan"
                onChange={(event) => updateSettings({ dim: Number(event.target.value) / 100 })}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">显示方式</span>
              <select
                value={settings.fit}
                className="h-10 w-full rounded-lg border settings-border bg-background/65 px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-cyan/20"
                onChange={(event) => updateSettings({ fit: event.target.value as VisualBackgroundFit })}
              >
                {FIT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">对齐位置</span>
              <select
                value={settings.position}
                className="h-10 w-full rounded-lg border settings-border bg-background/65 px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-cyan/20"
                onChange={(event) => updateSettings({ position: event.target.value as VisualBackgroundPosition })}
              >
                {POSITION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>

          {message ? <p className="text-xs font-medium text-cyan">{message}</p> : null}
          {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
        </div>

        <div className="overflow-hidden rounded-2xl border settings-border bg-background/40 shadow-inner">
          <div className="ruyi-background-preview h-44" style={previewStyle}>
            <div className="flex h-full items-end p-4">
              <div className="rounded-xl border border-white/30 bg-card/80 px-3 py-2 text-xs leading-5 text-foreground shadow-soft-card backdrop-blur-md">
                预览文字仍需清晰可读
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
