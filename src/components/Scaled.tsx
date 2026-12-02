import type { CSSProperties, ReactNode } from 'react';

interface ScaledProps {
  width: number;
  height: number;
  scale: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Lays children out on a fixed "design pixel" canvas and scales it uniformly,
 * while reserving the scaled footprint in normal document flow.
 */
export function Scaled({ width, height, scale, children, className, style }: ScaledProps) {
  return (
    <div
      className={className}
      style={{ position: 'relative', flex: 'none', width: width * scale, height: height * scale, ...style }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
        }}
      >
        {children}
      </div>
    </div>
  );
}
