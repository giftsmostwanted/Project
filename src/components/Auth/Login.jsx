import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { GoogleLogin } from '@react-oauth/google';
import AuthModal from "./AuthModal";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

const Login = ({ isOpen = true, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, googleLogin } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (location.state?.message) {
      setMessage(location.state.message);
    }
  }, [location]);

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      window.location.replace('/#/');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
    if (message) {
      setMessage("");
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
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
        password: formData.password,
      });

      // Close modal first, then redirect
      if (onClose) {
        onClose();
      }
      
      // Small delay to allow modal to close, then redirect
      setTimeout(() => {
        // Check if there's a redirect URL stored
        const redirectAfterLogin = localStorage.getItem('redirectAfterLogin');
        const redirectTo = location.state?.redirectTo;
        
        if (redirectTo) {
          // Use the redirect URL from navigation state
          localStorage.removeItem('redirectAfterLogin');
          window.location.replace(`/#${redirectTo}`);
        } else if (redirectAfterLogin) {
          // Use the redirect URL from localStorage
          localStorage.removeItem('redirectAfterLogin');
          window.location.replace(`/#${redirectAfterLogin}`);
        } else {
          // Default redirect to home
          window.location.replace('/#/');
        }
      }, 100);
      
    } catch (error) {
      console.error("Login error:", error);

      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        setErrors((prev) => ({
          ...prev,
          submit: "Login request timed out. Please check your connection and try again.",
        }));
      } else if (error.response?.data?.message) {
        setErrors((prev) => ({
          ...prev,
          submit: error.response.data.message,
        }));
      } else if (error.response?.data?.errors) {
        // Handle validation errors from backend
        const backendErrors = {};
        error.response.data.errors.forEach((err) => {
          backendErrors[err.field] = err.message;
        });
        setErrors((prev) => ({
          ...prev,
          ...backendErrors,
        }));
      } else if (!error.response) {
        setErrors((prev) => ({
          ...prev,
          submit: "Network error. Please check your connection and try again.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          submit: "Failed to login. Please try again.",
        }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    try {
      await googleLogin(credentialResponse.credential);
      
      // Close modal first, then redirect
      if (onClose) {
        onClose();
      }
      
      // Small delay to allow modal to close, then redirect
      setTimeout(() => {
        // Check if there's a redirect URL stored
        const redirectAfterLogin = localStorage.getItem('redirectAfterLogin');
        const redirectTo = location.state?.redirectTo;
        
        if (redirectTo) {
          // Use the redirect URL from navigation state
          localStorage.removeItem('redirectAfterLogin');
          window.location.replace(`/#${redirectTo}`);
        } else if (redirectAfterLogin) {
          // Use the redirect URL from localStorage
          localStorage.removeItem('redirectAfterLogin');
          window.location.replace(`/#${redirectAfterLogin}`);
        } else {
          // Default redirect to home
          window.location.replace('/#/');
        }
      }, 100);
    } catch (error) {
      console.error("Google login error:", error);
      setErrors((prev) => ({
        ...prev,
        submit: "Google login failed. Please try again.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    console.error("Google login failed");
    setErrors((prev) => ({
      ...prev,
      submit: "Google login failed. Please try again.",
    }));
  };

  return (
    <AuthModal isOpen={isOpen} onClose={handleClose}>
      <div className="login-container">
        <div className="login-content-wrapper">
          <div className="login-content">
            <div className="login-form-section">
              <div className="login-header">
                <div className="login-welcome-back">
                  <h1>Welcome back</h1>
                  <p className="login-subtitle">
                    Sign in to your account to continue
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="login-form">
                {errors.submit && (
                  <div className="login-auth-error-message">
                    <div className="login-error-icon">⚠️</div>
                    <span>{errors.submit}</span>
                  </div>
                )}

                {message && (
                  <div className="login-auth-success-message">
                    <div className="login-success-icon">✅</div>
                    <span>{message}</span>
                  </div>
                )}

                <div className="login-form-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="login-input-wrapper">
                    <div className="login-input-icon">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M3 8L10.89 13.26C11.2187 13.4793 11.6049 13.5963 12 13.5963C12.3951 13.5963 12.7813 13.4793 13.11 13.26L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={errors.email ? "error" : ""}
                      placeholder="Enter your email address"
                      autoComplete="email"
                    />
                  </div>
                  {errors.email && (
                    <span className="login-error-message">{errors.email}</span>
                  )}
                </div>

                <div className="login-form-group">
                  <label htmlFor="password">Password</label>
                  <div className="login-input-wrapper">
                    <div className="login-input-icon">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className={errors.password ? "error" : ""}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="login-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M1 12S5 4 12 4S23 12 23 12"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M12 5C13.657 5 15 6.343 15 8C15 9.657 13.657 11 12 11C10.343 11 9 9.657 9 8C9 6.343 10.343 5 12 5Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : (
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C5 20 1 12 1 12C2.24389 9.68192 3.96914 7.65661 6.06 6.06M9.9 4.24C10.5883 4.0789 11.2931 3.99836 12 4C19 4 23 12 23 12C22.393 13.1356 21.6691 14.2048 20.84 15.19M14.12 14.12C13.8454 14.4148 13.5141 14.6512 13.1462 14.8151C12.7782 14.9791 12.3809 15.0673 11.9781 15.0744C11.5753 15.0815 11.1747 15.0074 10.8019 14.8565C10.4291 14.7056 10.0927 14.4811 9.80385 14.1962C9.51497 13.9113 9.29039 13.5749 9.13951 13.2021C8.98863 12.8293 8.91454 12.4287 8.92163 12.0259C8.92872 11.6231 9.01691 11.2258 9.18088 10.8578C9.34484 10.4898 9.58124 10.1585 9.876 9.88M1 1L23 23"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="login-error-message">
                      {errors.password}
                    </span>
                  )}
                </div>

                <div className="login-options">
                  <div className="login-remember-me">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                    />
                    <label htmlFor="rememberMe">Remember me</label>
                  </div>
                  <Link to="/forgot-password" className="login-forgot-password">
                    Forgot Password?
                  </Link>
                </div>

                <div className="login-button-group">
                  <button
                    type="submit"
                    className="login-auth-button primary"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="loading-spinner"></div>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M5 12H19M19 12L12 5M19 12L12 19"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="login-auth-button secondary"
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <div className="login-divider">
                <span>or</span>
              </div>

              <div className="login-google-section">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                  logo_alignment="left"
                />
              </div>

              <div className="login-footer">
                <p>
                  <span>Don't have an account?</span>
                  <Link to="/signup" className="login-signup-link">
                    Sign Up
                  </Link>
                </p>
              </div>
            </div>
            <div className="login-image">
              <div className="login-image-overlay">
                <div className="login-welcome-content">
                  <h2>Welcome to Our Platform</h2>
                  <p>Discover amazing features and connect with others</p>
                  <div className="login-feature-list">
                    <div className="login-feature-item">
                      <div className="login-feature-icon">🚀</div>
                      <span>Fast & Secure</span>
                    </div>
                    <div className="login-feature-item">
                      <div className="login-feature-icon">💎</div>
                      <span>Premium Quality</span>
                    </div>
                    <div className="login-feature-item">
                      <div className="login-feature-icon">🔒</div>
                      <span>100% Safe</span>
                    </div>
                  </div>
                </div>
              </div>
              <img
                src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                alt="Login"
              />
            </div>
          </div>
        </div>
      </div>
    </AuthModal>
  );
};

export default Login;
