import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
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
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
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
    return response.data;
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
};

// Deleted Auctions API functions
export const getDeletedAuctions = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auctions/deleted/all`);
    if (!response.ok) {
      throw new Error('Failed to fetch deleted auctions');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching deleted auctions:', error);
    throw error;
  }
};

export const restoreDeletedAuction = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auctions/deleted/${id}/restore`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error('Failed to restore auction');
    }
    return await response.json();
  } catch (error) {
    console.error('Error restoring auction:', error);
    throw error;
  }
};

export const permanentlyDeleteAuction = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auctions/deleted/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to permanently delete auction');
    }
    return await response.json();
  } catch (error) {
    console.error('Error permanently deleting auction:', error);
    throw error;
  }
};

export const clearAllDeletedAuctions = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auctions/deleted/clear-all`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to clear all deleted auctions');
    }
    return await response.json();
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
    return response.data;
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
    return response.data;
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
    const response = await api.get('/products/deleted/all');
    return response.data;
  },

  // Restore deleted product
  restoreDeletedProduct: async (id) => {
    const response = await api.post(`/products/deleted/${id}/restore`);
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
    return response.data;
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
  }
};

export default api; 