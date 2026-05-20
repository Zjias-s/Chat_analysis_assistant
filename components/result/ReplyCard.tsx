'use client';

import { Check, Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { AnalysisResult } from '@/lib/types';
import { Button, Card } from '@/components/ui';

const borderMap: Record<string, string> = {
  emerald: 'border-l-emerald-500',
  indigo: 'border-l-indigo-500',
  amber: 'border-l-amber-500'
};

export function ReplyCard({ result, onCopy, onRegenerate }: { result: AnalysisResult; onCopy: (text: string) => void; onRegenerate: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  function copy(text: string) {
    setCopied(text);
    onCopy(text);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">✍️ 回复建议</h2>
        <Button onClick={onRegenerate} className="bg-transparent px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"><RefreshCw className="mr-1 h-3 w-3" />换一批</Button>
      </div>
      <div className="space-y-2">
        {result.reply_suggestions.map((reply, index) => (
          <div key={`${reply.style}-${index}`} className={`rounded-md border-l-[3px] ${borderMap[reply.color || 'emerald'] || 'border-l-slate-500'} bg-slate-800/50 p-3 transition hover:bg-slate-800`}>
            <p className="text-xs font-medium text-slate-300">{reply.style_icon} {reply.style}</p>
            <p className="mt-2 text-sm leading-6 text-slate-200">{reply.content}</p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">{reply.scenario}</span>
              <button className="text-slate-400 hover:text-slate-100" onClick={() => copy(reply.content)}>{copied === reply.content ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}</button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
