import React, { useState, useEffect } from 'react';
import './VisitorAnalytics.css';

const VisitorAnalytics = () => {
  const [visitorStats, setVisitorStats] = useState({
    active: 0,
    hourly: 0,
    daily: 0,
    topPages: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchVisitorData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/visitors/stats`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setVisitorStats(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Failed to fetch visitor data:', err);
      setError('Failed to fetch visitor data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitorData();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchVisitorData();
      }, 30000); // Refresh every 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const formatTime = (date) => {
    return date ? date.toLocaleTimeString() : 'Never';
  };

  const refreshData = () => {
    setLoading(true);
    fetchVisitorData();
  };

  if (loading && !visitorStats.active) {
    return (
      <div className="visitor-analytics">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading visitor analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="visitor-analytics">
      <div className="analytics-header">
        <h1>Visitor Analytics</h1>
        <div className="header-controls">
          <div className="auto-refresh-toggle">
            <label>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              Auto-refresh (30s)
            </label>
          </div>
          <button 
            className="refresh-btn" 
            onClick={refreshData}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : '🔄 Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <p>⚠️ {error}</p>
          <button onClick={refreshData}>Try Again</button>
        </div>
      )}

      <div className="last-updated">
        Last updated: {formatTime(lastUpdated)}
      </div>

      <div className="visitor-stats-grid">
        <div className="visitor-stat-card visitor-active-visitors">
          <div className="visitor-stat-icon">👥</div>
          <div className="visitor-stat-content">
            <h3>Active Visitors</h3>
            <div className="visitor-stat-value">{formatNumber(visitorStats.active)}</div>
            <div className="visitor-stat-subtitle">Currently online (last 5 minutes)</div>
          </div>
        </div>

        <div className="visitor-stat-card visitor-hourly-visitors">
          <div className="visitor-stat-icon">⏰</div>
          <div className="visitor-stat-content">
            <h3>Hourly Visitors</h3>
            <div className="visitor-stat-value">{formatNumber(visitorStats.hourly)}</div>
            <div className="visitor-stat-subtitle">Unique visitors in the last hour</div>
          </div>
        </div>

        <div className="visitor-stat-card visitor-daily-visitors">
          <div className="visitor-stat-icon">🌅</div>
          <div className="visitor-stat-content">
            <h3>Daily Visitors</h3>
            <div className="visitor-stat-value">{formatNumber(visitorStats.daily)}</div>
            <div className="visitor-stat-subtitle">Unique visitors in the last 24 hours</div>
          </div>
        </div>

        <div className="visitor-stat-card visitor-engagement-rate">
          <div className="visitor-stat-icon">📊</div>
          <div className="visitor-stat-content">
            <h3>Engagement Rate</h3>
            <div className="visitor-stat-value">
              {visitorStats.hourly > 0 ? 
                `${((visitorStats.active / visitorStats.hourly) * 100).toFixed(1)}%` : 
                '0%'
              }
            </div>
            <div className="visitor-stat-subtitle">Active vs hourly visitors</div>
          </div>
        </div>
      </div>

      <div className="detailed-analytics">
        <div className="top-pages-section">
          <h2>Most Visited Pages</h2>
          <div className="pages-list">
            {visitorStats.topPages && visitorStats.topPages.length > 0 ? (
              visitorStats.topPages.map((page, index) => (
                <div key={index} className="page-item">
                  <div className="page-rank">#{index + 1}</div>
                  <div className="page-info">
                    <div className="page-path">{page.current_page || 'Unknown'}</div>
                    <div className="page-visitors">{page.visitors} visitors</div>
                  </div>
                  <div className="page-percentage">
                    {visitorStats.hourly > 0 ? 
                      `${((page.visitors / visitorStats.hourly) * 100).toFixed(1)}%` : 
                      '0%'
                    }
                  </div>
                </div>
              ))
            ) : (
              <div className="no-data">
                <p>No page data available</p>
              </div>
            )}
          </div>
        </div>

        <div className="visitor-insights">
          <h2>Visitor Insights</h2>
          <div className="insights-grid">
            <div className="insight-card">
              <h4>Peak Activity</h4>
              <p>
                {visitorStats.active > 0 ? 
                  `${visitorStats.active} visitors are currently browsing your site` :
                  'No active visitors at the moment'
                }
              </p>
            </div>
            
            <div className="insight-card">
              <h4>Traffic Growth</h4>
              <p>
                {visitorStats.daily > visitorStats.hourly * 24 ? 
                  'Traffic is trending upward' :
                  'Steady traffic pattern'
                }
              </p>
            </div>

            <div className="insight-card">
              <h4>User Engagement</h4>
              <p>
                {visitorStats.active > 0 && visitorStats.topPages.length > 0 ?
                  `Users are actively exploring ${visitorStats.topPages.length} different pages` :
                  'Monitor engagement patterns as traffic increases'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-footer">
        <div className="data-info">
          <p><strong>Data Collection:</strong></p>
          <ul>
            <li>Active visitors: Users seen in the last 5 minutes</li>
            <li>Hourly visitors: Unique users in the last 60 minutes</li>
            <li>Daily visitors: Unique users in the last 24 hours</li>
            <li>Page data: Based on current session activity</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VisitorAnalytics;
