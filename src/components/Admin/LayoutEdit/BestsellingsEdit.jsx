import React, { useEffect, useState } from 'react';
import './BestsellingsEdit.css';
import { productAPI } from '../../../services/api';
import { bestSellingAPI } from '../../../services/api';

const getUniqueOptions = (arr, key) => Array.from(new Set(arr.map(p => p[key]).filter(Boolean)));

const FilterDropdown = ({ label, options, value, onChange }) => (
  <div style={{ marginRight: 16, marginBottom: 8 }}>
    <label style={{ fontWeight: 500, marginRight: 6 }}>{label}:</label>
    <select value={value} onChange={onChange} style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #e3e3e3', fontSize: '1rem', background: '#faf8f3' }}>
      <option value="All">All</option>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </div>
);

const BestsellingsEdit = () => {
  const [products, setProducts] = useState([]);
  const [bestSellingIds, setBestSellingIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState('');
  const [filter, setFilter] = useState({ category: 'All', variant: 'All', plating: 'All', stones: 'All', audience: 'All' });

  // Fetch all products and best selling products
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const allProducts = await productAPI.getAllProducts();
      const bestSelling = await bestSellingAPI.getAllBestSelling();
      setProducts(allProducts);
      setBestSellingIds(bestSelling.map(p => p.id));
    } catch (err) {
      setError('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleBestSelling = async (productId, isBestSelling) => {
    try {
      if (isBestSelling) {
        await bestSellingAPI.removeBestSelling(productId);
        setSnackbar('Removed from Best Selling');
      } else {
        await bestSellingAPI.addBestSelling(productId);
        setSnackbar('Marked as Best Selling');
      }
      fetchData();
      setTimeout(() => setSnackbar(''), 2000);
    } catch (err) {
      setError('Failed to update best selling status.');
    }
  };

  // Unique filter options
  const categories = getUniqueOptions(products, 'category');
  const variants = getUniqueOptions(products, 'variant_type');
  const platings = getUniqueOptions(products, 'plating');
  const stones = getUniqueOptions(products, 'stones');
  const audiences = getUniqueOptions(products, 'audience');

  // Filtered products
  const filteredProducts = products.filter(p =>
    (filter.category === 'All' || p.category === filter.category) &&
    (filter.variant === 'All' || p.variant_type === filter.variant) &&
    (filter.plating === 'All' || p.plating === filter.plating) &&
    (filter.stones === 'All' || p.stones === filter.stones) &&
    (filter.audience === 'All' || p.audience === filter.audience)
  );
  const bestSellingProducts = filteredProducts.filter(p => bestSellingIds.includes(p.id));
  const otherProducts = filteredProducts.filter(p => !bestSellingIds.includes(p.id));

  return (
    <div className="bestsellings-edit-container">
      <div className="bestsellings-edit-section-card">
        <h2 className="bestsellings-edit-section-title">Bestsellings</h2>
        <div className="bestsellings-edit-section-content">
          {/* Filters */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <FilterDropdown label="Category" options={categories} value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))} />
            <FilterDropdown label="Variant" options={variants} value={filter.variant} onChange={e => setFilter(f => ({ ...f, variant: e.target.value }))} />
            <FilterDropdown label="Plating" options={platings} value={filter.plating} onChange={e => setFilter(f => ({ ...f, plating: e.target.value }))} />
            <FilterDropdown label="Stones" options={stones} value={filter.stones} onChange={e => setFilter(f => ({ ...f, stones: e.target.value }))} />
            <FilterDropdown label="Audience" options={audiences} value={filter.audience} onChange={e => setFilter(f => ({ ...f, audience: e.target.value }))} />
            <button onClick={() => setFilter({ category: 'All', variant: 'All', plating: 'All', stones: 'All', audience: 'All' })} style={{ marginLeft: 8, padding: '4px 14px', borderRadius: 6, border: '1px solid #d7bb89', background: '#fff8eb', color: '#a67c00', fontWeight: 500, cursor: 'pointer' }}>Clear</button>
          </div>
          {loading ? (
            <div className="bestsellings-edit-spinner"></div>
          ) : error ? (
            <div style={{ color: 'red' }}>{error}</div>
          ) : (
            <>
              {snackbar && <div className="bestsellings-edit-snackbar">{snackbar}</div>}
              <div className="bestsellings-edit-products-grid">
                {bestSellingProducts.length > 0 && (
                  <>
                    <div className="bestsellings-edit-products-grid-title">Best Selling Products</div>
                    {bestSellingProducts.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isBestSelling={true}
                        onToggle={handleToggleBestSelling}
                      />
                    ))}
                  </>
                )}
                {otherProducts.length > 0 && (
                  <>
                    <div className="bestsellings-edit-products-grid-title">Other Products</div>
                    {otherProducts.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isBestSelling={false}
                        onToggle={handleToggleBestSelling}
                      />
                    ))}
                  </>
                )}
                {products.length === 0 && <div>No products found.</div>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

function ProductCard({ product, isBestSelling, onToggle }) {
  const img = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : 'https://placehold.co/120x120?text=No+Image';
  return (
    <div className={`bestsellings-edit-product-card${isBestSelling ? ' best-selling' : ''}`}> 
      <img src={img} alt={product.title} className="bestsellings-edit-product-card-img" />
      <div className="bestsellings-edit-product-card-info">
        <div className="bestsellings-edit-product-card-title">{product.title}</div>
        <div className="bestsellings-edit-product-card-sku">SKU: {product.sku}</div>
        <div className="bestsellings-edit-product-card-price">₹{product.price?.toLocaleString()}</div>
      </div>
      <label className="bestsellings-edit-switch">
        <input
          type="checkbox"
          checked={isBestSelling}
          onChange={() => onToggle(product.id, isBestSelling)}
        />
        <span className="bestsellings-edit-slider round"></span>
      </label>
      <div className="bestsellings-edit-toggle-label">{isBestSelling ? 'Best Selling' : 'Mark as Best Selling'}</div>
    </div>
  );
}

export default BestsellingsEdit; 