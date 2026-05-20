'use client';

import { HighlightItem } from '@/lib/types';

const colorClass: Record<string, string> = {
  red: 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 after:bg-rose-400',
  blue: 'bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 after:bg-sky-400',
  yellow: 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 after:bg-amber-400',
  gray: 'bg-slate-500/15 text-slate-400 hover:bg-slate-500/25 after:bg-slate-400',
  green: 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 after:bg-emerald-400'
};

export function HighlightSpan({ item, index, onHover, onLeave, onClick }: {
  item: HighlightItem & { id: string };
  index: number;
  onHover: () => void;
  onLeave: () => void;
  onClick: () => void;
}) {
  return (
    <span
      id={`origin-${item.id}`}
      className={`relative cursor-pointer rounded px-1 py-0.5 transition after:absolute after:-right-0.5 after:-top-0.5 after:h-1.5 after:w-1.5 after:rounded-full ${colorClass[item.color || 'gray']} animate-highlight-in`}
      style={{ animationDelay: `${index * 80}ms` }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {item.text}
    </span>
  );
}
