'use client';

import { useState } from 'react';
import { AnalysisResult, HighlightItem } from '@/lib/types';
import { HighlightSpan } from '@/components/ui/HighlightSpan';
import { InlineAnnotation } from '@/components/ui/InlineAnnotation';

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseLine(line: string) {
  const match = line.match(/^(.{1,20}?\s+(?:\d{1,2}:\d{2}|\d{4}[/-]\d{1,2}[/-]\d{1,2}\s+\d{1,2}:\d{2}))\s*(.*)$/);
  return match ? { meta: match[1], content: match[2] } : { meta: '', content: line };
}

function findBestText(text: string, raw: string) {
  if (raw.includes(text)) return text;
  const compact = text.replace(/\s+/g, '');
  if (compact && raw.includes(compact)) return compact;
  const candidate = text.length > 4 ? text.slice(0, Math.max(3, Math.floor(text.length * 0.7))) : text;
  return raw.includes(candidate) ? candidate : '';
}

export function OriginalText({ rawText, result, onMobileNote: _onMobileNote }: { rawText: string; result: AnalysisResult; onMobileNote: (items: HighlightItem[]) => void }) {
  const [collapsedLines, setCollapsedLines] = useState<Record<number, boolean>>({});
  const highlights = result.highlights.map((item, index) => ({ ...item, id: item.id || `h-${index}` }));

  function toggleLine(lineIndex: number) {
    setCollapsedLines((current) => ({ ...current, [lineIndex]: !current[lineIndex] }));
  }

  return (
    <section className="animate-slide-up pb-40 lg:pb-24">
      <p className="mb-4 text-xs font-medium text-slate-400">📝 原文批注</p>
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        {rawText.split('\n').map((line, lineIndex) => {
          const parsed = parseLine(line);
          let content = parsed.content;
          const lineHighlights = highlights.filter((item) => findBestText(item.text, content));
          lineHighlights.forEach((item) => {
            const best = findBestText(item.text, content);
            if (best) content = content.replace(new RegExp(escapeRegExp(best), 'u'), `@@${item.id}@@`);
          });
          const parts = content.split(/(@@h-\d+@@)/g);

          return (
            <div key={`${line}-${lineIndex}`} className="rounded-lg px-2 py-1 text-sm leading-7 text-slate-200">
              {parsed.meta && <span className="mr-2 text-sm text-slate-500">{parsed.meta}</span>}
              {parts.map((part, partIndex) => {
                const match = part.match(/@@(h-\d+)@@/);
                if (!match) return <span key={partIndex}>{part}</span>;
                const item = lineHighlights.find((candidate) => candidate.id === match[1]);
                if (!item) return null;
                return <HighlightSpan key={item.id} item={item} index={partIndex} onHover={() => undefined} onLeave={() => undefined} onClick={() => toggleLine(lineIndex)} />;
              })}
              {lineHighlights.length > 0 && !collapsedLines[lineIndex] && <InlineAnnotation items={lineHighlights} />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
