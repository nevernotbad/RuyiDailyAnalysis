import type React from 'react';
import { cn } from '../../utils/cn';

type BrandMarkProps = {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'horizontal' | 'stacked';
  showSubtitle?: boolean;
  className?: string;
  textClassName?: string;
  subtitleClassName?: string;
};

const sizeMap = {
  sm: {
    icon: 'h-10 w-10 rounded-2xl',
    title: 'text-sm',
    subtitle: 'text-[0.58rem]',
  },
  md: {
    icon: 'h-11 w-11 rounded-2xl',
    title: 'text-sm',
    subtitle: 'text-[0.62rem]',
  },
  lg: {
    icon: 'h-16 w-16 rounded-[1.4rem]',
    title: 'text-2xl',
    subtitle: 'text-xs',
  },
};

export const BRAND_NAME_ZH = '如意量化星盘';
export const BRAND_NAME_EN = 'RuyiDailyAnalysis';
export const BRAND_AUTHOR = '？无？';

export const BrandMark: React.FC<BrandMarkProps> = ({
  compact = false,
  size = 'md',
  layout = 'horizontal',
  showSubtitle = true,
  className,
  textClassName,
  subtitleClassName,
}) => {
  const styles = sizeMap[size];
  const stacked = layout === 'stacked';

  return (
    <div
      className={cn(
        'flex min-w-0 items-center',
        stacked ? 'w-full flex-col justify-center gap-1.5 text-center' : 'gap-3',
        compact ? 'justify-center' : '',
        className
      )}
    >
      <img
        src="/brand/icon.svg"
        alt={compact ? BRAND_NAME_ZH : ''}
        aria-hidden={compact ? undefined : true}
        className={cn(styles.icon, 'shrink-0 object-contain shadow-[0_12px_28px_var(--nav-brand-shadow)]')}
      />
      {!compact ? (
        <div className={cn('min-w-0', stacked ? 'w-full' : '')}>
          <p
            className={cn(
              'font-semibold leading-tight text-foreground',
              stacked ? 'truncate text-center' : 'truncate',
              styles.title,
              textClassName
            )}
          >
            {BRAND_NAME_ZH}
          </p>
          {showSubtitle ? (
            <p
              className={cn(
                'truncate font-medium text-muted-text',
                stacked ? 'mx-auto max-w-full text-center' : '',
                styles.subtitle,
                subtitleClassName
              )}
            >
              {BRAND_NAME_EN}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
