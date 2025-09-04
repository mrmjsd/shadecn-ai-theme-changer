import { PageViewEvent, SessionData } from './types.js';
import { LocalStorageManager } from './LocalStorageManager.js';

export class PageViewTracker {
  private storageManager: LocalStorageManager;
  private sessionId: string;
  private currentPageStartTime: number;
  private currentPageTitle: string;
  private currentPageUrl: string;
  private referrer: string;
  private isTracking: boolean = false;
  private sessionTimeout: number = 30 * 60 * 1000; // 30 minutes
  private sessionTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(storageManager: LocalStorageManager) {
    this.storageManager = storageManager;
    this.sessionId = this.generateSessionId();
    this.currentPageStartTime = Date.now();
    this.currentPageTitle = this.getPageTitle();
    this.currentPageUrl = this.getCurrentUrl();
    this.referrer = this.getReferrer();
  }

  /**
   * Start tracking page views
   */
  start(): void {
    if (this.isTracking) return;
    
    this.isTracking = true;
    this.trackPageView();
    this.setupEventListeners();
    this.startSessionTimer();
    
    if (this.isDebugMode()) {
      console.log('Page view tracking started');
    }
  }

  /**
   * Stop tracking page views
   */
  stop(): void {
    if (!this.isTracking) return;
    
    this.isTracking = false;
    this.trackPageViewDuration();
    this.removeEventListeners();
    this.stopSessionTimer();
    
    if (this.isDebugMode()) {
      console.log('Page view tracking stopped');
    }
  }

  /**
   * Track current page view
   */
  private trackPageView(): void {
    const pageView: PageViewEvent = {
      id: this.generatePageViewId(),
      type: 'pageview',
      timestamp: Date.now(),
      sessionId: this.sessionId,
      pageUrl: this.currentPageUrl,
      referrer: this.referrer,
      userAgent: this.getUserAgent(),
      screenResolution: this.getScreenResolution(),
      timezone: this.getTimezone(),
      language: this.getLanguage(),
      title: this.currentPageTitle
    };

    // Save to localStorage
    this.storageManager.addPageView(pageView);

    // Update session
    this.updateSession();

    if (this.isDebugMode()) {
      console.log('Page view tracked:', pageView);
    }
  }

  /**
   * Track page view duration when leaving
   */
  private trackPageViewDuration(): void {
    const duration = Date.now() - this.currentPageStartTime;
    
    // Update the last page view with duration
    const data = this.storageManager.loadData();
    if (data && data.pageViews.length > 0) {
      const lastPageView = data.pageViews[data.pageViews.length - 1];
      if (lastPageView.sessionId === this.sessionId) {
        lastPageView.duration = duration;
        this.storageManager.saveData(data);
      }
    }
  }

