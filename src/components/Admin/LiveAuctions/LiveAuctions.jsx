import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LiveAuctions.css';

const LiveAuctions = () => {
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('live');

  const categories = ['Rings', 'Necklace', 'Earings', 'Bracelet', 'Anklet', 'Pendant', 'Bangle', 'Nose Pin'];
  const statusOptions = ['live', 'scheduled', 'ended', 'all'];

  useEffect(() => {
    fetchLiveAuctions();
  }, [searchTerm, categoryFilter, statusFilter]);

  const fetchLiveAuctions = async () => {
    setLoading(true);
    setError(null);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
      const response = await fetch(`${API_URL}/auctions`);
      
      if (response.ok) {
        const data = await response.json();
        let filteredAuctions = data || [];

        // Filter by status
        if (statusFilter !== 'all') {
          filteredAuctions = filteredAuctions.filter(auction => {
            const now = new Date();
            const startDate = new Date(auction.start_date);
            const endDate = new Date(auction.end_date);
            
            if (statusFilter === 'live') {
              return now >= startDate && now <= endDate && auction.status === 'active';
            } else if (statusFilter === 'scheduled') {
              return now < startDate || auction.status === 'scheduled';
            } else if (statusFilter === 'ended') {
              return now > endDate || auction.status === 'ended';
            }
            return true;
          });
        }

        // Filter by search term
        if (searchTerm) {
          filteredAuctions = filteredAuctions.filter(auction =>
            auction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            auction.description.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        // Filter by category
        if (categoryFilter) {
          filteredAuctions = filteredAuctions.filter(auction =>
            auction.category === categoryFilter
          );
        }

        setAuctions(filteredAuctions);
      } else {
        setError('Failed to fetch auctions');
      }
    } catch (err) {
      setError('Error fetching auctions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(numPrice);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAuctionStatus = (auction) => {
    const now = new Date();
    const startDate = new Date(auction.start_date);
    const endDate = new Date(auction.end_date);

    // Check database status first, then validate with dates
    if (auction.status === 'ended' || now > endDate) {
      return { status: 'ended', label: 'Ended', class: 'ended' };
    }
    if (auction.status === 'scheduled' || now < startDate) {
      return { status: 'scheduled', label: 'Scheduled', class: 'scheduled' };
    }
    if ((auction.status === 'active' || auction.status === 'live') && now >= startDate && now <= endDate) {
      return { status: 'live', label: 'Live', class: 'live' };
    }
    
    // Fallback based on dates only
    if (now < startDate) return { status: 'scheduled', label: 'Scheduled', class: 'scheduled' };
    if (now > endDate) return { status: 'ended', label: 'Ended', class: 'ended' };
    return { status: 'live', label: 'Live', class: 'live' };
  };

  const getTimeRemaining = (endDate) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end - now;

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h remaining`;
    if (hours > 0) return `${hours}h ${minutes}m remaining`;
    return `${minutes}m remaining`;
  };

  if (loading) {
    return (
      <div className="live-auctions-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading live auctions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="live-auctions-container">
        <div className="error-state">
          <p>Error: {error}</p>
          <button onClick={fetchLiveAuctions} className="retry-button">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="live-auctions-container">
      <div className="live-auctions-header">
        <button onClick={() => navigate('/admin/dashboard')} className="back-button">
          ← Back to Dashboard
        </button>
        <h1>Live Auctions Management</h1>
        <p>Monitor and manage all auction products</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search auctions by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="live">Live Now</option>
            <option value="scheduled">Scheduled</option>
            <option value="ended">Ended</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Statistics */}
      <div className="live-auction-stats">
        <div className="live-auction-stat-card">
          <h3>{auctions.filter(a => getAuctionStatus(a).status === 'live').length}</h3>
          <p>Live Auctions</p>
        </div>
        <div className="live-auction-stat-card">
          <h3>{auctions.filter(a => getAuctionStatus(a).status === 'scheduled').length}</h3>
          <p>Scheduled</p>
        </div>
        <div className="live-auction-stat-card">
          <h3>{auctions.filter(a => getAuctionStatus(a).status === 'ended').length}</h3>
          <p>Ended</p>
        </div>
        <div className="live-auction-stat-card">
          <h3>{auctions.length}</h3>
          <p>Total Auctions</p>
        </div>
      </div>

      {/* Auctions Grid */}
      <div className="auctions-grid">
        {auctions.length === 0 ? (
          <div className="no-auctions">
            <p>No auctions found matching your criteria</p>
          </div>
        ) : (
          auctions.map(auction => {
            const statusInfo = getAuctionStatus(auction);
            return (
              <div key={auction.id} className={`auction-card ${statusInfo.class}`}>
                <div className="auction-image">
                  <img 
                    src={auction.images && auction.images.length > 0 ? auction.images[0] : 'https://placehold.co/300x200'} 
                    alt={auction.title}
                  />
                  <div className={`status-badge ${statusInfo.class}`}>
                    {statusInfo.label}
                  </div>
                </div>
                
                <div className="auction-content">
                  <h3 className="auction-title">{auction.title}</h3>
                  <p className="auction-description">
                    {auction.description.substring(0, 100)}
                    {auction.description.length > 100 ? '...' : ''}
                  </p>
                  
                  <div className="auction-details">
                    <div className="detail-row">
                      <span className="label">Category:</span>
                      <span className="value">{auction.category}</span>
                    </div>
                    {auction.variant_type && (
                      <div className="detail-row">
                        <span className="label">Variant Type:</span>
                        <span className="value">{auction.variant_type}</span>
                      </div>
                    )}
                    {auction.variant_value && (
                      <div className="detail-row">
                        <span className="label">Variant Value:</span>
                        <span className="value">{auction.variant_value}</span>
                      </div>
                    )}
                    {auction.size && (
                      <div className="detail-row">
                        <span className="label">Size:</span>
                        <span className="value">{auction.size}</span>
                      </div>
                    )}
                    {auction.stones && (
                      <div className="detail-row">
                        <span className="label">Stones:</span>
                        <span className="value">{auction.stones}</span>
                      </div>
                    )}
                    {auction.plating && (
                      <div className="detail-row">
                        <span className="label">Plating:</span>
                        <span className="value">{auction.plating}</span>
                      </div>
                    )}
                    {auction.weight && (
                      <div className="detail-row">
                        <span className="label">Weight:</span>
                        <span className="value">{auction.weight}</span>
                      </div>
                    )}
                    {auction.sku && (
                      <div className="detail-row">
                        <span className="label">SKU:</span>
                        <span className="value">{auction.sku}</span>
                      </div>
                    )}
                  </div>

                  <div className="price-info">
                    <div className="price-row">
                      <span className="price-label">Starting Price:</span>
                      <span className="price-value">{formatPrice(auction.starting_price)}</span>
                    </div>
                    <div className="price-row">
                      <span className="price-label">Current Price:</span>
                      <span className="price-value current">{formatPrice(auction.current_price)}</span>
                    </div>
                    <div className="price-row">
                      <span className="price-label">Reserve Price:</span>
                      <span className="price-value">{formatPrice(auction.reserve_price)}</span>
                    </div>
                  </div>

                  <div className="time-info">
                    <div className="time-row">
                      <span className="time-label">Start:</span>
                      <span className="time-value">{formatDate(auction.start_date)}</span>
                    </div>
                    <div className="time-row">
                      <span className="time-label">End:</span>
                      <span className="time-value">{formatDate(auction.end_date)}</span>
                    </div>
                    {statusInfo.status === 'live' && (
                      <div className="time-remaining">
                        <span className="remaining-label">Time Remaining:</span>
                        <span className="remaining-value">{getTimeRemaining(auction.end_date)}</span>
                      </div>
                    )}
                  </div>

                  <div className="auction-actions">
                    <button 
                      className="view-bids-btn"
                      onClick={() => navigate(`/admin/bid-listings?auction=${auction.id}`)}
                    >
                      View Bids
                    </button>
                    <button 
                      className="edit-auction-btn"
                      onClick={() => navigate(`/admin/auctions/edit/${auction.id}`)}
                    >
                      Edit Auction
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default LiveAuctions;
