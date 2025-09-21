import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, 
  faLayerGroup, 
  faGavel, 
  faBox, 
  faShoppingCart,
  faNewspaper,
  faUserCheck,
  faEye,
  faSignOutAlt,
  faChartLine
} from '@fortawesome/free-solid-svg-icons';
import { useAdminAuth } from '../../../context/AdminAuthContext';
import './sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, adminUser } = useAdminAuth();

  const handleNavigation = (pathSegment) => {
    // Construct the full absolute path from the application root
    navigate(`/admin/${pathSegment}`, { replace: true });
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const isActive = (pathSegment) => {
    const fullPath = `/admin/${pathSegment}`;
    // Special handling for the root /admin path when Dashboard is active
    if (pathSegment === 'dashboard' && location.pathname === '/admin') {
      return true;
    }
    // Exact match for paths to prevent overlap (e.g., auction vs auction-registrations)
    return location.pathname === fullPath;
  };

  return (
    <div className="admin-sidebar">
      <div className="admin-sidebar-profile">
        <div className="admin-sidebar-profile-content">
          {adminUser?.fullName || 'Administrator'}
        </div>
      </div>
      
      <div className="admin-sidebar-nav-menu">
        <div 
          className={`admin-sidebar-nav-item ${isActive('dashboard') ? 'active' : ''}`}
          onClick={() => handleNavigation('dashboard')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faHome} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Dashboard</span>
          </div>
        </div>

        <div 
          className={`admin-sidebar-nav-item ${isActive('layout') ? 'active' : ''}`}
          onClick={() => handleNavigation('layout')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faLayerGroup} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Layout Edit</span>
          </div>
        </div>

        <div 
          className={`admin-sidebar-nav-item ${isActive('auction') ? 'active' : ''}`}
          onClick={() => handleNavigation('auction')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faGavel} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Auction Setting</span>
          </div>
        </div>

        <div 
          className={`admin-sidebar-nav-item ${isActive('products') ? 'active' : ''}`}
          onClick={() => handleNavigation('products')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faBox} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Product Listing</span>
          </div>
        </div>

        <div 
          className={`admin-sidebar-nav-item ${isActive('customer-orders') ? 'active' : ''}`}
          onClick={() => handleNavigation('customer-orders')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faShoppingCart} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Customer Orders</span>
          </div>
        </div>


        <div 
          className={`admin-sidebar-nav-item ${isActive('auction-registrations') ? 'active' : ''}`}
          onClick={() => handleNavigation('auction-registrations')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faUserCheck} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Auction Registrations</span>
          </div>
        </div>

        <div 
          className={`admin-sidebar-nav-item ${isActive('live-bids') ? 'active' : ''}`}
          onClick={() => handleNavigation('live-bids')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faEye} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Live Bids</span>
          </div>
        </div>

        <div 
          className={`admin-sidebar-nav-item ${isActive('blog') ? 'active' : ''}`}
          onClick={() => handleNavigation('blog')}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faNewspaper} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Blog Posting</span>
          </div>
        </div>

        <div 
          className="admin-sidebar-nav-item logout-item"
          onClick={handleLogout}
        >
          <div className="admin-sidebar-nav-content">
            <div className="admin-sidebar-nav-icon">
              <FontAwesomeIcon icon={faSignOutAlt} className="icon-bg" />
            </div>
            <span className="admin-sidebar-nav-text">Logout</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar; 