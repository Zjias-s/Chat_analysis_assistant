import { AnalysisResult } from '@/lib/types';
import { Badge, Card } from '@/components/ui';

export function IntentCard({ result }: { result: AnalysisResult }) {
  return (
    <Card className="border-l-4 border-l-indigo-500 p-5">
      <div className="mb-2 flex items-start justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-200">💡 真实意图</h2>
        {result.overall_intent.risk && <Badge className="bg-rose-500/10 text-rose-400">⚠️ {result.overall_intent.risk_type || '情绪升级风险'}</Badge>}
      </div>
      <p className="text-base leading-relaxed text-slate-300">{result.overall_intent.summary}</p>
    </Card>
  );
}
