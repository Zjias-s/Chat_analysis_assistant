'use client';

import Image from 'next/image';
import { Paperclip, Loader2, X } from 'lucide-react';
import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Button } from '@/components/ui';

export interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  base64: string;
  loading?: boolean;
}

const maxImageCount = 5;
const maxImageSize = 5 * 1024 * 1024;

export function InputState({ rawText, images, ocrText, ocrLoading, ocrStatus, onRawTextChange, onImagesChange, onAnalyze, onToast }: {
  rawText: string;
  images: UploadedImage[];
  ocrText: string;
  ocrLoading: boolean;
  ocrStatus: string;
  onRawTextChange: (value: string) => void;
  onImagesChange: (value: UploadedImage[]) => void;
  onAnalyze: () => void;
  onToast: (message: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [ocrExpanded, setOcrExpanded] = useState(true);

  function fileToBase64(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('图片读取失败，请重试'));
      reader.readAsDataURL(file);
    });
  }

  async function addFiles(fileList: FileList | File[]) {
    const imageFiles = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (!imageFiles.length) return;

    const availableSlots = maxImageCount - images.length;
    if (availableSlots <= 0) {
      onToast('最多支持5张图片');
      return;
    }

    const validFiles: File[] = [];
    for (const file of imageFiles) {
      if (validFiles.length >= availableSlots) {
        onToast('最多支持5张图片');
        break;
      }
      if (file.size > maxImageSize) {
        onToast('单张图片不超过5MB');
        continue;
      }
      validFiles.push(file);
    }

    if (!validFiles.length) return;

    const placeholders: UploadedImage[] = validFiles.map((file) => ({
      id: `${Date.now()}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
      base64: '',
      loading: true
    }));
    onImagesChange([...images, ...placeholders]);

    const resolved = await Promise.all(
      placeholders.map(async (item) => {
        try {
          return { ...item, base64: await fileToBase64(item.file), loading: false };
        } catch {
          onToast('图片读取失败，请重试');
          URL.revokeObjectURL(item.preview);
          return null;
        }
      })
    );

    const okItems = resolved.filter(Boolean) as UploadedImage[];
    onImagesChange([...images, ...okItems]);
  }

  function removeImage(id: string) {
    const target = images.find((item) => item.id === id);
    if (target?.preview.startsWith('blob:')) URL.revokeObjectURL(target.preview);
    onImagesChange(images.filter((item) => item.id !== id));
  }

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) void addFiles(event.target.files);
    event.target.value = '';
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void addFiles(event.dataTransfer.files);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-200 animate-fade-in">
      <section className="w-full max-w-2xl text-center">
        <h1 className="text-2xl font-bold text-slate-100">💬 聊天分析助手</h1>
        <p className="mt-2 text-sm text-slate-400">粘贴微信聊天记录，一键洞察潜台词</p>

        <div
          className={`mt-8 overflow-hidden rounded-xl border bg-slate-900 text-left shadow-2xl shadow-black/30 transition ${dragging ? 'border-dashed border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-700 hover:border-slate-600 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20'}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <textarea
            value={rawText}
            onChange={(event) => onRawTextChange(event.target.value)}
            onPaste={(event) => {
              const files = Array.from(event.clipboardData.items)
                .filter((item) => item.type.startsWith('image/'))
                .map((item) => item.getAsFile())
                .filter((file): file is File => Boolean(file));
              if (files.length) void addFiles(files);
            }}
            className="min-h-[180px] w-full resize-none border-0 bg-transparent p-4 text-sm text-slate-200 outline-none placeholder:text-slate-500 focus:ring-0"
            placeholder="把微信聊天记录粘贴到这里，尽量保留昵称、时间和换行格式..."
          />

          {images.length > 0 && (
            <div className="border-t border-slate-800 px-4 py-3">
              <div className="flex gap-3 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {images.map((image) => (
                  <div key={image.id} className="relative h-16 w-16 shrink-0">
                    <Image src={image.preview} width={64} height={64} alt="已上传图片" className={`h-16 w-16 rounded-md border border-slate-700 object-cover ${image.loading ? 'opacity-50' : ''}`} unoptimized />
                    {image.loading && <Loader2 className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 animate-spin text-slate-200" />}
                    <button type="button" onClick={() => removeImage(image.id)} className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800/80 text-slate-300 transition hover:bg-rose-500 hover:text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(ocrStatus || ocrText) && (
            <div className="border-t border-slate-800 px-4 py-3 text-left">
              <button type="button" onClick={() => setOcrExpanded((value) => !value)} className="flex w-full items-center justify-between text-xs text-slate-400 hover:text-slate-200">
                <span>{ocrStatus || '✅ 已识别截图文字'}</span>
                <span>{ocrExpanded ? '收起' : '展开'}</span>
              </button>
              {ocrExpanded && ocrText && (
                <pre className="mt-3 max-h-36 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs leading-5 text-slate-400">{ocrText}</pre>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-slate-800 bg-slate-900/50 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex shrink-0 items-center gap-2 text-sm text-slate-300 transition hover:text-indigo-300">
                <Paperclip className="h-4 w-4" /> 上传图片
              </button>
              <span className="text-xs text-slate-500">支持拖拽、粘贴、点击上传</span>
            </div>
            <span className="shrink-0 text-right text-xs text-slate-500">{images.length ? `${images.length}张` : ''}</span>
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileSelect} />
          </div>
        </div>

        <Button onClick={onAnalyze} disabled={ocrLoading || (!rawText.trim() && !images.length)} className="mt-6 bg-indigo-600 px-8 py-3 text-white hover:bg-indigo-500">{ocrLoading ? '🔍 正在识别截图...' : '🔍 开始分析'}</Button>
        <p className="mt-8 text-xs text-slate-500">本工具仅作沟通辅助参考，聊天记录不会被存储</p>
      </section>
    </main>
  );
}
