import React from 'react';
import { useAuth } from '../../context/AuthContext';
import './TestAuth.css';

const TestAuth = () => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="test-auth-container">
      <div className="test-auth-content">
        <h2>Authentication Test Page</h2>
        
        <div className="auth-status">
          <h3>Current Status:</h3>
          <div className={`status-indicator ${isAuthenticated ? 'authenticated' : 'not-authenticated'}`}>
            {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}
          </div>
        </div>

        {isAuthenticated ? (
          <div className="user-info-display">
            <h3>User Information:</h3>
            <div className="user-card">
              <div className="user-avatar-large">
                <span className="user-initials-large">
                  {user?.fullName
                    ? user.fullName
                        .split(' ')
                        .map(name => name.charAt(0))
                        .join('')
                        .toUpperCase()
                        .slice(0, 2)
                    : 'U'}
                </span>
              </div>
              <div className="user-details">
                <p><strong>Name:</strong> {user?.fullName || 'N/A'}</p>
                <p><strong>Email:</strong> {user?.email || 'N/A'}</p>
                <p><strong>Phone:</strong> {user?.phone || 'N/A'}</p>
                <p><strong>User ID:</strong> {user?.id || 'N/A'}</p>
              </div>
            </div>
            
            <div className="auth-actions">
              <button onClick={() => window.location.href = '/profile'} className="btn-primary">
                View Profile
              </button>
              <button onClick={logout} className="btn-secondary">
                Logout
              </button>
            </div>
          </div>
        ) : (
          <div className="login-prompt">
            <h3>Please Login:</h3>
            <p>You need to be logged in to see your user information.</p>
            <div className="auth-actions">
              <button onClick={() => window.location.href = '/login'} className="btn-primary">
                Login
              </button>
              <button onClick={() => window.location.href = '/signup'} className="btn-secondary">
                Sign Up
              </button>
            </div>
          </div>
        )}

        <div className="test-instructions">
          <h3>How to Test:</h3>
          <ol>
            <li>Click the user icon in the top-right corner of the navbar</li>
            <li>If not logged in, you'll see "Welcome" and login/signup options</li>
            <li>After logging in, you'll see your name, email, and avatar with initials</li>
            <li>The dropdown will show: Profile, Orders, Wishlist, and Sign Out</li>
            <li>Click "Profile" to view your detailed profile page</li>
            <li>Click "Sign Out" to logout and return to the guest state</li>
          </ol>
        </div>

        <div className="test-credentials">
          <h3>Test Credentials:</h3>
          <div className="credentials-grid">
            <div className="credential-card">
              <h4>User 1:</h4>
              <p><strong>Email:</strong> john@example.com</p>
              <p><strong>Password:</strong> TestPass123</p>
              <p><strong>Name:</strong> John Doe</p>
            </div>
            <div className="credential-card">
              <h4>User 2:</h4>
              <p><strong>Email:</strong> jane@example.com</p>
              <p><strong>Password:</strong> TestPass123</p>
              <p><strong>Name:</strong> Jane Smith</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAuth; 