import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';

class ProductService {
  constructor() {
    this.api = axios.create({
      baseURL: `${API_BASE_URL}/products`,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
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
  }

  // Get all products
  async getAllProducts() {
    try {
      const response = await this.api.get('/');
      // Backend already returns {success: true, data: [...]} structure
      if (response.data && response.data.success) {
        return response.data;
      }
      // Fallback for different response structure
      return {
        success: true,
        data: response.data,
        message: 'Products fetched successfully'
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      return {
        success: false,
        data: [],
        message: error.response?.data?.message || 'Failed to fetch products'
      };
    }
  }

  // Get product by ID
  async getProductById(id) {
    try {
      const response = await this.api.get(`/${id}`);
      return {
        success: true,
        data: response.data,
        message: 'Product fetched successfully'
      };
    } catch (error) {
      console.error('Error fetching product:', error);
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || 'Failed to fetch product'
      };
    }
  }

  // Get products by category
  async getProductsByCategory(category) {
    try {
      const response = await this.getAllProducts();
      if (response.success) {
        const filteredProducts = response.data.filter(
          product => product.category?.toLowerCase() === category.toLowerCase()
        );
        return {
          success: true,
          data: filteredProducts,
          message: 'Products filtered by category successfully'
        };
      }
      return response;
    } catch (error) {
      console.error('Error filtering products by category:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to filter products by category'
      };
    }
  }

  // Search products by title or description
  async searchProducts(query) {
    try {
      const response = await this.getAllProducts();
      if (response.success) {
        const filteredProducts = response.data.filter(product => 
          product.title?.toLowerCase().includes(query.toLowerCase()) ||
          product.description?.toLowerCase().includes(query.toLowerCase())
        );
        return {
          success: true,
          data: filteredProducts,
          message: 'Products searched successfully'
        };
      }
      return response;
    } catch (error) {
      console.error('Error searching products:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to search products'
      };
    }
  }

  // Get products suitable for blog integration (with images and prices)
  async getProductsForBlog() {
    try {
      const response = await this.getAllProducts();
      if (response.success) {
        // Filter products that have images and prices
        const suitableProducts = response.data.filter(product => 
          product.images && 
          product.images.length > 0 && 
          product.price
        ).map(product => ({
          id: product.id,
          title: product.title,
          price: product.price,
          images: product.images,
          category: product.category,
          description: product.description,
          sku: product.sku
        }));
        
        return {
          success: true,
          data: suitableProducts,
          message: 'Blog-suitable products fetched successfully'
        };
      }
      return response;
    } catch (error) {
      console.error('Error fetching blog-suitable products:', error);
      return {
        success: false,
        data: [],
        message: 'Failed to fetch blog-suitable products'
      };
    }
  }

  // Format price for display
  formatPrice(price) {
    if (!price) return '';
    return `₹${parseFloat(price).toLocaleString('en-IN')}`;
  }

  // Get primary image from product images array
  getPrimaryImage(images) {
    if (!images || !Array.isArray(images) || images.length === 0) {
      return 'https://placehold.co/300x300?text=No+Image';
    }
    return images[0];
  }
}

// Create and export a singleton instance
export const productService = new ProductService();
export default productService;
