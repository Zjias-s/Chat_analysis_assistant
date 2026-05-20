'use client';

import Image from 'next/image';
import { ImagePlus, X } from 'lucide-react';
import { Badge, Button } from './ui';

export function ImageUploader({ imageBase64, onChange }: { imageBase64: string | null; onChange: (value: string | null) => void }) {
  const readFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        readFile(event.dataTransfer.files?.[0]);
      }}
      className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/80 p-3"
    >
      {imageBase64 ? (
        <div className="flex items-center gap-3">
          <Image src={imageBase64} alt="聊天截图缩略图" width={72} height={72} className="h-16 w-16 rounded-2xl object-cover" unoptimized />
          <div className="flex-1">
            <Badge className="bg-blue-100 text-blue-700">视觉分析模式已启用</Badge>
            <p className="mt-2 text-xs text-slate-500">将自动调用 glm-4v-plus 识别图片文字并分析。</p>
          </div>
          <Button className="bg-slate-100 text-slate-600" onClick={() => onChange(null)} type="button">
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center justify-center gap-2 py-3 text-sm text-slate-500">
          <ImagePlus className="h-4 w-4" /> 上传或拖拽聊天截图
          <input type="file" accept="image/*" className="hidden" onChange={(event) => readFile(event.target.files?.[0])} />
        </label>
      )}
    </div>
  );
}
