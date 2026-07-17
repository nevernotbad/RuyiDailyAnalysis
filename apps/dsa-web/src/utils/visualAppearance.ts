export type VisualAccentPreset = 'jade-gold' | 'cyan' | 'violet-gold' | 'ember' | 'star-blue';
export type VisualFontPreset = 'system' | 'rounded' | 'serif' | 'mono';

export type VisualAppearanceSettings = {
  accent: VisualAccentPreset;
  font: VisualFontPreset;
  fontScale: number;
  surfaceTint: number;
  glassBlur: number;
};

export const VISUAL_APPEARANCE_STORAGE_KEY = 'ruyi.visualAppearance.v1';
export const VISUAL_APPEARANCE_CHANGED_EVENT = 'ruyi-visual-appearance-changed';

export const DEFAULT_VISUAL_APPEARANCE_SETTINGS: VisualAppearanceSettings = {
  accent: 'jade-gold',
  font: 'system',
  fontScale: 1,
  surfaceTint: 0.08,
  glassBlur: 10,
};

export const VISUAL_ACCENT_PRESETS: Record<VisualAccentPreset, {
  label: string;
  primary: string;
  ring: string;
  secondary: string;
}> = {
  'jade-gold': {
    label: '青金如意',
    primary: '174 80% 47%',
    ring: '174 80% 47%',
    secondary: '43 92% 58%',
  },
  cyan: {
    label: '冷萃青蓝',
    primary: '190 86% 48%',
    ring: '190 86% 48%',
    secondary: '214 92% 62%',
  },
  'violet-gold': {
    label: '紫金星盘',
    primary: '266 84% 65%',
    ring: '266 84% 65%',
    secondary: '43 92% 60%',
  },
  ember: {
    label: '赤金行情',
    primary: '16 88% 56%',
    ring: '16 88% 56%',
    secondary: '43 95% 55%',
  },
  'star-blue': {
    label: '星河蓝',
    primary: '220 92% 62%',
    ring: '220 92% 62%',
    secondary: '178 72% 52%',
  },
};

export const VISUAL_FONT_PRESETS: Record<VisualFontPreset, {
  label: string;
  cssValue: string;
}> = {
  system: {
    label: '系统清晰',
    cssValue: '"Inter", "SF Pro Display", "Segoe UI", system-ui, -apple-system, sans-serif',
  },
  rounded: {
    label: '圆润现代',
    cssValue: '"Nunito Sans", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
  },
  serif: {
    label: '报告宋黑',
    cssValue: '"Noto Serif SC", "Source Han Serif SC", "SimSun", "Inter", serif',
  },
  mono: {
    label: '量化等宽',
    cssValue: '"JetBrains Mono", "Cascadia Mono", "SFMono-Regular", Consolas, monospace',
  },
};

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  const numberValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numberValue)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, numberValue));
}

function normalizeAccent(value: unknown): VisualAccentPreset {
  return typeof value === 'string' && value in VISUAL_ACCENT_PRESETS
    ? value as VisualAccentPreset
    : DEFAULT_VISUAL_APPEARANCE_SETTINGS.accent;
}

function normalizeFont(value: unknown): VisualFontPreset {
  return typeof value === 'string' && value in VISUAL_FONT_PRESETS
    ? value as VisualFontPreset
    : DEFAULT_VISUAL_APPEARANCE_SETTINGS.font;
}

export function normalizeVisualAppearanceSettings(value: unknown): VisualAppearanceSettings {
  if (!value || typeof value !== 'object') {
    return DEFAULT_VISUAL_APPEARANCE_SETTINGS;
  }

  const record = value as Record<string, unknown>;
  return {
    accent: normalizeAccent(record.accent),
    font: normalizeFont(record.font),
    fontScale: clampNumber(record.fontScale, 0.9, 1.12, DEFAULT_VISUAL_APPEARANCE_SETTINGS.fontScale),
    surfaceTint: clampNumber(record.surfaceTint, 0, 0.22, DEFAULT_VISUAL_APPEARANCE_SETTINGS.surfaceTint),
    glassBlur: clampNumber(record.glassBlur, 0, 22, DEFAULT_VISUAL_APPEARANCE_SETTINGS.glassBlur),
  };
}

export function loadVisualAppearanceSettings(): VisualAppearanceSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_VISUAL_APPEARANCE_SETTINGS;
  }

  try {
    const rawValue = window.localStorage.getItem(VISUAL_APPEARANCE_STORAGE_KEY);
    return rawValue
      ? normalizeVisualAppearanceSettings(JSON.parse(rawValue))
      : DEFAULT_VISUAL_APPEARANCE_SETTINGS;
  } catch {
    return DEFAULT_VISUAL_APPEARANCE_SETTINGS;
  }
}

export function saveVisualAppearanceSettings(settings: VisualAppearanceSettings) {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized = normalizeVisualAppearanceSettings(settings);
  window.localStorage.setItem(VISUAL_APPEARANCE_STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent(VISUAL_APPEARANCE_CHANGED_EVENT, { detail: normalized }));
}

export function resetVisualAppearanceSettings() {
  saveVisualAppearanceSettings(DEFAULT_VISUAL_APPEARANCE_SETTINGS);
}
