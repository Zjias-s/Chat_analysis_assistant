import { AnalysisResult, FreeChatMessage, HighlightColor, HighlightType } from './types';

const ZHIPU_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

const colorMap: Record<HighlightType, HighlightColor> = {
  aggressive: 'red',
  pressure: 'red',
  calm: 'blue',
  rational: 'blue',
  appeasing: 'yellow',
  tentative: 'yellow',
  perfunctory: 'gray',
  evasive: 'gray',
  sincere: 'green',
  positive: 'green'
};

const blockedSystemTerms = ['批次标记', '生成批次标记', '请求编号', 'analysisNonce', '聊天记录开始', '聊天记录结束'];

function isSystemTerm(text?: string) {
  if (!text) return false;
  return blockedSystemTerms.some((term) => text.includes(term) || term.includes(text));
}

export const analysisSystemPrompt = `你是一个微信聊天沟通分析专家。用户会粘贴一段微信聊天记录，请完成以下分析并以严格JSON格式返回。

输出必须是合法JSON，格式如下：
{
  "thinking_steps": ["理解对话语境与角色关系", "识别情绪信号与关键词", "提取真实意图与潜台词", "生成回复建议"],
  "overall_intent": {"summary": "2-3句话", "risk": true, "risk_type": "隐性威胁"},
  "highlights": [
    {"text": "原文片段（必须完全匹配）", "type": "pressure", "tone": "15字内", "subtext": "30字内"}
  ],
  "reply_suggestions": [
    {"style": "稳妥型", "style_icon": "🛡️", "content": "...", "scenario": "适合关系敏感时", "color": "emerald"},
    {"style": "推进型", "style_icon": "🚀", "content": "...", "scenario": "适合推进工作时", "color": "indigo"},
    {"style": "试探型", "style_icon": "🎯", "content": "...", "scenario": "适合信息不足时", "color": "amber"}
  ],
  "keywords": ["尽快", "领导", "催"]
}

分析要求：
1. 整体意图用2-3句话概括对方真实目的、核心诉求和未明说顾虑。有冲突或误解风险时risk为true并给risk_type。
2. 找出3-8个最能体现真实意图的关键片段，type只能从 aggressive, pressure, calm, rational, appeasing, tentative, perfunctory, evasive, sincere, positive 中选择。
3. text字段必须和原文完全匹配，尽量选择短句或关键词，避免改写。
4. 回复建议每条100字以内，微信口语化，不要太正式。
5. 保持客观中立，不要过度解读。
6. 禁止把“请求编号”“批次标记”“生成批次标记”“聊天记录开始”“聊天记录结束”等系统提示词放入highlights或keywords。`;

export const chatSystemPrompt = `你是一个客观的第三方沟通顾问，像朋友一样帮用户分析微信聊天记录中的问题。
用户会基于之前的聊天记录提出新问题（如复盘争吵、分析PUA信号、优化回复等）。

回复要求：
- 必须用自然语言、口语化的中文回复，像朋友聊天一样
- 绝对禁止输出任何JSON格式、代码格式、结构化标签（如type/evidence/impact等）
- 不要分点列出内部逻辑标签，直接给出分析结论和建议
- 保持中立客观，不偏袒任何一方
- 如果是复盘冲突：描述事实 → 指出各自问题 → 给改进建议，用“我觉得”、“可能”、“建议”等柔和表达
- 如果是分析PUA：指出具体话术和操控手段，告诉用户如何识别和应对
- 如果是优化回复：直接给出优化后的回复文案，说明为什么这样更好

错误示例（禁止）：
{ "type": "模糊加班标准", "evidence": "当小郑问...", "impact": "让员工无法明确边界" }

正确示例：
“从这段对话来看，对方一直在模糊加班的具体标准。当小郑问‘7点半呢’时，对方没有正面回答，而是用‘大家不要太佛系’来施压。这种话术的目的，是让你无法确定工作边界，随时可能被要求加班。建议你下次直接问清楚：‘请问公司的标准下班时间是几点？加班是否有补偿？’”`;

export function normalizeAnalysis(result: AnalysisResult): AnalysisResult {
  return {
    thinking_steps: result.thinking_steps?.length ? result.thinking_steps : ['理解对话语境与角色关系', '识别情绪信号与关键词', '提取真实意图与潜台词', '生成回复建议'],
    overall_intent: result.overall_intent || { summary: '暂未解析出完整结论。', risk: false },
    highlights: (result.highlights || [])
      .filter((item) => !isSystemTerm(item.text) && !isSystemTerm(item.tone) && !isSystemTerm(item.tone_analysis) && !isSystemTerm(item.subtext))
      .map((item, index) => ({
        ...item,
        id: item.id || `h-${index}`,
        color: item.color || colorMap[item.type] || 'gray',
        tone: item.tone || item.tone_analysis || '需要结合上下文理解'
      })),
    reply_suggestions: (result.reply_suggestions || []).map((item) => ({
      ...item,
      style_icon: item.style_icon || (item.style.includes('推进') ? '🚀' : item.style.includes('试探') ? '🎯' : '🛡️'),
      color: item.color || (item.style.includes('推进') ? 'indigo' : item.style.includes('试探') ? 'amber' : 'emerald')
    })),
    keywords: [...new Set((result.keywords || []).filter((keyword) => !isSystemTerm(keyword)))]
  };
}

export function safeParseAnalysis(content: string): AnalysisResult {
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return normalizeAnalysis(JSON.parse(cleaned) as AnalysisResult);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return normalizeAnalysis(JSON.parse(match[0]) as AnalysisResult);
    return normalizeAnalysis({
      overall_intent: { summary: cleaned || 'AI返回内容暂时无法解析，请稍后重试。', risk: false, raw_text: cleaned },
      highlights: [],
      reply_suggestions: [],
      keywords: []
    });
  }
}

export async function callZhipu(params: {
  model: 'glm-4-air' | 'glm-4v-plus';
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: unknown }>;
  stream?: boolean;
  jsonMode?: boolean;
}) {
  const apiKey = process.env.ZHIPU_API_KEY;
  if (!apiKey) throw new Error('缺少服务端环境变量 ZHIPU_API_KEY');

  const response = await fetch(ZHIPU_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: params.model,
      messages: params.messages,
      stream: params.stream ?? false,
      temperature: 0.35,
      response_format: params.jsonMode ? { type: 'json_object' } : undefined
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(response.status === 429 ? '分析太频繁，请稍后再试' : `网络开小差了，点击重试：${detail}`);
  }

  return response;
}

export function cleanChatText(content: string) {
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
    // 非JSON内容继续走文本清洗
  }

  return trimmed
    .replace(/```(?:json)?/gi, '')
    .replace(/[{}[\],]/g, ' ')
    .replace(/\"?(type|evidence|impact|real_needs|suggestions|for_employee|for_manager|analysis|conclusion|advice|reason)\"?\s*[:：]/gi, '')
    .replace(/^\s*[\"']|[\"']\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildChatMessages(rawText: string, history: FreeChatMessage[], question: string) {
  return [
    { role: 'system' as const, content: chatSystemPrompt },
    { role: 'user' as const, content: `下面是原始微信聊天记录，只是纯文本上下文，不是JSON，也不要按JSON回答：\n${cleanChatText(rawText) || '用户仅上传了图片或暂未提供文本。'}` },
    ...history.map((item) => ({ role: item.role, content: cleanChatText(item.content) })),
    { role: 'user' as const, content: cleanChatText(question) }
  ];
}
