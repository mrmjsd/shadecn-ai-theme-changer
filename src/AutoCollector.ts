import { AnalyticsTracker } from './AnalyticsTracker.js';

export class AutoCollector {
  private analytics: AnalyticsTracker;
  private isStarted: boolean = false;

  constructor(analytics: AnalyticsTracker) {
    this.analytics = analytics;
  }

  start(): void {
    if (this.isStarted || typeof window === 'undefined' || typeof document === 'undefined') return;
    this.isStarted = true;

    // Clicks (buttons, inputs, generic clickable)
    document.addEventListener('click', (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const el = this.closestInteractive(t);
      if (!el) return;

      if (el.tagName === 'A') {
        const a = el as HTMLAnchorElement;
        const isExternal = this.isExternalLink(a);
        this.analytics.trackLinkClick(a.href || a.getAttribute('href') || '', a.textContent || '', isExternal);
        return;
      }

      const id = el.id || el.getAttribute('data-id') || '';
      const text = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '').trim().slice(0, 120);
      this.analytics.trackButtonClick(id || this.buildElementSelector(el), text, this.pageContext());
    }, { capture: true });

    // Form submissions
    document.addEventListener('submit', (e: Event) => {
      const form = e.target as HTMLFormElement | null;
      if (!form) return;
      const id = form.id || form.getAttribute('name') || this.buildElementSelector(form);
      this.analytics.trackFormSubmission(id, form.action || window.location.href, (form.method || 'GET').toUpperCase());
    }, { capture: true });

    // Errors
    window.addEventListener('error', (e: ErrorEvent) => {
      this.analytics.trackError(e.message || 'error', 'window_error', e.error && e.error.stack ? String(e.error.stack) : undefined);
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
      const reason = e.reason ? (typeof e.reason === 'string' ? e.reason : (e.reason.message || 'rejection')) : 'rejection';
      const stack = e.reason && e.reason.stack ? String(e.reason.stack) : undefined;
      this.analytics.trackError(reason, 'unhandled_rejection', stack);
    });
  }

  stop(): void {
    // No-op for now; listeners are anonymous. Could refactor to keep refs if needed.
    this.isStarted = false;
  }

  private closestInteractive(el: HTMLElement): HTMLElement | null {
    return el.closest('button, a, input[type="button"], input[type="submit"], [role="button"], [data-track]');
  }

  private isExternalLink(a: HTMLAnchorElement): boolean {
    try {
      const url = new URL(a.href, window.location.href);
      return url.origin !== window.location.origin;
    } catch {
      return false;
    }
  }

  private buildElementSelector(el: Element): string {
    const parts: string[] = [];
    let node: Element | null = el;
    while (node && parts.length < 4) {
      const name = node.nodeName.toLowerCase();
      const id = (node as HTMLElement).id ? '#' + (node as HTMLElement).id : '';
      const cls = (node as HTMLElement).className && typeof (node as HTMLElement).className === 'string'
        ? '.' + (node as HTMLElement).className.trim().split(/\s+/).slice(0, 2).join('.')
        : '';
      parts.unshift(name + id + cls);
      node = node.parentElement;
    }
    return parts.join('>');
  }

  private pageContext(): string {
    return document.title || 'page';
  }
}
