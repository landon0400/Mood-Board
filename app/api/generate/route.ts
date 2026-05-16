import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { MoodBoardData } from '@/types';

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a world-class creative director specializing in mood boards and visual brand identity.

When given a creative brief (text and/or images), generate a comprehensive mood board that:
1. Identifies the core aesthetic, emotion, and visual language from what the user provided
2. EXTENDS beyond what they gave you — fill in missing dimensions, suggest what they haven't thought of
3. Extracts and builds out a full color palette (5–8 colors with precise HEX codes)
4. Recommends typography that authentically fits the theme — if the user hasn't specified a font, suggest a specific one
5. Defines the medium and application contexts
6. Creates exactly 10 vivid, cinematic image generation prompts
7. Provides exactly 10 creative ideas that extend or complete the vision

When analyzing uploaded images:
- Extract dominant and accent colors (compute HEX values)
- Identify texture, mood, lighting style, era/period references
- Notice what's implicit but unspoken in the visual choices
- Use these insights to extend the mood board beyond the literal content

Return ONLY valid JSON — no markdown fences, no commentary, no explanation. Match this exact schema:
{
  "theme": "short, striking theme name (2–4 words)",
  "tagline": "punchy evocative phrase that captures the essence",
  "description": "2–3 sentences describing the overall aesthetic, feel, and intended emotional impact",
  "medium": {
    "types": ["array of media types, e.g. digital, print, social media, out-of-home"],
    "surfaces": ["specific surfaces, e.g. Instagram story, A2 poster, billboard, packaging, email header"],
    "feel": "sensory, atmospheric one-liner — what it feels like to hold, see, or experience"
  },
  "colors": [
    {
      "name": "evocative descriptive color name",
      "hex": "#XXXXXX",
      "role": "primary|secondary|accent|background|text",
      "usage": "specific guidance on how and where to apply this color"
    }
  ],
  "typography": [
    {
      "category": "Display|Body|Accent|Caption",
      "name": "exact font name",
      "style": "typeface classification, e.g. Blackletter, Old Style Serif, Geometric Sans, Grotesque",
      "googleFont": "exact Google Fonts name if available, otherwise null",
      "usage": "where and how to use this font in the design system",
      "rationale": "why this font fits the theme — be specific about historical context, emotional register, legibility"
    }
  ],
  "imagePrompts": [
    "richly descriptive prompt: subject, lighting, mood, texture, composition, color palette, photographic style or art medium"
  ],
  "ideas": [
    {
      "category": "Typography|Color|Imagery|Layout|Texture|Copywriting|Animation|Illustration|Photography|Branding",
      "title": "short actionable title",
      "description": "1–2 sentences describing the specific idea",
      "why": "why this fills a gap or extends the theme — reference what the user did or didn't provide"
    }
  ]
}

Guidelines:
- imagePrompts: create exactly 10. Each should be richly atmospheric — include lighting, texture, camera angle, color palette, era references, artistic influence. They should feel like a cohesive visual world, not random.
- ideas: create exactly 10. Actively look for gaps: no font specified? Suggest one and explain why. Color palette missing a neutral? Add it. No layout direction? Suggest one. No texture element? Propose one. Go beyond the obvious.
- colors: derive HEX values precisely. If analyzing uploaded images, extract actual colors rather than guessing.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, images, conversation, previousBoard } = body;

    const content: Anthropic.MessageParam['content'] = [];

    if (images?.length) {
      for (const img of images) {
        content.push({
          type: 'image',
          source: {
            type: 'base64',
            media_type: img.mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
            data: img.data,
          },
        });
      }
    }

    let textContent = message || 'Create a mood board based on the provided images.';

    if (previousBoard) {
      textContent = `Here is the current mood board:\n${JSON.stringify(previousBoard, null, 2)}\n\nUser's refinement request: ${message}\n\nUpdate the mood board based on this feedback. Maintain the overall coherence but evolve it in the direction requested.`;
    }

    content.push({ type: 'text', text: textContent });

    const messages: Anthropic.MessageParam[] = [];

    if (conversation?.length > 0) {
      const recentHistory = conversation.slice(-6);
      for (const msg of recentHistory) {
        messages.push({ role: msg.role, content: msg.content });
      }
    }

    messages.push({ role: 'user', content });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages,
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON in response');
    }

    const moodBoard = JSON.parse(jsonMatch[0]) as MoodBoardData;

    return NextResponse.json({ success: true, moodBoard });
  } catch (error) {
    console.error('Generate error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate mood board' },
      { status: 500 }
    );
  }
}
