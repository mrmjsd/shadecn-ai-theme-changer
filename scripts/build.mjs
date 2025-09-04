import { build } from 'esbuild';
import { readFileSync } from 'fs';

const banner = `/* Analytics Tracker - IIFE bundle */`;

async function run() {
  // ESM bundle (for modern builds/CDN ESM usage)
  await build({
    entryPoints: ['dist/index.js'],
    bundle: true,
    format: 'esm',
    sourcemap: true,
    outfile: 'dist/analytics-tracker.esm.js',
  });

  // IIFE bundle (plug-and-play <script> tag)
  // Exposes global 'analytics' and 'AnalyticsTrackerLib'
  await build({
    entryPoints: ['dist/index.js'],
    bundle: true,
    format: 'iife',
    globalName: 'AnalyticsTrackerLib',
    banner: { js: banner },
    footer: { js: `;if (typeof window !== 'undefined' && AnalyticsTrackerLib && AnalyticsTrackerLib.analytics) { window.analytics = AnalyticsTrackerLib.analytics; }` },
    sourcemap: true,
    outfile: 'dist/analytics-tracker.iife.js',
  });

  // Minified IIFE
  await build({
    entryPoints: ['dist/index.js'],
    bundle: true,
    format: 'iife',
    globalName: 'AnalyticsTrackerLib',
    minify: true,
    banner: { js: banner },
    footer: { js: `;if (typeof window !== 'undefined' && AnalyticsTrackerLib && AnalyticsTrackerLib.analytics) { window.analytics = AnalyticsTrackerLib.analytics; }` },
    sourcemap: false,
    outfile: 'dist/analytics-tracker.iife.min.js',
  });

  console.log('Bundles created: dist/analytics-tracker.esm.js, dist/analytics-tracker.iife.js, dist/analytics-tracker.iife.min.js');
}

run().catch((e) => { console.error(e); process.exit(1); });
