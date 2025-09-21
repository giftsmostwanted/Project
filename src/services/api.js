import axios from 'axios';

// Base URL for API calls
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle timeout errors
    if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      console.error('API request timeout:', error);
      error.message = 'Request timeout. Please check your connection and try again.';
    }
    
    if (error.response?.status === 401) {
      // Only logout if this is an auth-related endpoint failure
      const isAuthEndpoint = error.config?.url?.includes('/auth/');
      const currentPath = window.location.hash || window.location.pathname;
      const hasToken = localStorage.getItem('token');
      
      // Don't redirect if we're already on login/signup or if it's not an auth endpoint
      if (hasToken && !currentPath.includes('/login') && !currentPath.includes('/signup') && isAuthEndpoint) {
        console.log('Auth endpoint 401 error - logging out user');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/#/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  // Signup
  signup: async (userData) => {
    const response = await api.post('/auth/signup', userData);
    return response.data;
  },

  // Login
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Google OAuth login
  googleLogin: async (credential) => {
    const response = await api.post('/auth/google/login', { credential });
    return response.data;
  },

  // Google OAuth signup
  googleSignup: async (credential) => {
    const response = await api.post('/auth/google/signup', { credential });
    return response.data;
  },
};

// Health check
export const healthCheck = async () => {
  const response = await api.get('/health');
  return response.data;
};

// Auction API calls
export const auctionAPI = {
  // Get all auctions
  getAllAuctions: async () => {
    const response = await api.get('/auctions');
    return response.data.data || response.data;
  },

  // Get auction by ID
  getAuctionById: async (id) => {
    const response = await api.get(`/auctions/${id}`);
    return response.data;
  },

  // Create new auction
  createAuction: async (auctionData) => {
    const response = await api.post('/auctions', auctionData);
    return response.data;
  },

  // Update auction
  updateAuction: async (id, auctionData) => {
    const response = await api.put(`/auctions/${id}`, auctionData);
    return response.data;
  },

  // Delete auction
  deleteAuction: async (id) => {
    const response = await api.delete(`/auctions/${id}`);
    return response.data;
  },

  // Delete all auctions (for testing)
  deleteAllAuctions: async () => {
    const response = await api.delete('/auctions');
    return response.data;
  },

  // Get all auctions for landing page (show_on_landing_page = true and status = 'live')
  getLandingLiveAuctions: async () => {
    const response = await api.get('/auctions/landing/live');
    return response.data;
  },
  // Toggle show_on_landing_page for a specific auction
  setLandingVisibility: async (id, show) => {
    const response = await api.patch(`/auctions/${id}/landing-visibility`, { show_on_landing_page: show });
    return response.data;
  },
};

// Deleted Auctions API functions
export const getDeletedAuctions = async () => {
  try {
    const response = await api.get('/auctions/deleted/all');
    return response.data;
  } catch (error) {
    console.error('Error fetching deleted auctions:', error);
    throw error;
  }
};

export const restoreDeletedAuction = async (id) => {
  try {
    const response = await api.post(`/auctions/deleted/${id}/restore`);
    return response.data;
  } catch (error) {
    console.error('Error restoring auction:', error);
    throw error;
  }
};

export const permanentlyDeleteAuction = async (id) => {
  try {
    const response = await api.delete(`/auctions/deleted/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error permanently deleting auction:', error);
    throw error;
  }
};

export const clearAllDeletedAuctions = async () => {
  try {
    const response = await api.delete('/auctions/deleted/clear-all');
    return response.data;
  } catch (error) {
    console.error('Error clearing all deleted auctions:', error);
    throw error;
  }
};

// About API calls
export const aboutAPI = {
  // Get about page data
  getAboutData: async () => {
    const response = await api.get('/about');
    return response.data.data || response.data;
  },

  // Create or update about page data
  saveAboutData: async (aboutData) => {
    const response = await api.post('/about', aboutData);
    return response.data;
  },

  // Update about page data
  updateAboutData: async (aboutData) => {
    const response = await api.put('/about', aboutData);
    return response.data;
  },
};

// Product API calls
export const productAPI = {
  // Get all products
  getAllProducts: async () => {
    const response = await api.get('/products');
    return response.data.data || response.data;
  },

  // Get product by ID
  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  // Create new product
  createProduct: async (productData) => {
    const response = await api.post('/products', productData);
    return response.data;
  },

  // Update product
  updateProduct: async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
  },

  // Delete product
  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  // Get all deleted products
  getDeletedProducts: async () => {
    const response = await api.get('/products/deleted');
    return response.data.data || response.data;
  },

  // Restore deleted product
  restoreDeletedProduct: async (id) => {
    const response = await api.put(`/products/${id}/restore`);
    return response.data;
  },

  // Permanently delete product
  permanentlyDeleteProduct: async (id) => {
    const response = await api.delete(`/products/deleted/${id}`);
    return response.data;
  },

  // Clear all deleted products
  clearAllDeletedProducts: async () => {
    const response = await api.delete('/products/deleted/clear-all');
    return response.data;
  },
};

// Best Selling API calls
export const bestSellingAPI = {
  // Get all best selling products
  getAllBestSelling: async () => {
    const response = await api.get('/products/best-selling');
    return response.data.data || response.data;
  },
  // Mark a product as best selling
  addBestSelling: async (productId) => {
    const response = await api.post(`/products/best-selling/${productId}`);
    return response.data;
  },
  // Unmark a product as best selling
  removeBestSelling: async (productId) => {
    const response = await api.delete(`/products/best-selling/${productId}`);
    return response.data;
  },
};

export const cartAPI = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },
  saveCart: async (items) => {
    const response = await api.post('/cart', { items });
    return response.data;
  },
  clearCart: async () => {
    const response = await api.delete('/cart');
    return response.data;
  }
};

// Auction Registration API
export const auctionRegistrationAPI = {
  getRegistration: async (auctionId) => {
    const response = await api.get(`/auction-registrations/${auctionId}`);
    return response.data;
  },
  getUserRegistrationForAuction: async (auctionId, userId) => {
    const response = await api.get(`/auction-registrations/auction/${auctionId}/user/${userId}`);
    return response.data;
  },
  saveRegistration: async (auctionId, data) => {
    const response = await api.post(`/auction-registrations/${auctionId}`, data);
    return response.data;
  },
  uploadDocument: async (auctionId, file, documentType) => {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', documentType);
    
    const response = await api.post(`/auction-registrations/${auctionId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  completeRegistration: async (auctionId) => {
    const response = await api.post(`/auction-registrations/${auctionId}/complete`);
    return response.data;
  },
  getAllRegistrations: async () => {
    const response = await api.get('/auction-registrations/admin/all');
    return response.data;
  },
  updateVerification: async (registrationId, data) => {
    const response = await api.patch(`/auction-registrations/${registrationId}/verify`, data);
    return response.data;
  }
};

// Landing Hero Section API
export const landingHeroSectionAPI = {
  get: async () => {
    const response = await api.get('/landing-hero');
    return response.data.data || response.data;
  },
  save: async (data) => {
    const response = await api.post('/landing-hero-section', data);
    return response.data;
  },
};

// Fetch user count for dashboard
export const getUserCount = async () => {
  try {
    const response = await api.get('/auth/user-count');
    return response.data.count;
  } catch (error) {
    console.error('Error fetching user count:', error);
    throw error;
  }
};

// Fetch user growth for dashboard
export const getUserGrowth = async () => {
  try {
    const response = await api.get('/auth/user-growth');
    return response.data.data || response.data;
  } catch (error) {
    console.error('Error fetching user growth:', error);
    throw error;
  }
};

// Footer API
export const footerAPI = {
  get: async () => {
    const response = await api.get('/footer');
    return response.data.data || response.data;
  },
  save: async (data) => {
    const response = await api.post('/footer', data);
    return response.data;
  },
};

// Contacts API
export const contactsAPI = {
  get: async () => {
    const response = await api.get('/contacts');
    return response.data.data || response.data;
  },
  save: async (data) => {
    const response = await api.post('/contacts', data);
    return response.data;
  },
};

// Team API
export const teamAPI = {
  get: async () => {
    const response = await api.get('/team');
    return response.data.data || response.data;
  },
  save: async (data) => {
    const response = await api.post('/team', data);
    return response.data;
  },
};

// Gallery API
export const galleryAPI = {
  get: async () => {
    const response = await api.get('/gallery');
    return response.data.data || response.data;
  },
  save: async (data) => {
    const response = await api.post('/gallery', data);
    return response.data;
  },
};

// Subscribe API
export const subscribeAPI = {
  get: async () => {
    const response = await api.get('/subscribe');
    return response.data.data || response.data;
  },
  save: async (data) => {
    const response = await api.post('/subscribe', data);
    return response.data;
  },
};

// Orders API
export const ordersAPI = {
  // Get all orders for admin
  getAllOrders: async () => {
    const response = await api.get('/orders/all');
    return response.data;
  },
  // Get orders for a specific user
  getUserOrders: async (userId) => {
    const response = await api.get('/orders', { params: { userId } });
    return response.data;
  },
  // Create new order
  createOrder: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },
};

// Buyer Analytics API
export const getBuyersAnalytics = async () => {
  try {
    const response = await api.get('/analytics/buyers');
    return response.data;
  } catch (error) {
    console.error('Error fetching buyers analytics:', error);
    throw error;
  }
};

export const getBuyerGrowth = async () => {
  try {
    const response = await api.get('/analytics/buyer-growth');
    return response.data;
  } catch (error) {
    console.error('Error fetching buyer growth:', error);
    throw error;
  }
};

export default api; 