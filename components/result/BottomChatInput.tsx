'use client';

import { ArrowUp } from 'lucide-react';
import { Button, Input } from '@/components/ui';

const quickPrompts = ['复盘冲突', '分析PUA信号', '优化我的回复', '对方真实需求是什么'];

export function BottomChatInput({ value, asking, onChange, onSend }: { value: string; asking: boolean; onChange: (value: string) => void; onSend: (value?: string) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800 bg-slate-950/90 p-4 backdrop-blur-md">
      <div className="mx-auto max-w-7xl">
        <div className="mb-3 flex gap-2 overflow-x-auto">
          {quickPrompts.map((prompt) => <button key={prompt} onClick={() => onSend(prompt)} className="shrink-0 rounded-full bg-slate-800 px-3 py-1.5 text-xs text-slate-400 transition hover:bg-slate-700 hover:text-slate-200">{prompt}</button>)}
        </div>
        <div className="flex gap-2">
          <Input value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && onSend()} placeholder="还有想问的？比如：帮我复盘一下这段争吵 / 对方是不是在PUA我" className="flex-1" />
          <Button disabled={asking} onClick={() => onSend()} className="h-10 w-10 bg-indigo-600 p-0 text-white hover:bg-indigo-500"><ArrowUp className="h-4 w-4" /></Button>
        </div>
      </div>
    </div>
  );
}
