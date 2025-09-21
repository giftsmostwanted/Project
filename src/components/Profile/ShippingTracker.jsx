import React, { useState, useEffect } from 'react';
import DeliveryStatus from './DeliveryStatus';
import './ShippingTracker.css';

const ShippingTracker = ({ order, onClose }) => {
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock tracking data - replace with actual API call
  useEffect(() => {
    const mockTrackingData = {
      trackingNumber: order.trackingNumber || `TRK${Date.now().toString().slice(-8)}`,
      carrier: order.carrier || 'Blue Dart',
      currentStatus: order.shippingStatus || 'in_transit',
      estimatedDelivery: order.estimatedDelivery || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      shippingAddress: order.shippingAddress || 'Mumbai, Maharashtra, India',
      timeline: [
        {
          status: 'order_placed',
          title: 'Order Placed',
          description: 'Your order has been confirmed and is being prepared',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          completed: true,
          location: 'Mumbai Warehouse'
        },
        {
          status: 'packed',
          title: 'Order Packed',
          description: 'Your order has been carefully packed and is ready for shipment',
          timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
          completed: true,
          location: 'Mumbai Warehouse'
        },
        {
          status: 'shipped',
          title: 'Shipped',
          description: 'Your order is on its way to the delivery hub',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          completed: true,
          location: 'Mumbai Hub'
        },
        {
          status: 'in_transit',
          title: 'In Transit',
          description: 'Your package is traveling to the destination city',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          completed: true,
          location: 'Delhi Hub',
          current: true
        },
        {
          status: 'out_for_delivery',
          title: 'Out for Delivery',
          description: 'Your package is out for delivery and will arrive today',
          timestamp: null,
          completed: false,
          location: 'Local Delivery Center'
        },
        {
          status: 'delivered',
          title: 'Delivered',
          description: 'Package delivered successfully',
          timestamp: null,
          completed: false,
          location: order.shippingAddress || 'Delivery Address'
        }
      ]
    };

    setTimeout(() => {
      setTrackingData(mockTrackingData);
      setLoading(false);
    }, 1000);
  }, [order]);

  const getStatusIcon = (status, completed, current) => {
    if (completed) {
      return (
        <div className="tracking-icon completed">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M13.5 4.5L6 12L2.5 8.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      );
    } else if (current) {
      return <div className="tracking-icon current"></div>;
    } else {
      return <div className="tracking-icon pending"></div>;
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Pending';
    return new Date(timestamp).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="shipping-tracker-overlay">
        <div className="shipping-tracker-modal">
          <div className="shipping-tracker-header">
            <h2>Loading Tracking Information...</h2>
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
    <div className="shipping-tracker-overlay">
      <div className="shipping-tracker-modal">
        <div className="shipping-tracker-header">
          <h2>Track Your Order</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {/* Tracking Summary */}
        <div className="tracking-summary">
          <div className="tracking-info-grid">
            <div className="tracking-info-item">
              <label>Tracking Number</label>
              <span className="tracking-number">{trackingData.trackingNumber}</span>
            </div>
            <div className="tracking-info-item">
              <label>Carrier</label>
              <span>{trackingData.carrier}</span>
            </div>
            <div className="tracking-info-item">
              <label>Current Status</label>
              <span className={`status-badge ${trackingData.currentStatus}`}>
                {trackingData.currentStatus.replace('_', ' ').toUpperCase()}
              </span>
            </div>
            <div className="tracking-info-item">
              <label>Estimated Delivery</label>
              <span>{formatDate(trackingData.estimatedDelivery)}</span>
            </div>
          </div>
        </div>

        {/* Delivery Progress */}
        <div className="delivery-progress">
          <h3>Delivery Progress</h3>
          <div className="progress-bar">
            <div className="progress-fill" style={{
              width: `${(trackingData.timeline.filter(t => t.completed).length / trackingData.timeline.length) * 100}%`
            }}></div>
          </div>
        </div>

        {/* Timeline */}
        <div className="tracking-timeline">
          <h3>Shipping Timeline</h3>
          <div className="timeline-container">
            {trackingData.timeline.map((event, index) => (
              <div key={index} className={`timeline-item ${event.completed ? 'completed' : ''} ${event.current ? 'current' : ''}`}>
                <div className="timeline-marker">
                  {getStatusIcon(event.status, event.completed, event.current)}
                  {index < trackingData.timeline.length - 1 && (
                    <div className={`timeline-line ${event.completed ? 'completed' : ''}`}></div>
                  )}
                </div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <h4>{event.title}</h4>
                    <span className="timeline-time">{formatDate(event.timestamp)}</span>
                  </div>
                  <p className="timeline-description">{event.description}</p>
                  <span className="timeline-location">📍 {event.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Details */}
        <div className="delivery-details">
          <h3>Delivery Information</h3>
          <div className="delivery-info-grid">
            <div className="delivery-info-item">
              <label>Delivery Address</label>
              <p>{trackingData.shippingAddress}</p>
            </div>
            <div className="delivery-info-item">
              <label>Delivery Instructions</label>
              <p>Leave at door if no one is available. Call before delivery.</p>
            </div>
            <div className="delivery-info-item">
              <label>Contact Carrier</label>
              <div className="carrier-contact">
                <button className="contact-btn">📞 Call {trackingData.carrier}</button>
                <button className="contact-btn">💬 Live Chat</button>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="tracking-actions">
          <button className="action-btn secondary">Share Tracking</button>
          <button className="action-btn secondary">Report Issue</button>
          <button className="action-btn primary">Reschedule Delivery</button>
        </div>
      </div>
    </div>
  );
};

export default ShippingTracker;
