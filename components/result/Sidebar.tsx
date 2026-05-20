'use client';

import { AnalysisResult, FreeChatMessage } from '@/lib/types';
import { IntentCard } from './IntentCard';
import { ReplyCard } from './ReplyCard';
import { KeywordCloud } from './KeywordCloud';
import { ChatThread } from './ChatThread';

export function Sidebar({ result, chatHistory, onCopy, onRegenerate, onKeywordClick }: {
  result: AnalysisResult;
  chatHistory: FreeChatMessage[];
  onCopy: (text: string) => void;
  onRegenerate: () => void;
  onKeywordClick: (keyword: string) => void;
}) {
  return (
    <aside className="space-y-3 lg:sticky lg:top-16 lg:h-[calc(100vh-64px)] lg:overflow-y-auto lg:pb-32">
      <IntentCard result={result} />
      <ReplyCard result={result} onCopy={onCopy} onRegenerate={onRegenerate} />
      <KeywordCloud keywords={result.keywords} onClick={onKeywordClick} />
      <ChatThread messages={chatHistory} />
    </aside>
  );
}
