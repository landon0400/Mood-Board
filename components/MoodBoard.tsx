'use client';

import { useEffect, useState } from 'react';
import { MoodBoardData } from '@/types';

interface MoodBoardProps {
  data: MoodBoardData;
  isGeneratingImages?: boolean;
}

const IDEA_BADGE: Record<string, string> = {
  Typography:  'bg-violet-500/10 text-violet-300 border-violet-500/20',
  Color:       'bg-amber-500/10  text-amber-300  border-amber-500/20',
  Imagery:     'bg-cyan-500/10   text-cyan-300   border-cyan-500/20',
  Layout:      'bg-green-500/10  text-green-300  border-green-500/20',
  Texture:     'bg-orange-500/10 text-orange-300 border-orange-500/20',
  Copywriting: 'bg-rose-500/10   text-rose-300   border-rose-500/20',
  Animation:   'bg-blue-500/10   text-blue-300   border-blue-500/20',
  Illustration:'bg-pink-500/10   text-pink-300   border-pink-500/20',
  Photography: 'bg-teal-500/10   text-teal-300   border-teal-500/20',
  Branding:    'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
};

function copyToClipboard(text: string) {
  navigator.clipboard?.writeText(text).catch(() => null);
}

function ColorSwatch({ color }: { color: MoodBoardData['colors'][0] }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyToClipboard(color.hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col items-center gap-2 group">
      <button
        onClick={handleCopy}
        className="w-16 h-16 rounded-full shadow-lg ring-2 ring-transparent hover:ring-white/20 transition-all relative overflow-hidden"
        style={{ backgroundColor: color.hex }}
        title={`Copy ${color.hex}`}
      >
        <span
          className="absolute inset-0 flex items-center justify-center text-[9px] font-mono transition-opacity"
          style={{
            opacity: copied ? 1 : 0,
            color: isLightColor(color.hex) ? '#000' : '#fff',
            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
          }}
        >
          {copied ? '✓' : 'COPY'}
        </span>
        <span
          className="absolute inset-0 flex items-center justify-center text-[9px] font-mono opacity-0 group-hover:opacity-100 transition-opacity"
          style={{
            color: isLightColor(color.hex) ? '#000' : '#fff',
            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
          }}
        >
          COPY
        </span>
      </button>
      <div className="text-center space-y-0.5">
        <p className="text-white/80 text-xs font-medium leading-tight">{color.name}</p>
        <p className="text-white/30 text-[10px] font-mono">{color.hex}</p>
        <p className="text-white/20 text-[10px] capitalize">{color.role}</p>
      </div>
      <p className="text-white/20 text-[10px] text-center leading-snug max-w-[80px] hidden group-hover:block absolute mt-24 bg-[#1a1a1a] border border-white/10 rounded p-1.5 z-10 whitespace-normal">
        {color.usage}
      </p>
    </div>
  );
}

function isLightColor(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 128;
}

