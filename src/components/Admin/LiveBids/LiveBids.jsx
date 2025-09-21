import React, { useState, useEffect } from 'react';
import './LiveBids.css';
import AuctionResults from '../AuctionResults/AuctionResults';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faGavel, 
  faUsers, 
  faClock, 
  faRefresh,
  faEye,
  faTrophy,
  faStop
} from '@fortawesome/free-solid-svg-icons';
import './LiveBids.css';

const LiveBids = () => {
  const [activeTab, setActiveTab] = useState('live-bids');
  const [liveBidsData, setLiveBidsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [endingAuction, setEndingAuction] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

  const fetchLiveBids = async () => {
    try {
      const response = await fetch(`${API_URL}/bids/live-admin`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setLiveBidsData(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Error fetching live bids:', err);
      setError('Failed to fetch live bidding data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveBids();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(fetchLiveBids, 5000); // Refresh every 5 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getTimeRemaining = (endDate) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end - now;
    
    if (diff <= 0) return 'Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const handleEndAuction = async (auctionId, auctionTitle) => {
    if (!window.confirm(`Are you sure you want to end the auction "${auctionTitle}"? This action cannot be undone.`)) {
      return;
    }

    setEndingAuction(auctionId);
    try {
      const response = await fetch(`${API_URL}/bids/end-auction/${auctionId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      // Show success message
      alert(`Auction ended successfully!\n\nWinner: ${result.winner ? result.winner.full_name : 'No bids'}\nFinal Price: ${result.winner ? formatCurrency(result.final_price) : 'Starting price'}`);
      
      // Refresh the live bids data
      fetchLiveBids();
      
    } catch (error) {
      console.error('Error ending auction:', error);
      alert('Failed to end auction. Please try again.');
    } finally {
      setEndingAuction(null);
    }
  };

  const handleManualRefresh = () => {
    fetchLiveBids();
  };

  const getImageUrl = (images) => {
    if (!images) return '/placeholder-image.jpg';
    try {
      const imageArray = JSON.parse(images);
      return imageArray.length > 0 ? imageArray[0] : '/placeholder-image.jpg';
    } catch {
      return images || '/placeholder-image.jpg';
    }
  };

  if (loading) {
    return (
      <div className="live-bids-container">
        <div className="live-bids-header">
          <h2><FontAwesomeIcon icon={faGavel} /> Live Bids Monitor</h2>
        </div>
        <div className="live-bids-loading">Loading live bidding data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="live-bids-container">
        <div className="live-bids-header">
          <h2><FontAwesomeIcon icon={faGavel} /> Live Bids Monitor</h2>
        </div>
        <div className="live-bids-error">
          <p>{error}</p>
          <button onClick={fetchLiveBids} className="retry-btn">
            <FontAwesomeIcon icon={faRefresh} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="live-bids-container">
      <div className="auction-tabs">
        <div className="tabs-wrapper">
          <button 
            className={`tab-button ${activeTab === 'live-bids' ? 'active' : ''}`}
            onClick={() => setActiveTab('live-bids')}
          >
            <div className="tab-icon">
              <FontAwesomeIcon icon={faEye} />
            </div>
            <span className="tab-text">Live Bids</span>
            <div className="tab-indicator"></div>
          </button>
          <button 
            className={`tab-button ${activeTab === 'auction-results' ? 'active' : ''}`}
            onClick={() => setActiveTab('auction-results')}
          >
            <div className="tab-icon">
              <FontAwesomeIcon icon={faTrophy} />
            </div>
            <span className="tab-text">Auction Results</span>
            <div className="tab-indicator"></div>
          </button>
        </div>
      </div>

      <div className="live-bids-header">
        <div className="header-content">
          <div className="header-title">
            <h2>
              <FontAwesomeIcon icon={faGavel} className="header-icon" />
              {activeTab === 'live-bids' ? 'Live Auction Monitoring' : 'Auction Results & Winners'}
            </h2>
            <p className="header-subtitle">
              {activeTab === 'live-bids' 
                ? 'Monitor active auctions and manage bidding in real-time' 
                : 'View completed auctions with winner details and final results'
              }
            </p>
          </div>
          <div className="header-actions">
            <div className="auto-refresh-toggle">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                <span className="toggle-slider"></span>
                <span className="toggle-text">Auto-refresh (5s)</span>
              </label>
            </div>
            <button 
              className={`refresh-btn ${loading ? 'loading' : ''}`}
              onClick={handleManualRefresh}
              disabled={loading}
            >
              <FontAwesomeIcon icon={faRefresh} className="refresh-icon" />
              <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'live-bids' ? (
          <div className="live-bids-content">
            {!liveBidsData?.live_auctions || liveBidsData.live_auctions.length === 0 ? (
              <div className="no-live-bids">
                <div className="no-bids-icon">
                  <FontAwesomeIcon icon={faGavel} size="4x" />
                </div>
                <h3>No Live Auctions</h3>
                <p>There are currently no active auctions with bids.</p>
                <div className="no-bids-actions">
                  <button onClick={handleManualRefresh} className="refresh-empty-btn">
                    <FontAwesomeIcon icon={faRefresh} /> Check for New Auctions
                  </button>
                </div>
              </div>
            ) : (
              <div className="live-auctions-grid">
            {liveBidsData.live_auctions.map((auction) => (
              <div key={auction.auction_id} className="auction-card">
                <div className="auction-card-header">
                  <div className="auction-product-info">
                    {auction.product_image && (
                      <img 
                        src={getImageUrl(auction.product_image)} 
                        alt={auction.product_name || auction.auction_title}
                        className="auction-product-image"
                        onError={(e) => {
                          e.target.src = '/placeholder-image.jpg';
                        }}
                      />
                    )}
                    <div className="auction-details">
                      <h3 className="auction-title">{auction.auction_title}</h3>
                      <p className="product-name">{auction.product_name}</p>
                      <span className="product-category">{auction.category}</span>
                    </div>
                  </div>
                  
                  <div className="auction-actions">
                    <div className="auction-status-badge">
                      <FontAwesomeIcon icon={faClock} />
                      {getTimeRemaining(auction.end_date)}
                    </div>
                    <button 
                      className="end-auction-btn"
                      onClick={() => handleEndAuction(auction.auction_id, auction.auction_title)}
                      disabled={endingAuction === auction.auction_id}
                      title="End this auction and determine winner"
                    >
                      <FontAwesomeIcon icon={faStop} />
                      {endingAuction === auction.auction_id ? 'Ending...' : 'End Auction'}
                    </button>
                  </div>
                </div>

                <div className="auction-pricing">
                  <div className="price-item">
                    <label>Starting Price:</label>
                    <span className="starting-price">{formatCurrency(auction.starting_price)}</span>
                  </div>
                  <div className="price-item">
                    <label>Current Price:</label>
                    <span className="current-price">{formatCurrency(auction.current_price)}</span>
                  </div>
                  <div className="price-item">
                    <label>Total Bids:</label>
                    <span className="total-bids">{auction.total_bids}</span>
                  </div>
                </div>

                <div className="recent-bids-section">
                  <h4>
                    <FontAwesomeIcon icon={faEye} /> Recent Bids
                  </h4>
                  
                  {auction.recent_bids.length === 0 ? (
                    <p className="no-bids">No bids yet</p>
                  ) : (
                    <div className="recent-bids-list scrollable">
                      {auction.recent_bids.map((bid, index) => (
                        <div 
                          key={bid.bid_id} 
                          className={`bid-item ${bid.is_winning ? 'winning-bid' : ''}`}
                        >
                          <div className="bid-info">
                            <div className="bidder-info">
                              <span className="bidder-name">
                                {bid.is_winning && <FontAwesomeIcon icon={faTrophy} className="winner-icon" />}
                                {bid.bidder_name}
                              </span>
                              <span className="bidder-email">{bid.bidder_email}</span>
                            </div>
                            <div className="bid-details">
                              <span className="bid-amount">{formatCurrency(bid.bid_amount)}</span>
                              <span className="bid-time">{formatTime(bid.bid_time)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
              </div>
            )}
          </div>
        ) : (
          <AuctionResults />
        )}
      </div>
    </div>
  );
};

export default LiveBids;
