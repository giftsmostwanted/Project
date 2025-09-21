import React, { useState, useRef } from 'react';
import './LayoutEdit.css';
import AboutEdit from './AboutEdit';
import PageNavbar from './PageNavbar';
import BestsellingsEdit from './BestsellingsEdit';
import ProductsCategoriesEdit from './ProductsCategoriesEdit';
import ContactsEdit from './ContactsEdit';
import Footer from './Footer';
import GalleryEdit from './GalleryEdit';
import TopBidderEdit from './TopBidderEdit';
import SubscribeEdit from './SubscribeEdit';
import CurrentAuction from './CurrentAuction';
import { landingHeroSectionAPI } from '../../../services/api';
import { useAuction } from '../../../context/AuctionContext';

const MAX_CAROUSEL_IMAGES = 6;
const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const maxSize = 5 * 1024 * 1024;
const BG_MAX_IMAGES = 6;

const LayoutEdit = () => {
  const [activeTab, setActiveTab] = useState('Home');
  // Hero section state
  const [title1, setTitle1] = useState('Where Every Bid Tells a Story of Elegance');
  const [title2, setTitle2] = useState('Discover timeless treasures. Bid with confidence. Own luxury.');
  // Carousel images state
  const [carouselImages, setCarouselImages] = useState(Array(MAX_CAROUSEL_IMAGES).fill(''));
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);
  // Background images state
  const [backgroundImages, setBackgroundImages] = useState(Array(BG_MAX_IMAGES).fill(''));
  const [selectedBgIndex, setSelectedBgIndex] = useState(0);
  const [bgIsDragOver, setBgIsDragOver] = useState(false);
  const bgFileInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { getLiveAuctions, loading: auctionLoading, error: auctionError } = useAuction();

  React.useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const data = await landingHeroSectionAPI.get();
        setTitle1(data.title1 || '');
        setTitle2(data.title2 || '');
        setBackgroundImages(Array.isArray(data.background_images) ? data.background_images.concat(Array(BG_MAX_IMAGES).fill('')).slice(0, BG_MAX_IMAGES) : Array(BG_MAX_IMAGES).fill(''));
        setCarouselImages(Array.isArray(data.carousel_images) ? data.carousel_images.concat(Array(MAX_CAROUSEL_IMAGES).fill('')).slice(0, MAX_CAROUSEL_IMAGES) : Array(MAX_CAROUSEL_IMAGES).fill(''));
      } catch (err) {
        setError('Failed to load hero section data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleUpdate = async () => {
    setLoading(true);
    setError(null);
    try {
      await landingHeroSectionAPI.save({
        title1,
        title2,
        background_images: backgroundImages.filter(Boolean),
        carousel_images: carouselImages.filter(Boolean),
      });
      alert('Hero section updated!');
    } catch (err) {
      setError('Failed to save hero section data');
    } finally {
      setLoading(false);
    }
  };

  // Tab click
  const handleTabClick = (tabName) => setActiveTab(tabName);

  // Carousel image upload logic
  const handleImageUpload = (file) => {
    if (!file) return;
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }
    if (file.size > maxSize) {
      alert('Image size must be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const idx = carouselImages.findIndex(img => !img);
      if (idx === -1) {
        alert('Maximum 20 images allowed. Remove or replace an image first.');
        return;
      }
      const newImages = [...carouselImages];
      newImages[idx] = e.target.result;
      setCarouselImages(newImages);
      setSelectedImageIndex(idx);
    };
    reader.readAsDataURL(file);
  };
  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(file);
  };
  const handleImageUploadClick = () => fileInputRef.current?.click();
  const handleDragOver = (e) => { e.preventDefault(); setIsDragOver(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragOver(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImageUpload(file);
  };
  const removeImage = () => {
    const newImages = [...carouselImages];
    newImages[selectedImageIndex] = '';
    setCarouselImages(newImages);
    setSelectedImageIndex(0);
  };
  const removeAllImages = () => {
    setCarouselImages(Array(MAX_CAROUSEL_IMAGES).fill(''));
    setSelectedImageIndex(0);
  };
  const selectImage = (idx) => setSelectedImageIndex(idx);
  const nextImage = () => {
    const images = carouselImages.filter(Boolean);
    if (images.length > 0) setSelectedImageIndex((selectedImageIndex + 1) % images.length);
  };
  const prevImage = () => {
    const images = carouselImages.filter(Boolean);
    if (images.length > 0) setSelectedImageIndex(selectedImageIndex === 0 ? images.length - 1 : selectedImageIndex - 1);
  };

  // Background image upload logic
  const handleBgImageUpload = (file) => {
    if (!file) return;
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }
    if (file.size > maxSize) {
      alert('Image size must be less than 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const idx = backgroundImages.findIndex(img => !img);
      if (idx === -1) {
        alert('Maximum 6 images allowed. Remove or replace an image first.');
        return;
      }
      const newImages = [...backgroundImages];
      newImages[idx] = e.target.result;
      setBackgroundImages(newImages);
      setSelectedBgIndex(idx);
    };
    reader.readAsDataURL(file);
  };
  const handleBgFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleBgImageUpload(file);
  };
  const handleBgImageUploadClick = () => bgFileInputRef.current?.click();
  const handleBgDragOver = (e) => { e.preventDefault(); setBgIsDragOver(true); };
  const handleBgDragLeave = (e) => { e.preventDefault(); setBgIsDragOver(false); };
  const handleBgDrop = (e) => {
    e.preventDefault();
    setBgIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleBgImageUpload(file);
  };
  const removeBgImage = () => {
    const newImages = [...backgroundImages];
    newImages[selectedBgIndex] = '';
    setBackgroundImages(newImages);
    setSelectedBgIndex(0);
  };
  const removeAllBgImages = () => {
    setBackgroundImages(Array(BG_MAX_IMAGES).fill(''));
    setSelectedBgIndex(0);
  };
  const selectBgImage = (idx) => setSelectedBgIndex(idx);
  const nextBgImage = () => {
    const images = backgroundImages.filter(Boolean);
    if (images.length > 0) setSelectedBgIndex((selectedBgIndex + 1) % images.length);
  };
  const prevBgImage = () => {
    const images = backgroundImages.filter(Boolean);
    if (images.length > 0) setSelectedBgIndex(selectedBgIndex === 0 ? images.length - 1 : selectedBgIndex - 1);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Home':
        return (
          <>
            {/* Hero Section */}
            <div className="layout-edit-section-card">
              <h2 className="layout-edit-section-title">Hero Section 1</h2>
              <div className="layout-edit-section-content">
                {/* Title 1 */}
                <div className="layout-edit-input-group">
                  <div className="layout-edit-input-header">
                    <span>Title 1</span>
                    <span className="layout-edit-char-count">{title1.length}/250</span>
                  </div>
                  <div className="layout-edit-input-field">
                    <input
                      type="text"
                      value={title1}
                      maxLength={250}
                      onChange={e => setTitle1(e.target.value)}
                    />
                  </div>
                </div>
                {/* Title 2 */}
                <div className="layout-edit-input-group">
                  <div className="layout-edit-input-header">
                    <span>Title 2</span>
                    <span className="layout-edit-char-count">{title2.length}/250</span>
                  </div>
                  <div className="layout-edit-input-field">
                    <input
                      type="text"
                      value={title2}
                      maxLength={250}
                      onChange={e => setTitle2(e.target.value)}
                    />
                  </div>
                </div>
                {/* Background Images */}
                <div className="layout-edit-input-group">
                  <div className="layout-edit-input-header">
                    <span>Background Images (max {BG_MAX_IMAGES})</span>
                  </div>
                  <div className="layout-edit-image-upload-area">
                    {backgroundImages.filter(Boolean).length > 0 ? (
                      <div className="layout-edit-image-preview-container">
                        <img src={backgroundImages[selectedBgIndex]} alt="Preview" className="layout-edit-image-preview" />
                        {backgroundImages.filter(Boolean).length > 1 && (
                          <>
                            <button type="button" className="layout-edit-image-nav-btn layout-edit-image-nav-prev" onClick={prevBgImage}>
                              &#8249;
                            </button>
                            <button type="button" className="layout-edit-image-nav-btn layout-edit-image-nav-next" onClick={nextBgImage}>
                              &#8250;
                            </button>
                            <div className="layout-edit-image-counter">{selectedBgIndex + 1} / {backgroundImages.filter(Boolean).length}</div>
                          </>
                        )}
                        <div className="layout-edit-image-actions">
                          <button type="button" className="layout-edit-change-image-btn" onClick={handleBgImageUploadClick}>
                            {backgroundImages.filter(Boolean).length >= BG_MAX_IMAGES ? 'Replace Image' : 'Add Image'}
                          </button>
                          <button type="button" className="layout-edit-remove-image-btn" onClick={removeBgImage}>
                            Remove
                          </button>
                          {backgroundImages.filter(Boolean).length > 1 && (
                            <button type="button" className="layout-edit-remove-all-images-btn" onClick={removeAllBgImages}>
                              Remove All
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`layout-edit-image-upload-dropzone ${bgIsDragOver ? 'layout-edit-drag-over' : ''}`}
                        onDragOver={handleBgDragOver}
                        onDragLeave={handleBgDragLeave}
                        onDrop={handleBgDrop}
                        onClick={handleBgImageUploadClick}
                      >
                        <div className="layout-edit-upload-icon">📷</div>
                        <p className="layout-edit-upload-text">Click to upload or drag and drop</p>
                        <p className="layout-edit-upload-hint">PNG, JPG, GIF up to 5MB (Max {BG_MAX_IMAGES} images)</p>
                      </div>
                    )}
                    <input
                      ref={bgFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBgFileInputChange}
                      style={{ display: 'none' }}
                    />
                  </div>
                  {/* Image thumbnails */}
                  {backgroundImages.filter(Boolean).length > 1 && (
                    <div className="layout-edit-image-thumbnails">
                      {backgroundImages.filter(Boolean).map((img, idx) => (
                        <div
                          key={idx}
                          className={`layout-edit-image-thumbnail${selectedBgIndex === idx ? ' layout-edit-active' : ''}`}
                          onClick={() => selectBgImage(idx)}
                        >
                          <img src={img} alt={`Thumbnail ${idx + 1}`} />
                          <div className="layout-edit-thumbnail-number">{idx + 1}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Carousel Images */}
                <div className="layout-edit-input-group">
                  <div className="layout-edit-input-header">
                    <span>Right Side Vertical Carousel Images (max 6)</span>
                  </div>
                  <div className="layout-edit-image-upload-area">
                    {carouselImages.filter(Boolean).length > 0 ? (
                      <div className="layout-edit-image-preview-container">
                        <img src={carouselImages[selectedImageIndex]} alt="Preview" className="layout-edit-image-preview" />
                        {carouselImages.filter(Boolean).length > 1 && (
                          <>
                            <button type="button" className="layout-edit-image-nav-btn layout-edit-image-nav-prev" onClick={prevImage}>
                              &#8249;
                            </button>
                            <button type="button" className="layout-edit-image-nav-btn layout-edit-image-nav-next" onClick={nextImage}>
                              &#8250;
                            </button>
                            <div className="layout-edit-image-counter">{selectedImageIndex + 1} / {carouselImages.filter(Boolean).length}</div>
                          </>
                        )}
                        <div className="layout-edit-image-actions">
                          <button type="button" className="layout-edit-change-image-btn" onClick={handleImageUploadClick}>
                            {carouselImages.filter(Boolean).length >= MAX_CAROUSEL_IMAGES ? 'Replace Image' : 'Add Image'}
                          </button>
                          <button type="button" className="layout-edit-remove-image-btn" onClick={removeImage}>
                            Remove
                          </button>
                          {carouselImages.filter(Boolean).length > 1 && (
                            <button type="button" className="layout-edit-remove-all-images-btn" onClick={removeAllImages}>
                              Remove All
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`layout-edit-image-upload-dropzone ${isDragOver ? 'layout-edit-drag-over' : ''}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={handleImageUploadClick}
                      >
                        <div className="layout-edit-upload-icon">📷</div>
                        <p className="layout-edit-upload-text">Click to upload or drag and drop</p>
                        <p className="layout-edit-upload-hint">PNG, JPG, GIF up to 5MB (Max 6 images)</p>
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      style={{ display: 'none' }}
                    />
                  </div>
                  {/* Image thumbnails */}
                  {carouselImages.filter(Boolean).length > 1 && (
                    <div className="layout-edit-image-thumbnails">
                      {carouselImages.filter(Boolean).map((img, idx) => (
                        <div
                          key={idx}
                          className={`layout-edit-image-thumbnail${selectedImageIndex === idx ? ' layout-edit-active' : ''}`}
                          onClick={() => selectImage(idx)}
                        >
                          <img src={img} alt={`Thumbnail ${idx + 1}`} />
                          <div className="layout-edit-thumbnail-number">{idx + 1}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* Single Update Button for all hero section changes */}
                <div style={{ marginTop: '32px', textAlign: 'center' }}>
                  <button
                    className="layout-edit-update-gallery-btn"
                    onClick={handleUpdate}
                    style={{
                      padding: '12px 32px',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #D7BB89 0%, #F5E6D3 100%)',
                      color: '#1a1a1a',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 5px 20px rgba(215, 187, 137, 0.15)'
                    }}
                  >
                    Update
                  </button>
                  {loading && <div style={{marginTop: 8}}>Loading...</div>}
                  {error && <div style={{marginTop: 8, color: 'red'}}>{error}</div>}
                </div>
              </div>
            </div>
          </>
        );
      case 'About':
        return <AboutEdit />;
      case 'Auction':
        return <ProductsCategoriesEdit />;
      case 'CurrentAuction':
        return <CurrentAuction />;
      case 'Collection':
        return <BestsellingsEdit />;
      case 'Contacts':
        return <ContactsEdit />;
      case 'Footer':
        return <Footer />;
      case 'Gallery':
        return <GalleryEdit />;
      case 'TopBidder':
        return <TopBidderEdit />;
      case 'Subscribe':
        return <SubscribeEdit />;
      default:
        return null;
    }
  };

  return (
    <div className="layout-edit-container">
      <PageNavbar activeTab={activeTab} handleTabClick={handleTabClick} />
      <div className="layout-edit-content-section">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default LayoutEdit;