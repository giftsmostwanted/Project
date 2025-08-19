import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';
import OrderHistory from './OrderHistory';
import './Profile.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const { items, removeFromCart, updateQuantity, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('orders');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    updateQuantity(itemId, newQuantity);
  };

  const handleRemoveItem = (itemId) => {
    removeFromCart(itemId);
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  const handleContinueShopping = () => {
    navigate('/collections');
  };

  const renderMainContent = () => {
    if (activeSection === 'orders' && selectedOrder) {
      // Show order details panel
      return (
        <div className="profile2-main">
          <button className="profile2-back-btn" onClick={() => setSelectedOrder(null)}>
            ← Back to Orders
          </button>
          <OrderHistory orderDetailsId={selectedOrder} onBack={() => setSelectedOrder(null)} />
        </div>
      );
    }
    switch (activeSection) {
      case 'edit':
        return (
          <div className="profile2-main">
            <div className="profile2-main-title">Edit Details</div>
            <div className="profile2-edit-form">
              <div className="profile2-form-group">
                <label>Full Name</label>
                <input type="text" defaultValue={user?.fullName || ''} />
              </div>
              <div className="profile2-form-group">
                <label>Email</label>
                <input type="email" defaultValue={user?.email || ''} />
              </div>
              <div className="profile2-form-group">
                <label>Phone</label>
                <input type="tel" defaultValue={user?.phone || ''} />
              </div>
              <button className="profile2-save-btn">Save Changes</button>
            </div>
          </div>
        );
      case 'orders':
        return (
          <div className="profile2-main">
            <div className="profile2-main-title">Your Orders</div>
            <OrderHistory onOrderClick={setSelectedOrder} />
          </div>
        );
      case 'notifications':
        return (
          <div className="profile2-main">
            <div className="profile2-main-title">Notification Settings</div>
            <div className="profile2-notifications">
              <div className="profile2-notification-item">
                <label>
                  <input type="checkbox" defaultChecked />
                  Email notifications for new auctions
                </label>
              </div>
              <div className="profile2-notification-item">
                <label>
                  <input type="checkbox" defaultChecked />
                  SMS notifications for bid updates
                </label>
              </div>
              <div className="profile2-notification-item">
                <label>
                  <input type="checkbox" />
                  Newsletter and promotions
                </label>
              </div>
            </div>
          </div>
        );
      case 'membership':
        return (
          <div className="profile2-main">
            <div className="profile2-main-title">Buy Membership</div>
            <div className="profile2-membership">
              <div className="profile2-membership-card">
                <h3>Premium Membership</h3>
                <p>Get exclusive access to premium auctions and early bidding</p>
                <div className="profile2-membership-price">₹5,000/year</div>
                <button className="profile2-buy-btn">Buy Now</button>
              </div>
            </div>
          </div>
        );
      case 'cart':
        return (
          <div className="profile2-main">
            <div className="profile2-main-title">My Cart</div>
            <div className="profile2-cart">
              {items.length === 0 ? (
                <div className="profile2-cart-empty">
                  <div className="profile2-empty-cart-icon">🛒</div>
                  <h3 className="profile2-empty-cart-title">Your cart is empty</h3>
                  <p className="profile2-empty-cart-text">Add some luxury items to get started</p>
                  <button className="profile2-shop-btn" onClick={handleContinueShopping}>
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <>
                  <div className="profile2-cart-items">
                    {items.map((item) => (
                      <div key={item.id} className="profile2-cart-item">
                        <div className="profile2-item-image">
                          <img src={item.image} alt={item.name} />
                        </div>
                        <div className="profile2-item-details">
                          <h3 className="profile2-item-name">{item.name}</h3>
                          <p className="profile2-item-category">{item.category}</p>
                          {item.material && <p className="profile2-item-material">Material: {item.material}</p>}
                          {item.size && <p className="profile2-item-size">Size: {item.size}</p>}
                          <div className="profile2-item-price">{formatPrice(item.price)}</div>
                        </div>
                        <div className="profile2-item-actions">
                          <div className="profile2-quantity-controls">
                            <button
                              className="profile2-quantity-btn"
                              onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              −
                            </button>
                            <span className="profile2-quantity-display">{item.quantity}</span>
                            <button
                              className="profile2-quantity-btn"
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <button
                            className="profile2-remove-item-btn"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="profile2-cart-summary">
                    <div className="profile2-summary-row">
                      <span className="profile2-summary-label">Subtotal:</span>
                      <span className="profile2-summary-value">{formatPrice(getTotalPrice())}</span>
                    </div>
                    <div className="profile2-summary-row">
                      <span className="profile2-summary-label">Shipping:</span>
                      <span className="profile2-summary-value">Free</span>
                    </div>
                    <div className="profile2-summary-divider"></div>
                    <div className="profile2-summary-row profile2-total-row">
                      <span className="profile2-summary-label">Total:</span>
                      <span className="profile2-summary-value profile2-total-value">{formatPrice(getTotalPrice())}</span>
                    </div>
                  </div>

                  <div className="profile2-cart-actions">
                    <button className="profile2-clear-cart-btn" onClick={clearCart}>
                      Clear Cart
                    </button>
                    <button className="profile2-checkout-btn" onClick={handleCheckout}>
                      Proceed to Checkout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      default:
        return (
          <div className="profile2-main">
            <div className="profile2-main-title">Your Orders</div>
            <OrderHistory />
          </div>
        );
    }
  };

  if (!user) {
    return (
      <div className="profile2-container">
        <div className="profile2-content">
          <h2>Profile</h2>
          <p>Loading user information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile2-container">
      <div className="profile2-card">
        {/* Sidebar */}
        <div className="profile2-sidebar">
          <div className="profile2-avatar-block">
            <img
              className="profile2-avatar-img"
              src={user.avatarUrl || 'https://placehold.co/190x190'}
              alt="avatar"
            />
            <div className="profile2-avatar-name">{user.fullName || 'User Name'}</div>
          </div>
          <div className="profile2-auction-info">
            <div className="profile2-auction-label">Active Auction Access</div>
            <div className="profile2-auction-value">Original Gold Vase</div>
            <div className="profile2-auction-label">Reserve Paid</div>
            <div className="profile2-auction-value">₹12,500</div>
          </div>
          <div className="profile2-sidebar-menu">
            <div 
              className={`profile2-sidebar-item ${activeSection === 'edit' ? 'active' : ''}`}
              onClick={() => setActiveSection('edit')}
            >
              Edit Details
            </div>
            <div 
              className={`profile2-sidebar-item ${activeSection === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveSection('orders')}
            >
              Your Orders
            </div>
            <div 
              className={`profile2-sidebar-item ${activeSection === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveSection('notifications')}
            >
              Notification Settings
            </div>
            <div 
              className={`profile2-sidebar-item ${activeSection === 'membership' ? 'active' : ''}`}
              onClick={() => setActiveSection('membership')}
            >
              Buy Membership
            </div>
            <div 
              className={`profile2-sidebar-item ${activeSection === 'cart' ? 'active' : ''}`}
              onClick={() => setActiveSection('cart')}
            >
              My Cart
            </div>
            <div className="profile2-sidebar-item logout" onClick={handleLogout}>
              Logout
            </div>
          </div>
        </div>
        {/* Main Content */}
        {renderMainContent()}
      </div>
    </div>
  );
};

export default Profile; 