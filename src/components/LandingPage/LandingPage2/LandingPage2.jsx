// LandingPage2.jsx
import React, { useState, useEffect, useRef } from 'react';
import '../../../styles/global/index.css';
import './LandingPage2.css';
import image1 from '../../../images/LandingPage/image1.png';
import image2 from '../../../images/LandingPage/image2.png';
import image3 from '../../../images/LandingPage/image3.png';
import image4 from '../../../images/LandingPage/image4.png';
import image5 from '../../../images/LandingPage/image5.png';
import image6 from '../../../images/LandingPage/image6.png';
import image7 from '../../../images/LandingPage/image7.png';
import logo1 from '../../../images/LandingPage/logo1.png';
import logo2 from '../../../images/LandingPage/logo2.png';
import PropTypes from "prop-types";
import Footer from '../../Footer/Footer';
import Navbar from '../../Navbar/Navbar';
import AddToCartButton from '../../Cards/AddToCartButton';
import { useNavigate } from 'react-router-dom';
import { productAPI, bestSellingAPI } from '../../../services/api';
import { useAuction } from '../../../context/AuctionContext';
import { useCart } from '../../../context/CartContext';
import { landingHeroSectionAPI } from '../../../services/api';
import { imageData } from '../LandingPage1/ImageData';

// Custom hook for scroll animations
const useScrollAnimation = (threshold = 0.1) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [threshold]);

  return [elementRef, isVisible];
};

