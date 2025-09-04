export class ThemeWriter {
  applyToDOM(css: string): void {
    if (typeof document === 'undefined') return;
    const STYLE_ID = 'analytics-theme-style';
    let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = css;
  }

  async save(css: string, outputPath?: string): Promise<void> {
    if (typeof window === 'undefined' && outputPath) {
      // Node environment: write file without importing node types at build time
      const dynamicImport: any = (Function('return import(arguments[0])')() as any);
      const fs: any = await dynamicImport('fs');
      await fs.promises.writeFile(outputPath, css, 'utf8');
      return;
    }
    // Browser: apply to DOM live (no download by default)
    this.applyToDOM(css);
  }
}
