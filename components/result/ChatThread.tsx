'use client';

import { useEffect, useRef } from 'react';
import { FreeChatMessage } from '@/lib/types';

function cleanDisplayText(content: string) {
  const trimmed = String(content || '').trim();
  if (!trimmed) return '';

  try {
    const parsed = JSON.parse(trimmed);
    const values: string[] = [];
    const collect = (value: unknown) => {
      if (typeof value === 'string' && /[\u4e00-\u9fa5]/.test(value)) values.push(value);
      else if (Array.isArray(value)) value.forEach(collect);
      else if (value && typeof value === 'object') Object.values(value).forEach(collect);
    };
    collect(parsed);
    if (values.length) return [...new Set(values)].join('\n');
  } catch {
    // 不是严格JSON时，继续做轻量文本清洗
  }

  return trimmed
    .replace(/```(?:json)?/gi, '')
    .replace(/[{}[\],]/g, ' ')
    .replace(/\"?(type|evidence|impact|real_needs|suggestions|for_employee|for_manager|analysis|conclusion|advice|reason)\"?\s*[:：]/gi, '')
    .replace(/^\s*[\"']|[\"']\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function ChatThread({ messages }: { messages: FreeChatMessage[] }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  return (
    <div>
      <p className="mb-2 text-xs text-slate-400">💬 深入聊聊</p>
      <div className="max-h-[300px] space-y-2 overflow-y-auto pr-1">
        {messages.length === 0 && <p className="rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs text-slate-500">可以继续追问：复盘冲突、分析PUA信号、优化回复方式。</p>}
        {messages.map((message, index) => (
          <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`${message.role === 'user' ? 'max-w-[85%] rounded-br-sm bg-indigo-600 text-white' : 'max-w-[90%] rounded-bl-sm border border-slate-700 bg-slate-800 text-slate-200'} whitespace-pre-wrap rounded-lg p-3 text-sm leading-6`}>{cleanDisplayText(message.content)}</div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
