import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProductListings.css';

const ProductListings = () => {
  const navigate = useNavigate();
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categories = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Anklets', 'Pendants'];

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: 20,
        search: searchTerm,
        category: categoryFilter,
        status: statusFilter
      });

      const response = await fetch(`${API_URL}/products/admin?${params}`);
      const data = await response.json();

      if (response.ok && data.products) {
        // Transform production API data to match local-server format
        const transformedProducts = data.products.map(product => ({
          id: product.id,
          title: product.title,
          description: product.description,
          details: product.details,
          sku: product.sku,
          price: parseFloat(product.price),
          weight: product.weight,
          category: product.category,
          variantType: product.variant_type,
          variantValue: product.variant_value,
          plating: product.plating,
          stones: product.stones,
          size: product.size,
          productCode: product.product_code,
          images: product.images || [],
          image: product.images && product.images.length > 0 ? product.images[0] : 'https://placehold.co/200x200',
          stockQuantity: product.stock_quantity || 0,
          isFeatured: product.is_featured,
          status: product.is_active ? 'Active' : 'Inactive',
          isActive: product.is_active,
          audience: product.audience,
          createdAt: product.created_at,
          updatedAt: product.updated_at
        }));
        
        setProducts(transformedProducts);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalProducts(data.pagination?.totalProducts || 0);
      } else {
        setError('Failed to fetch products');
      }
    } catch (err) {
      setError('Error fetching products: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, categoryFilter, statusFilter, API_URL]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleCategoryFilter = (e) => {
    setCategoryFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setShowEditModal(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await fetch(`${API_URL}/products/${productId}`, {
          method: 'DELETE'
        });
        
        if (response.ok) {
          fetchProducts(); // Refresh the list
        } else {
          console.error('Failed to delete product');
        }
      } catch (err) {
        console.error('Error deleting product: ' + err.message);
      }
    }
  };

  const handleToggleStatus = async (productId, currentStatus) => {
    try {
      const response = await fetch(`${API_URL}/products/${productId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (response.ok) {
        // Refresh products list
        fetchProducts();
      } else {
        console.error('Failed to toggle product status');
      }
    } catch (error) {
      console.error('Error toggling product status:', error);
    }
  };

  const handleToggleFeatured = async (productId, currentFeatured) => {
    try {
      const response = await fetch(`${API_URL}/products/${productId}/featured`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isFeatured: !currentFeatured }),
      });

      if (response.ok) {
        // Refresh products list
        fetchProducts();
      } else {
        console.error('Failed to toggle featured status');
      }
    } catch (error) {
      console.error('Error toggling featured status:', error);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="product-listings-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-listings-container">
        <div className="error-state">
          <p>Error: {error}</p>
          <button onClick={fetchProducts} className="retry-button">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-listings-container">
      <div className="product-listings-header">
        <h1>Product Listings Management</h1>
        <p>Manage all your product inventory and details</p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search products by title or description..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <select
            value={categoryFilter}
            onChange={handleCategoryFilter}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={handleStatusFilter}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Product Info</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Weight</th>
              <th>Variant</th>
              <th>Plating</th>
              <th>Stones</th>
              <th>Size</th>
              <th>Stock</th>
              <th>Best Selling</th>
              <th>Status</th>
              <th>Audience</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className={!product.isActive ? 'inactive-row' : ''}>
                <td>
                  <img 
                    src={product.image} 
                    alt={product.title}
                    className="product-image"
                  />
                </td>
                <td>
                  <div className="product-details">
                    <h3 className="product-title">{product.title}</h3>
                    <p className="product-description">
                      {product.description?.substring(0, 80)}
                      {product.description?.length > 80 ? '...' : ''}
                    </p>
                    {product.productCode && (
                      <span className="product-code">Code: {product.productCode}</span>
                    )}
                  </div>
                </td>
                <td>
                  <span className="sku-value">{product.sku}</span>
                </td>
                <td>
                  <span className="category-badge">{product.category}</span>
                </td>
                <td>
                  <span className="price-value">{formatPrice(product.price)}</span>
                </td>
                <td>
                  <span className="weight-value">{product.weight || 'N/A'}</span>
                </td>
                <td>
                  <div className="variant-info">
                    {product.variantType && (
                      <span className="variant-type">{product.variantType}</span>
                    )}
                    {product.variantValue && (
                      <span className="variant-value">{product.variantValue}</span>
                    )}
                  </div>
                </td>
                <td>
                  <span className="plating-value">{product.plating || 'N/A'}</span>
                </td>
                <td>
                  <span className="stones-value">{product.stones || 'N/A'}</span>
                </td>
                <td>
                  <span className="size-value">{product.size || 'N/A'}</span>
                </td>
                <td>
                  <span className={`stock-value ${product.stockQuantity < 5 ? 'low-stock' : ''}`}>
                    {product.stockQuantity}
                  </span>
                </td>
                <td>
                  <span className={`best-selling-badge ${product.isFeatured ? 'best-selling' : 'not-best-selling'}`}>
                    {product.isFeatured ? '⭐' : '—'}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                    {product.status}
                  </span>
                </td>
                <td>
                  <span className="audience-value">{product.audience || 'All'}</span>
                </td>
                <td>
                  <span className="date-value">{formatDate(product.createdAt)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination-container">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="pagination-button"
          >
            Previous
          </button>
          
          <span className="pagination-info">
            Page {currentPage} of {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="pagination-button"
          >
            Next
          </button>
        </div>
      )}

      {/* Empty State */}
      {products.length === 0 && !loading && (
        <div className="empty-state">
          <h3>No products found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      )}
    </div>
  );
};

export default ProductListings;
