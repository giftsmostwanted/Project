import React, { useState, useEffect, useRef } from 'react';
import './Auction.css';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import { useAuction } from '../../context/AuctionContext';
import { useNavigate } from 'react-router-dom';

// Custom Mobile Dropdown Component
const MobileDropdown = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleSelect = (optionValue) => {
    onChange({ target: { value: optionValue } });
    setIsOpen(false);
  };
  
  const selectedOption = options.find(opt => opt.value === value) || options[0];
  
  return (
    <div className="auction-component-mobile-dropdown">
      <label className="auction-component-filter-dropdown-label">{label}</label>
      <div className="auction-component-mobile-dropdown-container">
        <button 
          className="auction-component-mobile-dropdown-button"
          onClick={() => setIsOpen(!isOpen)}
          type="button"
        >
          <span>{selectedOption?.label || 'Select'}</span>
          <svg 
            className={`auction-component-mobile-dropdown-arrow ${isOpen ? 'open' : ''}`}
            width="12" 
            height="8" 
            viewBox="0 0 12 8"
          >
            <path d="M1 1L6 6L11 1" stroke="#666" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        {isOpen && (
          <div className="auction-component-mobile-dropdown-options">
            {options.map((option) => (
              <button
                key={option.value}
                className={`auction-component-mobile-dropdown-option ${value === option.value ? 'selected' : ''}`}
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

const sortOptions = [
  { value: 'all', label: 'All' },
  { value: 'lowToHigh', label: 'Price: Low to High' },
  { value: 'highToLow', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'endingSoon', label: 'Ending Soon' },
];

const AuctionCard = ({ id, title, images, endTime, currentBid, description, category, className = "", style = {} }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();
  
  // Handle single image or multiple images
  const imageArray = Array.isArray(images) ? images : [images];
  const currentImage = imageArray[currentImageIndex] || 'https://placehold.co/400x400';
  const hasMultipleImages = imageArray.length > 1;
  
  const nextImage = () => {
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => (prev + 1) % imageArray.length);
    }
  };
  
  const prevImage = () => {
    if (hasMultipleImages) {
      setCurrentImageIndex((prev) => (prev === 0 ? imageArray.length - 1 : prev - 1));
    }
  };
  
  const selectImage = (index) => {
    if (index < imageArray.length) {
      setCurrentImageIndex(index);
    }
  };

  // Auto-rotation for multiple images (every 5 seconds)
  useEffect(() => {
    if (!hasMultipleImages) return;
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % imageArray.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [hasMultipleImages, imageArray.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!hasMultipleImages) return;
      
      if (e.key === 'ArrowLeft') {
        prevImage();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [hasMultipleImages]);

  return (
    <div className={`auction-component-auction-card ${className}`} style={style} data-property-1="Default">
      <div className="auction-component-image-container">
        <img className="auction-component-auction-image" src={currentImage} alt={title} />
        
        {/* Navigation arrows for multiple images */}
        {hasMultipleImages && (
          <>
            <button 
              className="auction-image-nav-btn auction-image-nav-prev"
              onClick={prevImage}
              aria-label="Previous image"
            />
            <button 
              className="auction-image-nav-btn auction-image-nav-next"
              onClick={nextImage}
              aria-label="Next image"
            />
            <div className="auction-image-counter">
              {currentImageIndex + 1} / {imageArray.length}
            </div>
          </>
        )}
        
        {/* Image indicators/dots */}
        {hasMultipleImages && (
          <div className="auction-image-indicators">
            {imageArray.map((_, index) => (
              <div 
                key={index}
                className={`auction-image-indicator ${currentImageIndex === index ? 'active' : ''}`}
                onClick={() => selectImage(index)}
              />
            ))}
          </div>
        )}
      </div>
      
      <div className="auction-component-auction-details">
        <div className="auction-component-auction-title">{title}</div>
        <p className="auction-component-auction-description">{description}</p>
        <div className="auction-component-auction-info">
          <div className="auction-component-auction-price">₹{currentBid.toLocaleString('en-IN')}</div>
          <div className="auction-component-auction-time">
            <i className="far fa-clock"></i>
            <span>{endTime}</span>
          </div>
        </div>
        <div className="auction-component-bid-button" onClick={() => navigate(`/auctions/${id}`)} style={{cursor: 'pointer'}}>
          <i className="fas fa-gavel"></i>
          <span>Book Now</span>
        </div>
      </div>
    </div>
  );
};

const FilterOption = ({ category, item }) => {
  return (
    <div className="auction-component-filter-option" data-property-1="Default">
      <div className="auction-component-filter-category">{category}</div>
      <div className="auction-component-filter-item">{item}</div>
    </div>
  );
};

// Enhanced Filter Dropdown Component (same as Collections page)
const FilterDropdown = ({ label, options, value, onChange }) => (
  <div className="auction-component-filter-dropdown-section">
    <div className="auction-component-filter-dropdown-label">{label}</div>
    <div className="auction-component-filter-dropdown-wrapper">
      <select
        className="auction-component-filter-dropdown-select"
        value={value}
        onChange={onChange}
        style={{ marginTop: 8 }}
      >
        {options[0] && options[0].value === 'all' ? null : <option value="All">All</option>}
        {options.map(opt => (
          typeof opt === 'string'
            ? <option key={opt} value={opt}>{opt}</option>
            : <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  </div>
);

const Auction = () => {
  const [activeTab, setActiveTab] = useState('Live Auction');
  const [cardsAnimate, setCardsAnimate] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [animatedElements, setAnimatedElements] = useState(new Set());
  
  // Refs for animation elements
  const auctionHeaderRef = useRef(null);
  const auctionNavRef = useRef(null);
  const sectionHeaderRef = useRef(null);
  const howItWorksRef = useRef(null);
  const featuresRef = useRef(null);
  const testimonialsRef = useRef(null);
  
  const { 
    auctionItems, 
    loading, 
    error,
    getLiveAuctions, 
    getScheduledAuctions, 
    getCompletedAuctions 
  } = useAuction();
  
  // Get auction items based on active tab
  const getAuctionItems = () => {
    switch (activeTab) {
      case 'Live Auction':
        return getLiveAuctions();
      case 'Upcoming Auction':
        return getScheduledAuctions();
      case 'Auction Results':
        return getCompletedAuctions();
      default:
        return getLiveAuctions();
    }
  };

  const baseAuctionItems = getAuctionItems();
  
  // Replace dynamic categories with a fixed list
  const categoryList = [
    'Bangle',
    'Bracelet',
    'Pendant',
    'Anklet',
    'Nose Pin',
    'Necklace',
    'Earings',
    'Rings',
  ];
  
  const categories = [
    { value: 'All', label: 'All' },
    ...categoryList.map(cat => ({ value: cat, label: cat }))
  ];
  const variantTypesList = Array.from(new Set(baseAuctionItems.map(item => item.variant_type || item.material).filter(Boolean)));
  
  const variantTypes = [
    { value: 'All', label: 'All' },
    ...variantTypesList.map(variant => ({ value: variant, label: variant }))
  ];
  
  // Filter states (same as Collections page)
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVariant, setSelectedVariant] = useState('All');
  
  // Add sort state
  const [selectedSort, setSelectedSort] = useState('all');
  
  // Filter auction items based on selected filters (same as Collections page)
  const filteredAuctionItems = baseAuctionItems.filter(item => {
    return (
      (selectedCategory === 'All' || item.category === selectedCategory) &&
      (selectedVariant === 'All' || (item.variant_type || item.material) === selectedVariant)
    );
  });
  
  // Sorting logic for filteredAuctionItems
  const sortedAuctionItems = (() => {
    if (selectedSort === 'lowToHigh') {
      return [...filteredAuctionItems].sort((a, b) => (a.current_price || a.currentBid || a.starting_price || a.basePrice || 0) - (b.current_price || b.currentBid || b.starting_price || b.basePrice || 0));
    } else if (selectedSort === 'highToLow') {
      return [...filteredAuctionItems].sort((a, b) => (b.current_price || b.currentBid || b.starting_price || b.basePrice || 0) - (a.current_price || a.currentBid || a.starting_price || a.basePrice || 0));
    } else if (selectedSort === 'newest') {
      return [...filteredAuctionItems].sort((a, b) => new Date(b.created_at || b.end_date || 0) - new Date(a.created_at || a.end_date || 0));
    } else if (selectedSort === 'endingSoon') {
      return [...filteredAuctionItems].sort((a, b) => new Date(a.end_date || 0) - new Date(b.end_date || 0));
    } else if (selectedSort === 'popular') {
      // If you have a popularity metric, use it; otherwise, leave as is
      return filteredAuctionItems;
    }
    return filteredAuctionItems;
  })();

  // Section header content based on active tab
  const sectionHeaders = {
    'Live Auction': {
      title: 'Live Auction',
      description: 'These auctions are happening right now. Place your bids before time runs out on these exquisite pieces.'
    },
    'Upcoming Auction': {
      title: 'Upcoming Auction',
      description: 'Preview our upcoming auctions and set reminders to participate. These exceptional pieces will be available for bidding soon.'
    },
    'Auction Results': {
      title: 'Auction Results',
      description: 'Browse the results of our recent auctions. See the final bids and winning prices of our most coveted jewelry pieces.'
    }
  };

  // Helper function to get all images from images array
  const getAllImages = (item) => {
    if (item.images && item.images.length > 0) {
      return item.images;
    }
    return [item.image || 'https://placehold.co/400x400'];
  };

  // Helper function to get the current bid amount
  const getCurrentBid = (item) => {
    return item.current_price || item.currentBid || item.starting_price || item.basePrice || 0;
  };

  // Helper function to get the title
  const getTitle = (item) => {
    return item.title || item.name || 'Untitled Auction';
  };

  // Helper function to calculate end time
  const calculateEndTime = (item) => {
    if (item.endTime) return item.endTime;
    if (item.end_date) {
      const endDate = new Date(item.end_date);
      const now = new Date();
      const diffTime = endDate - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= 0) return 'Ended';
      if (diffDays === 1) return '1 day left';
      return `${diffDays} days left`;
    }
    return 'End time not specified';
  };

  // Intersection Observer for animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const elementId = entry.target.dataset.animationId;
          if (elementId) {
            setAnimatedElements(prev => new Set([...prev, elementId]));
          }
        }
      });
    }, observerOptions);

    // Observe all animation elements
    const animationElements = [
      auctionHeaderRef.current,
      auctionNavRef.current,
      sectionHeaderRef.current,
      howItWorksRef.current,
      featuresRef.current,
      testimonialsRef.current
    ].filter(Boolean);

    animationElements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      animationElements.forEach((element) => {
        observer.unobserve(element);
      });
    };
  }, []);

  useEffect(() => {
    setCardsAnimate(true);
    const timeout = setTimeout(() => setCardsAnimate(false), 500);
    return () => clearTimeout(timeout);
  }, [activeTab, selectedSort, selectedCategory, selectedVariant]);

  // Close mobile filters when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileFiltersOpen && !event.target.closest('.auction-component-filters')) {
        setMobileFiltersOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mobileFiltersOpen]);

  if (loading) {
    return (
      <div className="auction-component-auction-container">
        <div className="navbar-wrapper">
          <Navbar />
        </div>
        <div className="auction-component-auction-content">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '400px',
            fontSize: '18px',
            color: '#666'
          }}>
            Loading auction data...
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="auction-component-auction-container">
       {/* Navbar */}
       <div className="navbar-wrapper">
        <Navbar />
      </div>
      <div className="auction-component-auction-content">
        <div 
          ref={auctionHeaderRef}
          data-animation-id="auction-header"
          className={`auction-component-auction-header ${animatedElements.has('auction-header') ? 'animate-in' : ''}`}
        >
          <h1 className="auction-component-main-title">Bid on Brilliance – Live Auctions Now</h1>
          <p className="auction-component-subtitle">Rare pieces. Trusted sellers. Transparent bidding.</p>
          
          <div className="auction-component-auction-intro">
            <p>Welcome to our exclusive auction platform where you can discover unique jewelry pieces 
            crafted by master artisans from around the world. Each piece tells a story of heritage, 
            craftsmanship, and artistic vision.</p>
          </div>
        </div>
        
       
        
        <div className="auction-component-live-auction-section" data-property-1="LIVE AUCTION">
          <div 
            ref={auctionNavRef}
            data-animation-id="auction-nav"
            className={`auction-component-auction-nav ${animatedElements.has('auction-nav') ? 'animate-in' : ''}`}
          >
            <div className="auction-component-nav-tabs">
              <div 
                className={`auction-component-tab ${activeTab === 'Live Auction' ? 'auction-component-active' : ''}`}
                onClick={() => setActiveTab('Live Auction')}
              >
                Live Auction
              </div>
              <div 
                className={`auction-component-tab ${activeTab === 'Upcoming Auction' ? 'auction-component-active' : ''}`}
                onClick={() => setActiveTab('Upcoming Auction')}
              >
                Upcoming Auction
              </div>
              <div 
                className={`auction-component-tab ${activeTab === 'Auction Results' ? 'auction-component-active' : ''}`}
                onClick={() => setActiveTab('Auction Results')}
              >
                Auction Results
              </div>
            </div>
            <div className="auction-component-filters">
              <FilterDropdown
                label="Sort"
                options={sortOptions.map(opt => ({ value: opt.value, label: opt.label }))}
                value={selectedSort}
                onChange={e => setSelectedSort(e.target.value)}
              />
              <div className="auction-component-filter-divider"></div>
              <FilterDropdown
                label="Category"
                options={categories}
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
              />
              <div className="auction-component-filter-divider"></div>
              <FilterDropdown
                label="Variant"
                options={variantTypes}
                value={selectedVariant}
                onChange={e => setSelectedVariant(e.target.value)}
              />
              
              {/* Hamburger menu for mobile */}
              <div className="auction-component-filters-hamburger-wrapper">
                <button 
                  className={`auction-component-filters-hamburger ${mobileFiltersOpen ? 'active' : ''}`}
                  onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                  aria-label="Toggle filters menu"
                >
                  <span></span>
                  <span></span>
                  <span></span>
                </button>
                <span className="auction-component-filters-hamburger-label">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                  </svg>
                  Filter
                </span>
              </div>
              
              {/* Mobile filters menu */}
              <div className={`auction-component-filters-mobile-menu ${mobileFiltersOpen ? 'active' : ''}`}>
                <MobileDropdown
                  label="Sort"
                  options={sortOptions.map(opt => ({ value: opt.value, label: opt.label }))}
                  value={selectedSort}
                  onChange={e => {
                    setSelectedSort(e.target.value);
                    setMobileFiltersOpen(false);
                  }}
                />
                <MobileDropdown
                  label="Category"
                  options={categories}
                  value={selectedCategory}
                  onChange={e => {
                    setSelectedCategory(e.target.value);
                    setMobileFiltersOpen(false);
                  }}
                />
                <MobileDropdown
                  label="Variant"
                  options={variantTypes}
                  value={selectedVariant}
                  onChange={e => {
                    setSelectedVariant(e.target.value);
                    setMobileFiltersOpen(false);
                  }}
                />
              </div>
            </div>
          </div>
          
          <div className="auction-component-auction-grid">
            <div 
              ref={sectionHeaderRef}
              data-animation-id="section-header"
              className={`auction-component-section-header ${animatedElements.has('section-header') ? 'animate-in' : ''}`}
            >
              <h2 className="auction-component-section-title">{sectionHeaders[activeTab].title}</h2>
              <p className="auction-component-section-description">
                {sectionHeaders[activeTab].description}
              </p>
            </div>
            
            {error && (
              <div style={{ 
                padding: '15px', 
                background: '#fed7d7', 
                color: '#c53030', 
                borderRadius: '8px', 
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                Error loading auctions: {error}
              </div>
            )}
            
            <div 
              className="auction-component-cards-container"
            >
              {sortedAuctionItems.length > 0 ? (
                sortedAuctionItems.map((item, index) => (
                  <AuctionCard
                    key={item.id || index}
                    id={item.id}
                    title={getTitle(item)}
                    images={getAllImages(item)}
                    endTime={calculateEndTime(item)}
                    currentBid={getCurrentBid(item)}
                    description={item.description}
                    category={item.category}
                    className={cardsAnimate ? "auction-card-animate" : ""}
                    style={cardsAnimate ? { animationDelay: `${index * 80}ms` } : {}}
                  />
                ))
              ) : (
                <div className="auction-component-no-items">
                  <p>No {activeTab.toLowerCase()} items available at the moment.</p>
                  <p>Check back soon for new auctions!</p>
                </div>
              )}
            </div>
          </div>
          
          <div 
            ref={howItWorksRef}
            data-animation-id="auction-how-it-works"
            className={`auction-component-auction-how-it-works ${animatedElements.has('auction-how-it-works') ? 'animate-in' : ''}`}
          >
            <h2>How Our Auctions Work</h2>
            <div className="auction-component-steps-container">
              <div className="auction-component-step">
                <div className="auction-component-step-number">1</div>
                <h3>Browse & Research</h3>
                <p>Explore our curated collection and read detailed information about each item.</p>
              </div>
              <div className="auction-component-step">
                <div className="auction-component-step-number">2</div>
                <h3>Register to Bid</h3>
                <p>Complete a simple verification process to start bidding on your favorite items.</p>
              </div>
              <div className="auction-component-step">
                <div className="auction-component-step-number">3</div>
                <h3>Place Your Bid</h3>
                <p>Set your maximum bid and our system will incrementally bid for you up to your limit.</p>
              </div>
              <div className="auction-component-step">
                <div className="auction-component-step-number">4</div>
                <h3>Win & Collect</h3>
                <p>If you win, you'll receive a notification and details on how to complete your purchase.</p>
              </div>
            </div>
          </div>
          <div 
            ref={featuresRef}
            data-animation-id="auction-features"
            className={`auction-component-auction-features ${animatedElements.has('auction-features') ? 'animate-in' : ''}`}
          >
          <div className="auction-component-feature">
            <div className="auction-component-feature-icon auction-component-secure"></div>
            <h3>Secure Bidding</h3>
            <p>Our platform ensures your bids are secure and private, with real-time updates.</p>
          </div>
          <div className="auction-component-feature">
            <div className="auction-component-feature-icon auction-component-verified"></div>
            <h3>Verified Authenticity</h3>
            <p>All pieces are verified by our expert gemologists and come with certificates.</p>
          </div>
          <div className="auction-component-feature">
            <div className="auction-component-feature-icon auction-component-delivery"></div>
            <h3>Global Delivery</h3>
            <p>We offer insured shipping to over 50 countries with tracking available.</p>
          </div>
        </div>
          
          <div 
            ref={testimonialsRef}
            data-animation-id="auction-testimonials"
            className={`auction-component-auction-testimonials ${animatedElements.has('auction-testimonials') ? 'animate-in' : ''}`}
          >
            <h2>What Our Collectors Say</h2>
            <div className="auction-component-testimonials-container">
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"I found a rare Edwardian ring that I've been searching for years. The verification process gave me complete confidence in my purchase."</div>
                <div className="auction-component-author">- Priya M., Delhi</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"The bidding process was exciting and transparent. I could see exactly where my bid stood and received notifications as the auction progressed."</div>
                <div className="auction-component-author">- Rahul S., Mumbai</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"As a first-time bidder, I was nervous, but the platform made it so easy. I won a beautiful Art Deco necklace and the delivery was flawless."</div>
                <div className="auction-component-author">- Anjali K., Bangalore</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"The quality of pieces here is exceptional. I've built my entire collection through this platform. The authentication certificates are a game-changer."</div>
                <div className="auction-component-author">- Vikram P., Chennai</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"Customer service is outstanding. When I had questions about a piece, they responded within minutes with detailed information and high-resolution images."</div>
                <div className="auction-component-author">- Meera R., Hyderabad</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"I love the variety of pieces available. From vintage to contemporary, there's something for every collector. The bidding interface is intuitive and secure."</div>
                <div className="auction-component-author">- Arjun L., Pune</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"The global delivery service is incredible. I received my purchase from Mumbai to New York in perfect condition with full insurance coverage."</div>
                <div className="auction-component-author">- Sarah J., New York</div>
              </div>
              <div className="auction-component-testimonial">
                <div className="auction-component-quote">"As a jewelry designer, I appreciate the craftsmanship details provided for each piece. This platform has become my go-to for sourcing unique materials."</div>
                <div className="auction-component-author">- Kavya D., Jaipur</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Auction;
