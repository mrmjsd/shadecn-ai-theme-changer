import { AnalyticsConfig, TrackingData } from './types.js';
import { LocalStorageManager } from './LocalStorageManager.js';
import { EventTracker } from './ActionTracker.js';
import { PageViewTracker } from './PageViewTracker.js';

export class AnalyticsTracker {
  private config: AnalyticsConfig;
  private storageManager: LocalStorageManager;
  private eventTracker: EventTracker;
  private pageViewTracker: PageViewTracker;
  private isInitialized: boolean = false;

  constructor(config: Partial<AnalyticsConfig> = {}) {
    this.config = {
      enablePageViews: true,
      enableEvents: true,
      enableSessionTracking: true,
      localStorageKey: 'analytics_data',
      maxStorageSize: 5 * 1024 * 1024, // 5MB
      sessionTimeout: 30 * 60 * 1000, // 30 minutes
      enableDebug: false,
      ...config
    };

    this.storageManager = new LocalStorageManager(
      this.config.localStorageKey,
      this.config.maxStorageSize
    );

    this.eventTracker = new EventTracker(this.storageManager);
    this.pageViewTracker = new PageViewTracker(this.storageManager);

    // Enable debug mode if configured
    if (this.config.enableDebug && typeof window !== 'undefined') {
      window.localStorage.setItem('analytics_debug', 'true');
    }
  }

  /**
   * Initialize and start the analytics tracker
   */
  start(): void {
    if (this.isInitialized) return;

    try {
      if (this.config.enablePageViews) {
        this.pageViewTracker.start();
      }

      this.isInitialized = true;

      if (this.config.enableDebug) {
        console.log('Analytics tracker started successfully');
        console.log('Configuration:', this.config);
      }
    } catch (error) {
      console.error('Failed to start analytics tracker:', error);
    }
  }

  /**
   * Stop the analytics tracker
   */
  stop(): void {
    if (!this.isInitialized) return;

    try {
      if (this.config.enablePageViews) {
        this.pageViewTracker.stop();
      }

      this.isInitialized = false;

      if (this.config.enableDebug) {
        console.log('Analytics tracker stopped');
      }
    } catch (error) {
      console.error('Failed to stop analytics tracker:', error);
    }
  }

  /**
   * Track a custom event
   */
  trackEvent(
    eventName: string,
    eventValue?: number,
    eventKey?: string,
    customData?: Record<string, any>
  ): string | null {
    if (!this.config.enableEvents) {
      console.warn('Event tracking is disabled');
      return null;
    }

    try {
      return this.eventTracker.trackEvent(eventName, eventValue, eventKey, customData);
    } catch (error) {
      console.error('Failed to track event:', error);
      return null;
    }
  }

  /**
   * Track button click
   */
  trackButtonClick(
    buttonId: string,
    buttonText?: string,
    pageContext?: string
  ): string | null {
    return this.eventTracker.trackButtonClick(buttonId, buttonText, pageContext);
  }

  /**
   * Track form submission
   */
  trackFormSubmission(
    formId: string,
    formAction?: string,
    formMethod?: string
  ): string | null {
    return this.eventTracker.trackFormSubmission(formId, formAction, formMethod);
  }

  /**
   * Track link click
   */
  trackLinkClick(
    linkUrl: string,
    linkText?: string,
    isExternal?: boolean
  ): string | null {
    return this.eventTracker.trackLinkClick(linkUrl, linkText, isExternal);
  }

  /**
   * Track scroll depth
   */
  trackScrollDepth(depth: number): string | null {
    return this.eventTracker.trackScrollDepth(depth);
  }

  /**
   * Track time on page
   */
  trackTimeOnPage(seconds: number): string | null {
    return this.eventTracker.trackTimeOnPage(seconds);
  }

  /**
   * Track video interaction
   */
  trackVideoEvent(
    eventType: 'play' | 'pause' | 'stop' | 'seek' | 'complete',
    videoId: string,
    currentTime?: number,
    duration?: number
  ): string | null {
    return this.eventTracker.trackVideoEvent(eventType, videoId, currentTime, duration);
  }

  /**
   * Track search query
   */
  trackSearch(
    query: string,
    resultsCount?: number,
    searchType?: string
  ): string | null {
    return this.eventTracker.trackSearch(query, resultsCount, searchType);
  }

  /**
   * Track file download
   */
  trackDownload(
    fileName: string,
    fileSize?: number,
    fileType?: string
  ): string | null {
    return this.eventTracker.trackDownload(fileName, fileSize, fileType);
  }

  /**
   * Track error
   */
  trackError(
    errorMessage: string,
    errorType: string,
    stackTrace?: string
  ): string | null {
    return this.eventTracker.trackError(errorMessage, errorType, stackTrace);
  }

  /**
   * Get analytics summary
   */
  getSummary() {
    return this.storageManager.getSummary();
  }

  /**
   * Get all analytics data
   */
  getData(): TrackingData | null {
    return this.storageManager.loadData();
  }

  /**
   * Export analytics data
   */
  exportData(): string | null {
    return this.storageManager.exportData();
  }

  /**
   * Import analytics data
   */
  importData(jsonData: string): boolean {
    return this.storageManager.importData(jsonData);
  }

  /**
   * Clear all analytics data
   */
  clearData(): void {
    this.storageManager.clearData();
    
    if (this.config.enableDebug) {
      console.log('Analytics data cleared');
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<AnalyticsConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // Update debug mode
    if (typeof window !== 'undefined') {
      if (this.config.enableDebug) {
        window.localStorage.setItem('analytics_debug', 'true');
      } else {
        window.localStorage.removeItem('analytics_debug');
      }
    }

    if (this.config.enableDebug) {
      console.log('Analytics configuration updated:', this.config);
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): AnalyticsConfig {
    return { ...this.config };
  }

  /**
   * Check if tracker is running
   */
  isRunning(): boolean {
    return this.isInitialized;
  }

  /**
   * Manually track a page view (useful for SPAs)
   */
  trackPageView(pageTitle?: string, pageUrl?: string): void {
    if (!this.config.enablePageViews) {
      console.warn('Page view tracking is disabled');
      return;
    }

    try {
      // Update page context in event tracker
      if (pageUrl) {
        this.eventTracker.updatePageContext(pageUrl);
      }

      // Force a new page view
      if (this.pageViewTracker) {
        // This would require making some methods public in PageViewTracker
        // For now, we'll just log it
        if (this.config.enableDebug) {
          console.log('Manual page view tracking:', { pageTitle, pageUrl });
        }
      }
    } catch (error) {
      console.error('Failed to track manual page view:', error);
    }
  }

  /**
   * Enable debug mode
   */
  enableDebug(): void {
    this.updateConfig({ enableDebug: true });
  }

  /**
   * Disable debug mode
   */
  disableDebug(): void {
    this.updateConfig({ enableDebug: false });
  }

  /**
   * Get storage usage information
   */
  getStorageInfo(): {
    used: number;
    available: number;
    percentage: number;
  } {
    try {
      if (typeof window === 'undefined') {
        return { used: 0, available: 0, percentage: 0 };
      }

      const data = this.storageManager.loadData();
      const used = data ? JSON.stringify(data).length : 0;
      const available = this.config.maxStorageSize;
      const percentage = Math.round((used / available) * 100);

      return { used, available, percentage };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return { used: 0, available: 0, percentage: 0 };
    }
  }
}
