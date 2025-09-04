import { CustomEvent, AnalyticsEvent } from './types.js';
import { LocalStorageManager } from './LocalStorageManager.js';

export class EventTracker {
  private storageManager: LocalStorageManager;
  private sessionId: string;
  private currentUrl: string;
  private referrer: string;

  constructor(storageManager: LocalStorageManager) {
    this.storageManager = storageManager;
    this.sessionId = this.generateSessionId();
    this.currentUrl = this.getCurrentUrl();
    this.referrer = this.getReferrer();
  }

  /**
   * Track a custom event
   */
  trackEvent(
    eventName: string,
    eventValue?: number,
    eventKey?: string,
    customData?: Record<string, any>
  ): string {
    const event: CustomEvent = {
      id: this.generateEventId(),
      type: 'custom',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      pageUrl: this.currentUrl,
      referrer: this.referrer,
      userAgent: this.getUserAgent(),
      screenResolution: this.getScreenResolution(),
      timezone: this.getTimezone(),
      language: this.getLanguage(),
      eventName,
      eventValue,
      eventKey,
      customData
    };

    // Save to localStorage
    this.storageManager.addEvent(event);

    // Log for debugging
    if (this.isDebugMode()) {
      console.log('Event tracked:', event);
    }

    return event.id;
  }

  /**
   * Track button click events
   */
  trackButtonClick(
    buttonId: string,
    buttonText?: string,
    pageContext?: string
  ): string {
    return this.trackEvent('button_click', 1, buttonId, {
      buttonText,
      pageContext,
      elementType: 'button'
    });
  }

  /**
   * Track form submissions
   */
  trackFormSubmission(
    formId: string,
    formAction?: string,
    formMethod?: string
  ): string {
    return this.trackEvent('form_submission', 1, formId, {
      formAction,
      formMethod,
      elementType: 'form'
    });
  }

  /**
   * Track link clicks
   */
  trackLinkClick(
    linkUrl: string,
    linkText?: string,
    isExternal?: boolean
  ): string {
    return this.trackEvent('link_click', 1, linkUrl, {
      linkText,
      isExternal,
      elementType: 'link'
    });
  }

  /**
   * Track scroll depth
   */
  trackScrollDepth(depth: number): string {
    return this.trackEvent('scroll_depth', depth, 'scroll', {
      elementType: 'scroll',
      depthPercentage: depth
    });
  }

  /**
   * Track time spent on page
   */
  trackTimeOnPage(seconds: number): string {
    return this.trackEvent('time_on_page', seconds, 'time', {
      elementType: 'time',
      timeInSeconds: seconds
    });
  }

  /**
   * Track video interactions
   */
  trackVideoEvent(
    eventType: 'play' | 'pause' | 'stop' | 'seek' | 'complete',
    videoId: string,
    currentTime?: number,
    duration?: number
  ): string {
    return this.trackEvent(`video_${eventType}`, currentTime || 0, videoId, {
      eventType,
      currentTime,
      duration,
      elementType: 'video'
    });
  }

  /**
   * Track search queries
   */
  trackSearch(
    query: string,
    resultsCount?: number,
    searchType?: string
  ): string {
    return this.trackEvent('search', resultsCount || 0, query, {
      searchType,
      elementType: 'search',
      queryLength: query.length
    });
  }

  /**
   * Track file downloads
   */
  trackDownload(
    fileName: string,
    fileSize?: number,
    fileType?: string
  ): string {
    return this.trackEvent('download', fileSize || 0, fileName, {
      fileType,
      elementType: 'download'
    });
  }

  /**
   * Track errors
   */
  trackError(
    errorMessage: string,
    errorType: string,
    stackTrace?: string
  ): string {
    return this.trackEvent('error', 1, errorType, {
      errorMessage,
      stackTrace,
      elementType: 'error'
    });
  }

  /**
   * Update current URL and referrer
   */
  updatePageContext(url: string, referrer?: string): void {
    this.currentUrl = url;
    if (referrer) {
      this.referrer = referrer;
    }
  }

  /**
   * Generate unique event ID
   */
  private generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get current URL
   */
  private getCurrentUrl(): string {
    if (typeof window !== 'undefined') {
      return window.location.href;
    }
    return '';
  }

  /**
   * Get referrer
   */
  private getReferrer(): string {
    if (typeof window !== 'undefined') {
      return document.referrer || '';
    }
    return '';
  }

  /**
   * Get user agent
   */
  private getUserAgent(): string {
    if (typeof navigator !== 'undefined') {
      return navigator.userAgent;
    }
    return '';
  }

  /**
   * Get screen resolution
   */
  private getScreenResolution(): string {
    if (typeof screen !== 'undefined') {
      return `${screen.width}x${screen.height}`;
    }
    return '';
  }

  /**
   * Get timezone
   */
  private getTimezone(): string {
    if (typeof Intl !== 'undefined') {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    }
    return '';
  }

  /**
   * Get language
   */
  private getLanguage(): string {
    if (typeof navigator !== 'undefined') {
      return navigator.language || navigator.languages?.[0] || '';
    }
    return '';
  }

  /**
   * Check if debug mode is enabled
   */
  private isDebugMode(): boolean {
    if (typeof window !== 'undefined') {
      return window.localStorage?.getItem('analytics_debug') === 'true';
    }
    return false;
  }
}
