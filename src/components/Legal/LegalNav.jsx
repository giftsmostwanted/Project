import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './LegalNav.css';

const LegalNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/legal/terms', label: 'Terms and Conditions' },
    { path: '/legal/privacy', label: 'Privacy Policy' },
    { path: '/legal/shipping-return', label: 'Shipping Policy' },
    { path: '/legal/refund', label: 'Refund Policy' },
    { path: '/legal/refund-cancellation', label: 'Refund Cancellation' },
    { path: '/legal/auction-terms', label: 'Auction Terms' }
  ];

  const handleNavClick = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false); // Close mobile menu after navigation
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <div className="legal-nav-container">
      {/* Mobile Menu Button */}
      <button 
        className="legal-mobile-menu-toggle"
        onClick={toggleMobileMenu}
        aria-label="Toggle legal navigation menu"
      >
        <div className={isMobileMenuOpen ? 'legal-cancel-button' : 'legal-hamburger'}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </button>

      {/* Navigation Tabs */}
      <div className={`legal-nav-tabs ${isMobileMenuOpen ? 'legal-nav-tabs-mobile-open' : ''}`}>
        {navItems.map((item) => (
          <div
            key={item.path}
            className={`legal-nav-tab ${location.pathname === item.path ? 'legal-nav-tab-active' : 'legal-nav-tab-default'}`}
            onClick={() => handleNavClick(item.path)}
          >
            <div className={`legal-nav-tab-text ${location.pathname === item.path ? 'legal-nav-tab-text-active' : 'legal-nav-tab-text-default'}`}>
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="legal-mobile-menu-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default LegalNav; 