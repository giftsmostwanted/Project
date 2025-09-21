import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { GoogleLogin } from '@react-oauth/google';
import AuthModal from "./AuthModal";
import { useAuth } from "../../context/AuthContext";
import "./Signup.css";

const Signup = ({ isOpen = true, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup, googleSignup } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    agreeToTerms: false,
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
    if (!formData.fullName) {
      newErrors.fullName = "Full name is required";
    } else if (formData.fullName.length < 3) {
      newErrors.fullName = "Full name must be at least 3 characters";
    }
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }
    if (!formData.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?[\d\s-]{10,}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password =
        "Password must contain at least one uppercase letter, one lowercase letter, and one number";
    }
    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "You must agree to the privacy policy";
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
        password: formData.password,
      });

      // Close modal first, then redirect
      if (onClose) {
        onClose();
      }
      
      // Small delay to allow modal to close, then redirect
      setTimeout(() => {
        window.location.replace('/#/');
      }, 100);
    } catch (error) {
      console.error("Signup error:", error);

      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        setErrors((prev) => ({
          ...prev,
          submit: "Signup request timed out. Please check your connection and try again.",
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
          submit: "Failed to create account. Please try again.",
        }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    try {
      await googleSignup(credentialResponse.credential);
      
      // Close modal first, then redirect
      if (onClose) {
        onClose();
      }
      
      // Small delay to allow modal to close, then redirect
      setTimeout(() => {
        window.location.replace('/#/');
      }, 100);
    } catch (error) {
      console.error("Google signup error:", error);
      setErrors((prev) => ({
        ...prev,
        submit: "Google signup failed. Please try again.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    console.error("Google signup failed");
    setErrors((prev) => ({
      ...prev,
      submit: "Google signup failed. Please try again.",
    }));
  };

  return (
    <AuthModal isOpen={isOpen} onClose={handleClose}>
      <div className="signup-container">
        <div className="signup-content-wrapper">
          <div className="signup-content">
            <div className="signup-form-section">
              <div className="signup-header">
                <div className="signup-welcome-back">
                  <h1>Create your account</h1>
                  <p className="signup-subtitle">
                    Join us and start your journey today
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="signup-form">
                {errors.submit && (
                  <div className="signup-auth-error-message">
                    <div className="signup-error-icon">⚠️</div>
                    <span>{errors.submit}</span>
                  </div>
                )}

              

                <div className="signup-form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <div className="signup-input-wrapper">
                    <div className="signup-input-icon">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="12"
                          cy="7"
                          r="4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className={errors.fullName ? "error" : ""}
                      placeholder="Enter your full name"
                      autoComplete="name"
                    />
                  </div>
                  {errors.fullName && (
                    <span className="signup-error-message">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="signup-form-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="signup-input-wrapper">
                    <div className="signup-input-icon">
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
                    <span className="signup-error-message">{errors.email}</span>
                  )}
                </div>

                <div className="signup-form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <div className="signup-input-wrapper">
                    <div className="signup-input-icon">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M22 16.92V19.92C22.0011 20.1985 21.9441 20.4742 21.8325 20.7294C21.7209 20.9846 21.5573 21.2136 21.3521 21.4019C21.1469 21.5902 20.9048 21.7335 20.6407 21.8227C20.3767 21.9119 20.0966 21.9454 19.82 21.92C16.7428 21.5856 13.787 20.5341 11.19 18.85C8.77382 17.3146 6.72533 15.2661 5.18999 12.85C3.49997 10.2412 2.44824 7.27099 2.11999 4.18C2.09455 3.90347 2.12808 3.62329 2.21733 3.35926C2.30658 3.09523 2.44989 2.85319 2.63821 2.648C2.82654 2.44282 3.05554 2.27924 3.31078 2.16767C3.56602 2.0561 3.84172 1.99913 4.11999 2H7.11999C7.59522 1.99522 8.06579 2.16708 8.43376 2.48353C8.80173 2.79999 9.04201 3.23945 9.10999 3.71C9.23662 4.68007 9.47144 5.62273 9.80999 6.53C9.94454 6.88792 9.97348 7.27675 9.89399 7.64958C9.81449 8.02242 9.62984 8.36355 9.35999 8.63L8.08999 9.9C9.51419 12.4136 11.5864 14.4858 14.1 15.91L15.37 14.64C15.6364 14.3702 15.9776 14.1855 16.3504 14.106C16.7232 14.0265 17.1121 14.0555 17.47 14.19C18.3773 14.5286 19.3199 14.7634 20.29 14.89C20.7658 14.9585 21.2094 15.2032 21.5265 15.5775C21.8437 15.9518 22.0122 16.4296 22 16.92Z"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={errors.phone ? "error" : ""}
                      placeholder="Enter your phone number"
                      autoComplete="tel"
                    />
                  </div>
                  {errors.phone && (
                    <span className="signup-error-message">{errors.phone}</span>
                  )}
                </div>

                <div className="signup-form-group">
                  <label htmlFor="password">Password</label>
                  <div className="signup-input-wrapper">
                    <div className="signup-input-icon">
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
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="signup-password-toggle"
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
                    <span className="signup-error-message">
                      {errors.password}
                    </span>
                  )}
                </div>

                <div className="signup-checkbox-group">
                  <div className="signup-checkbox-wrapper">
                    <input
                      type="checkbox"
                      id="agreeToTerms"
                      name="agreeToTerms"
                      checked={formData.agreeToTerms}
                      onChange={handleChange}
                      className={errors.agreeToTerms ? "error" : ""}
                    />
                  </div>
                  <label
                    htmlFor="agreeToTerms"
                    className="signup-checkbox-label"
                  >
                    <span>I agree to our </span>
                    <Link to="/privacy" className="signup-privacy-link">
                      privacy policy
                    </Link>
                    <span> and </span>
                    <Link to="/terms" className="signup-terms-link">
                      terms of service
                    </Link>
                  </label>
                </div>

                <div className="signup-button-group">
                  <button
                    type="submit"
                    className="signup-auth-button primary"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="signup-loading-spinner"></div>
                    ) : (
                      <>
                        <span>Create Account</span>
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
                    className="signup-auth-button secondary"
                    onClick={handleClose}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <div className="signup-divider">
                <span>or</span>
              </div>

              <div className="signup-google-section">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  size="large"
                  text="signup_with"
                  shape="rectangular"
                  logo_alignment="left"
                />
              </div>

              <div className="signup-footer">
                <p>
                  <span>Already have an account?</span>
                  <Link to="/login" className="signup-signin-link">
                    Sign In
                  </Link>
                </p>
              </div>
            </div>
            <div className="signup-image">
              <div className="signup-image-overlay">
                <div className="signup-welcome-content">
                  <h2>Join Our Community</h2>
                  <p>Create your account and unlock amazing features</p>
                  <div className="signup-feature-list">
                    <div className="signup-feature-item">
                      <div className="signup-feature-icon">🚀</div>
                      <span>Quick Setup</span>
                    </div>
                    <div className="signup-feature-item">
                      <div className="signup-feature-icon">🔒</div>
                      <span>Secure & Private</span>
                    </div>
                    <div className="signup-feature-item">
                      <div className="signup-feature-icon">💎</div>
                      <span>Premium Access</span>
                    </div>
                  </div>
                </div>
              </div>
              <img
                src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
                alt="Signup"
              />
            </div>
          </div>
        </div>
      </div>
    </AuthModal>
  );
};

export default Signup;
