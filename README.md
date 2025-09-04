# Analytics Tracker

A lightweight, privacy-focused analytics tracking system inspired by Ackee, designed to track user events and page views while storing all data locally in `localStorage`. This system provides comprehensive analytics capabilities without sending data to external servers.

## Features

### 🎯 **Core Tracking**
- **Page View Tracking**: Automatic detection and tracking of page views
- **Event Tracking**: Custom event tracking with flexible parameters
- **Session Management**: Automatic session creation and management
- **User Behavior**: Scroll depth, time on page, and interaction tracking

### 📊 **Event Types**
- Button clicks and form submissions
- Link clicks and navigation
- Video interactions (play, pause, seek, etc.)
- Search queries and results
- File downloads
- Error tracking
- Custom events with flexible data

### 💾 **Data Storage**
- **localStorage Integration**: All data stored locally in the browser
- **Automatic Cleanup**: Smart data management to prevent storage overflow
- **Data Export/Import**: JSON export and import capabilities
- **Storage Monitoring**: Real-time storage usage tracking

### 🔧 **Configuration**
- Customizable tracking options
- Debug mode for development
- Configurable storage limits
- Session timeout settings

## Installation

### NPM Package
```bash
npm install analytics-tracker
```

### Manual Setup
1. Clone or download the repository
2. Install dependencies: `npm install`
3. Build the project: `npm run build`

## Quick Start

### Basic Usage

```typescript
import { analytics } from 'analytics-tracker';

// Start tracking
analytics.start();

// Track custom events
analytics.trackEvent('user_action', 1, 'button_click');
analytics.trackButtonClick('cta-button', 'Get Started');
analytics.trackFormSubmission('contact-form', '/submit', 'POST');

// Get analytics summary
const summary = analytics.getSummary();
console.log('Total events:', summary.totalEvents);
```

### Configuration

```typescript
import { AnalyticsTracker } from 'analytics-tracker';

const analytics = new AnalyticsTracker({
  enablePageViews: true,
  enableEvents: true,
  enableSessionTracking: true,
  localStorageKey: 'my_analytics',
  maxStorageSize: 10 * 1024 * 1024, // 10MB
  sessionTimeout: 60 * 60 * 1000, // 1 hour
  enableDebug: true
});

analytics.start();
```

## API Reference

### Core Methods

#### `analytics.start()`
Starts the analytics tracker and begins automatic page view tracking.

#### `analytics.stop()`
Stops the analytics tracker and cleans up event listeners.

#### `analytics.trackEvent(eventName, eventValue?, eventKey?, customData?)`
Tracks a custom event with optional parameters.

```typescript
analytics.trackEvent('video_play', 1, 'intro-video', {
  videoDuration: 120,
  videoCategory: 'tutorial'
});
```

### Event Tracking Methods

#### Button and Form Tracking
```typescript
// Track button clicks
analytics.trackButtonClick('cta-button', 'Get Started', 'homepage');

// Track form submissions
analytics.trackFormSubmission('contact-form', '/api/contact', 'POST');

// Track link clicks
analytics.trackLinkClick('https://example.com', 'External Link', true);
```

#### Media and Interaction Tracking
```typescript
// Track video interactions
analytics.trackVideoEvent('play', 'intro-video', 0, 120);
analytics.trackVideoEvent('pause', 'intro-video', 45, 120);

// Track scroll depth
analytics.trackScrollDepth(75); // 75% scroll depth

// Track time on page
analytics.trackTimeOnPage(180); // 3 minutes
```

#### Search and Download Tracking
```typescript
// Track search queries
analytics.trackSearch('analytics tracking', 25, 'site-search');

// Track file downloads
analytics.trackDownload('sample.pdf', 1024 * 1024, 'application/pdf');
```

#### Error Tracking
```typescript
// Track errors
analytics.trackError('API request failed', 'network_error', 'Error stack trace...');
```

### Data Management

#### `analytics.getSummary()`
Returns a summary of analytics data:
```typescript
{
  totalEvents: 150,
  totalPageViews: 25,
  totalSessions: 8,
  lastUpdated: 1640995200000
}
```

#### `analytics.getData()`
Returns all stored analytics data.

#### `analytics.exportData()`
Exports analytics data as JSON string for backup or analysis.

#### `analytics.importData(jsonData)`
Imports analytics data from JSON string.

#### `analytics.clearData()`
Clears all stored analytics data.

### Configuration Management

