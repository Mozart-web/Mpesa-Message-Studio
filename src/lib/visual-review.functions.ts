import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

const dataUrl = z.string().startsWith('data:image/').max(12_000_000);

export const reviewVisualMatch = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ preview: dataUrl, exported: dataUrl, device: z.string().max(60), font: z.string().max(60) }))
  .handler(async ({ data }) => {
    const apiKey = process.env['LOVABLE_API_KEY'];
    if (!apiKey) return { ok: false as const, error: 'AI review is not configured.' };
    const prompt = `You are a UI QA reviewer. Image 1 is a capture of the LIVE PREVIEW of an Android SMS screen (device style: ${data.device}, status-bar font: ${data.font}). Image 2 is the EXPORTED image developers downloaded. Identify every visual mismatch between them (text wrapping, font differences, sizes, spacing, cropping, colors, icons, missing elements). For each, give: what differs, where, likely cause (e.g. web fonts not embedded, pixel ratio, overflow), and a specific CSS/layout fix. If they match, say so. Be concise; use a short markdown list, max 250 words.`;
    const res = await fetch('https://ai.gateway.lovable.dev/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Lovable-API-Key': apiKey, 'X-Lovable-AIG-SDK': 'fetch' },
      body: JSON.stringify({
        model: 'openai/gpt-6-astra', stream: true, store: false,
        reasoning: { effort: 'low', summary: 'auto' }, include: ['reasoning.encrypted_content'],
        input: [{ role: 'user', content: [
          { type: 'input_text', text: prompt },
          { type: 'input_image', image_url: data.preview },
          { type: 'input_image', image_url: data.exported },
        ] }],
      }),
    });
    if (!res.ok || !res.body) {
      const body = await res.text().catch(() => '');
      let message = body.slice(0, 300);
      try { message = JSON.parse(body)?.error?.message ?? JSON.parse(body)?.message ?? message; } catch { /* keep raw */ }
      if (res.status === 402) return { ok: false as const, error: message || 'AI credits are used up.' };
      if (res.status === 429) return { ok: false as const, error: 'Too many requests. Please wait a moment and try again.' };
      return { ok: false as const, error: `AI review failed (${res.status}). ${message}` };
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '', text = '', failure = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const evt = JSON.parse(payload);
          if (evt.type === 'response.output_text.delta') text += evt.delta;
          else if (evt.type === 'response.refusal.delta') failure += evt.delta;
          else if (evt.type === 'error' || evt.type === 'response.failed') failure = evt.error?.message ?? evt.response?.error?.message ?? 'The AI review failed.';
        } catch { /* partial */ }
      }
    }
    if (!text.trim()) return { ok: false as const, error: failure || 'The AI returned no review.' };
    return { ok: true as const, review: text.trim() };
  });
