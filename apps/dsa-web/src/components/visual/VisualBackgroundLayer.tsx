import type React from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  VISUAL_BACKGROUND_CHANGED_EVENT,
  VISUAL_BACKGROUND_STORAGE_KEY,
  loadVisualBackgroundSettings,
  type VisualBackgroundSettings,
} from '../../utils/visualBackground';

function getBackgroundSize(fit: VisualBackgroundSettings['fit']) {
  if (fit === 'contain') return 'contain';
  if (fit === 'fill') return '100% 100%';
  return 'cover';
}

function getBackgroundPosition(position: VisualBackgroundSettings['position']) {
  if (position === 'top') return 'center top';
  if (position === 'bottom') return 'center bottom';
  return 'center center';
}

export const VisualBackgroundLayer: React.FC = () => {
  const [settings, setSettings] = useState(loadVisualBackgroundSettings);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === VISUAL_BACKGROUND_STORAGE_KEY) {
        setSettings(loadVisualBackgroundSettings());
      }
    };
    const handleChanged = (event: Event) => {
      const detail = event instanceof CustomEvent ? event.detail : null;
      setSettings(detail ?? loadVisualBackgroundSettings());
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(VISUAL_BACKGROUND_CHANGED_EVENT, handleChanged);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(VISUAL_BACKGROUND_CHANGED_EVENT, handleChanged);
    };
  }, []);

  const layerStyle = useMemo<React.CSSProperties>(() => {
    const customImage = settings.mode === 'custom' && settings.customImageDataUrl
      ? settings.customImageDataUrl
      : '';
    return {
      opacity: settings.mode === 'none' ? 0 : settings.opacity,
      filter: settings.blur ? `blur(${settings.blur}px)` : undefined,
      backgroundImage: customImage ? `url("${customImage}")` : undefined,
      backgroundSize: getBackgroundSize(settings.fit),
      backgroundPosition: getBackgroundPosition(settings.position),
    };
  }, [settings]);

  const overlayStyle = useMemo<React.CSSProperties>(() => ({
    opacity: settings.mode === 'none' ? 0 : settings.dim,
  }), [settings.dim, settings.mode]);

  return (
    <div className="ruyi-visual-background" aria-hidden="true">
      <div className="ruyi-visual-background__image" style={layerStyle} />
      <div className="ruyi-visual-background__overlay" style={overlayStyle} />
    </div>
  );
};
