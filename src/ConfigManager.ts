export interface ThemeAIConfig {
  geminiApiKey: string | null;
  themeOutputPath: string | null; // Node: file path; Browser: suggested filename
}

const STORAGE_KEY = 'analytics_theme_ai_config';

export class ConfigManager {
  private cfg: ThemeAIConfig;

  constructor() {
    this.cfg = this.load();
  }

  setApiKey(key: string) {
    this.cfg.geminiApiKey = key;
    this.save();
  }

  setOutputPath(path: string) {
    this.cfg.themeOutputPath = path;
    this.save();
  }

  get(): ThemeAIConfig {
    return { ...this.cfg };
  }

  private load(): ThemeAIConfig {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) as ThemeAIConfig;
      }
    } catch {}
    return { geminiApiKey: null, themeOutputPath: null };
  }

  private save() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cfg));
      }
    } catch {}
  }
}
