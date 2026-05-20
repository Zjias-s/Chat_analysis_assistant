'use client';

import { X } from 'lucide-react';
import { Button, Card } from '@/components/ui';

const steps = ['理解对话语境与角色关系...', '识别情绪信号与关键词...', '提取真实意图与潜台词...', '生成回复建议...'];

export function AnalyzingState({ rawText, progressStep, statusText, recognitionLabel, onCancel, onEdit }: { rawText: string; progressStep: number; statusText: string; recognitionLabel: string; onCancel: () => void; onEdit: () => void }) {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 animate-fade-in">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="font-semibold">💬 聊天分析助手</div>
          <button onClick={onEdit} className="hidden text-xs text-slate-400 hover:text-slate-200 sm:block">📋 {recognitionLabel} <span className="text-indigo-400">[修改]</span></button>
          <Button onClick={onCancel} className="bg-slate-800 text-slate-300 hover:bg-slate-700"><X className="mr-1 h-4 w-4" />取消分析</Button>
        </div>
      </header>

      <div className="absolute inset-x-0 top-20 mx-auto max-w-4xl px-4 opacity-25 blur-sm">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 whitespace-pre-wrap text-sm leading-7 text-slate-500">{rawText}</div>
      </div>

      <section className="relative z-10 flex min-h-screen items-center justify-center px-4 pt-16">
        <Card className="w-full max-w-lg p-8">
          <h2 className="text-xl font-bold text-slate-100">🤖 {statusText || '正在分析对话...'}</h2>
          <div className="mt-6 space-y-4">
            {steps.map((step, index) => (
              <div key={step} className="flex items-center gap-3 text-sm">
                {index < progressStep ? <span>✅</span> : index === progressStep ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" /> : <span className="text-slate-600">⚪</span>}
                <span className={index <= progressStep ? 'text-slate-200' : 'text-slate-500'}>{step}</span>
              </div>
            ))}
          </div>
          <div className="mt-7 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-indigo-500 transition-all duration-500 after:block after:h-full after:w-full after:animate-shimmer after:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent)]" style={{ width: `${Math.max(18, (progressStep + 1) * 25)}%` }} />
          </div>
        </Card>
      </section>
    </main>
  );
}
