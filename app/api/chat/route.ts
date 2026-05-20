import { NextRequest } from 'next/server';
import { buildChatMessages, callZhipu, corsHeaders } from '@/lib/ai';
import { FreeChatMessage } from '@/lib/types';

export const runtime = 'nodejs';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  try {
    const { rawText, question, history = [] } = (await request.json()) as {
      rawText: string;
      question: string;
      history: FreeChatMessage[];
    };

    if (!question?.trim()) {
      return Response.json({ error: '请输入你想追问的问题' }, { status: 400, headers: corsHeaders });
    }

    const response = await callZhipu({
      model: 'glm-4-air',
      messages: buildChatMessages(rawText, history, question),
      stream: true
    });

    return new Response(response.body, {
      status: 200,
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
