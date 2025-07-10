import React from 'react';
import './LayoutEdit.css'; // Reusing the same CSS for now, or create a new one if needed

const PageNavbar = ({ activeTab, handleTabClick }) => {
  return (
    <div className="navigation-tabs">
      <div className={`tab ${activeTab === 'Home' ? 'active' : ''}`} onClick={() => handleTabClick('Home')}>Home</div>
      <div className={`tab ${activeTab === 'About' ? 'active' : ''}`} onClick={() => handleTabClick('About')}>About</div>
      <div className={`tab ${activeTab === 'Auction' ? 'active' : ''}`} onClick={() => handleTabClick('Auction')}>Products Categories</div>
      <div className={`tab ${activeTab === 'Collection' ? 'active' : ''}`} onClick={() => handleTabClick('Collection')}>Bestsellings</div>
      <div className={`tab ${activeTab === 'Contacts' ? 'active' : ''}`} onClick={() => handleTabClick('Contacts')}>Contacts</div>
      <div className={`tab ${activeTab === 'Footer' ? 'active' : ''}`} onClick={() => handleTabClick('Footer')}>Footer</div>
      <div className={`tab ${activeTab === 'Gallery' ? 'active' : ''}`} onClick={() => handleTabClick('Gallery')}>Gallery Content</div>
    </div>
  );
};

export default PageNavbar; 