'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnalysisResult, AppPhase, FreeChatMessage, HighlightItem, RecognitionMeta } from '@/lib/types';
import { Toast } from '@/components/ui';
import { InputState, UploadedImage } from '@/components/states/InputState';
import { AnalyzingState } from '@/components/states/AnalyzingState';
import { ResultState } from '@/components/states/ResultState';

export default function Page() {
  const [phase, setPhase] = useState<AppPhase>('input');
  const [rawText, setRawText] = useState('');
  const [analyzedText, setAnalyzedText] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrStatus, setOcrStatus] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [recognitionMeta, setRecognitionMeta] = useState<RecognitionMeta>({ messageCount: 0, imageCount: 0, fromScreenshot: false });
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [chatHistory, setChatHistory] = useState<FreeChatMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState('');
  const [progressStep, setProgressStep] = useState(0);
  const [mobileNotes, setMobileNotes] = useState<HighlightItem[] | null>(null);

  const canAnalyze = useMemo(() => Boolean(rawText.trim() || images.some((image) => image.base64)), [rawText, images]);

  useEffect(() => {
    const cached = localStorage.getItem('wechat-analysis-cache-v2');
    if (!cached) return;
    try {
      const parsed = JSON.parse(cached);
      setRawText(parsed.rawText || '');
      setAnalysisResult(null);
      setChatHistory(parsed.chatHistory || []);
      setPhase('input');
    } catch {
      localStorage.removeItem('wechat-analysis-cache-v2');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('wechat-analysis-cache-v2', JSON.stringify({ rawText, chatHistory }));
  }, [rawText, chatHistory]);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(''), 2000);
  }

  function countMessages(text: string) {
    return text.split('\n').map((line) => line.trim()).filter(Boolean).length;
  }

  function stripDataUrl(dataUrl: string) {
    return dataUrl.replace(/^data:image\/[^;]+;base64,/, '');
  }

  function buildRecognizedLabel(meta: RecognitionMeta) {
    const suffix = meta.imageCount > 0 ? (meta.fromScreenshot && !rawText.trim() ? `（来自截图）` : `（含 ${meta.imageCount} 张截图）`) : '';
    return `已识别 ${meta.messageCount} 条消息${suffix}`;
  }

  async function runOcr() {
    const readyImages = images.filter((image) => image.base64 && !image.loading);
    if (!readyImages.length) {
      setOcrText('');
      return '';
    }

    setOcrLoading(true);
    setOcrStatus('🔍 正在识别截图中的文字...');
    const results = await Promise.all(
      readyImages.map(async (image, index) => {
        try {
          const response = await fetch('/api/ocr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: stripDataUrl(image.base64) })
          });
          const data = await response.json();
          if (!response.ok || !data.text) throw new Error(data.error || '识别失败');
          return { index, text: String(data.text).trim() };
        } catch {
          showToast(`第 ${index + 1} 张截图识别失败，已跳过`);
          return { index, text: '' };
        }
      })
    );

    const orderedText = results.sort((a, b) => a.index - b.index).map((item) => item.text).filter(Boolean).join('\n');
    setOcrText(orderedText);
    setOcrLoading(false);

    if (!orderedText) {
      setOcrStatus('');
      throw new Error('截图识别失败，请检查图片清晰度');
    }

    setOcrStatus(`✅ 已识别 ${countMessages(orderedText)} 条消息`);
    return orderedText;
  }

  async function analyze(regenerate = false) {
    if (!canAnalyze) return showToast('请先粘贴聊天记录或上传截图');
    setPhase('analyzing');
    setProgressStep(0);
    setAnalysisResult(null);
    try {
      const recognizedText = images.some((image) => image.base64) ? await runOcr() : ocrText;
      const mergedText = [rawText.trim(), recognizedText.trim()].filter(Boolean).join('\n\n');
      if (!mergedText.trim()) throw new Error('截图识别失败，请检查图片清晰度');
      const meta = {
        messageCount: countMessages(mergedText),
        imageCount: images.filter((image) => image.base64).length,
        fromScreenshot: !rawText.trim() && Boolean(recognizedText.trim())
      };
      setRecognitionMeta(meta);
      setAnalyzedText(mergedText);
      setProgressStep(0);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: mergedText, regenerateSeed: regenerate ? Date.now() : undefined })
      });
      if (!response.ok || !response.body) {
        const data = await response.json();
        throw new Error(data.error || '网络开小差了，点击重试');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';
        for (const event of events) {
          const line = event.split('\n').find((item) => item.startsWith('data:'));
          if (!line) continue;
          const payload = line.replace(/^data:\s*/, '').trim();
          if (!payload || payload === '[DONE]') continue;
          const parsed = JSON.parse(payload);
          if (parsed.type === 'step') setProgressStep(parsed.index);
          if (parsed.type === 'result') {
            setAnalysisResult(parsed.result);
            setProgressStep(4);
            setTimeout(() => setPhase('result'), 300);
          }
        }
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : '网络开小差了，点击重试');
      setPhase('input');
    }
  }

  async function ask(value?: string) {
    const currentQuestion = (value || question).trim();
    if (!currentQuestion) return;
    const nextHistory: FreeChatMessage[] = [...chatHistory, { role: 'user', content: currentQuestion }];
    setChatHistory(nextHistory);
    setQuestion('');
    setAsking(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: analyzedText || rawText, question: currentQuestion, history: chatHistory })
      });
      if (!response.ok || !response.body) {
        const data = await response.json();
        throw new Error(data.error || '网络开小差了，点击重试');
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = '';
      setChatHistory([...nextHistory, { role: 'assistant', content: '' }]);
      while (true) {
        const { done, value: chunkValue } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(chunkValue, { stream: true });
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data:')) continue;
          const payload = line.replace(/^data:\s*/, '').trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed.choices?.[0]?.delta?.content || '';
            for (const char of delta) {
              answer += char;
              setChatHistory([...nextHistory, { role: 'assistant', content: answer }]);
              await new Promise((resolve) => setTimeout(resolve, 18));
            }
          } catch {}
        }
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : '网络开小差了，点击重试');
    } finally {
      setAsking(false);
    }
  }

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    showToast('已复制到剪贴板');
  }

  function keywordClick(keyword: string) {
    const item = analysisResult?.highlights.map((h, i) => ({ ...h, id: h.id || `h-${i}` })).find((h) => h.text.includes(keyword) || keyword.includes(h.text));
    const element = item ? document.getElementById(`origin-${item.id}`) : null;
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element?.classList.add('animate-flash');
    setTimeout(() => element?.classList.remove('animate-flash'), 2000);
  }

  return (
    <>
      {phase === 'input' && <InputState rawText={rawText} images={images} ocrText={ocrText} ocrLoading={ocrLoading} ocrStatus={ocrStatus} onRawTextChange={setRawText} onImagesChange={setImages} onAnalyze={() => analyze(false)} onToast={showToast} />}
      {phase === 'analyzing' && <AnalyzingState rawText={analyzedText || rawText} progressStep={progressStep} statusText={ocrLoading ? '🔍 正在识别截图中的文字...' : `正在分析${buildRecognizedLabel(recognitionMeta)}...`} recognitionLabel={buildRecognizedLabel(recognitionMeta)} onCancel={() => setPhase(analysisResult ? 'result' : 'input')} onEdit={() => setPhase('input')} />}
      {phase === 'result' && analysisResult && <ResultState rawText={analyzedText || rawText} recognitionLabel={buildRecognizedLabel(recognitionMeta)} result={analysisResult} chatHistory={chatHistory} question={question} asking={asking} onQuestionChange={setQuestion} onAsk={ask} onRegenerate={() => analyze(true)} onEdit={() => setPhase('input')} onCopy={copy} onKeywordClick={keywordClick} onMobileNote={setMobileNotes} />}
      {mobileNotes && <div className="fixed inset-0 z-[70] bg-black/40 lg:hidden" onClick={() => setMobileNotes(null)}><div className="absolute inset-x-0 bottom-0 max-h-[50vh] rounded-t-2xl border border-slate-800 bg-slate-900 p-5 text-slate-200" onClick={(event) => event.stopPropagation()}><div className="mx-auto mb-4 h-1 w-12 rounded-full bg-slate-600" />{mobileNotes.map((item, index) => <div key={`${item.text}-${index}`} className="border-b border-slate-800 py-3 last:border-0"><p className="text-sm text-slate-300">“{item.text}”</p><p className="mt-2 text-xs text-slate-400">语气：{item.tone || item.tone_analysis}</p><p className="mt-1 text-xs text-slate-500">潜台词：{item.subtext}</p></div>)}</div></div>}
      <Toast message={toast} />
    </>
  );
}
