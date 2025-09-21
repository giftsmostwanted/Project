import React, { useState, useEffect } from 'react';
import './AuctionResults.css';

const AuctionResults = () => {
  const [auctionResults, setAuctionResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

  const fetchAuctionResults = async () => {
    try {
      setError('');
      const response = await fetch(`${API_URL}/bids/auction-results`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setAuctionResults(data.completed_auctions || []);
    } catch (error) {
      console.error('Error fetching auction results:', error);
      setError('Failed to load auction results. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAuctionResults();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAuctionResults();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
      <div className="auction-results-container">
        <div className="auction-results-header">
          <h2>Auction Results</h2>
        </div>
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading auction results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auction-results-container">
      <div className="auction-results-header">
        <h2>Auction Results</h2>
        <div className="header-actions">
          <button 
            className={`refresh-btn ${refreshing ? 'refreshing' : ''}`}
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <i className="fas fa-sync-alt"></i>
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <i className="fas fa-exclamation-triangle"></i>
          {error}
        </div>
      )}

      {auctionResults.length === 0 ? (
        <div className="no-results">
          <i className="fas fa-trophy"></i>
          <h3>No Completed Auctions</h3>
          <p>No auction results to display yet.</p>
        </div>
      ) : (
        <div className="results-grid">
          {auctionResults.map((auction) => (
            <div key={auction.auction_id} className="result-card">
              <div className="result-image">
                <img 
                  src={getImageUrl(auction.product_image)} 
                  alt={auction.product_name}
                  onError={(e) => {
                    e.target.src = '/placeholder-image.jpg';
                  }}
                />
                <div className="auction-status completed">
                  <i className="fas fa-check-circle"></i>
                  Completed
                </div>
              </div>

              <div className="result-content">
                <div className="result-header">
                  <h3 className="auction-title">{auction.auction_title}</h3>
                  <p className="product-name">{auction.product_name}</p>
                  <span className="category-tag">{auction.category}</span>
                </div>

                <div className="price-info">
                  <div className="price-row">
                    <span className="price-label">Starting Price:</span>
                    <span className="starting-price">{formatCurrency(auction.starting_price)}</span>
                  </div>
                  <div className="price-row">
                    <span className="price-label">Final Price:</span>
                    <span className="final-price">{formatCurrency(auction.final_price)}</span>
                  </div>
                  <div className="price-row">
                    <span className="price-label">Total Bids:</span>
                    <span className="bid-count">{auction.total_bids}</span>
                  </div>
                </div>

                {auction.winner ? (
                  <div className="winner-info">
                    <div className="winner-header">
                      <i className="fas fa-trophy winner-icon"></i>
                      <span className="winner-label">Winner</span>
                    </div>
                    <div className="winner-details">
                      <p className="winner-name">{auction.winner.name}</p>
                      <p className="winner-email">{auction.winner.email}</p>
                      <div className="winning-bid">
                        <span className="bid-label">Winning Bid:</span>
                        <span className="bid-amount">{formatCurrency(auction.winner.winning_bid)}</span>
                      </div>
                      <p className="bid-time">
                        Won on {formatDate(auction.winner.winning_bid_time)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="no-winner">
                    <i className="fas fa-times-circle"></i>
                    <span>No bids received</span>
                  </div>
                )}

                <div className="result-footer">
                  <span className="end-date">
                    <i className="fas fa-calendar"></i>
                    Ended: {formatDate(auction.end_date)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="results-summary">
        <p>Showing {auctionResults.length} completed auction{auctionResults.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
};

export default AuctionResults;