  /**
   * Setup event listeners for page changes
   */
  private setupEventListeners(): void {
    if (typeof window === 'undefined') return;

    // Track page visibility changes
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));

    // Track beforeunload for accurate duration
    window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));

    // Track popstate for SPA navigation
    window.addEventListener('popstate', this.handlePopState.bind(this));

    // Track hash changes
    window.addEventListener('hashchange', this.handleHashChange.bind(this));

    // Track scroll depth
    this.setupScrollTracking();

    // Track time on page
    this.setupTimeTracking();
  }

  /**
   * Remove event listeners
   */
  private removeEventListeners(): void {
    if (typeof window === 'undefined') return;

    document.removeEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
    window.removeEventListener('beforeunload', this.handleBeforeUnload.bind(this));
    window.removeEventListener('popstate', this.handlePopState.bind(this));
    window.removeEventListener('hashchange', this.handleHashChange.bind(this));
  }

  /**
   * Handle page visibility changes
   */
  private handleVisibilityChange(): void {
    if (document.hidden) {
      // Page is hidden, track time spent
      this.trackPageViewDuration();
    } else {
      // Page is visible again, start new timing
      this.currentPageStartTime = Date.now();
    }
  }

  /**
   * Handle beforeunload event
   */
  private handleBeforeUnload(): void {
    this.trackPageViewDuration();
  }

  /**
   * Handle popstate (back/forward navigation)
   */
  private handlePopState(): void {
    this.handlePageChange();
  }

  /**
   * Handle hash changes
   */
  private handleHashChange(): void {
    this.handlePageChange();
  }

  /**
   * Handle page changes (URL, hash, etc.)
   */
  private handlePageChange(): void {
    // Track duration of current page
    this.trackPageViewDuration();

    // Update context for new page
    this.currentPageStartTime = Date.now();
    this.currentPageTitle = this.getPageTitle();
    this.currentPageUrl = this.getCurrentUrl();
    this.referrer = this.currentPageUrl;

    // Track new page view
    this.trackPageView();
  }

  /**
   * Setup scroll depth tracking
   */
  private setupScrollTracking(): void {
    if (typeof window === 'undefined') return;

    let maxScrollDepth = 0;
    const trackScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      
      if (scrollHeight > clientHeight) {
        const scrollDepth = Math.round((scrollTop / (scrollHeight - clientHeight)) * 100);
        if (scrollDepth > maxScrollDepth) {
          maxScrollDepth = scrollDepth;
          
          // Track significant scroll milestones
          if (scrollDepth % 25 === 0) { // Track every 25%
            this.trackScrollDepth(scrollDepth);
          }
        }
      }
    };

    window.addEventListener('scroll', trackScroll, { passive: true });
  }

  /**
   * Setup time tracking
   */
  private setupTimeTracking(): void {
    if (typeof window === 'undefined') return;

    // Track time every 30 seconds
    const timeInterval = setInterval(() => {
      if (!this.isTracking) {
        clearInterval(timeInterval);
        return;
      }
      
      const timeOnPage = Math.round((Date.now() - this.currentPageStartTime) / 1000);
      this.trackTimeOnPage(timeOnPage);
    }, 30000);

    // Clean up interval when tracking stops
    this.stop = () => {
      clearInterval(timeInterval);
      // ... existing stop logic
    };
  }

  /**
   * Start session timer
   */
  private startSessionTimer(): void {
    this.sessionTimer = setTimeout(() => {
      this.refreshSession();
    }, this.sessionTimeout);
  }

  /**
   * Stop session timer
   */
  private stopSessionTimer(): void {
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }
  }

  /**
   * Refresh session (create new session ID)
   */
  private refreshSession(): void {
    this.sessionId = this.generateSessionId();
    this.startSessionTimer();
    
    if (this.isDebugMode()) {
      console.log('Session refreshed:', this.sessionId);
    }
  }

  /**
   * Update session data
   */
  private updateSession(): void {
    const session: SessionData = {
      id: this.sessionId,
      startTime: Date.now(),
      lastActivity: Date.now(),
      pageViews: 1,
      events: 0,
      referrer: this.referrer
    };

    this.storageManager.updateSession(session);
  }

  /**
   * Generate unique page view ID
   */
  private generatePageViewId(): string {
    return `pv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get current page title
   */
  private getPageTitle(): string {
    if (typeof document !== 'undefined') {
      return document.title || 'Untitled';
    }
    return 'Untitled';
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
    if (typeof document !== 'undefined') {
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

  /**
   * Track scroll depth (called from scroll event)
   */
  private trackScrollDepth(depth: number): void {
    // This would typically call the EventTracker
    // For now, we'll just log it
    if (this.isDebugMode()) {
      console.log('Scroll depth tracked:', depth);
    }
  }

  /**
   * Track time on page (called from time interval)
   */
  private trackTimeOnPage(seconds: number): void {
    // This would typically call the EventTracker
    // For now, we'll just log it
    if (this.isDebugMode()) {
      console.log('Time on page tracked:', seconds);
    }
  }
}
