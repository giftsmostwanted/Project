import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faHome, 
  faLayerGroup, 
  faGavel, 
  faBox, 
  faShoppingCart,
  faNewspaper 
} from '@fortawesome/free-solid-svg-icons';
import './sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (pathSegment) => {
    // Construct the full absolute path from the application root
    navigate(`/admin/${pathSegment}`, { replace: true });
  };

  const isActive = (pathSegment) => {
    const fullPath = `/admin/${pathSegment}`;
    // Special handling for the root /admin path when Dashboard is active
    if (pathSegment === 'dashboard' && location.pathname === '/admin') {
      return true;
    }
    // Check if the current path starts with the full target path
    return location.pathname.startsWith(fullPath);
  };

  return (
    <div className="admin-sidebar">
      <div className="admin-sidebar-profile">
        <div className="admin-sidebar-profile-content">Super<br/>Admin</div>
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
      </div>
    </div>
  );
};

export default Sidebar; 