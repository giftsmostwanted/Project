import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import Cart from '../Cards/Cart';
import Login from '../Auth/Login';
import Signup from '../Auth/Signup';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { getTotalItems } = useCart();
  
  // Debug auth state
  useEffect(() => {
    console.log('Navbar - Auth state changed:', { isAuthenticated, user });
  }, [isAuthenticated, user]);
  const [activeLink, setActiveLink] = useState('Home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Update active link based on current path
  useEffect(() => {
    const path = location.pathname;
    if (path === '/' || path === '/home') {
      setActiveLink('Home');
    } else if (path === '/about') {
      setActiveLink('About');
    } else if (path === '/auctions') {
      setActiveLink('Auctions');
    } else if (path === '/collections') {
      setActiveLink('Collections');
    } else if (path === '/contacts') {
      setActiveLink('Contacts');
    } else if (path === '/blogs') {
      setActiveLink('Blogs');
    }
  }, [location]);
  
  // Add scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);
  
  // Handle click outside search input and dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setSearchActive(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavClick = (link) => {
    setActiveLink(link);
    setMobileMenuOpen(false);
    
    // Navigate to the corresponding route
    if (link === 'Home') {
      navigate('/home');
    } else if (link === 'About') {
      navigate('/about');
    } else if (link === 'Auctions') {
      navigate('/auctions');
    } else if (link === 'Collections') {
      navigate('/collections');
    } else if (link === 'Contacts') {
      navigate('/contacts');
    } else if (link === 'Blogs') {
      navigate('/blogs');
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
  
  const toggleSearch = () => {
    setSearchActive(!searchActive);
    if (!searchActive && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current.focus();
      }, 100);
    }
  };

  const toggleCart = () => {
    setCartOpen(!cartOpen);
    setShowDropdown(false);
  };

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
    setCartOpen(false);
  };

  const handleLogin = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setShowDropdown(false);
    setMobileMenuOpen(false);
    setTimeout(() => {
      setShowLoginModal(true);
    }, 100);
  };

  const handleSignup = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setShowDropdown(false);
    setMobileMenuOpen(false);
    setTimeout(() => {
      setShowSignupModal(true);
    }, 100);
  };

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  const handleProfile = () => {
    setShowDropdown(false);
    navigate('/profile');
  };

  const handleGoHome = () => {
    window.dispatchEvent(new Event('goHome'));
    navigate('/');
  };

  // Generate user initials for avatar
  const getUserInitials = () => {
    if (!user?.fullName) return 'U';
    return user.fullName
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      <div className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-content">
          <div className="logo-container" onClick={handleGoHome}>
            <div className="logo">LUXE</div>
            <div className="logo-subtitle">Luxury Collection</div>
          </div>

          <div className={`nav-links ${mobileMenuOpen ? 'show' : ''}`}>
            {['Home', 'About', 'Auctions', 'Collections', 'Contacts', 'Blogs'].map((link) => (
              <div 
                key={link}
                className={`nav-item ${activeLink === link ? 'active' : ''}`} 
                onClick={() => {
                  if (link === 'Home') {
                    handleGoHome();
                  } else {
                    handleNavClick(link);
                  }
                }}
              >
                <div className={`nav-text ${activeLink === link ? 'nav-text-bold' : ''}`}>
                  <span className="nav-text-inner">{link}</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="nav-icons">
            <div className={`search-container ${searchActive ? 'active' : ''}`} ref={searchInputRef}>
              <div className="nav-icon-container" onClick={toggleSearch}>
                <div className="icon search-icon"></div>
              </div>
              {searchActive && (
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="Search for luxury items..." 
                  ref={searchInputRef}
                />
              )}
            </div>
            
            <div className="nav-icon-container cart-icon-container" onClick={toggleCart}>
              <div className="icon cart-icon"></div>
              {getTotalItems() > 0 && (
                <span className="cart-badge">
                  {getTotalItems()}
                  <span className="cart-badge-pulse"></span>
                </span>
              )}
            </div>
            
            <div className="nav-icon-container user-icon-container" ref={dropdownRef}>
              <div className="icon user-icon" onClick={toggleDropdown}></div>
              <div className={`user-dropdown ${showDropdown ? 'show' : ''}`}>
                {isAuthenticated ? (
                  <>
                    <div className="dropdown-header">
                      <div className="user-avatar">
                        <span className="user-initials">{getUserInitials()}</span>
                      </div>
                      <div className="user-info">
                        <div className="user-name">{user?.fullName || 'User'}</div>
                        <div className="user-email">{user?.email || 'user@example.com'}</div>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="dropdown-item" onClick={handleProfile}>
                      <span className="dropdown-icon profile-icon"></span>
                      Profile
                    </div>
                    <div className="dropdown-item" onClick={() => navigate('/orders')}>
                      <span className="dropdown-icon orders-icon"></span>
                      Orders
                    </div>
                    <div className="dropdown-item" onClick={() => navigate('/wishlist')}>
                      <span className="dropdown-icon wishlist-icon"></span>
                      Wishlist
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="dropdown-item" onClick={handleLogout}>
                      <span className="dropdown-icon signout-icon"></span>
                      Sign Out
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dropdown-header">
                      <div className="user-avatar">
                        <span className="user-initials">G</span>
                      </div>
                      <div className="user-info">
                        <div className="user-name">Welcome</div>
                        <div className="user-email">Sign in to your account</div>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="dropdown-item" onClick={handleLogin}>
                      <span className="dropdown-icon profile-icon"></span>
                      Log In
                    </div>
                    <div className="dropdown-item" onClick={handleSignup}>
                      <span className="dropdown-icon signout-icon"></span>
                      Create Account
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className={`mobile-menu-toggle ${mobileMenuOpen ? 'active' : ''}`} onClick={toggleMobileMenu}>
            <div className="hamburger"></div>
          </div>
        </div>
      </div>

      {/* Cart Component */}
      <Cart isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      
      {/* Auth Modals */}
      {showLoginModal && (
        <Login 
          isOpen={showLoginModal} 
          onClose={() => {
            setShowLoginModal(false);
            setMobileMenuOpen(false);
          }} 
        />
      )}
      {showSignupModal && (
        <Signup 
          isOpen={showSignupModal} 
          onClose={() => {
            setShowSignupModal(false);
            setMobileMenuOpen(false);
          }} 
        />
      )}
    </>
  );
};

export default Navbar;
