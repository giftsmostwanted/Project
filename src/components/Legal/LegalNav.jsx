import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './LegalNav.css';

const LegalNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/legal/terms', label: 'Terms & Conditions' },
    { path: '/legal/privacy', label: 'Privacy Policy' },
    
    { path: '/legal/refund', label: 'Refund Cancellation Fees' },
    { path: '/legal/auction-terms', label: 'Auction Terms' },
    { path: '/legal/shipping-return', label: 'Shipping and Return Policies' }
  ];

  return (
    <div className="nav-tabs">
      {navItems.map((item) => (
        <div
          key={item.path}
          className={`nav-tab ${location.pathname === item.path ? 'nav-tab-active' : 'nav-tab-default'}`}
          onClick={() => navigate(item.path)}
        >
          <div className={`nav-tab-text ${location.pathname === item.path ? 'nav-tab-text-active' : 'nav-tab-text-default'}`}>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default LegalNav; 