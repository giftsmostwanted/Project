import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ShippingTracker from './ShippingTracker';
import DeliveryStatus from './DeliveryStatus';
import styles from './OrderHistory.module.css';

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

const getStatusBadge = (status) => {
  if (!status) return null;
  const s = status.toLowerCase();
  if (s === 'delivered') {
    return <span className={styles['figma-status-badge-delivered']}>Delivered</span>;
  }
  if (s === 'in progress' || s === 'processing' || s === 'placed' || s === 'paid') {
    return <span className={styles['figma-status-badge-progress']}>In progress</span>;
  }
  return <span className={styles['figma-status-badge-other']}>{status}</span>;
};

const OrderHistory = ({ orderDetailsId, onOrderClick, onBack }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showShippingTracker, setShowShippingTracker] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDeliveryStatus, setShowDeliveryStatus] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await api.get(`/orders?userId=${user?._id || user?.id}`);
      console.log('Orders API Response:', res.data);
      if (res.data && Array.isArray(res.data)) {
        setOrders(res.data);
      } else {
        console.error('Invalid orders data format:', res.data);
        setOrders([]);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchOrders();
    // eslint-disable-next-line
  }, [user]);

  if (loading) return (
    <div style={{textAlign:'center',marginTop:'4rem'}}>
      <div className="spinner" style={{margin:'2rem auto',width:48,height:48,border:'6px solid #eee',borderTop:'6px solid #D7BB89',borderRadius:'50%',animation:'spin 1s linear infinite'}}></div>
      <style>{'@keyframes spin{0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}'}</style>
      <div style={{marginTop:16,fontSize:18,color:'#888'}}>Loading your orders...</div>
    </div>
  );

  if (orders.length === 0) {
    return (
      <div style={{textAlign:'center',padding:'3rem 1rem'}}>
        <div style={{fontSize:64,opacity:0.2,marginBottom:16}}>📦</div>
        <div style={{fontSize:20,color:'#888',marginBottom:8}}>No orders found.</div>
        <div style={{color:'#bbb'}}>Your orders will appear here after you make a purchase.</div>
      </div>
    );
  }

  // If orderDetailsId is provided, show only that order's details
  if (orderDetailsId) {
    const order = orders.find(o => (o._id || o.id) === orderDetailsId);
    if (!order) return <div style={{padding: '2rem'}}>Order not found.</div>;
    const item = Array.isArray(order.items)
      ? order.items[0]
      : (order.items && typeof order.items === 'object' ? Object.values(order.items)[0] : null);
    return (
      <div>
        {/* Progress Bar Section */}
        <div className={styles['order-progress-section']}>
          <div className={styles['order-progress-title']}>Order Progress</div>
          <div className={styles['order-progress-bar']}>
            {['Order confirming', 'Payment Pending', 'Processing', 'Shipping', 'Delivered'].map((step, idx) => {
              const currentStatus = (order.status || '').toLowerCase();
              let activeIdx = 0;
              if (currentStatus.includes('deliver')) activeIdx = 4;
              else if (currentStatus.includes('shipp')) activeIdx = 3;
              else if (currentStatus.includes('process')) activeIdx = 2;
              else if (currentStatus.includes('pend') || currentStatus.includes('paid')) activeIdx = 1;
              else activeIdx = 0;
              return (
                <div className={styles['order-progress-step']} key={step}>
                  <div className={
                    styles['order-progress-dot'] + ' ' + (idx <= activeIdx ? styles['active'] : '')
                  }></div>
                  <div className={styles['order-progress-label']}>{step}</div>
                </div>
              );
            })}
          </div>
          <div className={styles['order-progress-estimate']}>
            Estimated time to ship is: <b>{order.estimatedDelivery || '15 July, 2025'}</b>
          </div>
        </div>

        {/* Order Items Section */}
        <div className={styles['order-items-section']}>
          <div className={styles['order-items-header']}>
            <span>Order Items</span>
            {getStatusBadge(order.status)}
          </div>
          <div className={styles['order-item-list']}>
            {(Array.isArray(order.items) ? order.items : Object.values(order.items || {})).map((it, idx) => (
              <div className={styles['order-item-details']} key={it.id || it._id || idx}>
                <img className={styles['order-item-image']} src={it.image || 'https://placehold.co/100x100'} alt={it.name} />
                <div>
                  <div className={styles['order-item-category']}>{it.category || 'Product'}</div>
                  <div className={styles['order-item-title']}>{it.name || it.title || 'Product'}</div>
                  <div className={styles['order-item-attributes']}>
                    {it.material && <span>{it.material}</span>}
                    {it.size && <span>{it.size}</span>}
                    {it.color && <span>{it.color}</span>}
                  </div>
                  <div className={styles['order-item-qty']}>Qty: {it.quantity}</div>
                  <div className={styles['order-item-price']}>{formatPrice(it.price)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary Section */}
        <div className={styles['order-summary-section']}>
          <div className={styles['order-summary-header']}>Order Summary</div>
          <div className={styles['order-summary-list']}>
            <div className={styles['order-summary-row']}>
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal || order.total)}</span>
            </div>
            {order.discount && (
              <div className={styles['order-summary-row']}>
                <span>Discount</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className={styles['order-summary-row']}>
              <span>Shipping</span>
              <span>{order.shipping ? formatPrice(order.shipping) : 'Free'}</span>
            </div>
            <div className={styles['order-summary-row']}>
              <span className={styles['order-summary-total']}>Total</span>
              <span className={styles['order-summary-total']}>{formatPrice(order.total)}</span>
            </div>
          </div>
          <div className={styles['order-summary-footer']}>
            <span>Review your order at a glance on the summary page</span>
            <button className={styles['order-summary-invoice-btn']}>Download Invoice</button>
          </div>
        </div>

        {/* Order Meta Section */}
        <div className={styles['order-meta-section']}>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Order ID:</span>
            <span className={styles['order-meta-value']}>{order._id || order.id}</span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Order Date:</span>
            <span className={styles['order-meta-value']}>
              {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 
               order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 
               'N/A'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Order Type:</span>
            <span className={styles['order-meta-value']}>
              {order.orderType || order.type || 'Direct buying/Auction'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Product ID:</span>
            <span className={styles['order-meta-value']}>
              {order.product_id || order.productId || 'N/A'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Order Status:</span>
            <span className={styles['order-meta-value']}>
              {order.orderStatus || order.status || 'N/A'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Payment Status:</span>
            <span className={styles['order-meta-value']}>
              {order.payment_status || order.paymentStatus || 'N/A'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Address:</span>
            <span className={styles['order-meta-value']}>
              {order.shippingAddress || order.billingAddress || order.address || 'N/A'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <span className={styles['order-meta-label']}>Phone:</span>
            <span className={styles['order-meta-value']}>
              {order.shippingPhone || order.billingPhone || order.phone || 'N/A'}
            </span>
          </div>
          <div className={styles['order-meta-row']}>
            <a href={order.certificateUrl || '#'} className={styles['order-meta-certificate']} target="_blank" rel="noopener noreferrer">View Authenticity Certificate</a>
          </div>
        </div>

        {/* Action Buttons */}
        <div className={styles['order-actions-section']}>
          <button 
            className={styles['order-action-primary']}
            onClick={() => {
              setSelectedOrder(order);
              setShowShippingTracker(true);
            }}
          >
            🚚 Track Shipment
          </button>
          <button 
            className={styles['order-action-secondary']}
            onClick={() => {
              setSelectedOrder(order);
              setShowDeliveryStatus(true);
            }}
          >
            📋 Delivery Status
          </button>
          <button className={styles['order-action-cancel']}>Cancel Order</button>
          <button className={styles['order-action-help']}>Get Help</button>
        </div>
      </div>
    );
  }

  // Otherwise, show the order list
  return (
    <>
      <div className={styles['order-list-enhanced']}>
        {orders.map(order => {
          const item = Array.isArray(order.items)
            ? order.items[0]
            : (order.items && typeof order.items === 'object' ? Object.values(order.items)[0] : null);
          if (!item) return null;
          return (
            <div key={order._id || order.id}>
              <div
                className={styles['order-card-enhanced']}
                onClick={onOrderClick ? () => onOrderClick(order._id || order.id) : undefined}
                style={onOrderClick ? {cursor:'pointer'} : {}}
              >
                <div className={styles['order-card-img-block']}>
                  <img
                    className={styles['order-card-img']}
                    src={item.image || 'https://placehold.co/82x82'}
                    alt={item.name}
                  />
                </div>
                <div className={styles['order-card-info']}>
                  <div className={styles['order-card-row']}>
                    <span className={styles['order-card-id']}>Order #{order._id || order.id}</span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div className={styles['order-card-title']}>{item.name || item.title || 'Product'}</div>
                  <div className={styles['order-card-meta']}>
                    <span className={styles['order-card-qty']}>Qty: {item.quantity}</span>
                    <span className={styles['order-card-price']}>{formatPrice(order.total)}</span>
                  </div>
                  <div className={styles['order-card-actions']}>
                    <button 
                      className={styles['order-card-track-btn']}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOrder(order);
                        setShowShippingTracker(true);
                      }}
                    >
                      🚚 Track
                    </button>
                    <button 
                      className={styles['order-card-status-btn']}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedOrder(order);
                        setShowDeliveryStatus(true);
                      }}
                    >
                      📋 Status
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Shipping Tracker Modal */}
      {showShippingTracker && selectedOrder && (
        <ShippingTracker 
          order={selectedOrder}
          onClose={() => {
            setShowShippingTracker(false);
            setSelectedOrder(null);
          }}
        />
      )}

      {/* Delivery Status Modal */}
      {showDeliveryStatus && selectedOrder && (
        <div className="delivery-status-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            position: 'relative'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '24px 32px',
              borderBottom: '1px solid #eee',
              position: 'sticky',
              top: 0,
              background: 'white',
              zIndex: 10
            }}>
              <h2 style={{ margin: 0, color: '#333', fontSize: '24px', fontWeight: 600 }}>
                Delivery Status
              </h2>
              <button 
                onClick={() => {
                  setShowDeliveryStatus(false);
                  setSelectedOrder(null);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '28px',
                  color: '#666',
                  cursor: 'pointer',
                  padding: 0,
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%'
                }}
              >
                ×
              </button>
            </div>
            <DeliveryStatus order={selectedOrder} />
          </div>
        </div>
      )}
    </>
  );
};

export default OrderHistory; 