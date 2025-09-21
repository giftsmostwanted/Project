import React, { useState, useEffect } from 'react';
import { productService } from '../../../services/productService';
import './ProductSelector.css';

const ProductSelector = ({ selectedProduct, onProductSelect, placeholder = "Select a product" }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productService.getProductsForBlog();
      if (response.success) {
        setProducts(response.data);
      } else {
        setError(response.message);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleProductSelect = (product) => {
    onProductSelect(product);
    setIsOpen(false);
    setSearchTerm('');
  };

  const clearSelection = () => {
    onProductSelect(null);
  };

  return (
    <div className="product-selector">
      <div className="product-selector-header">
        <div 
          className={`product-selector-trigger ${isOpen ? 'open' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          {selectedProduct ? (
            <div className="selected-product">
              <img 
                src={productService.getPrimaryImage(selectedProduct.images)} 
                alt={selectedProduct.title}
                className="selected-product-image"
              />
              <div className="selected-product-info">
                <span className="selected-product-title">{selectedProduct.title}</span>
                <span className="selected-product-price">
                  {productService.formatPrice(selectedProduct.price)}
                </span>
              </div>
            </div>
          ) : (
            <span className="placeholder">{placeholder}</span>
          )}
          <span className="dropdown-arrow">▼</span>
        </div>
        
        {selectedProduct && (
          <button 
            type="button"
            className="clear-selection"
            onClick={clearSelection}
            title="Clear selection"
          >
            ×
          </button>
        )}
      </div>

      {isOpen && (
        <div className="product-selector-dropdown">
          <div className="product-search">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="product-search-input"
            />
          </div>

          <div className="product-list">
            {loading ? (
              <div className="product-loading">Loading products...</div>
            ) : error ? (
              <div className="product-error">
                <p>Error: {error}</p>
                <button onClick={loadProducts} className="retry-btn">Retry</button>
              </div>
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="product-option"
                  onClick={() => handleProductSelect(product)}
                >
                  <img 
                    src={productService.getPrimaryImage(product.images)} 
                    alt={product.title}
                    className="product-option-image"
                  />
                  <div className="product-option-info">
                    <div className="product-option-title">{product.title}</div>
                    <div className="product-option-details">
                      <span className="product-option-category">{product.category}</span>
                      <span className="product-option-price">
                        {productService.formatPrice(product.price)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-products">
                {searchTerm ? 'No products found matching your search' : 'No products available'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSelector;
