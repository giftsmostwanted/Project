import React, { useState } from 'react';
import './DeliveryStatus.css';

const DeliveryStatus = ({ order }) => {
  const [expandedSection, setExpandedSection] = useState(null);

  const getDeliveryStatusInfo = (status) => {
    const statusMap = {
      'order_placed': {
        icon: '📋',
        title: 'Order Placed',
        description: 'Your order has been confirmed',
        color: '#4caf50'
      },
      'processing': {
        icon: '⚙️',
        title: 'Processing',
        description: 'We are preparing your order',
        color: '#ff9800'
      },
      'packed': {
        icon: '📦',
        title: 'Packed',
        description: 'Your order is packed and ready',
        color: '#2196f3'
      },
      'shipped': {
        icon: '🚚',
        title: 'Shipped',
        description: 'Your order is on the way',
        color: '#9c27b0'
      },
      'in_transit': {
        icon: '🛣️',
        title: 'In Transit',
        description: 'Package is traveling to you',
        color: '#607d8b'
      },
      'out_for_delivery': {
        icon: '🚛',
        title: 'Out for Delivery',
        description: 'Package will arrive today',
        color: '#ff5722'
      },
      'delivered': {
        icon: '✅',
        title: 'Delivered',
        description: 'Package delivered successfully',
        color: '#4caf50'
      }
    };
    return statusMap[status] || statusMap['processing'];
  };

  const deliverySteps = [
    { status: 'order_placed', date: '2024-01-15', time: '10:30 AM' },
    { status: 'processing', date: '2024-01-15', time: '02:15 PM' },
    { status: 'packed', date: '2024-01-16', time: '09:45 AM' },
    { status: 'shipped', date: '2024-01-16', time: '04:20 PM' },
    { status: 'in_transit', date: '2024-01-17', time: '08:00 AM' },
    { status: 'out_for_delivery', date: '2024-01-18', time: '07:30 AM' },
    { status: 'delivered', date: '2024-01-18', time: '02:45 PM' }
  ];

  const currentStatusIndex = deliverySteps.findIndex(step => 
    step.status === (order.shippingStatus || 'processing')
  );

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="delivery-status-container">
      {/* Current Status Header */}
      <div className="delivery-status-header">
        <div className="status-icon-large">
          {getDeliveryStatusInfo(order.shippingStatus || 'processing').icon}
        </div>
        <div className="status-info">
          <h3>{getDeliveryStatusInfo(order.shippingStatus || 'processing').title}</h3>
          <p>{getDeliveryStatusInfo(order.shippingStatus || 'processing').description}</p>
          <div className="estimated-delivery">
            <span>Estimated Delivery: </span>
            <strong>{order.estimatedDelivery || 'Jan 20, 2024'}</strong>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="delivery-progress-steps">
        {deliverySteps.map((step, index) => {
          const statusInfo = getDeliveryStatusInfo(step.status);
          const isCompleted = index <= currentStatusIndex;
          const isCurrent = index === currentStatusIndex;
          
          return (
            <div key={step.status} className={`progress-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
              <div className="step-connector">
                {index > 0 && <div className={`connector-line ${index <= currentStatusIndex ? 'active' : ''}`}></div>}
              </div>
              <div className="step-marker" style={{ backgroundColor: isCompleted ? statusInfo.color : '#e0e0e0' }}>
                <span className="step-icon">{statusInfo.icon}</span>
              </div>
              <div className="step-content">
                <h4>{statusInfo.title}</h4>
                <p>{statusInfo.description}</p>
                {isCompleted && (
                  <div className="step-timestamp">
                    <span>{step.date} at {step.time}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expandable Sections */}
      <div className="delivery-sections">
        {/* Shipping Details */}
        <div className="delivery-section">
          <div 
            className="section-header"
            onClick={() => toggleSection('shipping')}
          >
            <h4>🚚 Shipping Details</h4>
            <span className={`expand-icon ${expandedSection === 'shipping' ? 'expanded' : ''}`}>▼</span>
          </div>
          {expandedSection === 'shipping' && (
            <div className="section-content">
              <div className="detail-row">
                <span className="detail-label">Tracking Number:</span>
                <span className="detail-value">{order.trackingNumber || 'TRK123456789'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Carrier:</span>
                <span className="detail-value">{order.carrier || 'Blue Dart Express'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Shipping Method:</span>
                <span className="detail-value">{order.shippingMethod || 'Express Delivery'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Weight:</span>
                <span className="detail-value">{order.weight || '0.5 kg'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Delivery Address */}
        <div className="delivery-section">
          <div 
            className="section-header"
            onClick={() => toggleSection('address')}
          >
            <h4>📍 Delivery Address</h4>
            <span className={`expand-icon ${expandedSection === 'address' ? 'expanded' : ''}`}>▼</span>
          </div>
          {expandedSection === 'address' && (
            <div className="section-content">
              <div className="address-block">
                <p><strong>{order.customerName || 'John Doe'}</strong></p>
                <p>{order.shippingAddress || '123 Main Street, Apartment 4B'}</p>
                <p>{order.city || 'Mumbai'}, {order.state || 'Maharashtra'} {order.postalCode || '400001'}</p>
                <p>{order.country || 'India'}</p>
                <p>📞 {order.phone || '+91 9876543210'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Delivery Instructions */}
        <div className="delivery-section">
          <div 
            className="section-header"
            onClick={() => toggleSection('instructions')}
          >
            <h4>📝 Delivery Instructions</h4>
            <span className={`expand-icon ${expandedSection === 'instructions' ? 'expanded' : ''}`}>▼</span>
          </div>
          {expandedSection === 'instructions' && (
            <div className="section-content">
              <div className="instructions-list">
                <div className="instruction-item">
                  <span className="instruction-icon">🔔</span>
                  <span>Ring the doorbell and wait for response</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">📞</span>
                  <span>Call customer 10 minutes before delivery</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">🏠</span>
                  <span>Leave with neighbor if customer not available</span>
                </div>
                <div className="instruction-item">
                  <span className="instruction-icon">📦</span>
                  <span>Handle with care - fragile items inside</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Customer Support */}
        <div className="delivery-section">
          <div 
            className="section-header"
            onClick={() => toggleSection('support')}
          >
            <h4>🎧 Customer Support</h4>
            <span className={`expand-icon ${expandedSection === 'support' ? 'expanded' : ''}`}>▼</span>
          </div>
          {expandedSection === 'support' && (
            <div className="section-content">
              <div className="support-options">
                <button className="support-btn">
                  <span className="support-icon">📞</span>
                  <div>
                    <strong>Call Support</strong>
                    <p>1800-123-4567</p>
                  </div>
                </button>
                <button className="support-btn">
                  <span className="support-icon">💬</span>
                  <div>
                    <strong>Live Chat</strong>
                    <p>Available 24/7</p>
                  </div>
                </button>
                <button className="support-btn">
                  <span className="support-icon">📧</span>
                  <div>
                    <strong>Email Support</strong>
                    <p>support@giftsmostwanted.in</p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="delivery-actions">
        <button className="action-btn secondary">
          <span>📋</span>
          View Invoice
        </button>
        <button className="action-btn secondary">
          <span>📱</span>
          Share Tracking
        </button>
        <button className="action-btn primary">
          <span>🔄</span>
          Reschedule Delivery
        </button>
      </div>
    </div>
  );
};

export default DeliveryStatus;
