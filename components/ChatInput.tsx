'use client';

import { useState, useRef, useCallback, KeyboardEvent } from 'react';
import { UploadedImage } from '@/types';

interface ChatInputProps {
  onSubmit: (message: string, images: UploadedImage[]) => void;
  isLoading: boolean;
  placeholder?: string;
  compact?: boolean;
}

export default function ChatInput({ onSubmit, isLoading, placeholder, compact }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));

    const processed = await Promise.all(
      imageFiles.slice(0, 5).map(
        (file) =>
          new Promise<UploadedImage>((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              const result = e.target?.result as string;
              const [header, data] = result.split(',');
              const mediaType = header.match(/data:([^;]+)/)?.[1] || 'image/jpeg';
              resolve({ preview: result, data, mediaType });
            };
            reader.readAsDataURL(file);
          })
      )
    );

    setImages((prev) => [...prev, ...processed].slice(0, 5));
  }, []);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const items = Array.from(e.clipboardData.items);
      const imageItems = items.filter((item) => item.type.startsWith('image/'));
      if (imageItems.length === 0) return;
      e.preventDefault();
      const files = imageItems.map((item) => item.getAsFile()).filter(Boolean) as File[];
      processFiles(files);
    },
    [processFiles]
  );

  const handleSubmit = () => {
    if ((!message.trim() && images.length === 0) || isLoading) return;
    onSubmit(message.trim(), images);
    setMessage('');
    setImages([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  };

  return (
    <div className="w-full max-w-3xl">
      <div
        className={`relative bg-[#141414] border rounded-2xl overflow-hidden transition-all duration-200 ${
          isDragging
            ? 'border-white/40 shadow-[0_0_0_1px_rgba(255,255,255,0.1)]'
            : 'border-white/10 hover:border-white/20 focus-within:border-white/25'
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          processFiles(e.dataTransfer.files);
        }}
      >
        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/5 z-10 pointer-events-none">
            <p className="text-white/40 text-sm font-mono">Drop images here</p>
          </div>
        )}

        {images.length > 0 && (
          <div className="flex gap-2 p-3 pb-0 flex-wrap">
            {images.map((img, i) => (
              <div key={i} className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 group">
                <img src={img.preview} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white/80 text-lg"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            autoResize();
          }}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder={
            placeholder ||
            'Describe your vision, theme, or feeling… e.g. "gothic marketing campaign, dramatic, high contrast"'
          }
          className="w-full bg-transparent text-white/80 placeholder-white/20 resize-none outline-none text-sm leading-relaxed p-4"
          style={{ minHeight: compact ? '52px' : '120px', maxHeight: '200px' }}
          disabled={isLoading}
        />

        <div className="flex items-center justify-between px-3 py-2 border-t border-white/5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="text-white/30 hover:text-white/60 transition-colors p-1.5 rounded-lg hover:bg-white/5 disabled:opacity-30"
              title="Upload reference images (or drag & drop)"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                />
              </svg>
            </button>
            <span className="text-white/15 text-[10px] font-mono">
              {images.length > 0
                ? `${images.length} image${images.length > 1 ? 's' : ''} attached`
                : 'drag & drop · paste · click'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-white/15 text-[10px] font-mono hidden sm:block">⌘↵</span>
            <button
              onClick={handleSubmit}
              disabled={isLoading || (!message.trim() && images.length === 0)}
              className="bg-white text-black text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-white/90 active:scale-95 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? 'Generating…' : 'Generate'}
            </button>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => e.target.files && processFiles(e.target.files)}
      />
    </div>
  );
}
