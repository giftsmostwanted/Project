import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthModal from './AuthModal';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location]);

  const handleClose = () => {
    console.log('Cancel button clicked');
    console.log('Current location:', location.pathname);
    console.log('Location state:', location.state);
    
    setIsOpen(false);
    // Navigate to the intended destination or home page
    const from = location.state?.from || '/';
    console.log('Navigating to:', from);
    navigate(from);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    if (message) {
      setMessage('');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await login({
        email: formData.email,
        password: formData.password
      });

      // Show success message
      setMessage('Login successful!');
      
      // Redirect after a short delay
      setTimeout(() => {
        const from = location.state?.from || '/dashboard';
        handleClose();
        navigate(from);
      }, 1500);

    } catch (error) {
      console.error('Login error:', error);
      
      if (error.response?.data?.message) {
        setErrors(prev => ({
          ...prev,
          submit: error.response.data.message
        }));
      } else if (error.response?.data?.errors) {
        // Handle validation errors from backend
        const backendErrors = {};
        error.response.data.errors.forEach(err => {
          backendErrors[err.field] = err.message;
        });
        setErrors(prev => ({
          ...prev,
          ...backendErrors
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          submit: 'Failed to login. Please try again.'
        }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthModal isOpen={isOpen} onClose={handleClose}>
      <div className="login-container">
        <div className="login-content-wrapper">
          <div className="login-content">
            <div className="login-form-section">
              <div className="login-header">
                <h1>Sign in</h1>
              </div>

              <form onSubmit={handleSubmit} className="login-form">
                {errors.submit && (
                  <div className="auth-error-message">
                    {errors.submit}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <div className="input-wrapper">
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={errors.email ? 'error' : ''}
                      placeholder="Enter your email"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <div className="input-wrapper">
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={errors.password ? 'error' : ''}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                  </div>
                  {errors.password && <span className="error-message">{errors.password}</span>}
                </div>

                <div className="login-options">
                  <div className="remember-me">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                    />
                    <label htmlFor="rememberMe">Remember me</label>
                  </div>
                  <Link to="/forgot-password" className="forgot-password">
                    Forgot Password?
                  </Link>
                </div>

                <div className="button-group">
                  <button 
                    type="submit" 
                    className="auth-button primary"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="loading-spinner"></div>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                  <button 
                    type="button" 
                    className="auth-button secondary"
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <div className="login-footer">
                <p>
                  <span>Don't have an account?</span>
                  <Link to="/signup" className="signup-link">
                    Sign Up
                  </Link>
                </p>
              </div>
            </div>
            <div className="login-image">
              <img src="https://placehold.co/595x698" alt="Login" />
            </div>
          </div>
        </div>
      </div>
    </AuthModal>
  );
};

export default Login; 