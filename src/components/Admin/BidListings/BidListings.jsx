import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './BidListings.css';

const BidListings = () => {
  const navigate = useNavigate();
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [winningFilter, setWinningFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBids, setTotalBids] = useState(0);
  const [expandedRows, setExpandedRows] = useState(new Set());

  const fetchBids = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: 20,
        search: searchTerm,
        status: statusFilter,
        winning: winningFilter
      });

      const response = await fetch(`${API_URL}/bids/admin?${params}`);
      const data = await response.json();

      if (response.ok && data.pagination) {
        setBids(data.bids || []);
        setTotalPages(data.pagination.totalPages || 1);
        setTotalBids(data.pagination.totalBids || 0);
      } else {
        setError(data.error || 'Failed to fetch bids');
      }
    } catch (err) {
      setError('Error fetching bids: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, statusFilter, winningFilter, API_URL]);

  useEffect(() => {
    fetchBids();
  }, [fetchBids]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleWinningFilter = (e) => {
    setWinningFilter(e.target.value);
    setCurrentPage(1);
  };

  const formatPrice = (price) => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice === null || numPrice === undefined) {
      return '₹0';
    }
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

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const toggleRowExpansion = (auctionId) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(auctionId)) {
      newExpanded.delete(auctionId);
    } else {
      newExpanded.add(auctionId);
    }
    setExpandedRows(newExpanded);
  };

  // Group bids by auction
  const groupedBids = bids.reduce((acc, bid) => {
    if (!acc[bid.auction_id]) {
      acc[bid.auction_id] = {
        auction: {
          id: bid.auction_id,
          title: bid.auction_title,
          product_title: bid.product_title,
          product_description: bid.product_description,
          product_price: bid.product_price,
          product_image: bid.product_image,
          category: bid.category,
          sku: bid.sku,
          weight: bid.weight,
          plating: bid.plating,
          stones: bid.stones,
          size: bid.size,
          starting_bid: bid.starting_bid,
          current_bid: bid.current_bid,
          end_time: bid.end_time,
          auction_status: bid.auction_status
        },
        bids: []
      };
    }
    acc[bid.auction_id].bids.push({
      ...bid,
      amount: bid.bid_amount // Map bid_amount to amount for consistency
    });
    return acc;
  }, {});


  if (loading) {
    return (
      <div className="bid-listings-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading bid data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bid-listings-container">
        <div className="error-state">
          <p>Error: {error}</p>
          <button onClick={fetchBids} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bid-listings-container">
        <div className="bid-listings-header">
          <h2>Auction Bids</h2>
          <p>Monitor user competition on auction products</p>
        </div>

      {/* Filters */}
      <div className="filters-container">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search by bidder name or auction..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <select
            value={statusFilter}
            onChange={handleStatusFilter}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <select
            value={winningFilter}
            onChange={handleWinningFilter}
            className="filter-select"
          >
            <option value="">All Bids</option>
            <option value="true">🏆 Winning Bids Only</option>
            <option value="false">Regular Bids</option>
          </select>
        </div>
      </div>

      {/* Product Auctions Table */}
      <div className="bids-table-container">
        <table className="bids-table">
          <thead>
            <tr>
              <th>Product Details</th>
              <th>Auction Info</th>
              <th>Total Bids</th>
              <th>Current Highest</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(groupedBids).map(({ auction, bids: auctionBids }) => (
              <React.Fragment key={auction.id}>
                <tr className="auction-row" onClick={() => toggleRowExpansion(auction.id)}>
                  <td>
                    <div className="product-info">
                      <div className="product-main">
                        <span className="product-title">{auction.product_title || auction.title}</span>
                        <span className="product-sku">SKU: {auction.sku}</span>
                      </div>
                      <div className="product-details">
                        <span className="product-category">{auction.category}</span>
                        {auction.weight && <span className="product-weight">{auction.weight}g</span>}
                        {auction.plating && <span className="product-plating">{auction.plating}</span>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="auction-info">
                      <span className="auction-title">{auction.title}</span>
                      <span className="auction-id">Auction #{auction.id}</span>
                      <span className="auction-status">{auction.auction_status}</span>
                    </div>
                  </td>
                  <td>
                    <div className="bid-count">
                      <span className="count-number">{auctionBids.length}</span>
                      <span className="count-label">bids</span>
                    </div>
                  </td>
                  <td>
                    <div className="highest-bid">
                      <span className="bid-amount">{formatPrice(Math.max(...auctionBids.map(b => parseFloat(b.amount))))}</span>
                      <span className="winning-bidder">
                        {auctionBids.find(b => b.is_winning)?.bidder_name || 'No winner'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <button className="expand-btn">
                      {expandedRows.has(auction.id) ? '▼' : '▶'}
                    </button>
                  </td>
                </tr>
                {expandedRows.has(auction.id) && (
                  <tr className="expanded-row">
                    <td colSpan="5">
                      <div className="bid-details-container">
                        <div className="bid-details-header">
                          <div className="header-left">
                            <h3>🏆 Bidding Competition</h3>
                            <p>Users competing for: <strong>{auction.product_title || auction.title}</strong></p>
                          </div>
                          <div className="header-stats">
                            <div className="bid-stat-card">
                              <span className="bid-stat-number">{auctionBids.length}</span>
                              <span className="bid-stat-label">Total Bids</span>
                            </div>
                            <div className="bid-stat-card">
                              <span className="bid-stat-number">{new Set(auctionBids.map(b => b.user_id)).size}</span>
                              <span className="bid-stat-label">Bidders</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="bid-timeline">
                          {auctionBids
                            .sort((a, b) => new Date(b.bid_time) - new Date(a.bid_time))
                            .map((bid, index) => (
                            <div key={bid.id} className={`bid-timeline-item ${bid.is_winning ? 'winning' : ''} ${index === 0 ? 'latest' : ''}`}>
                              <div className="bid-timeline-marker">
                                {bid.is_winning ? '👑' : index === 0 ? '🕐' : '💰'}
                              </div>
                              <div className="bid-timeline-content">
                                <div className="bid-main-info">
                                  <div className="bidder-section">
                                    <div className="bidder-avatar">
                                      {bid.bidder_name?.charAt(0)?.toUpperCase() || 'U'}
                                    </div>
                                    <div className="bidder-details">
                                      <span className="bidder-name">{bid.bidder_name || 'Unknown User'}</span>
                                      <span className="bidder-email">{bid.bidder_email}</span>
                                    </div>
                                  </div>
                                  
                                  <div className="bid-amount-section">
                                    <span className="bid-amount">{formatPrice(bid.bid_amount || bid.amount)}</span>
                                    <span className="bid-time">{formatDate(bid.bid_time)}</span>
                                  </div>
                                  
                                  <div className="bid-status-section">
                                    {bid.is_winning && (
                                      <div className="winning-indicator">
                                        <span className="winning-badge">🏆 Current Winner</span>
                                      </div>
                                    )}
                                    {index === 0 && !bid.is_winning && (
                                      <div className="latest-indicator">
                                        <span className="latest-badge">🕐 Latest Bid</span>
                                      </div>
                                    )}
                                    <span className={`status-pill ${bid.status}`}>
                                      {bid.status}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {auctionBids.length === 0 && (
                          <div className="no-bids-message">
                            <div className="no-bids-icon">📭</div>
                            <h4>No bids yet</h4>
                            <p>This auction hasn't received any bids from users.</p>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination-container">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-button"
          >
            Previous
          </button>
          
          <div className="pagination-info">
            Page {currentPage} of {totalPages}
          </div>
          
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="pagination-button"
          >
            Next
          </button>
        </div>
      )}

      {bids.length === 0 && !loading && (
        <div className="empty-state">
          <p>No bids found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default BidListings;
