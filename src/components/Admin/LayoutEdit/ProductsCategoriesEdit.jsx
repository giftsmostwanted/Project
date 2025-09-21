import React, { useState, useRef, useEffect } from 'react';
import './ProductsCategoriesEdit.css';

const categories = [
  'Bangle',
  'Bracelet',
  'Pendant',
  'Anklet',
  'Nose Pin',
  'Necklace',
  'Earings',
  'Rings',
];

const placeholder = 'https://placehold.co/320x320?text=Category';

const MAX_IMAGES = 6;
const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const maxSize = 5 * 1024 * 1024;

const API_URL = `${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/category-images`;

const ProductsCategoriesEdit = () => {
  // State: images and selected index per category
  const [categoryImages, setCategoryImages] = useState(
    categories.reduce((acc, cat) => {
      acc[cat] = [];
      return acc;
    }, {})
  );
  const [originalImages, setOriginalImages] = useState(null); // for cancel
  const [selectedImageIndex, setSelectedImageIndex] = useState(
    categories.reduce((acc, cat) => {
      acc[cat] = 0;
      return acc;
    }, {})
  );
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRefs = useRef(
    categories.reduce((acc, cat) => {
      acc[cat] = React.createRef();
      return acc;
    }, {})
  );

  // Fetch all category images on mount
  useEffect(() => {
    setLoading(true);
    fetch(API_URL)
      .then(res => res.json())
      .then(response => {
        let data = response;
        
        // Handle both response formats: {success: true, data: [...]} or direct array
        if (response.success && Array.isArray(response.data)) {
          data = response.data;
        } else if (Array.isArray(response)) {
          data = response;
        } else {
          console.error('Invalid API response:', response);
          setError('Invalid response format from server');
          setLoading(false);
          return;
        }

        const imgMap = {};
        data.forEach(row => {
          if (row.category && Array.isArray(row.images)) {
            imgMap[row.category] = row.images;
          }
        });
        setCategoryImages(prev => ({ ...prev, ...imgMap }));
        setOriginalImages(imgMap); // Save for cancel
        setLoading(false);
      })
      .catch(err => {
        console.error('API Error:', err);
        setError('Failed to load category images');
        setLoading(false);
      });
  }, []);

  // Handlers (no backend sync on change)
  const handleImageUpload = (cat, file) => {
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
      setCategoryImages(prev => {
        if (prev[cat].length >= MAX_IMAGES) {
          alert('Maximum 6 images allowed. Remove or replace an image first.');
          return prev;
        }
        const newImages = [...prev[cat], e.target.result];
        setSelectedImageIndex(idx => ({ ...idx, [cat]: newImages.length - 1 }));
        return { ...prev, [cat]: newImages };
      });
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (cat, e) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(cat, file);
  };

  const handleUploadClick = (cat) => {
    fileInputRefs.current[cat].current?.click();
  };

  const removeImage = (cat) => {
    setCategoryImages(prev => {
      const newImages = prev[cat].filter((_, i) => i !== selectedImageIndex[cat]);
      let newIdx = 0;
      if (newImages.length > 0) newIdx = Math.min(selectedImageIndex[cat], newImages.length - 1);
      setSelectedImageIndex(idx => ({ ...idx, [cat]: newIdx }));
      return { ...prev, [cat]: newImages };
    });
  };
  const removeAllImages = (cat) => {
    setCategoryImages(prev => {
      return { ...prev, [cat]: [] };
    });
    setSelectedImageIndex(idx => ({ ...idx, [cat]: 0 }));
  };
  const selectImage = (cat, idx) => {
    setSelectedImageIndex(prev => ({ ...prev, [cat]: idx }));
  };
  const nextImage = (cat) => {
    setSelectedImageIndex(prev => {
      const imgs = categoryImages[cat];
      if (imgs.length < 2) return prev;
      return { ...prev, [cat]: (prev[cat] + 1) % imgs.length };
    });
  };
  const prevImage = (cat) => {
    setSelectedImageIndex(prev => {
      const imgs = categoryImages[cat];
      if (imgs.length < 2) return prev;
      return { ...prev, [cat]: prev[cat] === 0 ? imgs.length - 1 : prev[cat] - 1 };
    });
  };

  // Update all categories in backend
  const handleUpdate = async () => {
    setSyncing(true);
    setSuccess(null);
    setError(null);
    try {
      // For each category, POST images
      await Promise.all(categories.map(cat =>
        fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: cat, images: categoryImages[cat] })
        })
      ));
      setOriginalImages({ ...categoryImages });
      setSuccess('Categories updated successfully!');
    } catch (err) {
      setError('Failed to update categories');
    } finally {
      setSyncing(false);
    }
  };

  // Cancel: revert to last saved
  const handleCancel = () => {
    if (originalImages) {
      setCategoryImages({ ...originalImages });
      setSuccess(null);
      setError(null);
    }
  };

  return (
    <div className="products-categories-edit-container">
      <div className="products-categories-edit-section-card">
        <h2 className="products-categories-edit-section-title">Choose what your heart Desires</h2>
        <div className="products-categories-edit-section-content">
          {loading && <div style={{ textAlign: 'center', margin: 20 }}>Loading category images...</div>}
          {error && <div style={{ color: 'red', textAlign: 'center', margin: 20 }}>{error}</div>}
          {success && <div style={{ color: 'green', textAlign: 'center', margin: 20 }}>{success}</div>}
          {syncing && <div style={{ color: '#bfa76a', textAlign: 'center', margin: 10 }}>Updating...</div>}
          <div className="products-categories-edit-categories-grid">
            {categories.map((category) => {
              const images = categoryImages[category];
              const selectedIdx = selectedImageIndex[category];
              const preview = images[selectedIdx] || null;
              return (
                <div key={category} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div className="products-categories-edit-category-card-label-outside">{category}</div>
                  <div className="products-categories-edit-category-card">
                    <div className="products-categories-edit-main-images-showcase">
                      <div className="products-categories-edit-image-number-selector">
                        {[1,2,3,4,5,6].map((num) => (
                          <div
                            key={num}
                            className={`products-categories-edit-image-number ${selectedIdx === num-1 ? 'selected' : ''} ${images.length >= num ? 'has-image' : ''}`}
                            onClick={() => selectImage(category, num-1)}
                          >
                            <div className="products-categories-edit-number-text">{num}</div>
                          </div>
                        ))}
                      </div>
                      <div className="products-categories-edit-image-upload-area">
                        {preview ? (
                          <div className="products-categories-edit-image-preview-container">
                            <img src={preview} alt="Preview" className="products-categories-edit-image-preview" />
                            {images.length > 1 && (
                              <>
                                <button type="button" className="products-categories-edit-image-nav-btn products-categories-edit-image-nav-prev" onClick={() => prevImage(category)}>
                                  &#8249;
                                </button>
                                <button type="button" className="products-categories-edit-image-nav-btn products-categories-edit-image-nav-next" onClick={() => nextImage(category)}>
                                  &#8250;
                                </button>
                                <div className="products-categories-edit-image-counter">{selectedIdx+1} / {images.length}</div>
                              </>
                            )}
                            <div className="products-categories-edit-image-actions">
                              <button type="button" className="products-categories-edit-change-image-btn" onClick={() => handleUploadClick(category)}>
                                {images.length >= 6 ? 'Replace Image' : 'Add Image'}
                              </button>
                              <button type="button" className="products-categories-edit-remove-image-btn" onClick={() => removeImage(category)}>
                                Remove
                              </button>
                              {images.length > 1 && (
                                <button type="button" className="products-categories-edit-remove-all-images-btn" onClick={() => removeAllImages(category)}>
                                  Remove All
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="products-categories-edit-image-preview-container">
                            <img src={placeholder} alt="Placeholder" className="products-categories-edit-image-preview" />
                            <div className="products-categories-edit-image-actions">
                              <button type="button" className="products-categories-edit-change-image-btn" onClick={() => handleUploadClick(category)}>
                                Add Image
                              </button>
                            </div>
                          </div>
                        )}
                        <input
                          ref={fileInputRefs.current[category]}
                          type="file"
                          accept="image/*"
                          onChange={e => handleFileSelect(category, e)}
                          style={{ display: 'none' }}
                        />
                      </div>
                      {images.length > 1 && (
                        <div className="products-categories-edit-image-thumbnails">
                          {images.map((img, idx) => (
                            <div
                              key={idx}
                              className={`products-categories-edit-image-thumbnail${selectedIdx === idx ? ' active' : ''}`}
                              onClick={() => selectImage(category, idx)}
                            >
                              <img src={img} alt={`Thumbnail ${idx+1}`} />
                              <div className="products-categories-edit-thumbnail-number">{idx+1}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Update/Cancel Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 32 }}>
            <button className="products-categories-edit-update-button" onClick={handleUpdate} disabled={syncing || loading} style={{ padding: '12px 32px', fontSize: 18, fontWeight: 600, borderRadius: 8, background: '#007bff', color: 'white', border: 'none', cursor: syncing || loading ? 'not-allowed' : 'pointer', opacity: syncing || loading ? 0.7 : 1 }}>
              {syncing ? 'Updating...' : 'Update'}
            </button>
            <button className="products-categories-edit-cancel-button" onClick={handleCancel} disabled={syncing || loading} style={{ padding: '12px 32px', fontSize: 18, fontWeight: 600, borderRadius: 8, background: '#6c757d', color: 'white', border: 'none', cursor: syncing || loading ? 'not-allowed' : 'pointer', opacity: syncing || loading ? 0.7 : 1 }}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsCategoriesEdit; 