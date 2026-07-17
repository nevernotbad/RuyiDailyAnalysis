import type React from 'react';
import { useEffect, useState } from 'react';
import {
  VISUAL_ACCENT_PRESETS,
  VISUAL_APPEARANCE_CHANGED_EVENT,
  VISUAL_APPEARANCE_STORAGE_KEY,
  VISUAL_FONT_PRESETS,
  loadVisualAppearanceSettings,
  type VisualAppearanceSettings,
} from '../../utils/visualAppearance';

function applyAppearance(settings: VisualAppearanceSettings) {
  const root = document.documentElement;
  const accent = VISUAL_ACCENT_PRESETS[settings.accent];
  const font = VISUAL_FONT_PRESETS[settings.font];

  root.style.setProperty('--primary', accent.primary);
  root.style.setProperty('--ring', accent.ring);
  root.style.setProperty('--color-cyan-400', accent.primary);
  root.style.setProperty('--color-purple', accent.secondary);
  root.style.setProperty('--color-purple-dim', accent.secondary);
  root.style.setProperty('--ruyi-font-family', font.cssValue);
  root.style.setProperty('--ruyi-font-scale', String(settings.fontScale));
  root.style.setProperty('--ruyi-surface-tint', String(settings.surfaceTint));
  root.style.setProperty('--ruyi-glass-blur', `${settings.glassBlur}px`);
}

export const VisualAppearanceLayer: React.FC = () => {
  const [settings, setSettings] = useState(loadVisualAppearanceSettings);

  useEffect(() => {
    applyAppearance(settings);
  }, [settings]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === VISUAL_APPEARANCE_STORAGE_KEY) {
        setSettings(loadVisualAppearanceSettings());
      }
    };
    const handleChanged = (event: Event) => {
      const detail = event instanceof CustomEvent ? event.detail : null;
      setSettings(detail ?? loadVisualAppearanceSettings());
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(VISUAL_APPEARANCE_CHANGED_EVENT, handleChanged);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(VISUAL_APPEARANCE_CHANGED_EVENT, handleChanged);
    };
  }, []);

  return null;
};
