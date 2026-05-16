'use client';

import { useRef, useState } from 'react';
import ChatInput from '@/components/ChatInput';
import MoodBoard from '@/components/MoodBoard';
import { ConversationMessage, MoodBoardData, UploadedImage } from '@/types';

export default function Home() {
  const [moodBoard, setMoodBoard] = useState<MoodBoardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const boardRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (message: string, images: UploadedImage[]) => {
    setIsLoading(true);
    setError(null);

    try {
      const generateRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          images: images.map((img) => ({ data: img.data, mediaType: img.mediaType })),
          conversation: conversation.slice(-6),
          previousBoard: moodBoard,
        }),
      });

      if (!generateRes.ok) throw new Error('Generation failed');

      const { moodBoard: data, error: apiError } = await generateRes.json();
      if (apiError) throw new Error(apiError);

      setMoodBoard(data);
      setConversation((prev) => [
        ...prev,
        { role: 'user', content: message },
        { role: 'assistant', content: JSON.stringify(data) },
      ]);

      setTimeout(() => boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);

      if (data.imagePrompts?.length > 0) {
        setIsGeneratingImages(true);
        try {
          const imgRes = await fetch('/api/images', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompts: data.imagePrompts }),
          });
          const { images: generatedImages } = await imgRes.json();
          if (generatedImages?.length > 0) {
            setMoodBoard((prev) => (prev ? { ...prev, generatedImages } : null));
          }
        } finally {
          setIsGeneratingImages(false);
        }
      }
    } catch (err) {
      setError('Something went wrong. Check your API key and try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0A0A0A]">
      {/* ── Input Section ── */}
      <section
        className={`flex flex-col items-center justify-center px-4 transition-all duration-500 ${
          moodBoard ? 'py-12 border-b border-white/[0.05]' : 'min-h-screen'
        }`}
      >
        {!moodBoard && (
          <div className="text-center mb-10 space-y-5 max-w-2xl animate-slide-up">
            <div className="inline-flex items-center gap-3 text-[10px] font-mono text-white/20 tracking-[0.25em] uppercase">
              <span className="w-10 h-px bg-white/10" />
              Mood Board Generator
              <span className="w-10 h-px bg-white/10" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
              Turn your vision into<br />
              <span className="text-white/40">a visual language</span>
            </h1>
            <p className="text-white/30 text-base leading-relaxed">
              Brain dump your ideas. Attach reference images. Get a complete mood board with color
              palettes, typography, AI-generated imagery, and up to 10 creative directions.
            </p>
          </div>
        )}

        {moodBoard && (
          <p className="text-white/25 text-xs font-mono tracking-[0.15em] uppercase mb-5">
            Refine your mood board
          </p>
        )}

        <ChatInput
          onSubmit={handleSubmit}
          isLoading={isLoading}
          compact={!!moodBoard}
          placeholder={
            moodBoard
              ? 'Refine your mood board… e.g. "make it more romantic, add warmer tones"'
              : 'Describe your vision, theme, or feeling… e.g. "gothic marketing campaign, dramatic, high contrast"'
          }
        />

        {error && <p className="mt-4 text-red-400/80 text-sm font-mono">{error}</p>}
      </section>

      {/* ── Loading ── */}
      {isLoading && !moodBoard && (
        <section className="flex flex-col items-center justify-center py-28 gap-6">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-full border border-white/8 animate-ping" />
            <div
              className="absolute inset-1 rounded-full border border-white/15 animate-spin"
              style={{ animationDuration: '2.5s' }}
            />
            <div className="absolute inset-3 rounded-full bg-white/5" />
          </div>
          <div className="text-center space-y-1">
            <p className="text-white/50 text-sm font-mono">Generating your mood board</p>
            <p className="text-white/20 text-xs">Analyzing your vision and extending it</p>
          </div>
        </section>
      )}

      {/* ── Mood Board ── */}
      {moodBoard && (
        <div ref={boardRef}>
          <MoodBoard data={moodBoard} isGeneratingImages={isGeneratingImages} />
        </div>
      )}
    </main>
  );
}
