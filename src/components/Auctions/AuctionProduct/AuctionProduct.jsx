import React, { useState, useEffect } from 'react';
import './AuctionProduct.css';
import Footer from '../../Footer/Footer';
import { FaGlobe } from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';
import { auctionAPI } from '../../../services/api';

const AuctionProduct = (props) => {
  // Get auction ID from route params or props
  const params = useParams();
  const navigate = useNavigate();
  const auctionId = props.id || params.id;

  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [userBid, setUserBid] = useState(0);
  const [activeTab, setActiveTab] = useState('details'); // Add activeTab state

  useEffect(() => {
    if (!auctionId) return;
    setLoading(true);
    setError('');
    auctionAPI.getAuctionById(auctionId)
      .then(data => {
        setAuction(data);
        setMainImageIndex(0);
        setUserBid(Number(data.current_price) || 0);
      })
      .catch(err => {
        setError('Auction not found or failed to load.');
        setAuction(null);
      })
      .finally(() => setLoading(false));
  }, [auctionId]);

  if (loading) {
    return <div className="ap-auction-product__loading">Loading auction details...</div>;
  }
  if (error || !auction) {
    return <div className="ap-auction-product__error">{error || 'Auction not found.'}</div>;
  }

  const images = Array.isArray(auction.images) && auction.images.length > 0 ? auction.images : ['https://placehold.co/640x793'];

  const handleThumbClick = (idx) => setMainImageIndex(idx);
  const handlePrev = () => setMainImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  const handleNext = () => setMainImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));

  // Bid increment/decrement handlers
  const handleBidIncrement = () => setUserBid((prev) => prev + 500);
  const handleBidDecrement = () => setUserBid((prev) => Math.max((Number(auction.starting_price) || 0), prev - 500));
  const handleBidInput = (e) => {
    const val = Number(e.target.value);
    setUserBid(isNaN(val) ? 0 : val);
  };

  // Bid Now button handler
  const handleBidNow = () => {
    // Placeholder registration check (replace with your real logic)
    const isRegistered = localStorage.getItem('auctionRegistered') === 'true';
    if (!isRegistered) {
      navigate(`/auction-registration/${auction.id}`);
      return;
    }
    // Proceed with bid logic (placeholder)
    alert('Bid placed: ₹' + userBid);
  };

  return (
    <>
      <div className="ap-auction-product">
        <div className="ap-auction-product__gallery">
          <div className="ap-auction-product__main-image-wrapper">
            <img
              src={images[mainImageIndex]}
              alt="Product main"
              className="ap-auction-product__main-image"
            />
            <button className="ap-auction-product__arrow ap-auction-product__arrow--left" onClick={handlePrev} aria-label="Previous image">&#8592;</button>
            <button className="ap-auction-product__arrow ap-auction-product__arrow--right" onClick={handleNext} aria-label="Next image">&#8594;</button>
          </div>
          <div className="ap-auction-product__thumbnails">
            {images.slice(1).map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`Thumbnail ${i+1}`}
                className={`ap-auction-product__thumbnail${mainImageIndex === i+1 ? ' ap-auction-product__thumbnail--active' : ''}`}
                onClick={() => handleThumbClick(i+1)}
              />
            ))}
          </div>
        </div>
        <div className="ap-auction-product__details">
          <div className="ap-auction-product__section ap-auction-product__section--header">
            <span className="ap-auction-product__subtitle">Place a Bid</span>
            <h1 className="ap-auction-product__title">{auction.title}</h1>
            <div className="ap-auction-product__meta">
              <span className="ap-auction-product__weight"><strong>Weight:</strong> {auction.weight || 'N/A'}</span>
              {/* Add ratings/reviews if available */}
            </div>
          </div>
          <div className="ap-auction-product__section ap-auction-product__section--quantity">
            <span className="ap-auction-product__quantity-label">Quantity</span>
            <span className="ap-auction-product__quantity-value">1</span>
          </div>
          <div className="ap-auction-product__section ap-auction-product__section--bids">
            <div className="ap-auction-product__highest-bid">
              <span className="ap-auction-product__highest-bid-label">Highest Bid on this item is</span>
              <span className="ap-auction-product__highest-bid-currency">₹</span>
              <span className="ap-auction-product__highest-bid-value">{auction.current_price?.toLocaleString('en-IN') || 'N/A'}</span>
              <span className="ap-auction-product__auction-ends">Auction ends: <strong>{auction.end_date ? new Date(auction.end_date).toLocaleString() : 'N/A'}</strong></span>
            </div>
            <div className="ap-auction-product__current-bid">
              <span className="ap-auction-product__current-bid-label">Your Current bid</span>
              <span className="ap-auction-product__current-bid-currency">₹</span>
              <span className="ap-auction-product__current-bid-value">{userBid.toLocaleString('en-IN')}</span>
            </div>
            <div className="ap-auction-product__bid-input-row">
              <input className="ap-auction-product__bid-input" type="number" min={auction.starting_price || 0} value={userBid} onChange={handleBidInput} placeholder="Enter your bid" />
              <button className="ap-auction-product__bid-increment" onClick={handleBidIncrement}>+ ₹500</button>
              <button className="ap-auction-product__bid-decrement" onClick={handleBidDecrement}>- ₹500</button>
            </div>
            <button className="ap-auction-product__bid-now" onClick={handleBidNow}>Bid Now</button>
          </div>
          <div className="ap-auction-product__section ap-auction-product__section--delivery">
            <span className="ap-auction-product__delivery-title">Delivery</span>
            <span className="ap-auction-product__delivery-check">Check if your area is available</span>
            <input className="ap-auction-product__delivery-pincode" type="text" placeholder="Pincode" />
          </div>
          <div className="ap-auction-product__section ap-auction-product__section--tabs">
            <div className="ap-auction-product__tabs">
              <button
                className={`ap-auction-product__tab${activeTab === 'details' ? ' ap-auction-product__tab--active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                Product Details
              </button>
              <button
                className={`ap-auction-product__tab${activeTab === 'description' ? ' ap-auction-product__tab--active' : ''}`}
                onClick={() => setActiveTab('description')}
              >
                Description
              </button>
            </div>
            <div className="ap-auction-product__tab-content">
              {activeTab === 'details' ? (
                <div className="ap-auction-product__details-list">
                  <div><strong>Stone:</strong> {auction.stones || 'N/A'}</div>
                  <div><strong>CLASP:</strong> {auction.plating || 'N/A'}</div>
                  <div><strong>SIZE:</strong> {auction.size || 'N/A'}</div>
                  {auction.material && (
                    <div><strong>Material:</strong> {auction.material}</div>
                  )}
                  {auction.weight && (
                    <div><strong>Weight:</strong> {auction.weight}</div>
                  )}
                  {auction.category && (
                    <div><strong>Category:</strong> {auction.category}</div>
                  )}
                  {auction.variant_type && (
                    <div><strong>Variant:</strong> {auction.variant_type}</div>
                  )}
                </div>
              ) : (
                <div className="ap-auction-product__description">
                  {auction.description || 'No description available.'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Globe Footer - edge to edge */}
      <div className="ap-auction-product__footer-globe">
        <FaGlobe size={48} color="#d4af37" style={{ marginBottom: '12px' }} />
      </div>
      <div className="ap-auction-product__footer-wrapper">
        <Footer />
      </div>
    </>
  );
};

export default AuctionProduct;
