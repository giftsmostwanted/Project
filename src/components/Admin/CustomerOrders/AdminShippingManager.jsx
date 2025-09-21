import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ShippingRateComparison from './ShippingRateComparison';
import './AdminShippingManager.css';

const AdminShippingManager = ({ order, onClose, onUpdate }) => {
  const [shippingData, setShippingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showRateComparison, setShowRateComparison] = useState(false);
  const [selectedShippingRate, setSelectedShippingRate] = useState(null);
  
  // Form states
  const [statusUpdate, setStatusUpdate] = useState({
    status: '',
    location: '',
    description: ''
  });
  
  const [newShipment, setNewShipment] = useState({
    carrier: 'Blue Dart Express',
    shippingMethod: 'Express Delivery',
    trackingNumber: '',
    estimatedDelivery: '',
    weight: '0.5',
    dimensions: '20x15x10 cm',
    deliveryInstructions: '',
    shippingRate: 0
  });

  const courierPartners = [
    'Blue Dart Express',
    'FedEx India',
    'DHL Express',
    'DTDC Courier',
    'Ecom Express'
  ];

  const shippingStatuses = [
    { value: 'order_placed', label: 'Order Placed', color: '#4caf50' },
    { value: 'processing', label: 'Processing', color: '#ff9800' },
    { value: 'packed', label: 'Packed', color: '#2196f3' },
    { value: 'shipped', label: 'Shipped', color: '#9c27b0' },
    { value: 'in_transit', label: 'In Transit', color: '#607d8b' },
    { value: 'out_for_delivery', label: 'Out for Delivery', color: '#ff5722' },
    { value: 'delivered', label: 'Delivered', color: '#4caf50' }
  ];

  useEffect(() => {
    fetchShippingData();
  }, [order.id]);

  const fetchShippingData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/shipping/orders/${order.id}/shipping`);
      setShippingData(response.data);
      
      // Pre-fill status update form with current status
      if (response.data.currentStatus) {
        setStatusUpdate(prev => ({
          ...prev,
          status: response.data.currentStatus
        }));
      }
    } catch (error) {
      console.error('Error fetching shipping data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateShipment = async (e) => {
    e.preventDefault();
    setUpdating(true);
    
    try {
      // Generate tracking number if not provided
      const trackingNumber = newShipment.trackingNumber || 
        `${newShipment.carrier.substring(0, 3).toUpperCase()}${Date.now().toString().slice(-8)}`;
      
      const shipmentData = {
        ...newShipment,
        trackingNumber,
        orderId: order.id,
        currentStatus: 'shipped',
        shippingRate: selectedShippingRate?.rate || newShipment.shippingRate
      };
      
      await axios.post(`/api/shipping/orders/${order.id}/create-shipment`, shipmentData);
      await fetchShippingData();
      setActiveTab('overview');
      onUpdate && onUpdate();
      
      alert('Shipment created successfully!');
    } catch (error) {
      console.error('Error creating shipment:', error);
      alert('Failed to create shipment. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const handleRateSelection = (rateData) => {
    setSelectedShippingRate(rateData);
    setNewShipment(prev => ({
      ...prev,
      carrier: rateData.courierName,
      shippingMethod: rateData.serviceType,
      shippingRate: rateData.rate
    }));
  };

  const handleShowRateComparison = () => {
    setShowRateComparison(true);
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    
    try {
      await axios.put(`/api/shipping/orders/${order.id}/shipping/status`, statusUpdate);
      await fetchShippingData();
      onUpdate && onUpdate();
      
      // Reset form
      setStatusUpdate({
        status: shippingData?.currentStatus || '',
        location: '',
        description: ''
      });
      
      alert('Shipping status updated successfully!');
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const statusObj = shippingStatuses.find(s => s.value === status);
    return statusObj?.color || '#666';
  };

  if (loading) {
    return (
      <div className="admin-shipping-overlay">
        <div className="admin-shipping-modal">
          <div className="modal-header">
            <h2>Loading Shipping Information...</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shipping-overlay">
      <div className="admin-shipping-modal">
        <div className="modal-header">
          <h2>Shipping Management - Order #{order.id}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {/* Tab Navigation */}
        <div className="tab-navigation">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📦 Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'update' ? 'active' : ''}`}
            onClick={() => setActiveTab('update')}
          >
            🔄 Update Status
          </button>
          {!shippingData?.trackingNumber && (
            <button 
              className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
              onClick={() => setActiveTab('create')}
            >
              🚚 Create Shipment
            </button>
          )}
          <button 
            className={`tab-btn ${activeTab === 'rates' ? 'active' : ''}`}
            onClick={() => setActiveTab('rates')}
            style={{ backgroundColor: '#667eea', color: 'white' }}
          >
            💰 Compare Live Rates
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-tab">
              <div className="order-info">
                <h3>Order Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Customer:</label>
                    <span>{order.shipping_first_name} {order.shipping_last_name}</span>
                  </div>
                  <div className="info-item">
                    <label>Order Total:</label>
                    <span>₹{parseFloat(order.total).toLocaleString()}</span>
                  </div>
                  <div className="info-item">
                    <label>Payment Status:</label>
                    <span className={`status-badge ${order.razorpay_payment_id ? 'paid' : 'pending'}`}>
                      {order.razorpay_payment_id ? 'Paid' : 'Pending'}
                    </span>
                  </div>
                  <div className="info-item">
                    <label>Shipping Address:</label>
                    <span>
                      {order.shipping_address_line_1}, {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
                    </span>
                  </div>
                </div>
              </div>

              {shippingData?.trackingNumber ? (
                <div className="shipping-info">
                  <h3>Shipping Details</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Tracking Number:</label>
                      <span className="tracking-number">{shippingData.trackingNumber}</span>
                    </div>
                    <div className="info-item">
                      <label>Carrier:</label>
                      <span>{shippingData.carrier}</span>
                    </div>
                    <div className="info-item">
                      <label>Current Status:</label>
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(shippingData.currentStatus) }}
                      >
                        {shippingData.currentStatus?.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="info-item">
                      <label>Estimated Delivery:</label>
                      <span>{formatDate(shippingData.estimatedDelivery)}</span>
                    </div>
                    <div className="info-item">
                      <label>Current Location:</label>
                      <span>{shippingData.currentLocation || 'Not specified'}</span>
                    </div>
                    <div className="info-item">
                      <label>Last Updated:</label>
                      <span>{formatDate(shippingData.lastUpdated)}</span>
                    </div>
                  </div>

                  {/* Timeline */}
                  {shippingData.timeline && shippingData.timeline.length > 0 && (
                    <div className="shipping-timeline">
                      <h4>Tracking Timeline</h4>
                      <div className="timeline-list">
                        {shippingData.timeline.map((event, index) => (
                          <div key={index} className={`timeline-item ${event.is_current ? 'current' : ''}`}>
                            <div className="timeline-marker"></div>
                            <div className="timeline-content">
                              <div className="timeline-header">
                                <strong>{event.status?.replace('_', ' ').toUpperCase()}</strong>
                                <span className="timeline-time">{formatDate(event.timestamp)}</span>
                              </div>
                              <p>{event.description}</p>
                              <small>📍 {event.location}</small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="no-shipping">
                  <div className="no-shipping-icon">📦</div>
                  <h3>No Shipment Created</h3>
                  <p>This order hasn't been shipped yet. Create a shipment to start tracking.</p>
                  <button 
                    className="create-shipment-btn"
                    onClick={() => setActiveTab('create')}
                  >
                    🚚 Create Shipment
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'update' && shippingData?.trackingNumber && (
            <div className="update-tab">
              <h3>Update Shipping Status</h3>
              <form onSubmit={handleStatusUpdate} className="update-form">
                <div className="form-group">
                  <label>Status:</label>
                  <select
                    value={statusUpdate.status}
                    onChange={(e) => setStatusUpdate(prev => ({ ...prev, status: e.target.value }))}
                    required
                  >
                    <option value="">Select Status</option>
                    {shippingStatuses.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Current Location:</label>
                  <input
                    type="text"
                    value={statusUpdate.location}
                    onChange={(e) => setStatusUpdate(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g., Mumbai Sorting Facility"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Description:</label>
                  <textarea
                    value={statusUpdate.description}
                    onChange={(e) => setStatusUpdate(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Status update description..."
                    rows="3"
                    required
                  />
                </div>
                
                <button type="submit" className="submit-btn" disabled={updating}>
                  {updating ? 'Updating...' : '🔄 Update Status'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'create' && !shippingData?.trackingNumber && (
            <div className="create-tab">
              <h3>Create New Shipment</h3>
              
              {/* Live Rate Comparison Section */}
              <div className="rate-comparison-section">
                <div className="rate-header">
                  <h4>📊 Shipping Rate Comparison</h4>
                  <button 
                    type="button"
                    className="compare-rates-btn"
                    onClick={handleShowRateComparison}
                  >
                    🔍 Compare Live Rates from 8+ Couriers
                  </button>
                </div>
                
                {selectedShippingRate && (
                  <div className="selected-rate-display">
                    <div className="rate-card selected">
                      <div className="rate-info">
                        <span className="courier-logo">{selectedShippingRate.logo}</span>
                        <div className="rate-details">
                          <strong>{selectedShippingRate.courierName}</strong>
                          <span className="service-type">{selectedShippingRate.serviceType}</span>
                        </div>
                        <div className="rate-pricing">
                          <span className="rate-amount">₹{selectedShippingRate.rate}</span>
                          <span className="delivery-time">{selectedShippingRate.estimatedDays === 0 ? 'Same Day' : `${selectedShippingRate.estimatedDays} Days`}</span>
                        </div>
                      </div>
                      <div className="rate-features">
                        {selectedShippingRate.features?.slice(0, 3).map((feature, idx) => (
                          <span key={idx} className="feature-tag">✓ {feature}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <form onSubmit={handleCreateShipment} className="create-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Courier Partner:</label>
                    <select
                      value={newShipment.carrier}
                      onChange={(e) => setNewShipment(prev => ({ ...prev, carrier: e.target.value }))}
                      required
                    >
                      {courierPartners.map(partner => (
                        <option key={partner} value={partner}>{partner}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Shipping Method:</label>
                    <select
                      value={newShipment.shippingMethod}
                      onChange={(e) => setNewShipment(prev => ({ ...prev, shippingMethod: e.target.value }))}
                      required
                    >
                      <option value="Express Delivery">Express Delivery</option>
                      <option value="Standard Delivery">Standard Delivery</option>
                      <option value="Same Day Delivery">Same Day Delivery</option>
                      <option value="Next Day Delivery">Next Day Delivery</option>
                    </select>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Shipping Rate:</label>
                    <div className="rate-input-group">
                      <span className="currency">₹</span>
                      <input
                        type="number"
                        value={selectedShippingRate?.rate || newShipment.shippingRate || ''}
                        onChange={(e) => setNewShipment(prev => ({ ...prev, shippingRate: e.target.value }))}
                        placeholder="0"
                        min="0"
                        step="1"
                        required
                      />
                    </div>
                    <small className="rate-note">
                      {selectedShippingRate ? 
                        `Rate from ${selectedShippingRate.courierName} live comparison` : 
                        'Enter manual rate or use live comparison above'
                      }
                    </small>
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Tracking Number (optional):</label>
                    <input
                      type="text"
                      value={newShipment.trackingNumber}
                      onChange={(e) => setNewShipment(prev => ({ ...prev, trackingNumber: e.target.value }))}
                      placeholder="Leave empty to auto-generate"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Estimated Delivery:</label>
                    <input
                      type="datetime-local"
                      value={newShipment.estimatedDelivery}
                      onChange={(e) => setNewShipment(prev => ({ ...prev, estimatedDelivery: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Weight:</label>
                    <input
                      type="text"
                      value={newShipment.weight}
                      onChange={(e) => setNewShipment(prev => ({ ...prev, weight: e.target.value }))}
                      placeholder="e.g., 0.5 kg"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Dimensions:</label>
                    <input
                      type="text"
                      value={newShipment.dimensions}
                      onChange={(e) => setNewShipment(prev => ({ ...prev, dimensions: e.target.value }))}
                      placeholder="e.g., 20x15x10 cm"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Delivery Instructions:</label>
                  <textarea
                    value={newShipment.deliveryInstructions}
                    onChange={(e) => setNewShipment(prev => ({ ...prev, deliveryInstructions: e.target.value }))}
                    placeholder="Special delivery instructions..."
                    rows="3"
                  />
                </div>
                
                <button type="submit" className="submit-btn" disabled={updating}>
                  {updating ? 'Creating...' : '🚚 Create Shipment'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'rates' && (
            <div className="rates-tab">
              <h3>📊 Live Shipping Rate Comparison</h3>
              <div className="rates-tab-content">
                <div className="rates-info">
                  <div className="info-card">
                    <h4>🚚 Compare Rates from Multiple Couriers</h4>
                    <p>Get real-time shipping rates from 8+ courier partners including Blue Dart, FedEx, DHL, DTDC, and more.</p>
                    <ul>
                      <li>✅ Live pricing based on destination</li>
                      <li>✅ Multiple service options (Express, Standard, Same Day)</li>
                      <li>✅ Delivery time estimates</li>
                      <li>✅ COD and Insurance availability</li>
                      <li>✅ Best rate recommendations</li>
                    </ul>
                  </div>
                  
                  <div className="destination-info">
                    <h4>📍 Delivery Destination</h4>
                    <div className="destination-details">
                      <p><strong>Customer:</strong> {order.shipping_first_name} {order.shipping_last_name}</p>
                      <p><strong>Address:</strong> {order.shipping_address_line_1}</p>
                      <p><strong>City:</strong> {order.shipping_city}, {order.shipping_state}</p>
                      <p><strong>Pincode:</strong> {order.shipping_postal_code}</p>
                      <p><strong>Order Value:</strong> ₹{parseFloat(order.total).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
                
                <div className="rates-action">
                  <button 
                    className="compare-rates-main-btn"
                    onClick={handleShowRateComparison}
                  >
                    🔍 Compare Live Rates Now
                  </button>
                  <p className="rates-disclaimer">
                    Rates are fetched in real-time from courier partner APIs and may vary based on current availability and promotions.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Shipping Rate Comparison Modal */}
        {showRateComparison && (
          <ShippingRateComparison
            order={order}
            onSelectRate={handleRateSelection}
            onClose={() => setShowRateComparison(false)}
          />
        )}
      </div>
    </div>
  );
};

export default AdminShippingManager;
