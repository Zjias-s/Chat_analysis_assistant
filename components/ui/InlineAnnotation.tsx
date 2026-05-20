'use client';

import { HighlightItem } from '@/lib/types';

const borderMap: Record<string, string> = {
  red: 'border-rose-400',
  blue: 'border-sky-400',
  yellow: 'border-amber-400',
  gray: 'border-slate-500',
  green: 'border-emerald-400'
};

export function InlineAnnotation({ items }: { items: HighlightItem[] }) {
  if (!items.length) return null;
  return (
    <div className={`mt-2 overflow-hidden rounded-lg border-l-[3px] ${borderMap[items[0].color || 'gray']} bg-slate-800/80 p-3 text-xs text-slate-300 animate-annotation-open`}>
      {items.map((item, index) => (
        <div key={`${item.text}-${index}`} className={index > 0 ? 'mt-3 border-t border-slate-700 pt-3' : ''}>
          <p><span className="text-slate-500">语气：</span>{item.tone || item.tone_analysis || item.type}</p>
          <p className="mt-1"><span className="text-slate-500">潜台词：</span>{item.subtext}</p>
        </div>
      ))}
    </div>
  );
}
