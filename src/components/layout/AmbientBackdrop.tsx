import React from 'react';

const AURA_CLASSES = [
  'bg-soft-aura-0',
  'bg-soft-aura-1',
  'bg-soft-aura-2',
  'bg-soft-aura-3',
  'bg-soft-aura-4',
  'bg-soft-aura-5',
  'bg-soft-aura-6',
  'bg-soft-aura-7',
  'bg-soft-aura-8',
  'bg-soft-aura-9',
] as const;

export const AmbientBackdrop: React.FC<{ pageNum: number }> = ({ pageNum }) => {
  const auraClass = AURA_CLASSES[Math.max(0, pageNum - 1) % AURA_CLASSES.length];
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#f5f6f8]">
      <div className={`absolute inset-0 transition-opacity duration-500 ${auraClass}`} />
      <div className="absolute inset-0 bg-soft-grid" />
    </div>
  );
};