function ImageGrid({ data, isGeneratingImages }: { data: MoodBoardData; isGeneratingImages?: boolean }) {
  const hasImages = data.generatedImages && data.generatedImages.length > 0;
  const items = hasImages ? data.generatedImages! : data.imagePrompts.slice(0, 10);

  const gridLayouts = [
    'col-span-2 row-span-2',
    '',
    '',
    '',
    'col-span-2',
    '',
    '',
    'col-span-2',
    '',
    '',
  ];

  return (
    <div className="grid grid-cols-3 gap-3 auto-rows-[140px]">
      {items.map((item, i) => (
        <div
          key={i}
          className={`relative overflow-hidden rounded-xl bg-white/[0.03] border border-white/[0.06] group ${gridLayouts[i] || ''}`}
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {hasImages ? (
            <>
              <img
                src={item}
                alt={data.imagePrompts[i] || ''}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                <p className="text-white/70 text-[11px] leading-relaxed line-clamp-3">
                  {data.imagePrompts[i]}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full p-3 relative">
              {isGeneratingImages && (
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] to-transparent animate-pulse rounded-xl" />
              )}
              <p className="text-white/20 text-[11px] leading-relaxed text-center line-clamp-5 z-10">
                {item}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function MoodBoard({ data, isGeneratingImages }: MoodBoardProps) {
  useEffect(() => {
    const fonts = data.typography.filter((t) => t.googleFont).map((t) => t.googleFont!.replace(/ /g, '+'));
    if (fonts.length === 0) return;

    const existing = document.querySelector('#mood-board-fonts');
    if (existing) existing.remove();

    const link = document.createElement('link');
    link.id = 'mood-board-fonts';
    link.href = `https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${f}:wght@400;700`).join('&')}&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    return () => {
      document.querySelector('#mood-board-fonts')?.remove();
    };
  }, [data.typography]);

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-16 animate-fade-in">

      {/* ── Header ── */}
      <header className="space-y-5 border-b border-white/5 pb-12">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-white/25 text-[10px] font-mono tracking-[0.25em] uppercase">Mood Board</p>
            <h1 className="text-5xl sm:text-7xl font-bold text-white tracking-tight leading-none">
              {data.theme}
            </h1>
            <p className="text-white/40 text-lg sm:text-xl italic font-light">{data.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {data.medium.types.map((type) => (
              <span
                key={type}
                className="text-[10px] font-mono text-white/30 bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-md"
              >
                {type}
              </span>
            ))}
          </div>
        </div>
        <p className="text-white/45 text-base leading-relaxed max-w-3xl">{data.description}</p>
        <p className="text-white/20 text-sm italic">&ldquo;{data.medium.feel}&rdquo;</p>
      </header>

      {/* ── Color Palette ── */}
      <section>
        <SectionLabel>Color Palette</SectionLabel>
        <div className="mt-6 flex flex-wrap gap-6">
          {data.colors.map((color) => (
            <ColorSwatch key={color.hex} color={color} />
          ))}
        </div>
        {/* Continuous color strip */}
        <div className="mt-6 h-2 rounded-full overflow-hidden flex">
          {data.colors.map((color, i) => (
            <div
              key={i}
              className="flex-1 transition-all hover:flex-[2]"
              style={{ backgroundColor: color.hex }}
              title={color.name}
            />
          ))}
        </div>
      </section>

      {/* ── Typography + Images (two-column) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* Typography */}
        <section className="lg:col-span-1 space-y-5">
          <SectionLabel>Typography</SectionLabel>
          <div className="space-y-4">
            {data.typography.map((font) => (
              <div
                key={font.name}
                className="bg-white/[0.025] border border-white/[0.07] rounded-xl p-5 space-y-3 hover:border-white/[0.12] hover:bg-white/[0.04] transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-mono text-white/30 bg-white/[0.06] border border-white/[0.08] px-2 py-0.5 rounded uppercase tracking-wider">
                    {font.category}
                  </span>
                  <span className="text-[10px] text-white/20 text-right leading-tight">{font.style}</span>
                </div>
                <div>
                  <p
                    className="text-2xl text-white/90 leading-tight"
                    style={{
                      fontFamily: font.googleFont ? `'${font.googleFont}', serif` : 'inherit',
                    }}
                  >
                    {font.name}
                  </p>
                  <p
                    className="text-sm text-white/35 mt-1.5 leading-relaxed"
                    style={{
                      fontFamily: font.googleFont ? `'${font.googleFont}', serif` : 'inherit',
                    }}
                  >
                    The quick brown fox jumps over the lazy dog
                  </p>
                </div>
                <p className="text-[11px] text-white/25 leading-relaxed">{font.usage}</p>
                <p className="text-[11px] text-white/20 italic leading-relaxed border-t border-white/5 pt-2.5">
                  {font.rationale}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Image Gallery */}
        <section className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <SectionLabel>Visual References</SectionLabel>
            {isGeneratingImages && (
              <div className="flex items-center gap-2 text-white/25 text-[10px] font-mono">
                <div className="w-3 h-3 rounded-full border border-white/30 border-t-transparent animate-spin" />
                Generating images…
              </div>
            )}
          </div>
          <ImageGrid data={data} isGeneratingImages={isGeneratingImages} />
        </section>
      </div>

      {/* ── Creative Ideas ── */}
      <section>
        <SectionLabel>Creative Ideas & Directions</SectionLabel>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.ideas.map((idea, i) => (
            <div
              key={i}
              className="bg-white/[0.025] border border-white/[0.07] rounded-xl p-5 space-y-3 hover:border-white/[0.12] hover:bg-white/[0.04] transition-all"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <span
                className={`inline-block text-[10px] font-mono border px-2 py-0.5 rounded uppercase tracking-wider ${
                  IDEA_BADGE[idea.category] || 'bg-white/[0.05] text-white/30 border-white/[0.08]'
                }`}
              >
                {idea.category}
              </span>
              <div>
                <h3 className="text-white/85 text-sm font-semibold leading-snug">{idea.title}</h3>
                <p className="text-white/40 text-[12px] mt-1.5 leading-relaxed">{idea.description}</p>
              </div>
              <p className="text-white/20 text-[11px] italic leading-relaxed border-t border-white/[0.06] pt-2.5">
                {idea.why}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Application Surfaces ── */}
      <section className="border-t border-white/[0.06] pt-10">
        <SectionLabel>Application Surfaces</SectionLabel>
        <div className="mt-5 flex flex-wrap gap-2.5">
          {data.medium.surfaces.map((surface) => (
            <span
              key={surface}
              className="text-sm text-white/45 bg-white/[0.03] border border-white/[0.07] px-4 py-1.5 rounded-full hover:border-white/[0.14] hover:text-white/60 transition-all"
            >
              {surface}
            </span>
          ))}
        </div>
      </section>
    </article>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-mono text-white/25 tracking-[0.25em] uppercase">{children}</p>
  );
}
