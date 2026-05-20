'use client';

export function KeywordCloud({ keywords, onClick }: { keywords: string[]; onClick: (keyword: string) => void }) {
  if (!keywords.length) return null;
  return (
    <div>
      <p className="mb-2 text-xs text-slate-400">🔑 关键信号词</p>
      <div className="flex flex-wrap gap-2">
        {keywords.map((keyword) => <button key={keyword} onClick={() => onClick(keyword)} className="rounded-full bg-slate-800 px-2 py-1 text-xs text-slate-300 transition hover:bg-slate-700">{keyword}</button>)}
      </div>
    </div>
  );
}
