import React, { useRef, useState, useEffect } from 'react';
import './LayoutEdit.css';

const MAX_IMAGES = 10;
const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const maxSize = 5 * 1024 * 1024;

const GalleryEdit = () => {
  const fileInputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load existing gallery images on component mount
  useEffect(() => {
    const loadGalleryImages = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/gallery-images`);
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length > 0) {
            setImages(data);
            console.log('Loaded existing gallery images:', data);
          }
        }
      } catch (error) {
        console.error('Error loading gallery images:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadGalleryImages();
  }, []);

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
      setImages(prev => {
        if (prev.length >= MAX_IMAGES) {
          alert('Maximum 10 images allowed. Remove or replace an image first.');
          return prev;
        }
        return [...prev, e.target.result];
      });
      setSelectedImageIndex(images.length);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(file);
  };

  const handleImageUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImageUpload(file);
  };

  const removeImage = () => {
    setImages(prev => prev.filter((_, idx) => idx !== selectedImageIndex));
    setSelectedImageIndex(0);
  };

  const removeAllImages = () => {
    setImages([]);
    setSelectedImageIndex(0);
  };

  const selectImage = (idx) => setSelectedImageIndex(idx);

  const nextImage = () => {
    if (images.length > 0) setSelectedImageIndex((selectedImageIndex + 1) % images.length);
  };
  const prevImage = () => {
    if (images.length > 0) setSelectedImageIndex(selectedImageIndex === 0 ? images.length - 1 : selectedImageIndex - 1);
  };

  const handleUpdateGallery = async () => {
    if (images.length === 0) return;
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/gallery-images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert('Gallery updated successfully!');
      } else {
        alert('Failed to update gallery: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Failed to update gallery: ' + err.message);
    }
  };

  return (
    <div className="gallery-edit-section-card">
      <h2 className="gallery-edit-section-title">Gallery Content Editor</h2>
      <div className="gallery-edit-section-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p>Loading gallery images...</p>
          </div>
        ) : (
          <div className="gallery-edit-input-group">
            <div className="gallery-edit-input-header">
              <span>Gallery Images (max {MAX_IMAGES})</span>
            </div>
            <div className="gallery-edit-image-upload-area">
            {images.length > 0 ? (
              <div className="gallery-edit-image-preview-container">
                <img src={images[selectedImageIndex]} alt="Preview" className="gallery-edit-image-preview" />
                {images.length > 1 && (
                  <>
                    <button type="button" className="gallery-edit-image-nav-btn gallery-edit-image-nav-prev" onClick={prevImage}>
                      &#8249;
                    </button>
                    <button type="button" className="gallery-edit-image-nav-btn gallery-edit-image-nav-next" onClick={nextImage}>
                      &#8250;
                    </button>
                    <div className="gallery-edit-image-counter">{selectedImageIndex + 1} / {images.length}</div>
                  </>
                )}
                <div className="gallery-edit-image-actions">
                  <button type="button" className="gallery-edit-change-image-btn" onClick={handleImageUploadClick}>
                    {images.length >= MAX_IMAGES ? 'Replace Image' : 'Add Image'}
                  </button>
                  <button type="button" className="gallery-edit-remove-image-btn" onClick={removeImage}>
                    Remove
                  </button>
                  {images.length > 1 && (
                    <button type="button" className="gallery-edit-remove-all-images-btn" onClick={removeAllImages}>
                      Remove All
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                className={`gallery-edit-image-upload-dropzone ${isDragOver ? 'gallery-edit-drag-over' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleImageUploadClick}
              >
                <div className="gallery-edit-upload-icon">📷</div>
                <p className="gallery-edit-upload-text">Click to upload or drag and drop</p>
                <p className="gallery-edit-upload-hint">PNG, JPG, GIF up to 5MB (Max {MAX_IMAGES} images)</p>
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
          {images.length > 1 && (
            <div className="gallery-edit-image-thumbnails">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`gallery-edit-image-thumbnail${selectedImageIndex === idx ? ' gallery-edit-active' : ''}`}
                  onClick={() => selectImage(idx)}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} />
                  <div className="gallery-edit-thumbnail-number">{idx + 1}</div>
                </div>
              ))}
            </div>
          )}
          {/* Update Button */}
          <div style={{ marginTop: '32px', textAlign: 'center' }}>
            <button
              className="gallery-edit-update-gallery-btn"
              disabled={images.length === 0}
              onClick={handleUpdateGallery}
              style={{
                padding: '12px 32px',
                fontSize: '1.1rem',
                fontWeight: 600,
                background: images.length === 0 ? '#ccc' : 'linear-gradient(135deg, #D7BB89 0%, #F5E6D3 100%)',
                color: images.length === 0 ? '#888' : '#1a1a1a',
                border: 'none',
                borderRadius: '8px',
                cursor: images.length === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: images.length === 0 ? 'none' : '0 5px 20px rgba(215, 187, 137, 0.15)'
              }}
            >
              Update Gallery
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default GalleryEdit; 