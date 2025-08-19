import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const AuthTest = () => {
  const { login, signup, user, token, isAuthenticated } = useAuth();
  const [result, setResult] = useState('');

  const testLogin = async () => {
    try {
      console.log('=== STARTING LOGIN TEST ===');
      const response = await login({
        email: 'testuser@example.com',
        password: 'Password123'
      });
      
      console.log('Login response:', response);
      console.log('localStorage token:', localStorage.getItem('token'));
      console.log('localStorage user:', localStorage.getItem('user'));
      console.log('Auth context state:', { user, token, isAuthenticated });
      
      setResult(`Login successful! Token: ${token ? 'EXISTS' : 'NULL'}, User: ${user ? user.fullName : 'NULL'}`);
    } catch (error) {
      console.error('Login error:', error);
      setResult(`Login failed: ${error.message}`);
    }
  };

  const testSignup = async () => {
    try {
      console.log('=== STARTING SIGNUP TEST ===');
      const response = await signup({
        fullName: 'Test User 2',
        email: 'testuser2@example.com',
        phone: '9876543210',
        password: 'Password123'
      });
      
      console.log('Signup response:', response);
      console.log('localStorage token:', localStorage.getItem('token'));
      console.log('localStorage user:', localStorage.getItem('user'));
      console.log('Auth context state:', { user, token, isAuthenticated });
      
      setResult(`Signup successful! Token: ${token ? 'EXISTS' : 'NULL'}, User: ${user ? user.fullName : 'NULL'}`);
    } catch (error) {
      console.error('Signup error:', error);
      setResult(`Signup failed: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <h2>Authentication Test</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Current Auth State:</h3>
        <p>Authenticated: {isAuthenticated ? 'YES' : 'NO'}</p>
        <p>Token: {token ? 'EXISTS' : 'NULL'}</p>
        <p>User: {user ? user.fullName : 'NULL'}</p>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button onClick={testLogin} style={{ marginRight: '10px', padding: '10px' }}>
          Test Login
        </button>
        <button onClick={testSignup} style={{ padding: '10px' }}>
          Test Signup
        </button>
      </div>

      {result && (
        <div style={{ 
          padding: '10px', 
          backgroundColor: '#f0f0f0', 
          borderRadius: '5px',
          marginTop: '20px'
        }}>
          <strong>Result:</strong> {result}
        </div>
      )}

      <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
        <p>Open browser console to see detailed logs</p>
      </div>
    </div>
  );
};

export default AuthTest;