#### `analytics.updateConfig(newConfig)`
Updates the tracker configuration:
```typescript
analytics.updateConfig({
  enableDebug: true,
  maxStorageSize: 20 * 1024 * 1024
});
```

#### `analytics.getConfig()`
Returns the current configuration.

#### `analytics.getStorageInfo()`
Returns storage usage information:
```typescript
{
  used: 1024 * 1024, // 1MB used
  available: 5 * 1024 * 1024, // 5MB total
  percentage: 20 // 20% used
}
```

## React Integration

### Custom Hook

```typescript
import { useAnalytics } from 'analytics-tracker';

const MyComponent = () => {
  const {
    isRunning,
    summary,
    trackButtonClick,
    trackEvent
  } = useAnalytics();

  return (
    <div>
      <p>Tracker Status: {isRunning ? 'Running' : 'Stopped'}</p>
      <p>Total Events: {summary.totalEvents}</p>
      <button onClick={() => trackButtonClick('demo-btn', 'Demo Button')}>
        Track This Click
      </button>
    </div>
  );
};
```

### Component Example

```typescript
import { AnalyticsDemo } from 'analytics-tracker/examples/react-usage';

// Use the pre-built demo component
<AnalyticsDemo />
```

## Data Structure

### Event Data
```typescript
interface AnalyticsEvent {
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
```

### Page View Data
```typescript
interface PageViewEvent extends AnalyticsEvent {
  type: 'pageview';
  title: string;
  duration?: number;
}
```

### Session Data
```typescript
interface SessionData {
  id: string;
  startTime: number;
  lastActivity: number;
  pageViews: number;
  events: number;
  referrer?: string;
}
```

## Storage Management

The system automatically manages localStorage to prevent overflow:

- **Automatic Cleanup**: Removes old data when approaching storage limits
- **Configurable Limits**: Set maximum storage size (default: 5MB)
- **Data Retention**: Keeps recent data while removing older entries
- **Storage Monitoring**: Real-time usage tracking and alerts

## Privacy Features

- **Local Storage**: All data stays in the user's browser
- **No External Calls**: No data sent to external servers
- **User Control**: Users can export, clear, or disable tracking
- **GDPR Compliant**: No personal data collection by default

## Browser Support

- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **localStorage**: Required for data persistence
- **ES2020**: Modern JavaScript features required

## Development

### Build
```bash
npm run build
```

### Development Mode
```bash
npm run dev
```

### Clean Build
```bash
npm run clean
npm run build
```

## Examples

### HTML/JavaScript
See `examples/basic-usage.html` for a complete HTML example.

### React
See `examples/react-usage.tsx` for React integration examples.

### Advanced Usage
```typescript
import { analytics } from 'analytics-tracker';

// Enable debug mode
analytics.enableDebug();

// Custom configuration
analytics.updateConfig({
  localStorageKey: 'my_app_analytics',
  maxStorageSize: 10 * 1024 * 1024, // 10MB
  sessionTimeout: 60 * 60 * 1000 // 1 hour
});

// Start tracking
analytics.start();

// Track complex events
analytics.trackEvent('user_engagement', 100, 'engagement_score', {
  pageSection: 'hero',
  userType: 'returning',
  engagementLevel: 'high'
});

// Export data for analysis
const data = analytics.exportData();
console.log('Analytics data:', data);
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Inspired by [Ackee Analytics](https://github.com/electerious/Ackee)
- Built with TypeScript for type safety
- Designed for privacy-first analytics

📁 Project Structure
analytics-tracker/
├── src/
│   ├── types.ts              # Core type definitions
│   ├── LocalStorageManager.ts # Data persistence layer
│   ├── EventTracker.ts       # Event tracking logic
│   ├── PageViewTracker.ts    # Page view tracking
│   └── AnalyticsTracker.ts   # Main orchestrator
├── examples/
│   ├── basic-usage.html      # HTML/JS example
│   └── react-usage.tsx       # React integration
├── dist/                     # Built JavaScript files
├── test.html                 # Simple test page
├── package.json              # Project configuration
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Comprehensive documentation

🎉 What This Achieves
1. This implementation provides you with:
2. Complete Analytics Platform: A full-featured tracking system inspired by Ackee
3. localStorage Integration: All data stored locally without external dependencies
4. Type Safety: Full TypeScript support for robust development
5. Flexibility: Easy to customize and extend for specific needs
6. Privacy-First: No external data transmission, user-controlled data
7. Production Ready: Comprehensive error handling and edge case management# shadecn-ai-theme-changer
