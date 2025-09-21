// UnifiedLandingPage.jsx - Combined LandingPage1 and LandingPage2
import React, { useEffect, useState, useRef } from 'react';
import './UnifiedLandingPage.css';
import './LandingPage1/LandingPage1.css';
import './LandingPage2/LandingPage2.css';

// Import from LandingPage1
import { auctionImageSrc } from './LandingPage1/ImageData';
import { imageData, getCurrentImageConfig } from './LandingPage1/ImageData';

// Import from LandingPage2
import logo1 from '../../images/LandingPage/logo1.png';
import logo2 from '../../images/LandingPage/logo2.png';

// Common imports
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import AddToCartButton from '../Cards/AddToCartButton';
import { useNavigate } from 'react-router-dom';
import { productAPI, bestSellingAPI, landingHeroSectionAPI, auctionAPI } from '../../services/api';
import { useAuction } from '../../context/AuctionContext';
import { useCart } from '../../context/CartContext';

// Optimized scroll animation hook for better performance
const useScrollAnimation = (threshold = 0.1) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef(null);
  const observerRef = useRef(null);

  useEffect(() => {
    // Use passive observer with rootMargin for better performance
    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          // Disconnect observer after first intersection to save resources
          if (observerRef.current && elementRef.current) {
            observerRef.current.unobserve(elementRef.current);
          }
        }
      },
      { 
        threshold,
        rootMargin: '50px' // Trigger animations earlier for smoother experience
      }
    );

    if (elementRef.current) {
      observerRef.current.observe(elementRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [threshold, isVisible]);

  return [elementRef, isVisible];
};

// Product Card Component
const ProductCard = ({ image, title, price, productData }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    if (productData) {
      addToCart(productData);
    }
  };

  const handleBuyNow = () => {
    if (productData) {
      addToCart(productData);
      navigate('/cart');
    }
  };

  return (
    <div className="product-cards">
      <img src={image} alt={title} className="product-image" />
      <div className="product-details">
        <div className="product-info">
          <h3 className="product-title">{title}</h3>
          <p className="product-price">{price}</p>
        </div>
      </div>
      <div className="product-actions">
        <AddToCartButton item={productData} />
        <button 
          className="buy-now-button"
          onClick={handleBuyNow}
        >
          <span className="product-cards-button-text">Buy Now</span>
        </button>
      </div>
    </div>
  );
};

