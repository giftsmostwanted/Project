import axios from 'axios';

// Multi-carrier shipping aggregator service
// Integrates with ClickPost, ShipRocket, and other multi-carrier APIs

class MultiCarrierService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
    
    // API Configuration
    this.config = {
      clickpost: {
        baseURL: 'https://www.clickpost.in/api/v3',
        apiKey: process.env.REACT_APP_CLICKPOST_API_KEY,
        username: process.env.REACT_APP_CLICKPOST_USERNAME,
        enabled: true
      },
      shiprocket: {
        baseURL: 'https://apiv2.shiprocket.in/v1/external',
        apiKey: process.env.REACT_APP_SHIPROCKET_API_KEY,
        token: null, // Will be obtained via login
        enabled: true
      }
    };

    // Courier mapping for aggregators
    this.courierMapping = {
      clickpost: {
        'bluedart': { name: 'Blue Dart Express', logo: '🔵' },
        'fedex': { name: 'FedEx India', logo: '📦' },
        'dhl': { name: 'DHL Express', logo: '🚚' },
        'dtdc': { name: 'DTDC Courier', logo: '📮' },
        'ecom': { name: 'Ecom Express', logo: '🛒' },
        'delhivery': { name: 'Delhivery', logo: '🚛' },
        'xpressbees': { name: 'Xpressbees', logo: '🐝' },
        'shadowfax': { name: 'Shadowfax', logo: '⚡' }
      },
      shiprocket: {
        'bluedart': { name: 'Blue Dart Express', logo: '🔵' },
        'fedex': { name: 'FedEx India', logo: '📦' },
        'dhl': { name: 'DHL Express', logo: '🚚' },
        'dtdc': { name: 'DTDC Courier', logo: '📮' },
        'ecom': { name: 'Ecom Express', logo: '🛒' },
        'delhivery': { name: 'Delhivery', logo: '🚛' },
        'xpressbees': { name: 'Xpressbees', logo: '🐝' },
        'ekart': { name: 'Ekart Logistics', logo: '📫' }
      }
    };
  }

  // Get shipping rates from ClickPost
  async getClickPostRates(shippingDetails) {
    try {
      const { fromPincode, toPincode, weight, dimensions, declaredValue, paymentMode } = shippingDetails;

      const requestData = {
        pickup_pincode: fromPincode,
        drop_pincode: toPincode,
        weight: weight * 1000, // Convert kg to grams
        length: dimensions.length || 20,
        breadth: dimensions.width || 15,
        height: dimensions.height || 10,
        declared_value: declaredValue,
        cod_value: paymentMode === 'COD' ? declaredValue : 0
      };

      // Call backend proxy for ClickPost API
      const response = await axios.post(`${this.baseURL}/multi-carrier/clickpost/rates`, requestData);
      
      if (response.data.success && response.data.data) {
        return this.formatClickPostResponse(response.data.data);
      }

      throw new Error('ClickPost API returned no rates');
    } catch (error) {
      console.error('ClickPost API Error:', error);
      throw new Error(`ClickPost API failed: ${error.response?.data?.error || error.message}`);
    }
  }

  // Get shipping rates from ShipRocket
  async getShipRocketRates(shippingDetails) {
    try {
      const { fromPincode, toPincode, weight, dimensions, declaredValue, paymentMode } = shippingDetails;

      const requestData = {
        pickup_postcode: fromPincode,
        delivery_postcode: toPincode,
        weight: weight,
        length: dimensions.length || 20,
        breadth: dimensions.width || 15,
        height: dimensions.height || 10,
        declared_value: declaredValue,
        cod: paymentMode === 'COD' ? 1 : 0
      };

      // Call backend proxy for ShipRocket API
      const response = await axios.post(`${this.baseURL}/multi-carrier/shiprocket/rates`, requestData);
      
      if (response.data.success && response.data.data) {
        return this.formatShipRocketResponse(response.data.data);
      }

      throw new Error('ShipRocket API returned no rates');
    } catch (error) {
      console.error('ShipRocket API Error:', error);
      throw new Error(`ShipRocket API failed: ${error.response?.data?.error || error.message}`);
    }
  }

  // Format ClickPost API response
  formatClickPostResponse(data) {
    const rates = [];
    
    if (data.courier_data) {
      Object.entries(data.courier_data).forEach(([courierKey, courierInfo]) => {
        const mapping = this.courierMapping.clickpost[courierKey.toLowerCase()];
        if (mapping && courierInfo.rate) {
          rates.push({
            courier: courierKey,
            courierName: mapping.name,
            logo: mapping.logo,
            serviceType: courierInfo.service_type || 'Standard',
            rate: Math.round(courierInfo.rate),
            estimatedDays: courierInfo.estimated_delivery_days || 3,
            codAvailable: courierInfo.cod_available || false,
            insuranceIncluded: courierInfo.insurance_available || false,
            features: this.getCourierFeatures(mapping.name),
            provider: 'ClickPost'
          });
        }
      });
    }

    return {
      success: true,
      provider: 'ClickPost',
      rates: rates,
      totalCouriers: rates.length
    };
  }

  // Format ShipRocket API response
  formatShipRocketResponse(data) {
    const rates = [];
    
    if (data.available_courier_companies) {
      data.available_courier_companies.forEach(courier => {
        const mapping = this.courierMapping.shiprocket[courier.courier_company_id?.toString()];
        if (mapping) {
          rates.push({
            courier: courier.courier_company_id,
            courierName: courier.courier_name || mapping.name,
            logo: mapping.logo,
            serviceType: courier.courier_type || 'Standard',
            rate: Math.round(courier.rate || courier.freight_charge),
            estimatedDays: courier.etd || 3,
            codAvailable: courier.cod_charges !== undefined,
            insuranceIncluded: courier.other_charges > 0,
            features: this.getCourierFeatures(courier.courier_name || mapping.name),
            provider: 'ShipRocket'
          });
        }
      });
    }

    return {
      success: true,
      provider: 'ShipRocket',
      rates: rates,
      totalCouriers: rates.length
    };
  }

  // Get combined rates from both aggregators
  async getCombinedRates(shippingDetails) {
    try {
      const promises = [];
      
      // Add ClickPost rates
      if (this.config.clickpost.enabled) {
        promises.push(this.getClickPostRates(shippingDetails));
      }
      
      // Add ShipRocket rates
      if (this.config.shiprocket.enabled) {
        promises.push(this.getShipRocketRates(shippingDetails));
      }

      const results = await Promise.allSettled(promises);
      const allRates = [];

      results.forEach(result => {
        if (result.status === 'fulfilled' && result.value.success) {
          allRates.push(...result.value.rates);
        }
      });

      // Remove duplicates and sort by rate
      const uniqueRates = this.removeDuplicateRates(allRates);
      uniqueRates.sort((a, b) => a.rate - b.rate);

      return {
        success: true,
        rates: uniqueRates,
        totalCouriers: uniqueRates.length,
        providers: ['ClickPost', 'ShipRocket']
      };

    } catch (error) {
      console.error('Combined rates error:', error);
      // Fallback to mock data
      return this.getMockCombinedRates(shippingDetails);
    }
  }

  // Remove duplicate courier rates (prefer lower rates)
  removeDuplicateRates(rates) {
    const courierMap = new Map();
    
    rates.forEach(rate => {
      const key = `${rate.courierName}-${rate.serviceType}`;
      if (!courierMap.has(key) || courierMap.get(key).rate > rate.rate) {
        courierMap.set(key, rate);
      }
    });
    
    return Array.from(courierMap.values());
  }

  // Get courier-specific features
  getCourierFeatures(courierName) {
    const featureMap = {
      'Blue Dart Express': ['Real-time tracking', 'Insurance', 'Express delivery'],
      'FedEx India': ['Global network', 'Premium service', 'Temperature control'],
      'DHL Express': ['Worldwide delivery', 'Express service', 'Document delivery'],
      'DTDC Courier': ['Pan India network', 'Affordable rates', 'Bulk shipping'],
      'Ecom Express': ['E-commerce focused', 'COD available', 'Reverse pickup'],
      'Delhivery': ['Technology driven', 'Wide network', 'Real-time updates'],
      'Xpressbees': ['Last mile delivery', 'Hyperlocal', 'Same day delivery'],
      'Shadowfax': ['On-demand delivery', 'Real-time tracking', 'Flexible pickup']
    };
    
    return featureMap[courierName] || ['Reliable delivery', 'Tracking available', 'Secure handling'];
  }

  // Mock rates for ClickPost (when API is unavailable)
  getClickPostMockRates(shippingDetails) {
    const baseRate = this.calculateBaseRate(shippingDetails);
    const mockRates = [
      { courier: 'bluedart', rate: Math.round(baseRate * 1.5), days: 1, service: 'Express' },
      { courier: 'fedex', rate: Math.round(baseRate * 1.8), days: 2, service: 'Priority' },
      { courier: 'dhl', rate: Math.round(baseRate * 2.0), days: 1, service: 'Express' },
      { courier: 'dtdc', rate: Math.round(baseRate * 1.0), days: 3, service: 'Standard' },
      { courier: 'ecom', rate: Math.round(baseRate * 0.9), days: 3, service: 'Surface' },
      { courier: 'delhivery', rate: Math.round(baseRate * 1.1), days: 2, service: 'Express' }
    ];

    const rates = mockRates.map(mock => {
      const mapping = this.courierMapping.clickpost[mock.courier];
      return {
        courier: mock.courier,
        courierName: mapping.name,
        logo: mapping.logo,
        serviceType: mock.service,
        rate: mock.rate,
        estimatedDays: mock.days,
        codAvailable: true,
        insuranceIncluded: mock.service === 'Express',
        features: this.getCourierFeatures(mapping.name),
        provider: 'ClickPost (Demo)',
        isMockData: true
      };
    });

    return { success: true, provider: 'ClickPost (Demo)', rates, totalCouriers: rates.length };
  }

  // Mock rates for ShipRocket (when API is unavailable)
  getShipRocketMockRates(shippingDetails) {
    const baseRate = this.calculateBaseRate(shippingDetails);
    const mockRates = [
      { courier: 'bluedart', rate: Math.round(baseRate * 1.4), days: 1, service: 'Express' },
      { courier: 'fedex', rate: Math.round(baseRate * 1.7), days: 2, service: 'Priority' },
      { courier: 'dtdc', rate: Math.round(baseRate * 0.95), days: 3, service: 'Standard' },
      { courier: 'ecom', rate: Math.round(baseRate * 0.85), days: 4, service: 'Economy' },
      { courier: 'delhivery', rate: Math.round(baseRate * 1.05), days: 2, service: 'Express' },
      { courier: 'xpressbees', rate: Math.round(baseRate * 1.2), days: 2, service: 'Express' }
    ];

    const rates = mockRates.map(mock => {
      const mapping = this.courierMapping.shiprocket[mock.courier];
      return {
        courier: mock.courier,
        courierName: mapping.name,
        logo: mapping.logo,
        serviceType: mock.service,
        rate: mock.rate,
        estimatedDays: mock.days,
        codAvailable: true,
        insuranceIncluded: mock.service === 'Express',
        features: this.getCourierFeatures(mapping.name),
        provider: 'ShipRocket (Demo)',
        isMockData: true
      };
    });

    return { success: true, provider: 'ShipRocket (Demo)', rates, totalCouriers: rates.length };
  }

  // Get combined mock rates
  getMockCombinedRates(shippingDetails) {
    const clickpostRates = this.getClickPostMockRates(shippingDetails);
    const shiprocketRates = this.getShipRocketMockRates(shippingDetails);
    
    const allRates = [...clickpostRates.rates, ...shiprocketRates.rates];
    const uniqueRates = this.removeDuplicateRates(allRates);
    uniqueRates.sort((a, b) => a.rate - b.rate);

    return {
      success: true,
      rates: uniqueRates,
      totalCouriers: uniqueRates.length,
      providers: ['ClickPost (Demo)', 'ShipRocket (Demo)'],
      isMockData: true
    };
  }

  // Calculate base rate (same logic as original service)
  calculateBaseRate({ fromPincode = '400001', toPincode, weight = 0.5, declaredValue = 5000 }) {
    const distance = this.estimateDistance(fromPincode, toPincode);
    
    let baseRate = 50;
    
    if (distance > 1000) baseRate += 100;
    else if (distance > 500) baseRate += 50;
    else if (distance > 200) baseRate += 25;
    
    if (weight > 1) baseRate += (weight - 1) * 20;
    
    if (declaredValue > 10000) baseRate += 50;
    else if (declaredValue > 5000) baseRate += 25;
    
    return Math.round(baseRate);
  }

  // Estimate distance (same logic as original service)
  estimateDistance(fromPin, toPin) {
    const fromState = this.getStateFromPincode(fromPin);
    const toState = this.getStateFromPincode(toPin);
    
    if (fromState === toState) return 200;
    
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
    
    return stateDistances[key] || stateDistances[reverseKey] || 800;
  }

  // Get state from pincode (same logic as original service)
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

  // Get cheapest rate
  getCheapestRate(rates) {
    if (!rates.length) return null;
    return rates.reduce((cheapest, current) => 
      current.rate < cheapest.rate ? current : cheapest
    );
  }

  // Get fastest delivery
  getFastestDelivery(rates) {
    if (!rates.length) return null;
    return rates.reduce((fastest, current) => 
      current.estimatedDays < fastest.estimatedDays ? current : fastest
    );
  }
}

export default new MultiCarrierService();
