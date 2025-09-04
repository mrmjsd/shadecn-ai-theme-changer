// Core types for analytics tracking system

export interface AnalyticsEvent {
  id: string;
  type: string;
  timestamp: number;
  sessionId: string;
  pageUrl: string;
  referrer?: string;
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  customData?: Record<string, any>;
}

export interface PageViewEvent extends AnalyticsEvent {
  type: 'pageview';
  title: string;
  duration?: number;
}

export interface CustomEvent extends AnalyticsEvent {
  type: 'custom';
  eventName: string;
  eventValue?: number;
  eventKey?: string;
}

export interface SessionData {
  id: string;
  startTime: number;
  lastActivity: number;
  pageViews: number;
  events: number;
  referrer?: string;
}

export interface AnalyticsConfig {
  enablePageViews: boolean;
  enableEvents: boolean;
  enableSessionTracking: boolean;
  localStorageKey: string;
  maxStorageSize: number;
  sessionTimeout: number;
  enableDebug: boolean;
}

export interface TrackingData {
  sessions: SessionData[];
  events: AnalyticsEvent[];
  pageViews: PageViewEvent[];
  lastUpdated: number;
}
