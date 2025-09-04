import React, { useEffect, useState } from 'react';
import { analytics } from '../dist/main';

// React hook for analytics
export const useAnalytics = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [summary, setSummary] = useState({
    totalEvents: 0,
    totalPageViews: 0,
    totalSessions: 0,
    lastUpdated: 0
  });

  useEffect(() => {
    // Start analytics when component mounts
    analytics.start();
    setIsRunning(analytics.isRunning());

    // Update summary every 2 seconds
    const interval = setInterval(() => {
      setSummary(analytics.getSummary());
    }, 2000);

    return () => {
      clearInterval(interval);
      analytics.stop();
    };
  }, []);

  return {
    analytics,
    isRunning,
    summary,
    trackEvent: analytics.trackEvent.bind(analytics),
    trackButtonClick: analytics.trackButtonClick.bind(analytics),
    trackFormSubmission: analytics.trackFormSubmission.bind(analytics),
    trackLinkClick: analytics.trackLinkClick.bind(analytics),
    trackSearch: analytics.trackSearch.bind(analytics),
    trackDownload: analytics.trackDownload.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    exportData: analytics.exportData.bind(analytics),
    clearData: analytics.clearData.bind(analytics),
    enableDebug: analytics.enableDebug.bind(analytics),
    disableDebug: analytics.disableDebug.bind(analytics)
  };
};

// Example React component
export const AnalyticsDemo: React.FC = () => {
  const {
    isRunning,
    summary,
    trackButtonClick,
    trackFormSubmission,
    trackSearch,
    exportData,
    clearData,
    enableDebug,
    disableDebug
  } = useAnalytics();

  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '' });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    trackFormSubmission('contact-form', '/api/contact', 'POST');
    alert('Form submitted and tracked!');
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      trackSearch(searchQuery.trim(), 25, 'site-search');
      alert(`Search tracked for: ${searchQuery}`);
      setSearchQuery('');
    }
  };

  const handleExport = () => {
    const data = exportData();
    if (data) {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'analytics-data.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Analytics Tracker - React Example</h1>
      
      <div style={{ 
        background: '#f8f9fa', 
        padding: '15px', 
        borderRadius: '5px', 
        margin: '20px 0' 
      }}>
        <h3>Analytics Status</h3>
        <p>Tracker Status: {isRunning ? 'Running' : 'Stopped'}</p>
        <p>Total Events: {summary.totalEvents}</p>
        <p>Total Page Views: {summary.totalPageViews}</p>
        <p>Total Sessions: {summary.totalSessions}</p>
        <p>Last Updated: {new Date(summary.lastUpdated).toLocaleString()}</p>
      </div>

      <div>
        <h3>Button Click Tracking</h3>
        <button 
          onClick={() => trackButtonClick('primary-cta', 'Get Started', 'react-demo')}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            margin: '5px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Get Started
        </button>
        <button 
          onClick={() => trackButtonClick('secondary-cta', 'Learn More', 'react-demo')}
          style={{
            background: '#6c757d',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            margin: '5px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Learn More
        </button>
      </div>

      <div>
        <h3>Form Tracking</h3>
        <form onSubmit={handleFormSubmit}>
          <div style={{ margin: '15px 0' }}>
            <label htmlFor="name">Name:</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            />
          </div>
          <div style={{ margin: '15px 0' }}>
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            />
          </div>
          <button 
            type="submit"
            style={{
              background: '#28a745',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Submit Form
          </button>
        </form>
      </div>

      <div>
        <h3>Search Tracking</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter search query..."
            style={{
              flex: 1,
              padding: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px'
            }}
          />
          <button 
            onClick={handleSearch}
            style={{
              background: '#17a2b8',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Search
          </button>
        </div>
      </div>

      <div>
        <h3>Analytics Controls</h3>
        <button 
          onClick={handleExport}
          style={{
            background: '#ffc107',
            color: '#212529',
            border: 'none',
            padding: '10px 20px',
            margin: '5px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Export Data
        </button>
        <button 
          onClick={() => {
            if (window.confirm('Are you sure you want to clear all analytics data?')) {
              clearData();
            }
          }}
          style={{
            background: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            margin: '5px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Clear Data
        </button>
        <button 
          onClick={() => {
            const currentConfig = analytics.getConfig();
            if (currentConfig.enableDebug) {
              disableDebug();
            } else {
              enableDebug();
            }
          }}
          style={{
            background: '#6f42c1',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            margin: '5px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Toggle Debug
        </button>
      </div>
    </div>
  );
};

export default AnalyticsDemo;
