import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styles from './Collections.module.css';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import AddToCartButton from '../Cards/AddToCartButton';
import { productAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../../context/CartContext';

// Define keyframe animations for luxury components
const fadeInUpKeyframes = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

// Add the keyframes to the document
const styleElement = document.createElement('style');
styleElement.type = 'text/css';
if (styleElement.styleSheet) {
  // IE
  styleElement.styleSheet.cssText = fadeInUpKeyframes;
} else {
  styleElement.appendChild(document.createTextNode(fadeInUpKeyframes));
}
document.head.appendChild(styleElement);

// Add Framer Motion variants for staggered animation
const containerVariants = {
  animate: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  initial: { opacity: 0, x: -60 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.25, 0.8, 0.25, 1] } },
  exit: { opacity: 0, x: 30, transition: { duration: 0.3 } },
};

const Collections = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Handle window resize for responsive behavior
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const location = useLocation();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState(() => {
    if (location.state && location.state.selectedCategory) {
      return 'All';
    }
    return 'All';
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [selectedSort, setSelectedSort] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Extract unique filter options from products
  const variantTypes = Array.from(new Set(products.map(p => p.variant_type).filter(Boolean)));
  const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
  const platings = Array.from(new Set(products.map(p => p.plating).filter(Boolean)));
  const stones = Array.from(new Set(products.map(p => p.stones).filter(Boolean)));

  // State for each filter
  const [selectedVariant, setSelectedVariant] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState(() => {
    if (location.state && location.state.selectedCategory) {
      return location.state.selectedCategory;
    }
    return 'All';
  });
  const [selectedPlating, setSelectedPlating] = useState('All');
  const [selectedStones, setSelectedStones] = useState('All');
  const [priceRange, setPriceRange] = useState([0, 100000]); // [min, max]

  // Filter products based on selected filters, audience tab, and search
  const filteredProducts = products.filter(product => {
    const productPrice = Number(product.price);
    const searchLower = searchTerm.toLowerCase().trim();
    
    // Enhanced search across multiple fields
    const matchesSearch = searchTerm.trim() === '' || 
      (product.name && product.name.toLowerCase().includes(searchLower)) ||
      (product.title && product.title.toLowerCase().includes(searchLower)) ||
      (product.category && product.category.toLowerCase().includes(searchLower)) ||
      (product.variant_type && product.variant_type.toLowerCase().includes(searchLower)) ||
      (product.plating && product.plating.toLowerCase().includes(searchLower)) ||
      (product.stones && product.stones.toLowerCase().includes(searchLower)) ||
      (product.description && product.description.toLowerCase().includes(searchLower)) ||
      (product.audience && product.audience.toLowerCase().includes(searchLower));
    
    return (
      matchesSearch &&
      (activeTab === 'All' || (product.audience && product.audience.trim().toLowerCase() === activeTab.trim().toLowerCase())) &&
      (selectedVariant === 'All' || product.variant_type === selectedVariant) &&
      (selectedCategory === 'All' || product.category === selectedCategory) &&
      (selectedPlating === 'All' || product.plating === selectedPlating) &&
      (selectedStones === 'All' || product.stones === selectedStones) &&
      (productPrice >= priceRange[0] && productPrice <= priceRange[1])
    );
  });

  // Sort products based on selected sort option
  const getSortedProducts = (products) => {
    if (selectedSort === 'lowToHigh') {
      return [...products].sort((a, b) => Number(a.price) - Number(b.price));
    } else if (selectedSort === 'highToLow') {
      return [...products].sort((a, b) => Number(b.price) - Number(a.price));
    } else if (selectedSort === 'newest') {
      return [...products].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (selectedSort === 'endingSoon') {
      return [...products].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }
    return products;
  };

  const sortedFilteredProducts = getSortedProducts(filteredProducts);

  const toggleFilter = filter => {
    setSelectedFilters(prev =>
      prev.includes(filter)
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const removeFilter = filter => {
    setSelectedFilters(prev => prev.filter(f => f !== filter));
  };

  // Constants
  const sortOptions = [
    { value: 'lowToHigh', label: 'Price: Low to High' },
    { value: 'highToLow', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest Arrivals' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'endingSoon', label: 'Ending Soon' },
  ];
  const filterOptions = [
    { category: 'Gold', type: 'Rings' },
    { category: 'Gold', type: 'Necklaces' },
    { category: 'Silver', type: 'Pendants' },
    { category: 'Silver', type: 'Rings' },
    { category: 'Gold', type: 'Earrings' },
    { category: 'Silver', type: 'Bracelets' },
  ];

  // Add a shake state for Clear Filters
  const [shakeClear, setShakeClear] = useState(false);

  // Mobile sidebar handlers
  const openMobileSidebar = () => setIsMobileSidebarOpen(true);
  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

  // Close sidebar when clicking overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      closeMobileSidebar();
    }
  };

  // Close sidebar on escape key
  useEffect(() => {
    const handleEscapeKey = (e) => {
      if (e.key === 'Escape' && isMobileSidebarOpen) {
        closeMobileSidebar();
      }
    };
    document.addEventListener('keydown', handleEscapeKey);
    return () => document.removeEventListener('keydown', handleEscapeKey);
  }, [isMobileSidebarOpen]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isMobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileSidebarOpen]);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const data = await productAPI.getAllProducts();
        setProducts(data);
        // Debug: Log first product to see structure
        if (data && data.length > 0) {
          console.log('First product structure:', data[0]);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // If navigated with a selectedCategory, always set audience to 'All' (once)
  useEffect(() => {
    if (location.state && location.state.selectedCategory) {
      setActiveTab('All');
    }
    // eslint-disable-next-line
  }, [location.state?.selectedCategory]);

  // Custom Mobile Dropdown Component (like auction page)
  const MobileFilterDropdown = ({ label, options, value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const handleSelect = (optionValue) => {
      onChange({ target: { value: optionValue } });
      setIsOpen(false);
    };
    
    const allOptions = [{ value: 'All', label: 'All' }, ...options.map(opt => ({ value: opt, label: opt }))];
    const selectedOption = allOptions.find(opt => opt.value === value) || allOptions[0];
    
    return (
      <div className={styles.filterDropdownSection}>
        <div className={styles.filterDropdownLabel}>{label}</div>
        <div className={styles.mobileDropdownContainer}>
          <button 
            className={styles.mobileDropdownButton}
            onClick={() => setIsOpen(!isOpen)}
            type="button"
          >
            <span>{selectedOption?.label || 'All'}</span>
            <svg 
              className={`${styles.mobileDropdownArrow} ${isOpen ? styles.open : ''}`}
              width="12" 
              height="8" 
              viewBox="0 0 12 8"
            >
              <path d="M1 1L6 6L11 1" stroke="#666" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {isOpen && (
            <div className={styles.mobileDropdownOptions}>
              {allOptions.map((option) => (
                <button
                  key={option.value}
                  className={`${styles.mobileDropdownOption} ${value === option.value ? styles.selected : ''}`}
                  onClick={() => handleSelect(option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Custom Mobile Sort Dropdown Component
  const MobileSortDropdown = ({ options, value, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    const handleSelect = (optionValue) => {
      onChange({ target: { value: optionValue } });
      setIsOpen(false);
    };
    
    const allOptions = [{ value: '', label: 'Default' }, ...options];
    const selectedOption = allOptions.find(opt => opt.value === value) || allOptions[0];
    
    return (
      <div className={styles.dropdown}>
        <span className={styles.dropdownText}>Sort</span>
        <div className={styles.mobileDropdownContainer}>
          <button 
            className={styles.mobileSortDropdownButton}
            onClick={() => setIsOpen(!isOpen)}
            type="button"
          >
            <span>{selectedOption?.label || 'Default'}</span>
            <svg 
              className={`${styles.mobileDropdownArrow} ${isOpen ? styles.open : ''}`}
              width="12" 
              height="8" 
              viewBox="0 0 12 8"
            >
              <path d="M1 1L6 6L11 1" stroke="#666" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {isOpen && (
            <div className={styles.mobileSortDropdownOptions}>
              {allOptions.map((option) => (
                <button
                  key={option.value}
                  className={`${styles.mobileDropdownOption} ${value === option.value ? styles.selected : ''}`}
                  onClick={() => handleSelect(option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Enhanced Filter Dropdown Component
  const FilterDropdown = ({ label, options, value, onChange }) => {
    // Use custom mobile dropdown on mobile, native select on desktop
    if (isMobile) {
      return <MobileFilterDropdown label={label} options={options} value={value} onChange={onChange} />;
    }
    
    return (
      <div className={styles.filterDropdownSection}>
        <div className={styles.filterDropdownLabel}>{label}</div>
        <div className={styles.filterDropdownWrapper}>
          <select
            className={styles.filterDropdown}
            value={value}
            onChange={onChange}
            style={{ marginTop: 8 }}
          >
            <option value="All">All</option>
            {options.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  const FilterSection = ({ title, items, isOpen }) => (
    <div className={styles.sidebarSection} data-property-1="Expanded">
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitle}>{title}</div>
        <div className={styles.sectionToggle}>{isOpen ? '-' : '+'}</div>
      </div>
      {isOpen &&
        items.map((item, index) => (
          <div
            key={index}
            className={styles.sectionItem}
            onClick={() => toggleFilter(item)}
          >
            {item}
          </div>
        ))}
    </div>
  );

  const PriceRangeSection = () => (
    <div className={styles.priceRangeSection}>
      <div className={styles.priceRangeHeader}>
        <div className={styles.priceRangeTitle}>Price Range</div>
      </div>
      <div className={styles.priceRangeControls} data-property-1="Frame 311">
        <div className={styles.priceMin}>300</div>
        <div className={styles.priceSlider}>
          <div className={styles.priceSliderDot}></div>
        </div>
      </div>
    </div>
  );

  // ProductImageCarousel: matches AuctionCard UX
  const ProductImageCarousel = ({ images = [], alt }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const imageArray = Array.isArray(images) ? images : [];
    const hasMultipleImages = imageArray.length > 1;
    const intervalRef = useRef();

    // Auto-rotation every 5 seconds
    useEffect(() => {
      if (!hasMultipleImages) return;
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % imageArray.length);
      }, 5000);
      return () => clearInterval(intervalRef.current);
    }, [hasMultipleImages, imageArray.length]);

    // Keyboard navigation
    useEffect(() => {
      if (!hasMultipleImages) return;
      const handleKey = (e) => {
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'ArrowRight') nextImage();
      };
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    });

    const nextImage = () => {
      if (hasMultipleImages) setCurrentIndex(prev => (prev + 1) % imageArray.length);
    };
    const prevImage = () => {
      if (hasMultipleImages) setCurrentIndex(prev => (prev === 0 ? imageArray.length - 1 : prev - 1));
    };
    const selectImage = (idx) => setCurrentIndex(idx);

    const currentImage = imageArray[currentIndex] || 'https://placehold.co/400x400?text=No+Image';

    return (
      <motion.div className={styles.carouselContainer} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImage}
            src={currentImage}
            alt={alt}
            className={styles.productImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        </AnimatePresence>
        {hasMultipleImages && (
          <>
            {/* Arrows */}
            <button
              className={`${styles.carouselArrow} ${styles.carouselArrowLeft}`}
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              aria-label="Previous image"
              tabIndex={0}
            >&#8249;</button>
            <button
              className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              aria-label="Next image"
              tabIndex={0}
            >&#8250;</button>
            {/* Dots */}
            <div className={styles.carouselDots}>
              {imageArray.map((_, idx) => (
                <div
                  key={idx}
                  className={
                    styles.carouselDot + (currentIndex === idx ? ' ' + styles.carouselDotActive : '')
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    selectImage(idx);
                  }}
                  tabIndex={0}
                  aria-label={`Go to image ${idx + 1}`}
                  onKeyDown={e => { if (e.key === 'Enter') selectImage(idx); }}
                />
              ))}
            </div>
            {/* Counter */}
            <div className={styles.carouselCounter}>
              {currentIndex + 1} / {imageArray.length}
            </div>
          </>
        )}
      </motion.div>
    );
  };

  // Compute a key for the product grid based on all filter and tab states
  const productGridKey = [activeTab, selectedVariant, selectedCategory, selectedPlating, selectedStones, selectedSort, priceRange[0], priceRange[1]].join('|');

  // Get min and max prices from products for slider range
  const productPrices = products.map(p => Number(p.price)).filter(p => !isNaN(p));
  const minPrice = Math.min(...productPrices, 0);
  const maxPrice = Math.max(...productPrices, 100000);

  return (
    <>
      <div className={styles.navbarWrapper}>
        <Navbar />
      </div>
      <div className={styles.container}>
        <div className={styles.welcomeSection}>
          <h1 className={styles.welcomeTitle}>
            Discover Our Exquisite Collection
          </h1>
          <p className={styles.welcomeText}>
            Explore our carefully curated selection of fine jewelry, where
            timeless elegance meets contemporary design. Each piece tells a
            unique story of craftsmanship and luxury.
          </p>
        </div>

        <div className={styles.header}>
          <div className={styles.categoryTabs}>
            {['All', 'Women', 'Men', 'Kids'].map(tab => (
              <div
                key={tab}
                className={`${styles.tab} ${
                  activeTab === tab ? styles.tabActive : ''
                }`}
                onClick={() => setActiveTab(tab)}
              >
                <span className={styles.tabText}>{tab}</span>
              </div>
            ))}
          </div>
          
          {/* Products count */}
          <div className={styles.productsFoundSearchLine}>
            <span className={styles.productsCount}>
              {searchTerm ? `${sortedFilteredProducts.length} results for "${searchTerm}"` : `${sortedFilteredProducts.length} products found`}
            </span>
          </div>
          
          {/* Search bar and sort dropdown together */}
          <div className={styles.filterSort}>
            <span className={styles.productsSearchBar}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                type="text"
                className={styles.searchPlaceholder}
                placeholder="Search products, categories, or types..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: '16px', width: '160px', fontFamily: 'Jost, sans-serif' }}
              />
              {searchTerm && (
                <span 
                  className={styles.clearSearchIcon}
                  onClick={() => setSearchTerm('')}
                  style={{ cursor: 'pointer', fontSize: '16px', color: '#888', marginLeft: '8px' }}
                >
                  ✕
                </span>
              )}
            </span>
            {isMobile ? (
              <MobileSortDropdown
                options={sortOptions}
                value={selectedSort}
                onChange={e => setSelectedSort(e.target.value)}
              />
            ) : (
              <div className={styles.dropdown}>
                <span className={styles.dropdownText}>Sort</span>
                <select
                  className={styles.filterDropdown}
                  value={selectedSort}
                  onChange={e => setSelectedSort(e.target.value)}
                  style={{ marginLeft: 8, minWidth: 140 }}
                >
                  <option value="">Default</option>
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className={styles.mainContent}>
          {/* Mobile Filter Toggle Button */}
          <button 
            className={styles.mobileFilterToggle}
            onClick={openMobileSidebar}
            aria-label="Open filters"
          >
            🔍 Filter & Sort
          </button>

          {/* Mobile Sidebar Overlay */}
          <div 
            className={`${styles.sidebarMobileOverlay} ${isMobileSidebarOpen ? styles.open : ''}`}
            onClick={handleOverlayClick}
          />

          <div className={`${styles.sidebar} ${isMobileSidebarOpen ? styles.open : ''}`}>
            {/* Mobile Close Button */}
            <button 
              className={styles.sidebarCloseBtn}
              onClick={closeMobileSidebar}
              aria-label="Close filters"
              style={{ display: 'none' }}
            >
              ✕
            </button>
            
            <div className={styles.sidebarContent}>
              <div className={styles.sidebarInfo}>
                <h3 className={styles.sidebarTitle}>Refine Your Search</h3>
                <p className={styles.sidebarText}>
                  Use our filters to find the perfect piece that matches your
                  style and preferences.
                </p>
              </div>
              {/* Enhanced filter panel */}
              <div className={styles.enhancedFilterPanel}>
                <FilterDropdown
                  label="Category"
                  options={categories}
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                />
                <div className={styles.filterDivider} />
                <FilterDropdown
                  label="Variant"
                  options={variantTypes}
                  value={selectedVariant}
                  onChange={e => setSelectedVariant(e.target.value)}
                />
                <div className={styles.filterDivider} />
                <FilterDropdown
                  label="Plating"
                  options={platings}
                  value={selectedPlating}
                  onChange={e => setSelectedPlating(e.target.value)}
                />
                <div className={styles.filterDivider} />
                <FilterDropdown
                  label="Stones"
                  options={stones}
                  value={selectedStones}
                  onChange={e => setSelectedStones(e.target.value)}
                />
                <div className={styles.filterDivider} />
                {/* Amount section with horizontal line and min/max */}
                <div className={styles.amountSection}>
                  <div className={styles.amountHeader}>Amount</div>
                  <div className={styles.amountLineWrapper}>
                    <span className={styles.amountMin}>₹{priceRange[0].toLocaleString()}</span>
                    <div className={styles.amountLine}>
                      {/* Visual dots for min and max */}
                   
                      <div 
                        className={styles.priceDot}
                        style={{ 
                          left: `${((priceRange[1] - minPrice) / (maxPrice - minPrice)) * 100}%`,
                          transform: 'translateX(-50%)'
                        }}
                      ></div>
                      <input
                        type="range"
                        min={minPrice}
                        max={maxPrice}
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                        className={styles.priceSliderInput}
                        style={{ position: 'absolute', left: 0, top: 0, width: '100%', opacity: 0, cursor: 'pointer' }}
                      />
                      <input
                        type="range"
                        min={minPrice}
                        max={maxPrice}
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                        className={styles.priceSliderInput}
                        style={{ position: 'absolute', left: 0, top: 0, width: '100%', opacity: 0, cursor: 'pointer' }}
                      />
                    </div>
                    <span className={styles.amountMax}>₹{priceRange[1].toLocaleString()}</span>
                  </div>
                </div>
                <div className={styles.filterDivider} />
                <motion.button
                  className={styles.clearFiltersBtn}
                  whileHover={{ scale: 1.05, backgroundColor: '#fffbe9' }}
                  whileTap={{ scale: 0.97 }}
                  animate={shakeClear ? { x: [0, -8, 8, -8, 8, 0] } : {}}
                  transition={{ type: 'tween', duration: 0.5 }}
                  onClick={() => {
                    setSelectedVariant('All');
                    setSelectedCategory('All');
                    setSelectedPlating('All');
                    setSelectedStones('All');
                    setPriceRange([minPrice, maxPrice]);
                    setShakeClear(true);
                    setTimeout(() => setShakeClear(false), 500);
                    // Close mobile sidebar after clearing filters
                    if (window.innerWidth <= 768) {
                      setTimeout(() => closeMobileSidebar(), 600);
                    }
                  }}
                  tabIndex={0}
                >
                  Clear Filters
                </motion.button>
              </div>
              
              {/* Mobile Apply Button - Only show on mobile */}
              {isMobile && (
                <button 
                  className={styles.sidebarApplyBtn}
                  onClick={closeMobileSidebar}
                  aria-label="Apply filters"
                >
                  Apply Filters
                </button>
              )}
            </div>
          </div>

          <div className={styles.productGridContainer}>
            {selectedFilters.length > 0 && (
              <div className={styles.selectionSection}>
                <span className={styles.selectionLabel}>Selected Filters:</span>
                <div className={styles.selectionTags}>
                  {selectedFilters.map(filter => (
                    <div key={filter} className={styles.selectionTag}>
                      <span className={styles.tagText}>{filter}</span>
                      <div
                        className={styles.tagClose}
                        onClick={() => removeFilter(filter)}
                      >
                        <div className={styles.closeIcon}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {loading ? (
              <div className={styles.loadingSpinnerWrapper}>
                <div className={styles.loadingSpinner}></div>
              </div>
            ) : sortedFilteredProducts.length === 0 ? (
              <div className={styles.emptyStateWrapper}>
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
                  <img src="https://placehold.co/200x200?text=No+Results" alt="No results" style={{ marginBottom: 16 }} />
                  <h3 style={{ color: '#bfa76a', fontFamily: 'Jost, sans-serif' }}>No products found</h3>
                  <p style={{ color: '#616161', fontFamily: 'Open Sans, sans-serif' }}>Try adjusting your filters or check back later!</p>
                </motion.div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={productGridKey}
                  className={styles.productGrid}
                  variants={containerVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <AnimatePresence>
                    {sortedFilteredProducts.map((product) => (
                      <motion.div
                        key={product.id}
                        className={styles.productCard}
                        variants={cardVariants}
                        tabIndex={0}
                        onClick={() => {
                          // Close mobile sidebar if open
                          if (isMobileSidebarOpen) {
                            closeMobileSidebar();
                          }
                          navigate('/buys', { state: { product } });
                        }}
                        style={{ cursor: 'pointer' }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate('/buys', { state: { product } });
                          }
                        }}
                      >
                        <h3 className={styles.productTitle}>{product.title}</h3>
                        <ProductImageCarousel images={product.images} alt={product.title} />
                        <span className={styles.productPrice}>₹{Number(product.price).toLocaleString()}</span>
                        <div className={styles.productActions} onClick={(e) => e.stopPropagation()}>
                          <AddToCartButton
                            item={{
                              ...product,
                              image: product.image || (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : undefined)
                            }}
                            variant="primary"
                            size="medium"
                          />
                          <motion.button
                            className={`${styles.actionButton} ${styles.actionButtonBuyNow}`}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            animate={{ scale: [1, 1.12, 0.98, 1.05, 1] }}
                            transition={{ duration: 0.5, type: 'tween' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              // Close mobile sidebar if open
                              if (isMobileSidebarOpen) {
                                closeMobileSidebar();
                              }
                              addToCart({
                                ...product,
                                image: product.image || (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : undefined),
                                quantity: 1
                              });
                              navigate('/checkout');
                            }}
                            tabIndex={0}
                          >
                            <span className={`${styles.buttonText} ${styles.buttonTextBuyNow}`}>
                              Buy Now
                            </span>
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            )}

            <div className={styles.collectionInfo}>
              <h2 className={styles.infoTitle}>Why Choose Our Collection?</h2>
              <div className={styles.infoGrid}>
                <div className={styles.infoCard}>
                  <h3 className={styles.infoCardTitle}>Expert Craftsmanship</h3>
                  <p className={styles.infoCardText}>
                    Each piece is meticulously crafted by skilled artisans with
                    decades of experience.
                  </p>
                </div>
                <div className={styles.infoCard}>
                  <h3 className={styles.infoCardTitle}>Premium Materials</h3>
                  <p className={styles.infoCardText}>
                    We use only the finest materials, from 18k gold to ethically
                    sourced diamonds.
                  </p>
                </div>
                <div className={styles.infoCard}>
                  <h3 className={styles.infoCardTitle}>Lifetime Warranty</h3>
                  <p className={styles.infoCardText}>
                    All our jewelry comes with a lifetime warranty and
                    professional cleaning service.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Collections;