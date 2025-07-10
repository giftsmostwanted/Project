import React from 'react';
import './LandingPage1.css';
import { bgImageSrc, auctionImageSrc, imageData } from './ImageData';
import Navbar from '../../Navbar/Navbar';

const LandingPage = ({ onScrollDown }) => {
  return (
    <div className="landing-container-1">
      {/* Navbar */}
      <div className="navbar-wrapper">
        <Navbar />
      </div>

      {/* Background image */}
      <div className="bg-image" style={{ backgroundImage: `url(${bgImageSrc})` }}></div>

      {/* Image container with jewelry images */}
      <div className="image-container">
        {imageData.map((img, idx) => (
          <img 
            key={idx}
            src={img.src}
            style={{
              width: img.width,
              height: img.height,
              left: img.left,
              top: img.top,
              position: 'absolute',
              background: '#D9D9D9'
            }}
            alt="jewelry" 
          />
        ))}
      </div>

      {/* Blur overlays */}
      <div className="gold-blur"></div>
      <div className="black-blur"></div>

      {/* Content section */}
      <div className="left-section">
        <div className="headline-container">
          <div className="headline">
            <h1>"Where Every Bid Tells a Story of Elegance"</h1>
            <p>Discover timeless treasures. Bid with confidence. Own luxury.</p>
          </div>
        </div>

        <div className="auction-box">
          <div className="auction-info">
            <span>Current Auction Ends in</span>
            <div className="auction-timer">00:34M</div>
          </div>
          <img src={auctionImageSrc} alt="auction" className="auction-img" />
        </div>

        <div className="action-buttons">
          <div className="buttons-container">
            <div className="shop-btn-container">
              <div className="text-container">
                <span>Shop Collection</span>
                <div className="icon"></div>
              </div>
            </div>
            <span>OR</span>
            <div className="ticket-btn-container">
              <div className="gradient"></div>
              <div className="content">
                <div className="text">Auction Ticket</div>
                <div className="icon"></div>
              </div>
            </div>
          </div>
          <p className="bottom-text">Shop our Collection at Fix rate or Book Auction Ticket.</p>
        </div>
      </div>

    </div>
  );
};

export default LandingPage;