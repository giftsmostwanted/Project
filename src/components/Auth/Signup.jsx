import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthModal from './AuthModal';
import { useAuth } from '../../context/AuthContext';
import './Signup.css';

const Signup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    agreeToTerms: false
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
    if (!formData.fullName) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.length < 3) {
      newErrors.fullName = 'Full name must be at least 3 characters';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s-]{10,}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the privacy policy';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await signup({
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password
      });

      // Show success message
      setMessage('Account created successfully!');
      
      // Redirect after a short delay
      setTimeout(() => {
        const from = location.state?.from || '/dashboard';
        handleClose();
        navigate(from);
      }, 1500);

    } catch (error) {
      console.error('Signup error:', error);
      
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
          submit: 'Failed to create account. Please try again.'
        }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthModal isOpen={isOpen} onClose={handleClose}>
      <div className="signup-container">
        <div className="signup-content-wrapper">
          <div className="signup-content">
            <div className="signup-form-section">
              <div className="signup-header">
                <h1>Sign up</h1>
              </div>

              <form onSubmit={handleSubmit} className="signup-form">
                {errors.submit && (
                  <div className="auth-error-message">
                    {errors.submit}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="fullName">Full name</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className={errors.fullName ? 'error' : ''}
                      placeholder="First name"
                      autoComplete="name"
                    />
                  </div>
                  {errors.fullName && <span className="error-message">{errors.fullName}</span>}
                </div>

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
                      placeholder="you@company.com"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <div className="input-wrapper">
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={errors.phone ? 'error' : ''}
                      placeholder="+1 (555) 000-0000"
                      autoComplete="tel"
                    />
                  </div>
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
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
                      autoComplete="new-password"
                    />
                  </div>
                  {errors.password && <span className="error-message">{errors.password}</span>}
                </div>

                <div className="checkbox-group">
                  <div className="checkbox-wrapper">
                    <input
                      type="checkbox"
                      id="agreeToTerms"
                      name="agreeToTerms"
                      checked={formData.agreeToTerms}
                      onChange={handleChange}
                      className={errors.agreeToTerms ? 'error' : ''}
                    />
                  </div>
                  <label htmlFor="agreeToTerms" className="checkbox-label">
                    <span>You agree to our friendly </span>
                    <Link to="/privacy" className="privacy-link">
                      privacy policy.
                    </Link>
                  </label>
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
                      'Create Account'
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

              <div className="signup-footer">
                <p>
                  <span>Already a Member?</span>
                  <Link to="/login" className="signin-link">
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
            <div className="signup-image">
              <img src="https://placehold.co/595x698" alt="Signup" />
            </div>
          </div>
        </div>
      </div>
    </AuthModal>
  );
};

export default Signup; 