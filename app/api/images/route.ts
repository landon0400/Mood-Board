import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { prompts } = await req.json();

    if (!process.env.FAL_KEY || !prompts?.length) {
      return NextResponse.json({ images: [] });
    }

    const imagePrompts: string[] = prompts.slice(0, 10);

    const results = await Promise.allSettled(
      imagePrompts.map(async (prompt: string) => {
        const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
          method: 'POST',
          headers: {
            Authorization: `Key ${process.env.FAL_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt,
            image_size: 'landscape_4_3',
            num_inference_steps: 4,
            num_images: 1,
            enable_safety_checker: true,
          }),
        });

        if (!response.ok) {
          throw new Error(`FAL error ${response.status}`);
        }

        const data = await response.json();
        return (data.images?.[0]?.url as string) ?? null;
      })
    );

    const images = results
      .filter(
        (r): r is PromiseFulfilledResult<string> =>
          r.status === 'fulfilled' && Boolean(r.value)
      )
      .map((r) => r.value);

    return NextResponse.json({ images });
  } catch (error) {
    console.error('Images error:', error);
    return NextResponse.json({ images: [] });
  }
}
