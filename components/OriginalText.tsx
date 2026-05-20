'use client';

import { MessageCircle } from 'lucide-react';
import { AnalysisResult, HighlightItem } from '@/lib/types';
import { Card } from './ui';

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function OriginalText({ rawText, result, activeId, lockedId, onHover, onSelect }: {
  rawText: string;
  result: AnalysisResult | null;
  activeId: string | null;
  lockedId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (item: HighlightItem & { id: string }) => void;
}) {
  if (!rawText.trim()) {
    return (
      <Card className="flex min-h-[420px] flex-col items-center justify-center p-8 text-center text-slate-500">
        <div className="mb-4 rounded-full bg-blue-50 p-6 text-blue-400"><MessageCircle className="h-12 w-12" /></div>
        <h2 className="text-xl font-semibold text-slate-700">粘贴微信聊天记录到这里，点击分析查看洞察</h2>
        <p className="mt-2 text-sm">支持保留“昵称 时间”格式，分析后会在原文中生成高亮批注。</p>
      </Card>
    );
  }

  let rendered = rawText;
  const items = (result?.highlights || []).map((item, index) => ({ ...item, id: item.id || `h-${index}` }));
  items.forEach((item) => {
    const marker = `@@HIGHLIGHT_${item.id}@@`;
    rendered = rendered.replace(new RegExp(escapeRegExp(item.text), 'u'), marker);
  });

  const parts = rendered.split(/(@@HIGHLIGHT_h-\d+@@)/g);

  return (
    <Card className="min-h-[520px] p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">聊天记录原文</h2>
        <span className="text-xs text-slate-400">悬停高亮可联动右侧批注</span>
      </div>
      <div className="whitespace-pre-wrap rounded-3xl bg-slate-50 p-5 text-[15px] leading-8 text-slate-700">
        {parts.map((part, index) => {
          const match = part.match(/@@HIGHLIGHT_(h-\d+)@@/);
          if (!match) return <span key={index}>{part}</span>;
          const item = items.find((candidate) => candidate.id === match[1]);
          if (!item) return null;
          const isActive = activeId === item.id || lockedId === item.id;
          return (
            <span
              id={`origin-${item.id}`}
              key={item.id}
              className={`highlight-token highlight-${item.color} animate-fade-in ${isActive ? 'active' : ''}`}
              onMouseEnter={() => onHover(item.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelect(item)}
              title={`${item.tone_analysis}：${item.subtext}`}
            >
              {item.text}
            </span>
          );
        })}
      </div>
    </Card>
  );
}
