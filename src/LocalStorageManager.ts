import { TrackingData, AnalyticsEvent, PageViewEvent, SessionData } from './types.js';

export class LocalStorageManager {
  private readonly storageKey: string;
  private readonly maxSize: number;

  constructor(storageKey: string = 'analytics_data', maxSize: number = 5 * 1024 * 1024) {
    this.storageKey = storageKey;
    this.maxSize = maxSize; // 5MB default
  }

  /**
   * Save analytics data to localStorage
   */
  saveData(data: TrackingData): boolean {
    try {
      const jsonData = JSON.stringify(data);
      
      // Check if data exceeds storage limit
      if (jsonData.length > this.maxSize) {
        this.cleanupOldData(data);
        // Try again after cleanup
        const cleanedData = JSON.stringify(data);
        if (cleanedData.length > this.maxSize) {
          console.warn('Analytics data still too large after cleanup');
          return false;
        }
      }

      localStorage.setItem(this.storageKey, jsonData);
      return true;
    } catch (error) {
      console.error('Failed to save analytics data to localStorage:', error);
      return false;
    }
  }

  /**
   * Load analytics data from localStorage
   */
  loadData(): TrackingData | null {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) return null;

      const parsedData = JSON.parse(data) as TrackingData;
      
      // Validate data structure
      if (this.isValidTrackingData(parsedData)) {
        return parsedData;
      } else {
        console.warn('Invalid analytics data structure, resetting');
        this.clearData();
        return null;
      }
    } catch (error) {
      console.error('Failed to load analytics data from localStorage:', error);
      return null;
    }
  }

  /**
   * Add a new event to storage
   */
  addEvent(event: AnalyticsEvent): boolean {
    const data = this.loadData() || this.getDefaultData();
    data.events.push(event);
    data.lastUpdated = Date.now();
    return this.saveData(data);
  }

  /**
   * Add a new page view to storage
   */
  addPageView(pageView: PageViewEvent): boolean {
    const data = this.loadData() || this.getDefaultData();
    data.pageViews.push(pageView);
    data.lastUpdated = Date.now();
    return this.saveData(data);
  }

  /**
   * Update session data
   */
  updateSession(session: SessionData): boolean {
    const data = this.loadData() || this.getDefaultData();
    const existingIndex = data.sessions.findIndex(s => s.id === session.id);
    
    if (existingIndex >= 0) {
      data.sessions[existingIndex] = session;
    } else {
      data.sessions.push(session);
    }
    
    data.lastUpdated = Date.now();
    return this.saveData(data);
  }

  /**
   * Get analytics summary
   */
  getSummary(): {
    totalEvents: number;
    totalPageViews: number;
    totalSessions: number;
    lastUpdated: number;
  } {
    const data = this.loadData();
    if (!data) {
      return {
        totalEvents: 0,
        totalPageViews: 0,
        totalSessions: 0,
        lastUpdated: 0
      };
    }

    return {
      totalEvents: data.events.length,
      totalPageViews: data.pageViews.length,
      totalSessions: data.sessions.length,
      lastUpdated: data.lastUpdated
    };
  }

  /**
   * Clear all analytics data
   */
  clearData(): void {
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Failed to clear analytics data:', error);
    }
  }

  /**
   * Export analytics data as JSON
   */
  exportData(): string | null {
    try {
      const data = this.loadData();
      return data ? JSON.stringify(data, null, 2) : null;
    } catch (error) {
      console.error('Failed to export analytics data:', error);
      return null;
    }
  }

  /**
   * Import analytics data from JSON
   */
  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData) as TrackingData;
      if (this.isValidTrackingData(data)) {
        return this.saveData(data);
      } else {
        console.error('Invalid data format for import');
        return false;
      }
    } catch (error) {
      console.error('Failed to import analytics data:', error);
      return false;
    }
  }

  /**
   * Clean up old data to stay within storage limits
   */
  private cleanupOldData(data: TrackingData): void {
    // Remove old events (keep last 1000)
    if (data.events.length > 1000) {
      data.events = data.events
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 1000);
    }

    // Remove old page views (keep last 500)
    if (data.pageViews.length > 500) {
      data.pageViews = data.pageViews
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 500);
    }

    // Remove old sessions (keep last 100)
    if (data.sessions.length > 100) {
      data.sessions = data.sessions
        .sort((a, b) => b.lastActivity - a.lastActivity)
        .slice(0, 100);
    }
  }

  /**
   * Validate tracking data structure
   */
  private isValidTrackingData(data: any): data is TrackingData {
    return (
      data &&
      Array.isArray(data.sessions) &&
      Array.isArray(data.events) &&
      Array.isArray(data.pageViews) &&
      typeof data.lastUpdated === 'number'
    );
  }

  /**
   * Get default empty tracking data structure
   */
  private getDefaultData(): TrackingData {
    return {
      sessions: [],
      events: [],
      pageViews: [],
      lastUpdated: Date.now()
    };
  }
}
