import React, { useState, useEffect } from 'react';
import shippingRateService from '../../../services/shippingRateService';
import multiCarrierService from '../../../services/multiCarrierService';
import './ShippingRateComparison.css';

const ShippingRateComparison = ({ order, onSelectRate, onClose }) => {
  const [ratesData, setRatesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRate, setSelectedRate] = useState(null);
  const [shippingDetails, setShippingDetails] = useState({
    weight: '0.5',
    declaredValue: order?.total || '5000',
    paymentMode: order?.razorpay_payment_id ? 'Prepaid' : 'COD'
  });

  useEffect(() => {
    if (order) {
      fetchShippingRates();
    }
  }, [order]);

  const fetchShippingRates = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use fallback pincode if order doesn't have valid postal code
      let destinationPincode = order.shipping_postal_code;
      
      // Check if pincode is missing or invalid
      if (!destinationPincode || destinationPincode === 'wddw' || destinationPincode.length < 6) {
        // Use a default pincode based on city/state or use Mumbai as fallback
        const cityState = `${order.shipping_city || ''} ${order.shipping_state || ''}`.toLowerCase();
        
        if (cityState.includes('mumbai') || cityState.includes('maharashtra')) {
          destinationPincode = '400001';
        } else if (cityState.includes('delhi')) {
          destinationPincode = '110001';
        } else if (cityState.includes('bangalore') || cityState.includes('karnataka')) {
          destinationPincode = '560001';
        } else if (cityState.includes('chennai') || cityState.includes('tamil nadu')) {
          destinationPincode = '600001';
        } else if (cityState.includes('kolkata') || cityState.includes('west bengal')) {
          destinationPincode = '700001';
        } else {
          // Default to Mumbai pincode for demo
          destinationPincode = '400001';
        }
      }

      const shippingParams = {
        fromPincode: '400001', // Your business location pincode
        toPincode: destinationPincode,
        weight: parseFloat(shippingDetails.weight),
        declaredValue: parseFloat(shippingDetails.declaredValue),
        paymentMode: shippingDetails.paymentMode,
        productType: 'Jewelry'
      };

      // Use multi-carrier aggregator service for real API integration
      const rates = await multiCarrierService.getCombinedRates(shippingParams);
      
      // Convert to expected format for display
      const formattedRates = rates.rates.map(rate => ({
        courier: rate.courier,
        name: rate.courierName,
        logo: rate.logo,
        rates: [{
          serviceType: rate.serviceType,
          rate: rate.rate,
          estimatedDays: rate.estimatedDays,
          codAvailable: rate.codAvailable,
          insuranceIncluded: rate.insuranceIncluded,
          features: rate.features
        }],
        success: true,
        provider: rate.provider,
        isMockData: rate.isMockData
      }));
      
      setRatesData(formattedRates);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching shipping rates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = () => {
    fetchShippingRates();
  };

  const handleSelectRate = (courierData, rate) => {
    const selectedRateData = {
      courier: courierData.courier,
      courierName: courierData.name,
      serviceType: rate.serviceType,
      rate: rate.rate,
      estimatedDays: rate.estimatedDays,
      features: rate.features,
      codAvailable: rate.codAvailable,
      insuranceIncluded: rate.insuranceIncluded,
      logo: courierData.logo
    };
    
    setSelectedRate(selectedRateData);
    onSelectRate && onSelectRate(selectedRateData);
  };

  const getBestDeals = () => {
    if (!ratesData.length) return { cheapest: null, fastest: null };
    
    return {
      cheapest: shippingRateService.getCheapestRate(ratesData),
      fastest: shippingRateService.getFastestDelivery(ratesData)
    };
  };

  const bestDeals = getBestDeals();

  if (loading) {
    return (
      <div className="shipping-rates-overlay">
        <div className="shipping-rates-modal">
          <div className="modal-header">
            <h2>🚚 Getting Live Shipping Rates...</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Comparing rates from 8+ courier partners...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="shipping-rates-overlay">
      <div className="shipping-rates-modal">
        <div className="modal-header">
          <h2>🚚 Live Shipping Rates Comparison</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {/* Order Details */}
        <div className="order-summary">
          <div className="order-info">
            <h3>📦 Shipment Details</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="label">To:</span>
                <span className="value">
                  {order.shipping_city || 'City'}, {order.shipping_state || 'State'} - {
                    order.shipping_postal_code && order.shipping_postal_code !== 'wddw' && order.shipping_postal_code.length >= 6 
                      ? order.shipping_postal_code 
                      : '400001 (Demo Pincode)'
                  }
                </span>
              </div>
              <div className="info-item">
                <span className="label">Customer:</span>
                <span className="value">{order.shipping_first_name} {order.shipping_last_name}</span>
              </div>
              <div className="info-item">
                <span className="label">Order Value:</span>
                <span className="value">₹{parseFloat(order.total).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Shipping Parameters */}
          <div className="shipping-params">
            <h4>📋 Shipping Parameters</h4>
            <div className="params-grid">
              <div className="param-item">
                <label>Weight (kg):</label>
                <input
                  type="number"
                  step="0.1"
                  value={shippingDetails.weight}
                  onChange={(e) => setShippingDetails(prev => ({ ...prev, weight: e.target.value }))}
                />
              </div>
              <div className="param-item">
                <label>Declared Value (₹):</label>
                <input
                  type="number"
                  value={shippingDetails.declaredValue}
                  onChange={(e) => setShippingDetails(prev => ({ ...prev, declaredValue: e.target.value }))}
                />
              </div>
              <div className="param-item">
                <label>Payment Mode:</label>
                <select
                  value={shippingDetails.paymentMode}
                  onChange={(e) => setShippingDetails(prev => ({ ...prev, paymentMode: e.target.value }))}
                >
                  <option value="Prepaid">Prepaid</option>
                  <option value="COD">Cash on Delivery</option>
                </select>
              </div>
              <div className="param-item">
                <button className="recalculate-btn" onClick={handleRecalculate}>
                  🔄 Recalculate
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Best Deals Section */}
        {bestDeals.cheapest && (
          <div className="best-deals">
            <div className="best-deal cheapest">
              <div className="deal-badge">💰 Cheapest</div>
              <div className="deal-info">
                <span className="courier">{bestDeals.cheapest.logo} {bestDeals.cheapest.courierName}</span>
                <span className="service">{bestDeals.cheapest.serviceType}</span>
                <span className="rate">₹{bestDeals.cheapest.rate}</span>
                <span className="delivery">{shippingRateService.formatDeliveryTime(bestDeals.cheapest.estimatedDays)}</span>
              </div>
            </div>
            
            {bestDeals.fastest && bestDeals.fastest.courier !== bestDeals.cheapest.courier && (
              <div className="best-deal fastest">
                <div className="deal-badge">⚡ Fastest</div>
                <div className="deal-info">
                  <span className="courier">{bestDeals.fastest.logo} {bestDeals.fastest.courierName}</span>
                  <span className="service">{bestDeals.fastest.serviceType}</span>
                  <span className="rate">₹{bestDeals.fastest.rate}</span>
                  <span className="delivery">{shippingRateService.formatDeliveryTime(bestDeals.fastest.estimatedDays)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
            <button onClick={handleRecalculate} className="retry-btn">Retry</button>
          </div>
        )}

        {/* Rates Comparison Table */}
        <div className="rates-container">
          <h3>📊 Rate Comparison ({ratesData.length} Courier Partners)</h3>
          
          {ratesData.length === 0 ? (
            <div className="no-rates">
              <p>No shipping rates available. Please check the destination pincode and try again.</p>
            </div>
          ) : (
            <div className="rates-grid">
              {ratesData.map((courierData) => (
                <div key={courierData.courier} className="courier-card">
                  <div className="courier-header">
                    <div className="courier-info">
                      <span className="courier-logo">{courierData.logo}</span>
                      <div className="courier-details">
                        <h4>{courierData.name}</h4>
                        {courierData.isMockData && (
                          <span className="demo-badge">Demo Rates</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {courierData.success ? (
                    <div className="service-options">
                      {courierData.rates.map((rate, index) => (
                        <div 
                          key={index} 
                          className={`service-option ${selectedRate?.courier === courierData.courier && selectedRate?.serviceType === rate.serviceType ? 'selected' : ''}`}
                          onClick={() => handleSelectRate(courierData, rate)}
                        >
                          <div className="service-header">
                            <span className="service-name">{rate.serviceType}</span>
                            <span className="service-rate">₹{rate.rate}</span>
                          </div>
                          
                          <div className="service-details">
                            <div className="delivery-time">
                              <span className="time-icon">⏱️</span>
                              <span>{shippingRateService.formatDeliveryTime(rate.estimatedDays)}</span>
                            </div>
                            
                            <div className="service-features">
                              {rate.codAvailable && (
                                <span className="feature-badge cod">COD</span>
                              )}
                              {rate.insuranceIncluded && (
                                <span className="feature-badge insurance">Insurance</span>
                              )}
                            </div>
                          </div>

                          <div className="service-features-list">
                            {rate.features && rate.features.slice(0, 2).map((feature, idx) => (
                              <span key={idx} className="feature-item">✓ {feature}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="courier-error">
                      <span className="error-icon">❌</span>
                      <span>Service unavailable</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          {selectedRate && (
            <button 
              className="confirm-btn"
              onClick={() => {
                onSelectRate(selectedRate);
                onClose();
              }}
            >
              ✅ Select {selectedRate.courierName} - ₹{selectedRate.rate}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShippingRateComparison;
