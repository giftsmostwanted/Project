import React, { useState } from 'react';
import './LayoutEdit.css';
import AboutEdit from './AboutEdit'; // Import the AboutEdit component
import PageNavbar from './PageNavbar'; // Import the new PageNavbar component
import BestsellingsEdit from './BestsellingsEdit'; // Import the new BestsellingsEdit component
import ProductsCategoriesEdit from './ProductsCategoriesEdit'; // Import the new ProductsCategoriesEdit component
import ContactsEdit from './ContactsEdit'; // Import the new ContactsEdit component
import Footer from './Footer';
import GalleryEdit from './GalleryEdit';

const LayoutEdit = () => {
  const [activeTab, setActiveTab] = useState('Home'); // State to manage active tab

  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
  };

  return (
    <div className="layout-edit-container">
      <PageNavbar activeTab={activeTab} handleTabClick={handleTabClick} /> {/* Use the PageNavbar component */}

      <div className="content-section">
        {activeTab === 'Home' && (
          <>
            {/* Hero Section */}
            <div className="section-card">
              <h2 className="section-title">Hero Section 1</h2>
              <div className="section-content">
                <div className="input-group">
                  <div className="input-header">
                    <span>Title 1</span>
                    <span className="char-count">160/250</span>
                  </div>
                  <div className="input-field">
                    <input type="text" value="Where Every Bid Tells a Story of Elegance" readOnly />
                    <button className="edit-btn">edit</button>
                  </div>
                </div>

                <div className="input-group">
                  <div className="input-header">
                    <span>Title 2</span>
                    <span className="char-count">160/250</span>
                  </div>
                  <div className="input-field">
                    <input type="text" value="Discover timeless treasures. Bid with confidence. Own luxury." readOnly />
                    <button className="edit-btn">edit</button>
                  </div>
                </div>

                <div className="input-group">
                  <div className="input-header">
                    <span>Background Image</span>
                  </div>
                  <div className="input-field">
                    <input type="text" value="heroimg.jpg" readOnly />
                    <button className="edit-btn">Change</button>
                  </div>
                </div>

                <div className="input-group">
                  <div className="input-header">
                    <span>Right Side Vertical Carousel Images</span>
                  </div>
                  <div className="carousel-images">
                    {[...Array(10)].map((_, index) => (
                      <div key={index} className="carousel-image-item">
                        <div className="image-placeholder">
                          <div className="plus-icon"></div>
                        </div>
                        <span>Image {index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Body Section */}
            <div className="section-card">
              <h2 className="section-title">Main Body</h2>
              <div className="section-content main-body">
                {['Marquee Ribbons', 'Upcoming Auctions', 'Best Selling', 'Certification', 'Gallery'].map((item, index) => (
                  <div key={index} className="main-body-item">
                    <div className="item-left">
                      <div className="item-icon">
                        <div className="item-icon-inner"></div>
                      </div>
                      <span>{item}</span>
                    </div>
                    <div className="item-right">
                      <div className="toggle-button-inner"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        {activeTab === 'About' && <AboutEdit />}
        {activeTab === 'Auction' && <ProductsCategoriesEdit />}
        {activeTab === 'Collection' && <BestsellingsEdit />}
        {activeTab === 'Contacts' && <ContactsEdit />}
        {activeTab === 'Footer' && <Footer />}
        {activeTab === 'Gallery' && <GalleryEdit />}
      </div>
    </div>
  );
};

export default LayoutEdit; 