import { NextRequest } from 'next/server';
import { analysisSystemPrompt, callZhipu, corsHeaders, safeParseAnalysis } from '@/lib/ai';

export const runtime = 'nodejs';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

function encoderEvent(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  try {
    const { rawText, imageBase64, imageBase64List, regenerateSeed } = await request.json();
    const images = Array.isArray(imageBase64List) ? imageBase64List.filter(Boolean) : imageBase64 ? [imageBase64] : [];
    if (!rawText && images.length === 0) {
      return Response.json({ error: '请先粘贴聊天记录或上传截图' }, { status: 400, headers: corsHeaders });
    }

    const hasImage = images.length > 0;
    const analysisNonce = regenerateSeed || Date.now();
    const userContent = hasImage
      ? [
          { type: 'text', text: `请先识别所有图片中的微信聊天内容，再结合用户补充文本完成分析。补充文本只包含下面分隔线之间的内容，不要分析分隔线以外的任何系统信息。\n请求编号：${analysisNonce}\n---聊天记录开始---\n${rawText || '无'}\n---聊天记录结束---` },
          ...images.slice(0, 5).map((url: string) => ({ type: 'image_url', image_url: { url } }))
        ]
      : `请只分析下面分隔线之间的微信聊天记录，不要把分隔线、请求编号或其他系统字段当作聊天内容。\n请求编号：${analysisNonce}\n---聊天记录开始---\n${rawText}\n---聊天记录结束---`;

    const zhipuResponse = await callZhipu({
      model: hasImage ? 'glm-4v-plus' : 'glm-4-air',
      stream: true,
      jsonMode: true,
      messages: [
        { role: 'system', content: analysisSystemPrompt },
        { role: 'user', content: userContent }
      ]
    });

    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(encoder.encode(encoderEvent({ type: 'step', index: 0 })));
        const reader = zhipuResponse.body?.getReader();
        if (!reader) throw new Error('网络开小差了，点击重试');
        const decoder = new TextDecoder();
        let buffer = '';
        let content = '';
        let announcedStep = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const payload = line.replace(/^data:\s*/, '').trim();
            if (!payload || payload === '[DONE]') continue;
            try {
              const parsed = JSON.parse(payload);
              const delta = parsed.choices?.[0]?.delta?.content || '';
              if (delta) {
                content += delta;
                const nextStep = Math.min(3, Math.floor(content.length / 120));
                if (nextStep > announcedStep) {
                  announcedStep = nextStep;
                  controller.enqueue(encoder.encode(encoderEvent({ type: 'step', index: announcedStep })));
                }
                controller.enqueue(encoder.encode(encoderEvent({ type: 'chunk', content: delta })));
              }
            } catch {
              // 忽略上游非JSON心跳片段
            }
          }
        }

        try {
          const result = safeParseAnalysis(content);
          controller.enqueue(encoder.encode(encoderEvent({ type: 'result', result })));
        } catch {
          controller.enqueue(encoder.encode(encoderEvent({ type: 'result', result: safeParseAnalysis(content) })));
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive'
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '网络开小差了，点击重试';
    const status = message.includes('频繁') ? 429 : 500;
    return Response.json({ error: message }, { status, headers: corsHeaders });
  }
}
