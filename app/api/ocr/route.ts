import { NextRequest } from 'next/server';
import { callZhipu, corsHeaders } from '@/lib/ai';

export const runtime = 'nodejs';

const ocrSystemPrompt = '你是一个微信聊天截图OCR识别专家。请识别图片中的微信聊天记录，按原格式输出所有对话内容，保留昵称、时间和消息内容。只输出识别到的文字，不要添加任何解释。';

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  try {
    const { imageBase64 } = await request.json();
    if (!imageBase64) {
      return Response.json({ error: '缺少需要识别的图片' }, { status: 400, headers: corsHeaders });
    }

    const imageUrl = String(imageBase64).startsWith('data:') ? imageBase64 : `data:image/png;base64,${imageBase64}`;
    const response = await callZhipu({
      model: 'glm-4v-plus',
      messages: [
        { role: 'system', content: ocrSystemPrompt },
        { role: 'user', content: [{ type: 'image_url', image_url: { url: imageUrl } }] }
      ]
    });

    const data = await response.json();
    const text = String(data?.choices?.[0]?.message?.content || '').trim();
    return Response.json({ text }, { headers: corsHeaders });
  } catch (error) {
    const message = error instanceof Error ? error.message : '截图识别失败，请检查图片清晰度';
    return Response.json({ error: message }, { status: 500, headers: corsHeaders });
  }
}
