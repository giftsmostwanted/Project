import axios from 'axios';

// Shipping Rate Calculator Service with Multiple Courier Partners
class ShippingRateService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
    
    // Courier Partner Configurations
    this.courierPartners = {
      'Blue Dart Express': {
        name: 'Blue Dart Express',
        logo: '🔵',
        apiEndpoint: '/shipping/rates/bluedart',
        services: ['Express', 'Standard', 'Same Day'],
        features: ['Real-time tracking', 'Insurance', 'COD']
      },
      'FedEx India': {
        name: 'FedEx India',
        logo: '📦',
        apiEndpoint: '/shipping/rates/fedex',
        services: ['Priority', 'Economy', 'International'],
        features: ['Global network', 'Premium service', 'Temperature control']
      },
      'DHL Express': {
        name: 'DHL Express',
        logo: '🚚',
        apiEndpoint: '/shipping/rates/dhl',
        services: ['Express', 'Economy', 'International'],
        features: ['Worldwide delivery', 'Express service', 'Document delivery']
      },
      'DTDC Courier': {
        name: 'DTDC Courier',
        logo: '📮',
        apiEndpoint: '/shipping/rates/dtdc',
        services: ['Express', 'Economy', 'Surface'],
        features: ['Pan India network', 'Affordable rates', 'Bulk shipping']
      },
      'Ecom Express': {
        name: 'Ecom Express',
        logo: '🛒',
        apiEndpoint: '/shipping/rates/ecom',
        services: ['Standard', 'Express', 'Surface'],
        features: ['E-commerce focused', 'COD available', 'Reverse pickup']
      },
      'India Post': {
        name: 'India Post',
        logo: '📫',
        apiEndpoint: '/shipping/rates/indiapost',
        services: ['Speed Post', 'Registered Post', 'Express'],
        features: ['Government service', 'Reliable', 'Affordable']
      },
      'Delhivery': {
        name: 'Delhivery',
        logo: '🚛',
        apiEndpoint: '/shipping/rates/delhivery',
        services: ['Express', 'Surface', 'Part Truckload'],
        features: ['Technology driven', 'Wide network', 'Real-time updates']
      },
      'Shiprocket': {
        name: 'Shiprocket',
        logo: '🚀',
        apiEndpoint: '/shipping/rates/shiprocket',
        services: ['Express', 'Economy', 'International'],
        features: ['Multi-courier', 'Best rates', 'Easy integration']
      }
    };
  }

  // Calculate shipping rates for all courier partners
  async calculateShippingRates(shippingDetails) {
    const {
      fromPincode = '400001', // Default Mumbai pincode
      toPincode,
      weight = 0.5, // Default 500g for jewelry
      dimensions = { length: 20, width: 15, height: 10 }, // Default jewelry box size
      declaredValue,
      paymentMode = 'Prepaid', // Prepaid or COD
      productType = 'Jewelry'
    } = shippingDetails;

    if (!toPincode) {
      throw new Error('Destination pincode is required');
    }

    try {
      const ratePromises = Object.keys(this.courierPartners).map(async (courierKey) => {
        try {
          const courier = this.courierPartners[courierKey];
          const response = await axios.post(`${this.baseURL}${courier.apiEndpoint}`, {
            fromPincode,
            toPincode,
            weight,
            dimensions,
            declaredValue,
            paymentMode,
            productType
          });

          return {
            courier: courierKey,
            ...courier,
            rates: response.data.rates || [],
            success: true,
            error: null
          };
        } catch (error) {
          console.warn(`Failed to get rates from ${courierKey}:`, error.message);
          
          // Return mock data for demonstration if API fails
          return this.getMockRates(courierKey, shippingDetails);
        }
      });

      const results = await Promise.all(ratePromises);
      
      // Sort by cheapest rate first
      return results.sort((a, b) => {
        const aMinRate = Math.min(...a.rates.map(r => r.rate));
        const bMinRate = Math.min(...b.rates.map(r => r.rate));
        return aMinRate - bMinRate;
      });

    } catch (error) {
      console.error('Error calculating shipping rates:', error);
      throw error;
    }
  }

  // Mock rates for demonstration (when APIs are not available)
  getMockRates(courierKey, shippingDetails) {
    const courier = this.courierPartners[courierKey];
    const baseRate = this.calculateBaseRate(shippingDetails);
    
    const rates = courier.services.map((service, index) => {
      const multiplier = service.includes('Express') ? 1.5 : 
                        service.includes('Same Day') ? 2.5 :
                        service.includes('Priority') ? 1.8 : 1.0;
      
      const deliveryDays = service.includes('Same Day') ? 0 :
                          service.includes('Express') ? 1 :
                          service.includes('Priority') ? 2 : 3;

      return {
        serviceType: service,
        rate: Math.round(baseRate * multiplier),
        estimatedDays: deliveryDays,
        currency: 'INR',
        features: courier.features,
        codAvailable: !service.includes('International'),
        insuranceIncluded: service.includes('Express') || service.includes('Priority')
      };
    });

    return {
      courier: courierKey,
      ...courier,
      rates,
      success: true,
      error: null,
      isMockData: true
    };
  }

  // Calculate base shipping rate based on distance and weight
  calculateBaseRate({ fromPincode = '400001', toPincode, weight = 0.5, declaredValue = 5000 }) {
    // Simple distance-based calculation (in real implementation, use proper distance API)
    const distance = this.estimateDistance(fromPincode, toPincode);
    
    let baseRate = 50; // Base rate ₹50
    
    // Distance factor
    if (distance > 1000) baseRate += 100;
    else if (distance > 500) baseRate += 50;
    else if (distance > 200) baseRate += 25;
    
    // Weight factor
    if (weight > 1) baseRate += (weight - 1) * 20;
    
    // Value factor (insurance)
    if (declaredValue > 10000) baseRate += 50;
    else if (declaredValue > 5000) baseRate += 25;
    
    return Math.round(baseRate);
  }

  // Estimate distance between pincodes (simplified)
  estimateDistance(fromPin, toPin) {
    // This is a simplified calculation
    // In production, use Google Distance Matrix API or similar
    const fromState = this.getStateFromPincode(fromPin);
    const toState = this.getStateFromPincode(toPin);
    
    if (fromState === toState) return 200; // Same state
    
    // Inter-state distances (approximate)
    const stateDistances = {
      'Maharashtra-Karnataka': 500,
      'Maharashtra-Gujarat': 300,
      'Maharashtra-Delhi': 1400,
      'Maharashtra-Tamil Nadu': 1200,
      'Maharashtra-West Bengal': 1600,
      'Karnataka-Tamil Nadu': 400,
      'Gujarat-Rajasthan': 400,
      'Delhi-Punjab': 300
    };
    
    const key = `${fromState}-${toState}`;
    const reverseKey = `${toState}-${fromState}`;
    
    return stateDistances[key] || stateDistances[reverseKey] || 800; // Default 800km
  }

  // Get state from pincode (simplified mapping)
  getStateFromPincode(pincode) {
    const pin = pincode.toString();
    const firstDigit = pin.charAt(0);
    
    const stateMap = {
      '1': 'Delhi',
      '2': 'Haryana',
      '3': 'Punjab',
      '4': 'Maharashtra',
      '5': 'Karnataka',
      '6': 'Tamil Nadu',
      '7': 'West Bengal',
      '8': 'Bihar'
    };
    
    return stateMap[firstDigit] || 'Other';
  }

  // Get cheapest rate across all couriers
  getCheapestRate(ratesData) {
    let cheapest = null;
    
    ratesData.forEach(courierData => {
      if (courierData.success && courierData.rates.length > 0) {
        courierData.rates.forEach(rate => {
          if (!cheapest || rate.rate < cheapest.rate) {
            cheapest = {
              ...rate,
              courier: courierData.courier,
              courierName: courierData.name,
              logo: courierData.logo
            };
          }
        });
      }
    });
    
    return cheapest;
  }

  // Get fastest delivery option
  getFastestDelivery(ratesData) {
    let fastest = null;
    
    ratesData.forEach(courierData => {
      if (courierData.success && courierData.rates.length > 0) {
        courierData.rates.forEach(rate => {
          if (!fastest || rate.estimatedDays < fastest.estimatedDays) {
            fastest = {
              ...rate,
              courier: courierData.courier,
              courierName: courierData.name,
              logo: courierData.logo
            };
          }
        });
      }
    });
    
    return fastest;
  }

  // Format rate for display
  formatRate(rate) {
    return `₹${rate.toLocaleString()}`;
  }

  // Format delivery time
  formatDeliveryTime(days) {
    if (days === 0) return 'Same Day';
    if (days === 1) return 'Next Day';
    return `${days} Days`;
  }
}

export default new ShippingRateService();
