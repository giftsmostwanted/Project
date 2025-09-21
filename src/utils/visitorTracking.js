// Visitor tracking utility for real-time analytics
class VisitorTracker {
  constructor() {
    this.sessionId = this.generateSessionId();
    this.isTracking = false;
    this.heartbeatInterval = null;
    this.apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
  }

  generateSessionId() {
    // Generate a unique session ID for this browser session
    let sessionId = sessionStorage.getItem('visitor_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('visitor_session_id', sessionId);
    }
    return sessionId;
  }

  getCurrentPage() {
    return window.location.pathname + window.location.search;
  }

  async sendHeartbeat() {
    try {
      const userId = localStorage.getItem('userId'); // Get user ID if logged in
      const response = await fetch(`${this.apiUrl}/visitors/heartbeat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          userId: userId ? parseInt(userId) : null,
          page: this.getCurrentPage()
        })
      });

      if (!response.ok) {
        console.warn('Failed to send visitor heartbeat:', response.status);
      }
    } catch (error) {
      console.warn('Error sending visitor heartbeat:', error);
    }
  }

  startTracking() {
    if (this.isTracking) return;

    this.isTracking = true;
    
    // Send initial heartbeat
    this.sendHeartbeat();

    // Send heartbeat every 30 seconds
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat();
    }, 30000);

    // Send heartbeat on page visibility change (when user comes back to tab)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.sendHeartbeat();
      }
    });

    // Send heartbeat on page navigation
    window.addEventListener('beforeunload', () => {
      // Use sendBeacon for reliable delivery on page unload
      if (navigator.sendBeacon) {
        const userId = localStorage.getItem('userId');
        const data = JSON.stringify({
          sessionId: this.sessionId,
          userId: userId ? parseInt(userId) : null,
          page: this.getCurrentPage()
        });
        navigator.sendBeacon(`${this.apiUrl}/visitors/heartbeat`, data);
      }
    });

    console.log('Visitor tracking started with session ID:', this.sessionId);
  }

  stopTracking() {
    if (!this.isTracking) return;

    this.isTracking = false;
    
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }

    console.log('Visitor tracking stopped');
  }

  // Update page when navigating (for SPAs)
  updatePage() {
    if (this.isTracking) {
      this.sendHeartbeat();
    }
  }
}

// Create singleton instance
const visitorTracker = new VisitorTracker();

export default visitorTracker;