const Gallery = () => {
  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [galleryRef, isGalleryVisible] = useScrollAnimation(0.2);

  useEffect(() => {
    async function fetchGalleryImages() {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/gallery`);
        const data = await res.json();
        const galleryData = data.data || data;
        if (Array.isArray(galleryData)) {
          setGalleryImages(galleryData);
        } else {
          setGalleryImages([]);
        }
      } catch (err) {
        setGalleryImages([]);
      }
      setLoading(false);
    }
    fetchGalleryImages();
  }, []);

  return (
    <div className="gallery-section" ref={galleryRef}>
      <div className={`gallery-overlap ${isGalleryVisible ? 'animate-gallery' : ''}`}>
        <div className="gallery-carousel-wrapper">
          <div className="gallery-images-container">
            {loading ? (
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
  );
};

const Property = ({
    text = "Dev Gupta",
    text1 = "Master vase made in Turkey",
    image,
    bidAmount,
    index
}) => {
    return (
        <div 
            style={{
                width: 255, 
                left: index === 0 ? 0 : 205 + (index - 1) * 205, 
                top: -2, 
                position: 'absolute', 
                flexDirection: 'column', 
                justifyContent: index === 0 ? 'center' : 'flex-start', 
                alignItems: index === 0 ? 'center' : 'flex-start', 
                gap: 15, 
                display: 'inline-flex'
            }}
        >
            <img 
                style={{
                    width: 255, 
                    height: 255, 
                    position: 'relative', 
                    borderRadius: 230, 
                    border: '6px black solid'
                }} 
                src={image} 
                alt={text} 
            />
            <div 
                style={{
                    width: index === 0 ? 255 : 'auto', 
                    alignSelf: 'stretch', 
                    flexDirection: 'column', 
                    justifyContent: index === 0 ? 'center' : 'flex-start', 
                    alignItems: index === 0 ? 'center' : 'flex-start', 
                    gap: 8, 
                    display: 'flex'
                }}
            >
                <div 
                    style={{
                        alignSelf: 'stretch', 
                        textAlign: 'center', 
                        color: 'white', 
                        fontSize: 24, 
                        fontFamily: 'Bricolage Grotesque', 
                        fontWeight: '400', 
                        lineHeight: '33.60px', 
                        wordWrap: 'break-word'
                    }}
                >
                    {text}
                </div>
                <div 
                    style={{
                        alignSelf: 'stretch', 
                        flexDirection: 'column', 
                        justifyContent: 'center', 
                        alignItems: 'center', 
                        gap: 5, 
                        display: 'flex'
                    }}
                >
                    <div 
                        style={{
                            width: 193, 
                            textAlign: 'center', 
                            color: 'white', 
                            fontSize: 16, 
                            fontFamily: 'Jost', 
                            fontWeight: '600', 
                            lineHeight: '22.40px', 
                            wordWrap: 'break-word'
                        }}
                    >
                        Won bid by ₹{bidAmount}
                    </div>
                    <div 
                        style={{
                            width: 193, 
                            textAlign: 'center', 
                            color: 'white', 
                            fontSize: 12, 
                            fontFamily: 'Open Sans', 
                            fontWeight: '400', 
                            lineHeight: '16.80px', 
                            wordWrap: 'break-word'
                        }}
                    >
                        {text1}
                    </div>
                </div>
            </div>
        </div>
    );
};

Property.propTypes = {
    text: PropTypes.string,
    text1: PropTypes.string,
    image: PropTypes.string.isRequired,
    bidAmount: PropTypes.string.isRequired
};

// Product Card Component
const ProductCard = ({ image, title, price, productData }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const images = Array.isArray(productData.images) && productData.images.length > 0 ? productData.images : [image];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const hasMultipleImages = images.length > 1;

  // Auto-rotation for multiple images (every 5 seconds, pause on hover)
  useEffect(() => {
    if (!hasMultipleImages || isHovered) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [hasMultipleImages, images.length, isHovered]);

  // Manual dot navigation
  const selectImage = (index) => setCurrentImageIndex(index);
  const goToPrev = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };
  const goToNext = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  // Card click handler
  const handleCardClick = (e) => {
    // Prevent navigation if clicking on AddToCartButton or Buy Now button
    if (
      e.target.closest('.add-to-cart-button') ||
      e.target.closest('.buy-now-button')
    ) {
      return;
    }
    navigate('/buys', { state: { product: productData } });
  };

  return (
    <div
      className="product-cards"
      style={{ position: 'relative', cursor: 'pointer' }}
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ position: 'relative', width: '100%' }}>
        <img className="product-image" src={images[currentImageIndex]} alt={title} />
        {hasMultipleImages && (
          <>
            {/* Left Arrow */}
            <button
              style={{
                position: 'absolute',
                top: '50%',
                left: 10,
                transform: 'translateY(-50%)',
                background: 'rgba(0,0,0,0.5)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                zIndex: 2,
                fontSize: 18,
                color: '#fff',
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
                background: 'rgba(0,0,0,0.5)',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                zIndex: 2,
                fontSize: 18,
                color: '#fff',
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
            <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, zIndex: 10 }}>
              {images.map((_, idx) => (
                <span
                  key={idx}
                  onClick={(e) => { e.stopPropagation(); selectImage(idx); }}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: idx === currentImageIndex ? '#D7BB89' : '#e0e0e0',
                    border: idx === currentImageIndex ? '2px solid #bfa76a' : '1px solid #ccc',
                    display: 'inline-block',
                    transition: 'background 0.2s, border 0.2s',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="product-details">
        <div className="product-info">
          <div className="product-title">{title}</div>
          <div className="product-price">{price}</div>
        </div>
        <div className="product-actions">
          <AddToCartButton 
            item={{
              ...productData,
              image: productData.image || (Array.isArray(productData.images) && productData.images.length > 0 ? productData.images[0] : undefined)
            }}
            variant="primary"
            size="medium"
            className="add-to-cart-button"
          />
          <button
            className="actionButton actionButtonBuyNow"
            onClick={(e) => {
              e.stopPropagation();
              addToCart({
                ...productData,
                image: productData.image || (Array.isArray(productData.images) && productData.images.length > 0 ? productData.images[0] : undefined),
                quantity: 1
              });
              navigate('/checkout');
            }}
          >
            <span className="buttonText buttonTextBuyNow">Buy Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const HeroSection = () => {
  const navigate = useNavigate();
  const [carouselImages, setCarouselImages] = useState([]);
  const [heroSectionRef, isHeroVisible] = useScrollAnimation(0.2);
  useEffect(() => {
    async function fetchImages() {
      try {
        const data = await landingHeroSectionAPI.get();
        setCarouselImages(Array.isArray(data.carousel_images) ? data.carousel_images.slice(0, 6) : []);
      } catch (err) {
        setCarouselImages([]);
      }
    }
    fetchImages();
  }, []);
  return (
    <div className="hero-container" ref={heroSectionRef}>
      <div className={`hero-content-wrapper ${isHeroVisible ? 'animate-hero' : ''}`}>
        <div className="hero-left">
          <div className="hero-image-grid">
            {carouselImages.map((img, idx) => {
              const layout = imageData[idx];
              if (!layout) return null;
              return (
                <img
                  key={idx}
                  src={img}
                  alt={`Jewelry piece ${idx + 1}`}
                  className="jewelry-img"
                  style={{
                    width: layout.width,
                    height: layout.height,
                    position: 'absolute',
                    left: layout.left,
                    top: layout.top
                  }}
                />
              );
            })}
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
            {/* Create a longer sequence by repeating the categories multiple times for infinite scrolling */}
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
            {/* Create a longer sequence by repeating the categories multiple times for infinite scrolling */}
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
  );
};

const CATEGORY_IMAGE_API = `${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/category-images`;
const CATEGORY_PLACEHOLDER = 'https://placehold.co/441x438';

const CategoryShowcaseSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoryImages, setCategoryImages] = useState({}); // { category: [img1, img2, ...] }
  const [currentImageIndex, setCurrentImageIndex] = useState({}); // { category: idx }
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);
  const navigate = useNavigate();
  const [categoryShowcaseRef, isCategoryVisible] = useScrollAnimation(0.2);

  // IntersectionObserver to trigger animation on scroll
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Only animate once
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Set up auto-cycling for each category with multiple images
  useEffect(() => {
    const intervals = {};
    categories.forEach(category => {
      const images = categoryImages[category] || [];
      if (images.length > 1) {
        intervals[category] = setInterval(() => {
          setCurrentImageIndex(prev => ({
            ...prev,
            [category]: ((prev[category] || 0) + 1) % images.length
          }));
        }, 3500);
      }
    });
    return () => {
      Object.values(intervals).forEach(clearInterval);
    };
  }, [categories, categoryImages]);

  useEffect(() => {
    async function fetchCategoriesAndImages() {
      setLoading(true);
      try {
        // Fetch category images directly
        const res = await fetch(CATEGORY_IMAGE_API);
        const response = await res.json();
        
        let data = response;
        
        // Handle both response formats: {success: true, data: [...]} or direct array
        if (response.success && Array.isArray(response.data)) {
          data = response.data;
        } else if (Array.isArray(response)) {
          data = response;
        } else {
          console.error('Invalid category images response:', response);
          setCategories([]);
          setCategoryImages({});
          setCurrentImageIndex({});
          setLoading(false);
          return;
        }
        
        const categoryList = [];
        const imgMap = {};
        const idxMap = {};
        
        data.forEach(row => {
          if (row.category && Array.isArray(row.images) && row.images.length > 0) {
            categoryList.push(row.category);
            imgMap[row.category] = row.images;
            idxMap[row.category] = 0;
          }
        });
        
        setCategories(categoryList);
        setCategoryImages(imgMap);
        setCurrentImageIndex(idxMap);
      } catch (error) {
        console.error('Error fetching category images:', error);
        setCategories([]);
        setCategoryImages({});
        setCurrentImageIndex({});
      }
      setLoading(false);
    }
    fetchCategoriesAndImages();
  }, []);

  return (
    <div className={`category-showcase-section ${isCategoryVisible ? 'animate-section' : ''}`} ref={categoryShowcaseRef}>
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
            {loading ? (
              <div style={{ fontSize: '1.2rem', padding: '2rem' }}>Loading categories...</div>
            ) : categories.length === 0 ? (
              <div style={{ fontSize: '1.2rem', padding: '2rem' }}>No categories found.</div>
            ) : (
              <>
                {categories.map((category, idx) => {
                  const images = categoryImages[category] || [];
                  const imgIdx = currentImageIndex[category] || 0;
                  const showImg = images[imgIdx] || 'https://placehold.co/441x438';
                  return (
                    <div className="category-card" key={category + '-' + idx} onClick={() => navigate('/collections', { state: { selectedCategory: category } })} style={{ cursor: 'pointer', position: 'relative' }}>
                      <div className="category-card-imgs">
                        <img className="category-card-img" src={showImg} alt={category} />
                      </div>
                      <div className="category-card-label-wrapper">
                        <div className="category-card-label">{category} <span style={{fontWeight: 700, fontSize: '18px', marginLeft: '210px'}}>&rarr;</span></div>
                      </div>
                      {/* Dots for multiple images */}
                      {images.length > 1 && (
                        <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, zIndex: 10 }}>
                          {images.map((_, dotIdx) => (
                            <span
                              key={dotIdx}
                              style={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                background: dotIdx === imgIdx ? '#D7BB89' : '#e0e0e0',
                                border: dotIdx === imgIdx ? '2px solid #bfa76a' : '1px solid #ccc',
                                display: 'inline-block',
                                transition: 'background 0.2s, border 0.2s'
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {/* Duplicate cards for seamless loop */}
                {categories.map((category, idx) => {
                  const images = categoryImages[category] || [];
                  const imgIdx = currentImageIndex[category] || 0;
                  const showImg = images[imgIdx] || 'https://placehold.co/441x438';
                  return (
                    <div className="category-card" key={category + '-dup-' + idx} onClick={() => navigate('/collections', { state: { selectedCategory: category } })} style={{ cursor: 'pointer', position: 'relative' }}>
                      <div className="category-card-imgs">
                        <img className="category-card-img" src={showImg} alt={category} />
                      </div>
                      <div className="category-card-label-wrapper">
                        <div className="category-card-label">{category} <span style={{fontWeight: 700, fontSize: '18px', marginLeft: '210px'}}>&rarr;</span></div>
                      </div>
                      {images.length > 1 && (
                        <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, zIndex: 10 }}>
                          {images.map((_, dotIdx) => (
                            <span
                              key={dotIdx}
                              style={{
                                width: 10,
                                height: 10,
                                borderRadius: '50%',
                                background: dotIdx === imgIdx ? '#D7BB89' : '#e0e0e0',
                                border: dotIdx === imgIdx ? '2px solid #bfa76a' : '1px solid #ccc',
                                display: 'inline-block',
                                transition: 'background 0.2s, border 0.2s'
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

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
      className="auction-card"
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

const LandingPage2 = () => {
  const { auctionItems, loading: auctionLoading, error: auctionError } = useAuction();

  // Best selling products state
  const [bestSellingProducts, setBestSellingProducts] = useState([]);
  const [bestSellingLoading, setBestSellingLoading] = useState(true);
  const [bestSellingError, setBestSellingError] = useState('');

  // Top bidders state
  const [topBidders, setTopBidders] = useState([]);
  const [topBiddersLoading, setTopBiddersLoading] = useState(true);
  const [topBiddersError, setTopBiddersError] = useState('');

  // Scroll animation refs
  const [bestSellingRef, isBestSellingVisible] = useScrollAnimation(0.2);
  const [auctionsSectionRef, isAuctionVisible] = useScrollAnimation(0.2);
  const [certifiedSectionRef, isCertifiedVisible] = useScrollAnimation(0.2);
  const [topBiddersRef, isTopBiddersVisible] = useScrollAnimation(0.2);
  const [subscriptionRef, isSubscriptionVisible] = useScrollAnimation(0.2);

  useEffect(() => {
    const fetchBestSelling = async () => {
      setBestSellingLoading(true);
      setBestSellingError('');
      try {
        const data = await bestSellingAPI.getAllBestSelling();
        setBestSellingProducts(data);
      } catch (err) {
        setBestSellingError('Failed to load best selling products.');
      } finally {
        setBestSellingLoading(false);
      }
    };
    fetchBestSelling();
  }, []);

  useEffect(() => {
    const fetchTopBidders = async () => {
      setTopBiddersLoading(true);
      setTopBiddersError('');
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/top-bidders`);
        if (!response.ok) {
          throw new Error('Failed to fetch top bidders');
        }
        const data = await response.json();
        const biddersData = data.data || data;
        setTopBidders(Array.isArray(biddersData) ? biddersData : []);
      } catch (err) {
        setTopBiddersError('Failed to load top bidders data');
        console.error('Error fetching top bidders:', err);
        // Fallback to default data if API fails
        setTopBidders([
          {
            id: 1,
            name: 'Dev Gupta',
            image: image1,
            bid: '32000',
            item: 'Master vase made in Turkey',
            background: '#C4A484'
          },
          {
            id: 2,
            name: 'Shree Prasad',
            image: image2,
            bid: '35000',
            item: 'Master vase made in Turkey',
            background: '#B0C4DE'
          },
          {
            id: 3,
            name: 'Divyansh Vaisala',
            image: image3,
            bid: '35000',
            item: 'Master vase made in Turkey',
            background: '#A9A9A9'
          },
          {
            id: 4,
            name: 'Nidhi Purohit',
            image: image4,
            bid: '35000',
            item: 'Master vase made in Turkey',
            background: '#90EE90'
          },
          {
            id: 5,
            name: 'Pooja Thakur',
            image: image5,
            bid: '35000',
            item: 'Master vase made in Turkey',
            background: '#DDA0DD'
          },
          {
            id: 6,
            name: 'Ashish Thapa',
            image: image6,
            bid: '35000',
            item: 'Master vase made in Turkey',
            background: '#DEB887'
          }
        ]);
      } finally {
        setTopBiddersLoading(false);
      }
    };
    fetchTopBidders();
  }, []);

  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Subscribed with email:', email);
    setEmail('');
    alert('Thank you for subscribing!');
  };

  // Upcoming Auctions Section
  const upcomingAuctions = auctionItems.filter(item => item.status === 'scheduled');

  // Add state for subscribe section images
  const [subscribeImages, setSubscribeImages] = useState({ background_image: '', rectangle_image: '' });

  useEffect(() => {
    async function fetchSubscribeImages() {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/subscribe`);
        const data = await res.json();
        const subscribeData = data.data || data;
        setSubscribeImages({
          background_image: subscribeData.background_image || '',
          rectangle_image: subscribeData.rectangle_image || ''
        });
      } catch (err) {
        setSubscribeImages({ background_image: '', rectangle_image: '' });
      }
    }
    fetchSubscribeImages();
  }, []);

  return (
    <div className="landing-page-2-container">
      {/* Navbar */}
      <div className="landing-page-2-navbar-wrapper">
        <Navbar />
      </div>
      
      {/* Hero Section */}
      <HeroSection />
      {/* Category Showcase Section */}
      <CategoryShowcaseSection />
      <div className="landing-page-2-section-divider"></div>
      {/* Upcoming Auctions Section */}
      <div className={`upcoming-auctions-section ${isAuctionVisible ? 'animate-section' : ''}`} ref={auctionsSectionRef}>
        <h2 className={`lp2-section-title ${isAuctionVisible ? 'animate-title' : ''}`}>Upcoming Auctions</h2>
        <div className={`auction-cards-wrapper ${isAuctionVisible ? 'animate-in' : ''}`}>
          {auctionLoading ? (
            <div style={{ fontSize: '1.2rem', padding: '2rem' }}>Loading auctions...</div>
          ) : auctionError ? (
            <div style={{ color: 'red', fontSize: '1.1rem', padding: '2rem' }}>{auctionError}</div>
          ) : upcomingAuctions.length === 0 ? (
            <div style={{ fontSize: '1.2rem', padding: '2rem' }}>No upcoming auctions found.</div>
          ) : (
            upcomingAuctions.map((item, index) => (
              <UpcomingAuctionCard key={item.id || index} item={item} />
            ))
          )}
        </div>
      </div>
      <div className="landing-page-2-section-divider"></div>
      {/* Best Selling Section */}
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
                                            
      {/* Certified Jewelry Section */}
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
      {/* Gallery Section */}
      <Gallery />

      {/* Top Bidders Section */}
      <div className={`section bidders-section ${isTopBiddersVisible ? 'animate-section' : ''}`} ref={topBiddersRef}>
        <div className="section-contents">
          <h2 className={`lp2-section-title ${isTopBiddersVisible ? 'animate-title' : ''}`}>Top Bidders of the week</h2>
          <p className={`section-description ${isTopBiddersVisible ? 'animate-text' : ''}`}>
            Meet our most active collectors and see who's leading the bids this week. Join the excitement and claim your spot!
          </p>
          <div className={`bidders-container-wrapper ${isTopBiddersVisible ? 'animate-bidders' : ''}`}>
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
                        <p className="bid-item">{bidder.item}</p>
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

      <div className={`subscription-section ${isSubscriptionVisible ? 'animate-section' : ''}`} ref={subscriptionRef} style={{ backgroundImage: subscribeImages.background_image ? `url(${subscribeImages.background_image})` : undefined }}>
        <div className="full-width-section">
          <div className="subscription-container">
            <img className={`rectangle ${isSubscriptionVisible ? 'animate-image' : ''}`} alt="Rectangle" src={subscribeImages.rectangle_image || 'https://placehold.co/400x550?text=No+Image'} />
            <div className="subscription-content">
              {/* <button className="close-button">&times;</button> */}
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
      {/* Full Width Image Section */}

      <div className="landing-page-2-section-divider"></div>
      
      <Footer />
    </div>
  );
};

export default LandingPage2;