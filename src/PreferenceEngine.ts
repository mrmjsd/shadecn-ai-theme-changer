import { TrackingData } from './types.js';

export interface UserPreferences {
  primaryHue?: number;
  darkModePreference?: 'light' | 'dark' | 'auto';
  contrast?: 'low' | 'normal' | 'high';
  prefersMinimalUI?: boolean;
  accentAggression?: 'soft' | 'balanced' | 'vibrant';
}

export class PreferenceEngine {
  summarizeActivity(data: TrackingData) {
    const totalEvents = data.events.length;
    const totalPageViews = data.pageViews.length;
    const topPaths = this.topValues(data.pageViews.map(p => new URL(p.pageUrl, 'http://local').pathname));
    const topEvents = this.topValues(data.events.map((e: any) => e.eventName || e.type));
    return { totalEvents, totalPageViews, topPaths, topEvents };
  }

  private topValues(values: (string | undefined)[], n = 5) {
    const count = new Map<string, number>();
    for (const v of values) if (v) count.set(v, (count.get(v) || 0) + 1);
    return Array.from(count.entries()).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ value: k, count: v }));
  }

  async inferPreferencesWithGemini(apiKey: string, summary: any): Promise<UserPreferences> {
    const prompt = `You are a UX personalization model. Given the user activity summary, infer UI preferences.
Activity summary: ${JSON.stringify(summary)}
Return JSON with keys: primaryHue (0-360), darkModePreference (light|dark|auto), contrast (low|normal|high), prefersMinimalUI (bool), accentAggression (soft|balanced|vibrant).`;

    // Gemini 1.5 Flash REST example
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });
    if (!res.ok) throw new Error('Gemini API error: ' + res.status);
    const json = await res.json();

    // Extract text
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    try {
      const obj = JSON.parse(text) as UserPreferences;
      return obj;
    } catch {
      // Fallback: naive parse
      return {} as UserPreferences;
    }
  }
}
