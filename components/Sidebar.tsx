'use client';

import { Copy, RefreshCw } from 'lucide-react';
import { AnalysisResult } from '@/lib/types';
import { Badge, Button, Card, Skeleton } from './ui';

export function Sidebar({ result, loading, activeId, lockedId, onCopy, onRegenerate, onKeywordClick }: {
  result: AnalysisResult | null;
  loading: boolean;
  activeId: string | null;
  lockedId: string | null;
  onCopy: (text: string) => void;
  onRegenerate: () => void;
  onKeywordClick: (keyword: string) => void;
}) {
  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-32" /><Skeleton className="h-44" /><Skeleton className="h-56" /></div>;
  }

  if (!result) {
    return <Card className="p-6 text-sm text-slate-500">分析结果会在这里展示：真实意图、回复建议、关键信号词和原文批注。</Card>;
  }

  const highlights = result.highlights.map((item, index) => ({ ...item, id: item.id || `h-${index}` }));

  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold">💡 真实意图</h3>
          {result.overall_intent.risk && <Badge className="bg-amber-100 text-amber-700">⚠️ 风险提示</Badge>}
        </div>
        <p className="text-sm leading-7 text-slate-700">{result.overall_intent.summary}</p>
      </Card>

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">✍️ 回复建议</h3>
          <Button onClick={onRegenerate} className="bg-blue-50 text-blue-700"><RefreshCw className="mr-1 h-4 w-4" />换一批</Button>
        </div>
        <div className="space-y-3">
          {result.reply_suggestions.map((reply, index) => (
            <div key={`${reply.style}-${index}`} className="rounded-2xl bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <Badge className="bg-white text-slate-700">【{reply.style}】</Badge>
                <button className="text-xs text-blue-600" onClick={() => onCopy(reply.content)}><Copy className="mr-1 inline h-3 w-3" />复制</button>
              </div>
              <p className="typewriter text-sm leading-6 text-slate-700">{reply.content}</p>
              <p className="mt-2 text-xs text-slate-400">{reply.scenario}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 text-lg font-bold">🔑 关键信号词</h3>
        <div className="flex flex-wrap gap-2">
          {result.keywords.map((keyword) => <button key={keyword} onClick={() => onKeywordClick(keyword)} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 transition hover:bg-blue-100 hover:text-blue-700">{keyword}</button>)}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="mb-3 text-lg font-bold">原文批注</h3>
        <div className="space-y-3">
          {highlights.map((item) => {
            const active = activeId === item.id || lockedId === item.id;
            return (
              <div id={`note-${item.id}`} key={item.id} className={`rounded-2xl border p-3 transition ${active ? 'scale-[1.02] border-blue-300 bg-blue-50' : lockedId ? 'opacity-50' : 'border-slate-100 bg-slate-50'}`}>
                <p className="mb-2 text-sm font-medium text-slate-800">“{item.text}”</p>
                <p className="text-xs text-slate-600">语气：{item.tone_analysis}</p>
                <p className="mt-1 text-xs text-slate-500">潜台词：{item.subtext}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </aside>
  );
}
