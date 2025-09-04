import { AnalyticsTracker } from './AnalyticsTracker.js';
import { EventTracker } from './ActionTracker.js';
import { PageViewTracker } from './PageViewTracker.js';
import { LocalStorageManager } from './LocalStorageManager.js';
import { AutoCollector } from './AutoCollector.js';
import { PreferenceEngine } from './PreferenceEngine.js';
import { ThemeGenerator } from './ThemeGenerator.js';
import { ThemeCssGenerator } from './ThemeCssGenerator.js';
import { ConfigManager } from './ConfigManager.js';
import { ThemeWriter } from './ThemeWriter.js';

// Initialize the analytics system
const analytics = new AnalyticsTracker();

// Export for use in other modules
export { analytics, AnalyticsTracker, EventTracker, PageViewTracker, LocalStorageManager, AutoCollector, PreferenceEngine, ThemeGenerator, ThemeCssGenerator, ConfigManager, ThemeWriter };

// Auto-start tracking if in browser environment
if (typeof window !== 'undefined') {
	analytics.start();
  // expose for console access
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  window.analytics = analytics;
  // start auto collection by default
  new AutoCollector(analytics).start();

  // expose a helper to generate theme via Gemini
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  window.generateThemeFromActivities = async function(apiKey) {
    const prefs = new PreferenceEngine();
    const data = analytics.getData();
    if (!data) throw new Error('No analytics data yet');
    const summary = prefs.summarizeActivity(data);
    const inferred = await prefs.inferPreferencesWithGemini(apiKey, summary);
    const theme = new ThemeGenerator().generate(inferred);
    return { summary, inferred, theme };
  };

  // configuration helpers
  const cfg = new ConfigManager();
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  window.configureThemeAI = function({ apiKey, outputPath }) {
    if (apiKey) cfg.setApiKey(apiKey);
    if (outputPath) cfg.setOutputPath(outputPath);
    return cfg.get();
  };
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  window.generateAndSaveTheme = async function() {
    const conf = cfg.get();
    if (!conf.geminiApiKey) throw new Error('Gemini API key not configured');
    const prefs = new PreferenceEngine();
    const data = analytics.getData();
    if (!data) throw new Error('No analytics data yet');
    const summary = prefs.summarizeActivity(data);
    const inferred = await prefs.inferPreferencesWithGemini(conf.geminiApiKey, summary);
    const theme = new ThemeGenerator().generate(inferred);
    const css = new ThemeCssGenerator().toCss(theme);
    const writer = new ThemeWriter();
    // Live update UI
    writer.applyToDOM(css);
    // Also persist when running in Node (or when output path explicitly set)
    if (conf.themeOutputPath) {
      await writer.save(css, conf.themeOutputPath);
    }
    return { summary, inferred, theme };
  };
}
