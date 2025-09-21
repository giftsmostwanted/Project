import React from 'react';
import './LayoutEdit.css'; // Reusing the same CSS for now, or create a new one if needed

const PageNavbar = ({ activeTab, handleTabClick }) => {
  return (
    <div className="layout-edit-navigation-tabs">
      <div className={`layout-edit-tab ${activeTab === 'Home' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Home')}>Home</div>
      <div className={`layout-edit-tab ${activeTab === 'CurrentAuction' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('CurrentAuction')}>Current Auction</div>
      <div className={`layout-edit-tab ${activeTab === 'Auction' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Auction')}>Products Categories</div>
      <div className={`layout-edit-tab ${activeTab === 'Collection' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Collection')}>Bestsellings</div>
      <div className={`layout-edit-tab ${activeTab === 'TopBidder' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('TopBidder')}>Top Bidder</div>
      <div className={`layout-edit-tab ${activeTab === 'Gallery' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Gallery')}>Gallery Content</div>
      <div className={`layout-edit-tab ${activeTab === 'Subscribe' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Subscribe')}>Subscribe</div>
      <div className={`layout-edit-tab ${activeTab === 'About' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('About')}>About</div>
      <div className={`layout-edit-tab ${activeTab === 'Contacts' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Contacts')}>Contacts</div>
      <div className={`layout-edit-tab ${activeTab === 'Footer' ? 'layout-edit-tab-active' : ''}`} onClick={() => handleTabClick('Footer')}>Footer</div>
    </div>
  );
};

export default PageNavbar; 