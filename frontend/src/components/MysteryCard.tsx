import type { CSSProperties } from 'react';

export default function MysteryCard({ glow = '#8fa58d', className = '', style }: { glow?: string; className?: string; style?: CSSProperties }) {
  return (
    <div className={`mystery-card ${className}`} style={{ '--card-glow': glow, ...style } as CSSProperties} aria-hidden="true">
      <span className="mystery-orbit" />
      <span className="mystery-star" />
      <span className="mystery-card-mark">二〇二七</span>
    </div>
  );
}
