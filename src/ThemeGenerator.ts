import { UserPreferences } from './PreferenceEngine.js';

export interface ShadcnTheme {
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  muted: string;
  mutedForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
}

export class ThemeGenerator {
  generate(preferences: UserPreferences): ShadcnTheme {
    const hue = clamp(preferences.primaryHue ?? 220, 0, 360);
    const mode = preferences.darkModePreference ?? 'auto';
    const contrast = preferences.contrast ?? 'normal';
    const accentAgg = preferences.accentAggression ?? 'balanced';

    const bg = mode === 'dark' ? 10 : 98;
    const fg = mode === 'dark' ? 96 : 10;

    const primaryS = accentAgg === 'vibrant' ? 90 : accentAgg === 'soft' ? 55 : 70;
    const secondaryHue = (hue + 30) % 360;

    return {
      primary: hsl(hue, primaryS, mode === 'dark' ? 55 : 45),
      primaryForeground: hsl(hue, 100, mode === 'dark' ? 8 : 96),
      secondary: hsl(secondaryHue, 20, mode === 'dark' ? 35 : 65),
      secondaryForeground: hsl(secondaryHue, 80, mode === 'dark' ? 90 : 10),
      accent: hsl((hue + 300) % 360, 30, mode === 'dark' ? 40 : 60),
      accentForeground: hsl((hue + 300) % 360, 90, mode === 'dark' ? 92 : 8),
      background: hsl(0, 0, bg),
      foreground: hsl(0, 0, fg),
      card: hsl(0, 0, mode === 'dark' ? 12 : 100),
      cardForeground: hsl(0, 0, fg),
      popover: hsl(0, 0, mode === 'dark' ? 12 : 100),
      popoverForeground: hsl(0, 0, fg),
      muted: hsl(0, 0, mode === 'dark' ? 20 : 90),
      mutedForeground: hsl(0, 0, mode === 'dark' ? 70 : 30),
      destructive: hsl(0, 72, mode === 'dark' ? 45 : 52),
      destructiveForeground: hsl(0, 100, mode === 'dark' ? 95 : 5),
      border: hsl(0, 0, mode === 'dark' ? 18 : 88),
      input: hsl(0, 0, mode === 'dark' ? 18 : 88),
      ring: hsl(hue, 70, mode === 'dark' ? 50 : 50)
    };
  }
}

function hsl(h: number, s: number, l: number) {
  return `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
}

function clamp(v: number, min: number, max: number) { return Math.max(min, Math.min(max, v)); }
