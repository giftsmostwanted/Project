import React, { useState, useEffect } from 'react';
import { ordersAPI } from '../../../services/api';
import AdminShippingManager from './AdminShippingManager';
import './CustomerOrders.css';

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showShippingManager, setShowShippingManager] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filters, setFilters] = useState({
    orderType: '',
    dateRange: '',
    paymentStatus: '',
    courierPartner: ''
  });

  // Summary data
  const [summary, setSummary] = useState({
    totalOrders: 0,
    auctionWins: 0,
    revenue: { today: 0, thisMonth: 0 },
    pendingShipments: 0
  });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const ordersData = await ordersAPI.getAllOrders();
      
      // Ensure ordersData is an array
      const orders = Array.isArray(ordersData) ? ordersData : [];
      setOrders(orders);
      
      // Calculate summary data
      const totalOrders = orders.length;
      const auctionWins = orders.filter(order => {
        try {
          const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
          return items && items.some(item => item.orderType === 'Auction');
        } catch (e) {
          return false;
        }
      }).length;
      
      const revenue = orders.reduce((acc, order) => {
        const orderDate = new Date(order.created_at);
        const today = new Date();
        const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        
        if (orderDate.toDateString() === today.toDateString()) {
          acc.today += parseFloat(order.total);
        }
        if (orderDate >= thisMonth) {
          acc.thisMonth += parseFloat(order.total);
        }
        return acc;
      }, { today: 0, thisMonth: 0 });
      
      const pendingShipments = orders.filter(order => 
        order.status === 'Placed' || order.status === 'Processing'
      ).length;
      
      setSummary({
        totalOrders,
        auctionWins,
        revenue,
        pendingShipments
      });
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders([]); // Set empty array on error
      setSummary({
        totalOrders: 0,
        auctionWins: 0,
        revenue: { today: 0, thisMonth: 0 },
        pendingShipments: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const getFilteredOrders = () => {
    // Ensure orders is always an array
    if (!Array.isArray(orders)) {
      return [];
    }
    
    return orders.filter(order => {
      if (filters.orderType) {
        try {
          const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
          if (!items?.some(item => item.orderType === filters.orderType)) {
            return false;
          }
        } catch (e) {
          return false;
        }
      }
      if (filters.paymentStatus && order.payment_status !== filters.paymentStatus) {
        return false;
      }
      return true;
    });
  };

  const getOrderType = (order) => {
    try {
      const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
      if (items && items.some(item => item.orderType === 'Auction')) {
        return 'Auction';
      }
      return 'Direct Buy';
    } catch (e) {
      return 'Direct Buy';
    }
  };

  const getPaymentStatus = (order) => {
    return order.razorpay_payment_id ? 'Paid' : 'incomplete';
  };

  const getOrderStatus = (order) => {
    return order.status || 'Delivered';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toISOString().split('T')[0];
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price).toLocaleString()}`;
  };

  const handleManageShipping = (order) => {
    setSelectedOrder(order);
    setShowShippingManager(true);
  };

  const handleShippingUpdate = () => {
    // Refresh orders after shipping update
    fetchOrders();
  };

  return (
    <div className="customer-orders">
      {/* Header */}
      <div className="orders-header">
        <h1>Customer Orders</h1>
      </div>

      {/* Main Section */}
      <div className="orders-main">
        <div className="orders-title">
          <h2>Recent Orders & Auction Winners</h2>
          <p>Manage and track recent orders and auction wins.</p>
        </div>

        {/* Filters */}
        <div className="orders-filters">
          <select 
            value={filters.orderType} 
            onChange={(e) => handleFilterChange('orderType', e.target.value)}
            className="filter-dropdown"
          >
            <option value="">Order Type</option>
            <option value="Auction">Auction</option>
            <option value="Direct Buy">Direct Buy</option>
          </select>

          <select 
            value={filters.dateRange} 
            onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            className="filter-dropdown"
          >
            <option value="">Date Range</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <select 
            value={filters.paymentStatus} 
            onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
            className="filter-dropdown"
          >
            <option value="">Payment Status</option>
            <option value="Paid">Paid</option>
            <option value="incomplete">Incomplete</option>
          </select>

          <select 
            value={filters.courierPartner} 
            onChange={(e) => handleFilterChange('courierPartner', e.target.value)}
            className="filter-dropdown"
          >
            <option value="">Courier Partner</option>
            <option value="Express Delivery">Express Delivery</option>
            <option value="Standard Delivery">Standard Delivery</option>
          </select>
        </div>

        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="summary-card">
            <div className="card-label">Total Orders</div>
            <div className="card-value">{summary.totalOrders.toLocaleString()}</div>
          </div>

          <div className="summary-card">
            <div className="card-label">Auction Wins</div>
            <div className="card-value">{summary.auctionWins.toLocaleString()}</div>
          </div>

          <div className="summary-card">
            <div className="card-label">Revenue (Today/This Month)</div>
            <div className="card-value">
              {formatPrice(summary.revenue.today)} / {formatPrice(summary.revenue.thisMonth)}
            </div>
          </div>

          <div className="summary-card">
            <div className="card-label">Pending Shipments</div>
            <div className="card-value">{summary.pendingShipments.toLocaleString()}</div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="orders-table-container">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer Name</th>
                <th>Product Name</th>
                <th>Order Type</th>
                <th>Winning Bid/Price</th>
                <th>Payment Status</th>
                <th>Order Status</th>
                <th>Courier Partner</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="10" className="loading-cell">
                    <div className="loading-spinner"></div>
                    Loading orders...
                  </td>
                </tr>
              ) : getFilteredOrders().length === 0 ? (
                <tr>
                  <td colSpan="10" className="no-data-cell">
                    No orders found
                  </td>
                </tr>
              ) : (
                getFilteredOrders().map((order) => (
                  <tr key={order.id}>
                    <td>ORD{order.id}</td>
                    <td>{order.shipping_first_name} {order.shipping_last_name}</td>
                    <td>
                      {(() => {
                        try {
                          const items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
                          return items && items.length > 0 ? items[0].title || 'Product' : 'Product';
                        } catch (e) {
                          return 'Product';
                        }
                      })()}
                    </td>
                    <td>
                      <span className={`order-type ${getOrderType(order).toLowerCase().replace(' ', '-')}`}>
                        {getOrderType(order)}
                      </span>
                    </td>
                    <td>{formatPrice(order.total)}</td>
                    <td>
                      <span className={`payment-status ${getPaymentStatus(order).toLowerCase()}`}>
                        {getPaymentStatus(order)}
                      </span>
                    </td>
                    <td>
                      <span className="order-status">
                        {getOrderStatus(order)}
                      </span>
                    </td>
                    <td>Express Delivery</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn view">View</button>
                        <button className="action-btn invoice">Invoice</button>
                        <button 
                          className="action-btn ship"
                          onClick={() => handleManageShipping(order)}
                        >
                          🚚 Ship
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shipping Manager Modal */}
      {showShippingManager && selectedOrder && (
        <AdminShippingManager
          order={selectedOrder}
          onClose={() => {
            setShowShippingManager(false);
            setSelectedOrder(null);
          }}
          onUpdate={handleShippingUpdate}
        />
      )}
    </div>
  );
};

export default CustomerOrders; 