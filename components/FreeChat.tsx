'use client';

import { Send } from 'lucide-react';
import { FreeChatMessage } from '@/lib/types';
import { Button, Card } from './ui';

export function FreeChat({ messages, input, asking, onInput, onAsk }: {
  messages: FreeChatMessage[];
  input: string;
  asking: boolean;
  onInput: (value: string) => void;
  onAsk: () => void;
}) {
  return (
    <Card className="p-5">
      <h3 className="mb-3 text-lg font-bold">自由提问区</h3>
      <div className="mb-4 max-h-72 space-y-3 overflow-auto rounded-3xl bg-slate-50 p-3">
        {messages.length === 0 ? <p className="text-sm text-slate-400">还有想问的？比如：帮我复盘一下这段争吵 / 对方是不是在PUA我 / 我怎么回才能不得罪人</p> : null}
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-6 ${message.role === 'user' ? 'bg-blue-500 text-white' : 'bg-white text-slate-700'}`}>{message.content}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={input} onChange={(event) => onInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && onAsk()} className="min-w-0 flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-300" placeholder="还想问什么？" />
        <Button onClick={onAsk} disabled={asking} className="bg-slate-900 text-white"><Send className="mr-1 h-4 w-4" />发送</Button>
      </div>
    </Card>
  );
}
