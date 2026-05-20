'use client';

import { Download, RefreshCw } from 'lucide-react';
import { AnalysisResult, FreeChatMessage, HighlightItem } from '@/lib/types';
import { Button } from '@/components/ui';
import { OriginalText } from '@/components/result/OriginalText';
import { Sidebar } from '@/components/result/Sidebar';
import { BottomChatInput } from '@/components/result/BottomChatInput';

export function ResultState({ rawText, recognitionLabel, result, chatHistory, question, asking, onQuestionChange, onAsk, onRegenerate, onEdit, onCopy, onKeywordClick, onMobileNote }: {
  rawText: string;
  recognitionLabel: string;
  result: AnalysisResult;
  chatHistory: FreeChatMessage[];
  question: string;
  asking: boolean;
  onQuestionChange: (value: string) => void;
  onAsk: (value?: string) => void;
  onRegenerate: () => void;
  onEdit: () => void;
  onCopy: (text: string) => void;
  onKeywordClick: (keyword: string) => void;
  onMobileNote: (items: HighlightItem[]) => void;
}) {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-200">
      <header className="fixed inset-x-0 top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="font-semibold">💬 聊天分析助手</div>
          <button onClick={onEdit} className="hidden text-xs text-slate-400 hover:text-slate-200 sm:block">📋 {recognitionLabel} <span className="text-indigo-400">[修改]</span></button>
          <div className="flex gap-2">
            <Button onClick={onRegenerate} className="bg-slate-800 px-3 text-slate-300 hover:bg-slate-700"><RefreshCw className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">重新分析</span></Button>
            <Button className="bg-slate-800 px-3 text-slate-300 hover:bg-slate-700"><Download className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">导出图片</span></Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-20 lg:grid-cols-[55fr_45fr]">
        <OriginalText rawText={rawText} result={result} onMobileNote={onMobileNote} />
        <Sidebar result={result} chatHistory={chatHistory} onCopy={onCopy} onRegenerate={onRegenerate} onKeywordClick={onKeywordClick} />
      </div>
      <BottomChatInput value={question} asking={asking} onChange={onQuestionChange} onSend={onAsk} />
    </main>
  );
}
