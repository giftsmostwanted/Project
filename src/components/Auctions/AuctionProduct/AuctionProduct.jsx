import React, { useState, useEffect, useRef } from 'react';
import './AuctionProduct.css';
import Footer from '../../Footer/Footer';
import { FaGlobe, FaClock, FaUsers, FaGavel } from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';
import { auctionAPI } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import axios from 'axios';

const AuctionProduct = (props) => {
  // Get auction ID from route params or props
  const params = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const auctionId = props.id || params.id;

  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [userBid, setUserBid] = useState(0);
  const [activeTab, setActiveTab] = useState('details');
  const [bidHistory, setBidHistory] = useState([]);
  const [currentHighestBid, setCurrentHighestBid] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [bidding, setBidding] = useState(false);
  const [bidError, setBidError] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const intervalRef = useRef(null);
  const pollRef = useRef(null);

  // Fetch auction data
  const fetchAuctionData = async () => {
    if (!auctionId) return;
    try {
      const data = await auctionAPI.getAuctionById(auctionId);
      setAuction(data);
      setMainImageIndex(0);
      setUserBid(Number(data.current_price) + 500 || 500);
      
      // Fetch current highest bid
      await fetchCurrentHighestBid();
      
      // Fetch bid history
      await fetchBidHistory();
    } catch (err) {
      setError('Auction not found or failed to load.');
      setAuction(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch current highest bid
  const fetchCurrentHighestBid = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/bids/auction/${auctionId}/highest`);
      if (response.data && response.data.bid_amount) {
        setCurrentHighestBid(response.data);
      }
    } catch (error) {
      console.log('No highest bid found:', error.message);
    }
  };

  // Fetch bid history
  const fetchBidHistory = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/bids/auction/${auctionId}`);
      setBidHistory(response.data || []);
    } catch (error) {
      console.log('Error fetching bid history:', error.message);
    }
  };

  // Calculate time remaining
  const calculateTimeRemaining = () => {
    if (!auction || !auction.end_date) return '';
    
    const now = new Date().getTime();
    const endTime = new Date(auction.end_date).getTime();
    const difference = endTime - now;
    
    if (difference <= 0) {
      return 'Auction Ended';
    }
    
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else {
      return `${minutes}m ${seconds}s`;
    }
  };

  useEffect(() => {
    fetchAuctionData();
  }, [auctionId]);

  // Timer effect
  useEffect(() => {
    if (auction) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining(calculateTimeRemaining());
      }, 1000);
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [auction]);

  // Real-time polling for bid updates
  useEffect(() => {
    if (auction && auction.status === 'live') {
      pollRef.current = setInterval(() => {
        fetchCurrentHighestBid();
        fetchBidHistory();
      }, 5000); // Poll every 5 seconds
      
      return () => {
        if (pollRef.current) {
          clearInterval(pollRef.current);
        }
      };
    }
  }, [auction]);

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
  const handleBidNow = async () => {
    setBidError('');
    setBidSuccess('');
    
    // Check if user is authenticated first
    if (!isAuthenticated) {
      localStorage.setItem('redirectAfterLogin', window.location.pathname);
      navigate('/login', { 
        state: { 
          message: 'Please login first to participate in auctions',
          redirectTo: `/auction-registration/${auction.id}`
        }
      });
      return;
    }

    // Registration check will be handled by the backend API
    // If user is not registered, the API will return an error and we'll redirect

    // Validate bid amount
    const currentPrice = currentHighestBid ? currentHighestBid.bid_amount : auction.current_price;
    const minimumBid = parseFloat(currentPrice) + 1;
    
    if (userBid < minimumBid) {
      setBidError(`Minimum bid is ₹${minimumBid.toLocaleString('en-IN')}`);
      return;
    }

    // Check if auction is still active
    if (auction.status !== 'live' || new Date() > new Date(auction.end_date)) {
      setBidError('This auction has ended');
      return;
    }
    
    setBidding(true);
    
    try {
      // Get user data from localStorage or context
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const userId = userData.id || userData._id;
      
      if (!userId) {
        throw new Error('User ID not found. Please login again.');
      }

      const response = await axios.post(`${process.env.REACT_APP_API_URL}/bids`, {
        auction_id: auctionId,
        user_id: userId,
        bid_amount: userBid
      });

      setBidSuccess(`Bid placed successfully! You are now the highest bidder with ₹${userBid.toLocaleString('en-IN')}`);
      
      // Refresh data immediately
      await fetchCurrentHighestBid();
      await fetchBidHistory();
      
      // Update user bid to next increment
      setUserBid(userBid + 500);
      
    } catch (error) {
      console.error('Bid error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to place bid. Please try again.';
      
      // Check if error is related to auction registration
      if (errorMessage.includes('register for this auction') || 
          errorMessage.includes('registration is not completed') ||
          errorMessage.includes('registration is not verified') ||
          errorMessage.includes('registration payment is not completed')) {
        
        // Redirect to auction registration page
        navigate(`/auction-registration/${auction.id}`, {
          state: { 
            message: errorMessage,
            fromBidAttempt: true 
          }
        });
        return;
      }
      
      setBidError(errorMessage);
    } finally {
      setBidding(false);
    }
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
            {/* Auction Status Bar */}
            <div className="ap-auction-product__auction-status">
              <div className="ap-auction-product__status-item">
                <FaClock className="ap-auction-product__status-icon" />
                <span className="ap-auction-product__status-text">{timeRemaining || 'Loading...'}</span>
              </div>
              <div className="ap-auction-product__status-item">
                <FaUsers className="ap-auction-product__status-icon" />
                <span className="ap-auction-product__status-text">{bidHistory.length} bids</span>
              </div>
              <div className="ap-auction-product__status-item">
                <FaGavel className="ap-auction-product__status-icon" />
                <span className="ap-auction-product__status-text">
                  {auction.status === 'live' ? 'Live Auction' : auction.status}
                </span>
              </div>
            </div>

            <div className="ap-auction-product__highest-bid">
              <span className="ap-auction-product__highest-bid-label">Highest Bid on this item is</span>
              <span className="ap-auction-product__highest-bid-currency">₹</span>
              <span className="ap-auction-product__highest-bid-value">
                {(currentHighestBid?.bid_amount || auction.current_price)?.toLocaleString('en-IN') || 'N/A'}
              </span>
              {currentHighestBid && (
                <span className="ap-auction-product__highest-bidder">
                  by {currentHighestBid.user_name || 'Anonymous'}
                </span>
              )}
              <span className="ap-auction-product__auction-ends">
                Auction ends: <strong>{auction.end_date ? new Date(auction.end_date).toLocaleString() : 'N/A'}</strong>
              </span>
            </div>
            
            <div className="ap-auction-product__current-bid">
              <span className="ap-auction-product__current-bid-label">Your Current bid</span>
              <span className="ap-auction-product__current-bid-currency">₹</span>
              <span className="ap-auction-product__current-bid-value">{userBid.toLocaleString('en-IN')}</span>
            </div>
            
            <div className="ap-auction-product__bid-input-row">
              <input 
                className="ap-auction-product__bid-input" 
                type="number" 
                min={(currentHighestBid?.bid_amount || auction.current_price || auction.starting_price) + 500} 
                value={userBid} 
                onChange={handleBidInput} 
                placeholder="Enter your bid"
                disabled={bidding || auction.status !== 'live'}
              />
              <button 
                className="ap-auction-product__bid-increment" 
                onClick={handleBidIncrement}
                disabled={bidding || auction.status !== 'live'}
              >
                + ₹500
              </button>
              <button 
                className="ap-auction-product__bid-decrement" 
                onClick={handleBidDecrement}
                disabled={bidding || auction.status !== 'live'}
              >
                - ₹500
              </button>
            </div>
            
            {bidError && (
              <div className="ap-auction-product__bid-error">
                {bidError}
              </div>
            )}
            
            {bidSuccess && (
              <div className="ap-auction-product__bid-success">
                {bidSuccess}
              </div>
            )}
            
            <button 
              className={`ap-auction-product__bid-now ${bidding ? 'bidding' : ''}`}
              onClick={handleBidNow}
              disabled={bidding || auction.status !== 'live' || timeRemaining === 'Auction Ended'}
            >
              {bidding ? 'Placing Bid...' : 'Bid Now'}
            </button>
            
            {/* Bid History */}
            {bidHistory.length > 0 && (
              <div className="ap-auction-product__bid-history">
                <h3>Recent Bids</h3>
                <div className="ap-auction-product__bid-list">
                  {bidHistory.slice(0, 5).map((bid, index) => (
                    <div key={bid.id} className={`ap-auction-product__bid-item ${bid.is_winning ? 'winning' : ''}`}>
                      <span className="ap-auction-product__bid-amount">₹{parseFloat(bid.bid_amount).toLocaleString('en-IN')}</span>
                      <span className="ap-auction-product__bid-user">{bid.user_name || 'Anonymous'}</span>
                      <span className="ap-auction-product__bid-time">
                        {new Date(bid.bid_time).toLocaleTimeString()}
                      </span>
                      {bid.is_winning && <span className="ap-auction-product__winning-badge">Winning</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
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
