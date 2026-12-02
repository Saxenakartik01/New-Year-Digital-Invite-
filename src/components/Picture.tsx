import type { CSSProperties } from 'react';
import { MEDIA, type ImageKey } from '../lib/assets';

interface PictureProps {
  asset: ImageKey;
  alt?: string;
  className?: string;
  style?: CSSProperties;
  draggable?: boolean;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  'aria-hidden'?: boolean;
}

/**
 * Renders AVIF first with WebP fallback via <picture> (`display: contents` so layout
 * classes/styles on <img> behave identically) plus explicit width/height to prevent CLS.
 */
export function Picture({
  asset,
  alt = '',
  className,
  style,
  draggable = false,
  loading = 'eager',
  decoding = 'async',
  fetchPriority,
  'aria-hidden': ariaHidden,
}: PictureProps) {
  const { webp, avif, width, height } = MEDIA[asset];

  return (
    <picture className="contents" aria-hidden={ariaHidden}>
      {avif && <source srcSet={avif} type="image/avif" />}
      <img
        src={webp}
        alt={alt}
        width={width}
        height={height}
        draggable={draggable}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        className={className}
        style={style}
      />
    </picture>
  );
}

