export type VisualBackgroundMode = 'default' | 'custom' | 'none';
export type VisualBackgroundFit = 'cover' | 'contain' | 'fill';
export type VisualBackgroundPosition = 'center' | 'top' | 'bottom';

export type VisualBackgroundSettings = {
  mode: VisualBackgroundMode;
  customImageDataUrl: string;
  opacity: number;
  blur: number;
  dim: number;
  fit: VisualBackgroundFit;
  position: VisualBackgroundPosition;
};

export const VISUAL_BACKGROUND_STORAGE_KEY = 'ruyi.visualBackground.v1';
export const VISUAL_BACKGROUND_CHANGED_EVENT = 'ruyi-visual-background-changed';

export const DEFAULT_VISUAL_BACKGROUND_SETTINGS: VisualBackgroundSettings = {
  mode: 'default',
  customImageDataUrl: '',
  opacity: 0.24,
  blur: 0,
  dim: 0.28,
  fit: 'cover',
  position: 'center',
};

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  const numberValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numberValue)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, numberValue));
}

function normalizeMode(value: unknown): VisualBackgroundMode {
  return value === 'custom' || value === 'none' || value === 'default' ? value : 'default';
}

function normalizeFit(value: unknown): VisualBackgroundFit {
  return value === 'contain' || value === 'fill' || value === 'cover' ? value : 'cover';
}

function normalizePosition(value: unknown): VisualBackgroundPosition {
  return value === 'top' || value === 'bottom' || value === 'center' ? value : 'center';
}

export function normalizeVisualBackgroundSettings(value: unknown): VisualBackgroundSettings {
  if (!value || typeof value !== 'object') {
    return DEFAULT_VISUAL_BACKGROUND_SETTINGS;
  }

  const record = value as Record<string, unknown>;
  return {
    mode: normalizeMode(record.mode),
    customImageDataUrl: typeof record.customImageDataUrl === 'string' ? record.customImageDataUrl : '',
    opacity: clampNumber(record.opacity, 0, 0.75, DEFAULT_VISUAL_BACKGROUND_SETTINGS.opacity),
    blur: clampNumber(record.blur, 0, 20, DEFAULT_VISUAL_BACKGROUND_SETTINGS.blur),
    dim: clampNumber(record.dim, 0, 0.72, DEFAULT_VISUAL_BACKGROUND_SETTINGS.dim),
    fit: normalizeFit(record.fit),
    position: normalizePosition(record.position),
  };
}

export function loadVisualBackgroundSettings(): VisualBackgroundSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_VISUAL_BACKGROUND_SETTINGS;
  }

  try {
    const rawValue = window.localStorage.getItem(VISUAL_BACKGROUND_STORAGE_KEY);
    return rawValue
      ? normalizeVisualBackgroundSettings(JSON.parse(rawValue))
      : DEFAULT_VISUAL_BACKGROUND_SETTINGS;
  } catch {
    return DEFAULT_VISUAL_BACKGROUND_SETTINGS;
  }
}

export function saveVisualBackgroundSettings(settings: VisualBackgroundSettings) {
  if (typeof window === 'undefined') {
    return;
  }

  const normalized = normalizeVisualBackgroundSettings(settings);
  window.localStorage.setItem(VISUAL_BACKGROUND_STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent(VISUAL_BACKGROUND_CHANGED_EVENT, { detail: normalized }));
}

export function resetVisualBackgroundSettings() {
  saveVisualBackgroundSettings(DEFAULT_VISUAL_BACKGROUND_SETTINGS);
}