// Upcoming Auction Card Component (from LandingPage2)
const UpcomingAuctionCard = ({ item }) => {
  const images = Array.isArray(item.images) && item.images.length > 0 ? item.images : [item.image || 'https://placehold.co/400x400'];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [auctionCardRef, isAuctionVisible] = useScrollAnimation(0.2);

  useEffect(() => {
    if (images.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentImageIndex(prev => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length, isHovered]);

  const goToPrev = (e) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };
  const goToNext = (e) => {
    e.stopPropagation();
    setCurrentImageIndex(prev => (prev + 1) % images.length);
  };
  const goToIndex = (idx) => {
    setCurrentImageIndex(idx);
  };

  return (
    <div
      className="auction-cards"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ position: 'relative' }}
      ref={auctionCardRef}
    >
      <h3 className="auction-card-title">{item.title || item.name}</h3>
      <div style={{ position: 'relative', width: '100%' }}>
        <img
          className="auction-card-image"
          src={images[currentImageIndex]}
          alt={item.title || item.name}
        />
        {images.length > 1 && (
          <>
            {/* Left Arrow */}
            <button
              style={{
                position: 'absolute',
                top: '50%',
                left: 10,
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                zIndex: 2,
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                outline: 'none',
              }}
              onClick={goToPrev}
              aria-label="Previous image"
            >
              {'<'}
            </button>
            {/* Right Arrow */}
            <button
              style={{
                position: 'absolute',
                top: '50%',
                right: 10,
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                zIndex: 2,
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                outline: 'none',
              }}
              onClick={goToNext}
              aria-label="Next image"
            >
              {'>'}
            </button>
            {/* Dots */}
            <div
              style={{
                position: 'absolute',
                bottom: 10,
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: 8,
                zIndex: 2
              }}
            >
              {images.map((_, idx) => (
                <span
                  key={idx}
                  onClick={() => goToIndex(idx)}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: idx === currentImageIndex ? '#D7BB89' : '#e0e0e0',
                    display: 'inline-block',
                    cursor: 'pointer',
                    border: idx === currentImageIndex ? '2px solid #bfa76a' : '1px solid #ccc',
                    transition: 'background 0.2s, border 0.2s'
                  }}
                  aria-label={`Go to image ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="auction-card-info">
        <div className="auction-date-info">
          <span className="auction-date-icon">🗓️</span>
          <span>
            Start: {item.start_date ? new Date(item.start_date).toLocaleDateString() : 'TBA'}
          </span>
          <br />
          <span>
            End: {item.end_date ? new Date(item.end_date).toLocaleDateString() : 'TBA'}
          </span>
        </div>
        <div className="auction-price-info">
          <span className="auction-price-label">Starting from</span>
          <span className="auction-price-amount">
            ₹{item.starting_price ? Number(item.starting_price).toLocaleString() : 'N/A'}
          </span>
        </div>
      </div>
      <button className="auction-book-btn">Book Now</button>
    </div>
  );
};

// Main Unified Landing Page Component
const UnifiedLandingPage = ({ onScrollDown }) => {
  const navigate = useNavigate();
  const { auctionItems, loading: auctionLoading, error: auctionError } = useAuction();
  
  // LandingPage1 states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hero, setHero] = useState({
    title1: '',
    title2: '',
    background_images: [],
    carousel_images: [],
  });
  const [auctionCycleImages, setAuctionCycleImages] = useState([]);
  const [auctionCycleAuctions, setAuctionCycleAuctions] = useState([]);
  const [auctionCycleActive, setAuctionCycleActive] = useState(false);
  const [auctionCycleIndex, setAuctionCycleIndex] = useState(0);
  const [auctionTimer, setAuctionTimer] = useState('');

  // LandingPage2 states
  const [categoryImages, setCategoryImages] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [categoryCycleIndex, setCategoryCycleIndex] = useState({});
  const [bestSellingProducts, setBestSellingProducts] = useState([]);
  const [bestSellingLoading, setBestSellingLoading] = useState(false);
  const [bestSellingError, setBestSellingError] = useState(null);
  const [topBidders, setTopBidders] = useState([]);
  const [topBiddersLoading, setTopBiddersLoading] = useState(false);
  const [topBiddersError, setTopBiddersError] = useState(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [isHeroLoading, setIsHeroLoading] = useState(true);
  
  // Debug: Log spinner state
  console.log('Spinner state - isHeroLoading:', isHeroLoading);
  const [heroImagesLoaded, setHeroImagesLoaded] = useState(0);
  const [totalHeroImages, setTotalHeroImages] = useState(0);
  const [subscribeImages, setSubscribeImages] = useState({});
  const [email, setEmail] = useState('');
  
  // Responsive image configuration
  const [currentImageConfig, setCurrentImageConfig] = useState(() => getCurrentImageConfig());
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);

  // Optimized animation refs with reduced threshold for better performance
  const [heroSectionRef, isHeroVisible] = useScrollAnimation(0.05);

  // Auto-cycling for category images
  useEffect(() => {
    const intervals = {};
    categoryImages.forEach(category => {
      const images = Array.isArray(category.images) && category.images.length > 0 ? category.images : [];
      if (images.length > 1) {
        intervals[category.category] = setInterval(() => {
          setCategoryCycleIndex(prev => ({
            ...prev,
            [category.category]: ((prev[category.category] || 0) + 1) % images.length
          }));
        }, 3500);
      }
    });
    return () => {
      Object.values(intervals).forEach(clearInterval);
    };
  }, [categoryImages]);
  const [categorySectionRef, isCategoryVisible] = useScrollAnimation(0.1);
  const [auctionsSectionRef, isAuctionVisible] = useScrollAnimation(0.1);
  const [bestSellingRef, isBestSellingVisible] = useScrollAnimation(0.1);
  const [certifiedSectionRef, isCertifiedVisible] = useScrollAnimation(0.1);
  const [topBiddersRef, isTopBiddersVisible] = useScrollAnimation(0.1);
  const [subscriptionRef, isSubscriptionVisible] = useScrollAnimation(0.1);
  
  // Animation state management
  const [animationDirection, setAnimationDirection] = useState(null); // 'forward' or 'reverse'
  const [hasAnimated, setHasAnimated] = useState(false); // Track if animation has occurred
  const [lastScrollY, setLastScrollY] = useState(0);
  const [galleryRef, isGalleryVisible] = useScrollAnimation(0.1);
  const [heroSection2Ref, isHero2Visible] = useScrollAnimation(0.1);

  // Scroll direction detection and animation trigger
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDirection = currentScrollY > lastScrollY ? 'down' : 'up';
      
      // Reset animation state when scrolling back to top or when hero2 is not visible
      if (!isHero2Visible && scrollDirection === 'up') {
        setAnimationDirection(null); // Reset to initial state
      }
      // Trigger animation only on down scroll (Frame 1 to Frame 2) and only once per page visit
      else if (isHero2Visible && scrollDirection === 'down' && animationDirection !== 'forward' && !hasAnimated) {
        setAnimationDirection('forward'); // Frame 1 to Frame 2
        setHasAnimated(true); // Mark as animated
        
        // Reset to original position after animation completes (1.5 seconds)
        setTimeout(() => {
          setAnimationDirection(null);
        }, 1500);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHero2Visible, isHeroVisible, lastScrollY, animationDirection, hasAnimated]);

  // Responsive image configuration update on resize
  useEffect(() => {
    const handleResize = () => {
      setCurrentImageConfig(getCurrentImageConfig());
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // LandingPage1 effects with image preloading
  useEffect(() => {
    async function fetchHero() {
      try {
        const data = await landingHeroSectionAPI.get();
        const heroData = {
          title1: data.title1 || '',
          title2: data.title2 || '',
          background_images: Array.isArray(data.background_images) ? data.background_images : [],
          carousel_images: Array.isArray(data.carousel_images) ? data.carousel_images : [],
        };
        
        // Preload critical images
        if (heroData.background_images[0]) {
          const bgImg = new Image();
          bgImg.src = heroData.background_images[0];
        }
        
        // Preload first 2 carousel images
        if (heroData.carousel_images && heroData.carousel_images.length > 0) {
          heroData.carousel_images.slice(0, 2).forEach(src => {
            const img = new Image();
            img.src = src;
          });
        }
        
        setHero(heroData);
      } catch (err) {
        setError('Failed to load hero section');
      }
    }
    fetchHero();
  }, []);

  // Fetch live auction images and timer info
  useEffect(() => {
    async function fetchLandingAuctions() {
      try {
        const auctions = await auctionAPI.getLandingLiveAuctions();
        const imgs = auctions.map(item => {
          if (Array.isArray(item.images)) {
            const firstValid = item.images.find(img => !!img && typeof img === 'string' && img.trim() !== '');
            return firstValid || null;
          }
          return null;
        }).filter(Boolean);
        setAuctionCycleImages(imgs);
        setAuctionCycleAuctions(auctions);
        setAuctionCycleActive(imgs.length > 0);
        setAuctionCycleIndex(0);
      } catch (err) {
        setAuctionCycleImages([]);
        setAuctionCycleAuctions([]);
        setAuctionCycleActive(false);
        setAuctionCycleIndex(0);
      }
    }
    fetchLandingAuctions();
    const interval = setInterval(fetchLandingAuctions, 30000);
    return () => clearInterval(interval);
  }, []);

  // Timer update logic
  function updateAuctionTimerForIndex(idx) {
    if (!auctionCycleAuctions[idx] || !auctionCycleAuctions[idx].end_date) {
      setAuctionTimer('No live auction');
      return;
    }
    const end = auctionCycleAuctions[idx].end_date;
    const endTime = new Date(end).getTime();
    const now = Date.now();
    let diff = endTime - now;
    if (diff <= 0) return setAuctionTimer('Auction ended');
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    diff -= days * 1000 * 60 * 60 * 24;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    diff -= hours * 1000 * 60 * 60;
    const minutes = Math.floor(diff / (1000 * 60));
    diff -= minutes * 1000 * 60;
    const seconds = Math.floor(diff / 1000);
    setAuctionTimer(
      `${days > 0 ? days + 'd ' : ''}${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`
    );
  }

  // Cycle images and update timer
  useEffect(() => {
    if (!auctionCycleActive || auctionCycleImages.length === 0) return;
    updateAuctionTimerForIndex(0);
    setAuctionCycleIndex(0);
    let idx = 0;
    const imageInterval = setInterval(() => {
      idx = (idx + 1) % auctionCycleImages.length;
      setAuctionCycleIndex(idx);
    }, 10000);
    return () => clearInterval(imageInterval);
  }, [auctionCycleActive, auctionCycleImages]);

  // Update timer every second
  useEffect(() => {
    if (!auctionCycleActive || auctionCycleImages.length === 0) return;
    updateAuctionTimerForIndex(auctionCycleIndex);
    const timerInterval = setInterval(() => {
      updateAuctionTimerForIndex(auctionCycleIndex);
    }, 1000);
    return () => clearInterval(timerInterval);
  }, [auctionCycleIndex, auctionCycleActive, auctionCycleImages]);

  // LandingPage2 effects
  useEffect(() => {
    async function fetchCategoryImages() {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL || 'https://d2kui3p4kyfiu4.cloudfront.net/api'}/category-images`);
        const data = await res.json();
        const categoryData = data.data || data;
        if (Array.isArray(categoryData)) {
          setCategoryImages(categoryData);
        } else {
          setCategoryImages([]);
        }
      } catch (err) {
        setCategoryImages([]);
      }
    }
    // Use requestIdleCallback for better scroll performance
    if (window.requestIdleCallback) {
      requestIdleCallback(fetchCategoryImages);
    } else {
      setTimeout(fetchCategoryImages, 50);
    }
  }, []);

  useEffect(() => {
    async function fetchBestSellingProducts() {
      try {
        const products = await bestSellingAPI.getAllBestSelling();
        setBestSellingProducts(Array.isArray(products) ? products : []);
      } catch (err) {
        setBestSellingError('Failed to load best selling products');
        setBestSellingProducts([]);
      }
    }
    // Load immediately for better performance
    fetchBestSellingProducts();
  }, []);

  useEffect(() => {
    const fetchTopBidders = async () => {
      setTopBiddersLoading(true);
      setTopBiddersError(null);
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://d2kui3p4kyfiu4.cloudfront.net/api'}/top-bidders`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setTopBidders(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching top bidders:', error);
        setTopBiddersError('Failed to load top bidders. Please try again later.');
        setTopBidders([]); // Ensure it's always an array even on error
      } finally {
        setTopBiddersLoading(false);
      }
    };

    // Load immediately for better performance
    fetchTopBidders();
  }, []);

  // Track hero images loading
  useEffect(() => {
    if (hero.background_images && hero.carousel_images) {
      const backgroundImages = hero.background_images.length;
      const carouselImages = hero.carousel_images.slice(0, 6).length; // Only first 6 visible images
      const total = backgroundImages + carouselImages;
      console.log('Setting total hero images:', total, 'Background:', backgroundImages, 'Carousel:', carouselImages);
      setTotalHeroImages(total);
    } else if (hero.background_images || hero.carousel_images) {
      // If only one type of images exists
      const backgroundImages = hero.background_images ? hero.background_images.length : 0;
      const carouselImages = hero.carousel_images ? hero.carousel_images.slice(0, 6).length : 0;
      const total = backgroundImages + carouselImages;
      console.log('Setting partial hero images:', total);
      setTotalHeroImages(total);
    } else {
      // No images found, hide spinner immediately
      console.log('No hero images found, hiding spinner');
      setIsHeroLoading(false);
    }
  }, [hero]);

  // Hide spinner when all hero images are loaded
  useEffect(() => {
    console.log('Hero loading check:', { heroImagesLoaded, totalHeroImages, isHeroLoading });
    if (totalHeroImages > 0 && heroImagesLoaded >= totalHeroImages) {
      console.log('All hero images loaded! Hiding spinner...');
      setTimeout(() => setIsHeroLoading(false), 300);
    }
  }, [heroImagesLoaded, totalHeroImages]);

  // Fallback: Hide spinner after 5 seconds maximum
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (isHeroLoading) {
        console.log('Fallback: Hiding spinner after 5 seconds');
        setIsHeroLoading(false);
      }
    }, 5000);

    return () => clearTimeout(fallbackTimer);
  }, [isHeroLoading]);

  useEffect(() => {
    if (topBidders.length > 0) {
      setTimeout(() => {
        const container = document.querySelector('.bidders-container-wrapper');
        if (container) {
          const maxScrollLeft = container.scrollWidth - container.clientWidth;
          setShowRightArrow(maxScrollLeft > 0);
        }
      }, 100); // Small delay to ensure DOM is updated
    }
  }, [topBidders]);

  useEffect(() => {
    async function fetchSubscribeImages() {
      try {
        const apiUrl = `${process.env.REACT_APP_API_URL || 'https://d2kui3p4kyfiu4.cloudfront.net/api'}/subscribe-section`;
        
        const res = await fetch(apiUrl);
        if (res.ok) {
          const data = await res.json();
          
          if (data && data.background_image) {
            setSubscribeImages({ background_image: data.background_image });
          }
        }
      } catch (err) {
        console.error('Subscribe section API error:', err);
      }
    }
    
    // Load immediately for better performance
    fetchSubscribeImages();
  }, []);

  useEffect(() => {
    async function fetchGalleryImages() {
      setGalleryLoading(true);
      try {
        const apiUrl = `${process.env.REACT_APP_API_URL || 'https://d2kui3p4kyfiu4.cloudfront.net/api'}/gallery-images`;
        
        const res = await fetch(apiUrl);
        const data = await res.json();
        
        if (Array.isArray(data)) {
          const validImages = data.filter(img => 
            typeof img === 'string' && 
            (img.startsWith('http') || img.startsWith('https') || img.startsWith('data:image/'))
          );
          setGalleryImages(validImages);
        } else {
          setGalleryImages([]);
        }
      } catch (err) {
        console.error('Error fetching gallery images:', err);
        setGalleryImages([]);
      } finally {
        setGalleryLoading(false);
      }
    }
    // Remove artificial delays - load immediately
    fetchGalleryImages();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Subscription email:', email);
    setEmail('');
  };

  // Image preloading function
  const preloadImage = (src) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  };

  // Handle hero image loading with progress tracking
  const handleImageLoad = () => {
    setHeroImagesLoaded(prev => {
      const newCount = prev + 1;
      console.log('Image loaded! Progress:', newCount);
      return newCount;
    });
  };

  const handleImageError = () => {
    setHeroImagesLoaded(prev => {
      const newCount = prev + 1;
      console.log('Image error! Progress:', newCount);
      return newCount;
    });
  };

  // Remove blocking loading state - show content immediately
  if (error) return <div className="unified-landing-page"><div style={{color:'red'}}>{error}</div></div>;

  return (
    <div className="unified-landing-page">
      {/* Loading Spinner Overlay - Only for Hero Images */}
      {isHeroLoading && (
        <div className="loading-overlay">
          <span className="loader"></span>
        </div>
      )}

      {/* SECTION 1: Hero Section from LandingPage1 - Auction Focus */}
      <div className="landing-container-1" ref={heroSectionRef}>
        <div className="bg-image" style={{ 
          backgroundImage: hero.background_images[0] ? `url(${hero.background_images[0]})` : undefined,
          opacity: hero.background_images[0] ? 1 : 0,
          transition: 'opacity 0.3s ease'
        }}>
          {/* Hidden image to track background image loading */}
          {hero.background_images[0] && (
            <img 
              src={hero.background_images[0]} 
              alt="" 
              style={{ display: 'none' }}
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          )}
        </div>

        <div className={`image-container ${animationDirection === 'forward' ? 'animate-forward' : animationDirection === 'reverse' ? 'animate-reverse' : ''}`} style={{
          opacity: hero.carousel_images && hero.carousel_images.length > 0 ? 1 : 0,
          transition: 'opacity 0.5s ease'
        }}>
          <div className={`hero-images-wrapper ${animationDirection === 'forward' ? 'animate-forward' : animationDirection === 'reverse' ? 'animate-reverse' : ''}`}>
            {hero.carousel_images && hero.carousel_images.length > 0 && hero.carousel_images.slice(0, 6).map((img, idx) => {
              const layout = currentImageConfig.images[idx % currentImageConfig.images.length];
              return (
                <img
                  key={`hero-${idx}`}
                  src={img}
                  alt={`Hero ${idx + 1}`}
                  className={`gallery-image image-${idx + 1}`}
                  loading={idx < 3 ? "eager" : "lazy"}
                  decoding="async"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  style={{
                    ...layout,
                    objectFit: 'cover',
                    transform: 'translateZ(0)'
                  }}
                />
              );
            })}
          </div>
        </div>


        <div className="gold-blur"></div>
        <div className="black-blur"></div>

        <div className="left-section">
          <div className="headline-container">
            <div className="headline">
              <h1>{hero.title1 || '"Where Every Bid Tells a Story of Elegance"'}</h1>
              <p>{hero.title2 || 'Discover timeless treasures. Bid with confidence. Own luxury.'}</p>
            </div>
          </div>

          <div className="auction-box">
            <div className="auction-info">
              <span>Current Auction Ends in</span>
              <div className="auction-timer">{auctionTimer}</div>
            </div>
            <img
              src={auctionCycleActive && auctionCycleImages.length > 0 ? auctionCycleImages[auctionCycleIndex] : auctionImageSrc}
              alt="auction"
              className="auction-img"
            />
          </div>

          <div className="action-buttons">
            <div className="buttons-container">
              <div className="shop-btn-container" onClick={() => navigate('/collections')} style={{cursor:'pointer'}}>
                <div className="text-container">
                  <span>Shop Collection</span>
                  <div className="icons">→</div>
                </div>
              </div>
              <span>OR</span>
              <div className="ticket-btn-container" onClick={() => {
                if (auctionCycleActive && auctionCycleAuctions.length > 0) {
                  const currentAuction = auctionCycleAuctions[auctionCycleIndex];
                  if (currentAuction && currentAuction.id) {
                    navigate(`/auctions/${currentAuction.id}`);
                  }
                }
              }} style={{ cursor: 'pointer' }}>
                <div className="gradient"></div>
                <div className="content">
                  <div className="text">Auction Ticket</div>
                  <div className="icons">→</div>
                </div>
              </div>
            </div>
            <p className="bottom-text">Shop our Collection at Fix rate or Book Auction Ticket.</p>
          </div>
        </div>
      </div>

      {/* SECTION 2: Hero Section from LandingPage2 - Luxury Collection */}
      <div className="hero-container" ref={heroSection2Ref}>
        <div className={`hero-content-wrapper ${isHero2Visible ? 'animate-hero' : ''}`}>
          <div className="hero-left">
            <div className={`hero-image-container ${animationDirection === 'forward' ? 'animate-forward' : animationDirection === 'reverse' ? 'animate-reverse' : ''}`} style={{
              opacity: hero.carousel_images && hero.carousel_images.length > 0 ? 1 : 0,
              transition: 'opacity 0.5s ease'
            }}>
              <div className={`hero-images-wrapper ${animationDirection === 'forward' ? 'animate-forward' : animationDirection === 'reverse' ? 'animate-reverse' : ''}`}>
                {hero.carousel_images && hero.carousel_images.length > 0 && hero.carousel_images.slice(0, 6).map((img, idx) => {
                  const layout = currentImageConfig.images[idx % currentImageConfig.images.length];
                  return (
                    <img
                      key={idx}
                      src={img}
                      loading={idx < 2 ? "eager" : "lazy"}
                      style={{
                        width: layout.width,
                        height: layout.height,
                        left: layout.left,
                        top: layout.top + Math.floor(idx / currentImageConfig.images.length) * 900,
                        position: 'absolute',
                        background: '#D9D9D9',
                        objectFit: 'cover',
                        borderRadius: 8,
                        willChange: 'auto',
                        transform: 'translateZ(0)',
                        opacity: img ? 1 : 0,
                        transition: 'opacity 0.3s ease'
                      }}
                      alt={`carousel-${idx}`}
                      onLoad={handleImageLoad}
                      onError={handleImageError}
                    />
                  );
                })}
              </div>
            </div>
          </div>
          
          <div className="hero-right">
            <div className="hero-content">
              <div className="hero-text">
                <span className="hero-eyebrow">Luxury Collection</span>
                <h1 style={{ whiteSpace: 'nowrap' }}>✨ Discover Our Treasures</h1>
                <p>"Every piece, a masterpiece. Every collection, a legacy."</p>
                <div className="hero-description">
                  <p>Explore our exquisite collection of handcrafted jewelry, each piece telling its own unique story. From timeless classics to contemporary designs, find the perfect expression of your style.</p>
                </div>
                <button className="shop-btn" onClick={() => navigate('/collections')}>Shop Collection →</button>
              </div>
            </div>
            
            {/* Bottom Row: Hero Data */}
            <div className="hero-data">
              <div className="hero-data-title">Our Legacy of Excellence</div>
              <div className="hero-data-container">
                <div className="hero-data-item">
                  <span className="hero-data-number">500+</span>
                  <span className="hero-data-label">Premium Products</span>
                  <p className="hero-data-desc">Handcrafted with precision and care</p>
                </div>
                <div className="hero-data-item">
                  <span className="hero-data-number">150+</span>
                  <span className="hero-data-label">Happy Customers</span>
                  <p className="hero-data-desc">Across the globe trust our craftsmanship</p>
                </div>
                <div className="hero-data-item">
                  <span className="hero-data-number">10+</span>
                  <span className="hero-data-label">Years Experience</span>
                  <p className="hero-data-desc">Creating timeless pieces of art</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row: Category Ribbons */}
        <div className="ribbons-container">
          <div className="category-ribbon ribbon-top">
            <div className="ribbon-content">
              {['Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet', 
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet'].map((category, index) => (
                  <div 
                    key={`top-${category}-${index}`} 
                    className="ribbon-item"
                  >
                    {category}
                  </div>
                ))}
            </div>
          </div>

          <div className="category-ribbon ribbon-bottom">
            <div className="ribbon-content">
              {['Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet', 
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet',
                'Necklace', 'Pendants', 'Rings', 'Anklets', 'Bracelet'].map((category, index) => (
                  <div 
                    key={`bottom-${category}-${index}`}
                    className="ribbon-item"
                  >
                    {category}
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Category Showcase from LandingPage2 */}
      <div className={`category-showcase-section ${isCategoryVisible ? 'animate-section' : ''}`} ref={categorySectionRef}>
        {/* Decorative floating elements */}
        <div className="floating-element-1"></div>
        <div className="floating-element-2"></div>
        <div className="floating-element-3"></div>
        
        <div className="category-showcase-inner">
          <div className="category-showcase-header">
            <div className={`category-showcase-title ${isCategoryVisible ? 'animate-title' : ''}`}>Choose what your heart Desires</div>
            <div className={`category-showcase-desc ${isCategoryVisible ? 'animate-text' : ''}`}>Select from our wide range of products categories... </div>
          </div>
          <div className={`category-showcase-cards-row manual-scroll ${isCategoryVisible ? 'animate-cards' : ''}`}>
            <div className="cards-loop">
              {categoryLoading ? (
                <div style={{ fontSize: '1.2rem', padding: '2rem' }}>Loading categories...</div>
              ) : categoryImages.length === 0 ? (
                <div style={{ fontSize: '1.2rem', padding: '2rem' }}>No categories found.</div>
              ) : (
                <>
                  {categoryImages.map((category, idx) => {
                    const images = Array.isArray(category.images) && category.images.length > 0 ? category.images : ['https://placehold.co/400x400'];
                    const imgIdx = categoryCycleIndex[category.category] || 0;
                    const showImg = images[imgIdx] || 'https://placehold.co/400x400';
                    return (
                      <div className="category-cards" key={category.category + '-' + idx} onClick={() => navigate('/collections', { state: { selectedCategory: category.category } })} style={{ cursor: 'pointer', position: 'relative' }}>
                        <img className="category-card-imgs" src={showImg} alt={category.category} />
                        <div className="category-card-label-wrapper">
                          <div className="category-card-label">{category.category} <span></span></div>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="landing-page-2-section-divider"></div>

      {/* SECTION 4: Upcoming Auctions */}
      <div className={`upcoming-auctions-section ${isAuctionVisible ? 'animate-section' : ''}`} ref={auctionsSectionRef}>
        <h2 className={`lp2-section-title ${isAuctionVisible ? 'animate-title' : ''}`}>Upcoming Auctions</h2>
        <div className={`auction-cards-wrapper ${isAuctionVisible ? 'animate-in' : ''}`}>
          {auctionLoading ? (
            <div style={{ fontSize: '1.2rem', padding: '2rem' }}>Loading auctions...</div>
          ) : auctionError ? (
            <div style={{ color: 'red', fontSize: '1.1rem', padding: '2rem' }}>{auctionError}</div>
          ) : auctionItems.filter(item => item.status === 'scheduled').length === 0 ? (
            <div style={{ fontSize: '1.2rem', padding: '2rem' }}>No upcoming auctions found.</div>
          ) : (
            auctionItems.filter(item => item.status === 'scheduled').map((item, index) => (
              <UpcomingAuctionCard key={item.id || index} item={item} />
            ))
          )}
        </div>
      </div>

      <div className="landing-page-2-section-divider"></div>

      {/* SECTION 4: Best Selling */}
      <div className={`best-selling-section ${isBestSellingVisible ? 'animate-section' : ''}`}>
        <h2 className={`lp2-section-titles ${isBestSellingVisible ? 'animate-title' : ''}`}>Best Selling</h2>
        <div className="best-selling-products-container" ref={bestSellingRef}>
          <div className={`best-selling-products ${isBestSellingVisible ? 'animate-products' : ''}`}> 
            {bestSellingLoading ? (
              <div style={{ fontSize: '1.2rem', padding: '2rem' }}>Loading best selling products...</div>
            ) : bestSellingError ? (
              <div style={{ color: 'red', fontSize: '1.1rem', padding: '2rem' }}>{bestSellingError}</div>
            ) : bestSellingProducts.length === 0 ? (
              <div style={{ fontSize: '1.2rem', padding: '2rem' }}>No best selling products found.</div>
            ) : (
              bestSellingProducts.map((product, idx) => (
                <div className="best-selling-product-cards" key={product.id || idx}>
                  <ProductCard
                    image={Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : 'https://placehold.co/300x300?text=No+Image'}
                    title={product.title}
                    price={`₹${product.price?.toLocaleString()}`}
                    productData={product}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="landing-page-2-section-divider"></div>

      {/* SECTION 5: Certified Jewelry */}
      <div className={`certified-jewelry-section ${isCertifiedVisible ? 'animate-section' : ''}`} ref={certifiedSectionRef}>
        <div className="certified-container">
          <div className="certified-content">
            <h2 className={`certified-title ${isCertifiedVisible ? 'animate-title' : ''}`}>Certified & trustworthy Jewelry</h2>
            <div className={`certification-logos ${isCertifiedVisible ? 'animate-logos' : ''}`}>
              <img className="cert-logo" src={logo1} alt="GIA Certification" />
              <img className="cert-logo" src={logo2} alt="IGI Certification" />
            </div>
          </div>
          <div className="certified-footer">
            <div className={`certified-tagline ${isCertifiedVisible ? 'animate-text' : ''}`}>100% Verified • Zero Compromise on Quality</div>
            <div className={`certified-description ${isCertifiedVisible ? 'animate-text' : ''}`}>Every item listed on our platform is authenticated by world-renowned certification authorities like GIA, IGI, and BIS. Bid and shop with complete confidence.</div>
          </div>
        </div>
      </div>

      <div className="landing-page-2-section-divider"></div>

      {/* SECTION 6: Gallery */}
      <div className="gallery-section" ref={galleryRef}>
        <div className={`gallery-overlap ${isGalleryVisible ? 'animate-gallery' : ''}`}>
          <div className="gallery-carousel-wrapper">
            <div className="gallery-images-container">
              {galleryLoading ? (
                <div style={{ fontSize: '1.2rem', padding: '2rem' }}>Loading gallery images...</div>
              ) : galleryImages.length === 0 ? (
                <div style={{ fontSize: '1.2rem', padding: '2rem' }}>No gallery images found.</div>
              ) : (
                galleryImages.map((img, index) => (
                  <img
                    key={index}
                    className="gallery-image"
                    src={img}
                    alt={`Gallery image ${index + 1}`}
                  />
                ))
              )}
            </div>
          </div>
          <div className="gallery-overlay" />
          <div className="gallery-decorative-ellipse-top" />
          <div className="gallery-decorative-ellipse-bottom" />

          <div className="gallery-content-wrapper">
            <h2 className={`gallery-title ${isGalleryVisible ? 'animate-title' : ''}`}>We Believe in Perfection</h2>
            <div className={`gallery-text-container ${isGalleryVisible ? 'animate-text' : ''}`}>
              <p className="gallery-description">
                Explore our gallery featuring hundreds of stunning pieces — from
                timeless classics to bold modern designs. Discover the styles that
                speak to you and find the one that complements you best.
              </p>
              <button className="gallery-button">
                View Gallery
                <span className="gallery-button-icon">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 7: Top Bidders */}
      <div className={`section bidders-section ${isTopBiddersVisible ? 'animate-section' : ''}`} ref={topBiddersRef}>
        <div className="section-contents">
          <h2 className={`lp2-section-title ${isTopBiddersVisible ? 'animate-title' : ''}`}>Top Bidders of the week</h2>
          <p className={`section-description ${isTopBiddersVisible ? 'animate-text' : ''}`}>
            Meet our most active collectors and see who's leading the bids this week. Join the excitement and claim your spot!
          </p>
          <div 
            className={`bidders-container-wrapper ${isTopBiddersVisible ? 'animate-bidders' : ''}`}
            onScroll={(e) => {
              const container = e.target;
              const scrollLeft = container.scrollLeft;
              const maxScrollLeft = container.scrollWidth - container.clientWidth;
              
              // Show left arrow if scrolled right
              setShowLeftArrow(scrollLeft > 0);
              
              // Show right arrow if not at the end
              setShowRightArrow(scrollLeft < maxScrollLeft);
            }}
          >
            {showLeftArrow && (
              <button 
                className="bidders-nav-arrow bidders-nav-left"
                onClick={() => {
                  const container = document.querySelector('.bidders-container-wrapper');
                  container.scrollBy({ left: -300, behavior: 'smooth' });
                }}
              >
                ←
              </button>
            )}
            {showRightArrow && (
              <button 
                className="bidders-nav-arrow bidders-nav-right"
                onClick={() => {
                  const container = document.querySelector('.bidders-container-wrapper');
                  container.scrollBy({ left: 300, behavior: 'smooth' });
                }}
              >
                →
              </button>
            )}
            {topBiddersLoading ? (
              <div style={{ fontSize: '1.2rem', padding: '2rem', textAlign: 'center' }}>Loading top bidders...</div>
            ) : topBiddersError ? (
              <div style={{ color: 'red', fontSize: '1.1rem', padding: '2rem', textAlign: 'center' }}>{topBiddersError}</div>
            ) : topBidders.length === 0 ? (
              <div style={{ fontSize: '1.2rem', padding: '2rem', textAlign: 'center' }}>No top bidders found.</div>
            ) : (
              <div className="bidders-row">
                {topBidders.map((bidder, index) => (
                  <div 
                    key={bidder.id} 
                    className="bidder-items" 
                    style={{
                      left: `${index === 0 ? 0 : (205 * index)}px`,
                      top: '-2px',
                      position: 'absolute',
                      transition: 'transform 0.3s ease'
                    }}
                  >
                    <div className="bidder-photo">
                      <img src={bidder.image} alt={bidder.name} />
                    </div>
                    <div className="bidder-info">
                      <h3>{bidder.name}</h3>
                      <div>
                        <p className="bid-amount">Won bid by ₹{bidder.bid}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="landing-page-2-section-divider"></div>

      {/* SECTION 8: Subscription */}
      <div className={`subscription-section ${isSubscriptionVisible ? 'animate-section' : ''}`} ref={subscriptionRef} style={{ backgroundImage: subscribeImages.background_image ? `url(${subscribeImages.background_image})` : undefined }}>
        <div className="full-width-section">
          <div className="subscription-container">
            <img 
              className={`rectangle ${isSubscriptionVisible ? 'animate-image' : ''}`} 
              alt="Rectangle" 
              src={subscribeImages.rectangle_image || 'https://placehold.co/400x550?text=No+Image'} 
              onLoad={(e) => {
                console.log('Rectangle image loaded successfully');
                e.target.style.opacity = '1';
              }}
              onError={(e) => {
                console.error('Rectangle image failed to load:', e.target.src);
                e.target.src = 'https://placehold.co/400x550?text=Image+Error';
              }}
              style={{
                opacity: subscribeImages.rectangle_image ? '0' : '1',
                transition: 'opacity 0.3s ease'
              }}
            />
            <div className="subscription-content">
              <div className={`text-wrapper ${isSubscriptionVisible ? 'animate-title' : ''}`}>SUBSCRIBE US!</div>
              <p className={`to-stay-update-on ${isSubscriptionVisible ? 'animate-text' : ''}`}>
                To stay update on our latest products, news and trends.
                <br />
                Don't worry, we won't spam you!
              </p>
              <form className={`subscription-form ${isSubscriptionVisible ? 'animate-form' : ''}`} onSubmit={handleSubmit}>
                <input 
                  type="email" 
                  className="email-input" 
                  placeholder="enter your email here"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="subscribe-button">
                  SUBSCRIBE
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="landing-page-2-section-divider"></div>
      
      <Footer />
    </div>
  );
};

export default UnifiedLandingPage;
