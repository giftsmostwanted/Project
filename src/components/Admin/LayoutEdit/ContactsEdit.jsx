import React, { useState, useEffect, useRef } from 'react';
import './ContactsEdit.css';
import { useContacts } from '../../../context/ContactsContext';

const ContactsEdit = () => {
  const { contactsData, loading: contextLoading, error: contextError, saveContactsData } = useContacts();
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  
  // Image upload states
  const [contactImages, setContactImages] = useState([]);
  const [selectedContactImageIndex, setSelectedContactImageIndex] = useState(0);
  const [contactImagePreview, setContactImagePreview] = useState(null);
  const [isContactImageDragOver, setIsContactImageDragOver] = useState(false);
  const contactImageFileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    contactsDescription: "",
    contactFormDescription: "",
    contactImage: "",
    location: {
      title: "",
      address: "",
      subtext: ""
    },
    phone: {
      title: "",
      number: "",
      subtext: ""
    },
    email: {
      title: "",
      address: "",
      subtext: ""
    }
  });

  const [originalData, setOriginalData] = useState(null);

  useEffect(() => {
    // Load data from context when contactsData changes
    if (contactsData) {
      loadContactsData();
    }
  }, [contactsData]);

  const loadContactsData = async () => {
    try {
      if (contactsData) {
        const data = {
          contactsDescription: contactsData.contacts_description || "",
          contactFormDescription: contactsData.contact_form_description || "",
          contactImage: contactsData.contact_image || "",
          location: contactsData.location && typeof contactsData.location === 'object' 
            ? contactsData.location 
            : { title: "Location", address: contactsData.address || "", subtext: "" },
          phone: contactsData.phone && typeof contactsData.phone === 'object' 
            ? contactsData.phone 
            : { title: "Phone", number: contactsData.phone || "", subtext: "" },
          email: contactsData.email && typeof contactsData.email === 'object' 
            ? contactsData.email 
            : { title: "Email", address: contactsData.email || "", subtext: "" }
        };
        setFormData(data);
        setOriginalData(data);
        
        // Initialize contact images from existing data
        if (contactsData.contact_images && Array.isArray(contactsData.contact_images)) {
          setContactImages(contactsData.contact_images);
          setContactImagePreview(contactsData.contact_images[0] || null);
          setSelectedContactImageIndex(0);
        } else if (contactsData.contact_image) {
          setContactImages([contactsData.contact_image]);
          setContactImagePreview(contactsData.contact_image);
          setSelectedContactImageIndex(0);
        }
      }
    } catch (err) {
      console.error('Error loading contacts data:', err);
      setError('Failed to load contacts data');
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleContactDetailChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // Contact Images upload handlers
  const handleContactImageUpload = (file) => {
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
        return;
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert('Image size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setContactImages(prevImages => {
          if (prevImages.length >= 6) {
            alert('Maximum 6 images allowed. Please remove an image first or replace an existing one.');
            return prevImages;
          }
          const newImages = [...prevImages, e.target.result];
          setContactImagePreview(e.target.result);
          setSelectedContactImageIndex(newImages.length - 1);
          // Update form data with the first image as contact image if this is the first image
          if (newImages.length === 1) {
            setFormData(prev => ({
              ...prev,
              contactImage: e.target.result
            }));
          }
          return newImages;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContactImageFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleContactImageUpload(file);
    }
  };

  const handleContactImageDragOver = (e) => {
    e.preventDefault();
    setIsContactImageDragOver(true);
  };

  const handleContactImageDragLeave = (e) => {
    e.preventDefault();
    setIsContactImageDragOver(false);
  };

  const handleContactImageDrop = (e) => {
    e.preventDefault();
    setIsContactImageDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleContactImageUpload(file);
    }
  };

  const handleContactImageUploadClick = () => {
    contactImageFileInputRef.current?.click();
  };

  const removeContactImage = () => {
    const newImages = contactImages.filter((_, index) => index !== selectedContactImageIndex);
    setContactImages(newImages);
    if (newImages.length > 0) {
      setContactImagePreview(newImages[0]);
      setSelectedContactImageIndex(0);
      // Update contact image if we removed the first one
      setFormData(prev => ({
        ...prev,
        contactImage: newImages[0]
      }));
    } else {
      setContactImagePreview(null);
      setSelectedContactImageIndex(0);
      setFormData(prev => ({
        ...prev,
        contactImage: ''
      }));
    }
  };

  const removeAllContactImages = () => {
    setContactImages([]);
    setContactImagePreview(null);
    setSelectedContactImageIndex(0);
    setFormData(prev => ({
      ...prev,
      contactImage: ''
    }));
  };

  const selectContactImage = (index) => {
    if (index >= 0 && index < contactImages.length) {
      setSelectedContactImageIndex(index);
      setContactImagePreview(contactImages[index]);
      setFormData(prev => ({
        ...prev,
        contactImage: contactImages[index]
      }));
    }
  };

  const nextContactImage = () => {
    if (contactImages.length > 1) {
      const nextIndex = (selectedContactImageIndex + 1) % contactImages.length;
      selectContactImage(nextIndex);
    }
  };

  const prevContactImage = () => {
    if (contactImages.length > 1) {
      const prevIndex = selectedContactImageIndex === 0 ? contactImages.length - 1 : selectedContactImageIndex - 1;
      selectContactImage(prevIndex);
    }
  };

  const handleEdit = () => {
    setEditMode(true);
    setSuccess(null);
    setError(null);
  };

  const handleCancel = () => {
    setEditMode(false);
    setFormData(originalData);
    setSuccess(null);
    setError(null);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const dataToSave = {
        phone: formData.phone?.number || '',
        email: formData.email?.address || '',
        address: formData.location?.address || '',
        hours: 'Mon-Sat 10AM-8PM',
        // Persist contact images as an array of URLs
        contact_images: Array.isArray(contactImages) ? contactImages : []
      };
      
      await saveContactsData(dataToSave);
      
      setOriginalData({ ...formData });
      setEditMode(false);
      setSuccess('Contacts page updated successfully!');
      
    } catch (err) {
      setError('Failed to update contacts data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

    if (contextLoading) {
    return (
      <div className="contacts-edit-container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <p>Loading contacts data...</p>
        </div>
      </div>
    );
  }

  if (contextError) {
    return (
      <div className="contacts-edit-container">
        <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>
          <p>Error loading contacts data: {contextError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="contacts-edit-container">
      <div className="contacts-edit-section-card">
        <div className="contacts-edit-section-header">
        <h2 className="contacts-edit-section-title">Contacts Page</h2>
          {!editMode && (
            <button className="contacts-edit-edit-btn" onClick={handleEdit} style={{ marginLeft: 'auto' }}>
              Edit Contacts
            </button>
          )}
        </div>
        
        <div className="contacts-edit-section-content">
          {success && <div style={{ color: 'green', marginBottom: 10 }}>{success}</div>}
          {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}
          

          {/* Contact Images Upload Section - Product Showcase Style */}
          <div className="contacts-edit-input-group">
            <div className="contacts-edit-input-header">
              <span>Contact Images</span>
              <span className="contacts-edit-char-count">{contactImages.length}/6 images</span>
            </div>
            
            <div className="contacts-edit-main-images-showcase">
              <div className="contacts-edit-image-number-selector">
                {[1, 2, 3, 4, 5, 6].map((number) => (
                  <div 
                    key={number}
                    className={`contacts-edit-image-number ${selectedContactImageIndex === number - 1 ? 'selected' : ''} ${contactImages.length >= number ? 'has-image' : ''}`}
                    onClick={() => selectContactImage(number - 1)}
                  >
                    <div className="contacts-edit-number-text">{number}</div>
                  </div>
                ))}
              </div>
              
              {/* Image Upload Area */}
              <div className="contacts-edit-image-upload-area">
                {contactImagePreview ? (
                  <div className="contacts-edit-image-preview-container">
                    <img 
                      src={contactImagePreview} 
                      alt="Contact Preview" 
                      className="contacts-edit-image-preview" 
                    />
                    
                    {/* Navigation arrows for multiple images */}
                    {contactImages.length > 1 && (
                      <>
                        <button 
                          type="button" 
                          className="contacts-edit-image-nav-btn contacts-edit-image-nav-prev"
                          onClick={prevContactImage}
                          disabled={loading}
                        >
                          ‹
                        </button>
                        <button 
                          type="button" 
                          className="contacts-edit-image-nav-btn contacts-edit-image-nav-next"
                          onClick={nextContactImage}
                          disabled={loading}
                        >
                          ›
                        </button>
                        <div className="contacts-edit-image-counter">
                          {selectedContactImageIndex + 1} / {contactImages.length}
                        </div>
                      </>
                    )}
                    
                    <div className="contacts-edit-image-actions">
                      <button 
                        type="button" 
                        className="contacts-edit-change-image-btn"
                        onClick={handleContactImageUploadClick}
                        disabled={loading}
                      >
                        {contactImages.length >= 6 ? 'Replace Image' : 'Add Image'}
                      </button>
                      <button 
                        type="button" 
                        className="contacts-edit-remove-image-btn"
                        onClick={removeContactImage}
                        disabled={loading}
                      >
                        Remove
                      </button>
                      {contactImages.length > 1 && (
                        <button 
                          type="button" 
                          className="contacts-edit-remove-all-images-btn"
                          onClick={removeAllContactImages}
                          disabled={loading}
                        >
                          Remove All
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div 
                    className={`contacts-edit-image-upload-dropzone ${isContactImageDragOver ? 'drag-over' : ''}`}
                    onDragOver={handleContactImageDragOver}
                    onDragLeave={handleContactImageDragLeave}
                    onDrop={handleContactImageDrop}
                    onClick={handleContactImageUploadClick}
                  >
                    <div className="contacts-edit-upload-icon">📷</div>
                    <p className="contacts-edit-upload-text">Click to upload or drag and drop</p>
                    <p className="contacts-edit-upload-hint">PNG, JPG, GIF up to 5MB (Max 6 images)</p>
                  </div>
                )}
                
                {/* Hidden file input */}
                <input
                  ref={contactImageFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleContactImageFileSelect}
                  style={{ display: 'none' }}
                  disabled={loading}
                />
              </div>
              
              {/* Image thumbnails */}
              {contactImages.length > 1 && (
                <div className="contacts-edit-image-thumbnails">
                  {contactImages.map((image, index) => (
                    <div 
                      key={index}
                      className={`contacts-edit-image-thumbnail ${selectedContactImageIndex === index ? 'active' : ''}`}
                      onClick={() => selectContactImage(index)}
                    >
                      <img src={image} alt={`Contact Thumbnail ${index + 1}`} />
                      <div className="contacts-edit-thumbnail-number">{index + 1}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Image count display */}
          {contactImages.length > 0 && (
            <div style={{ textAlign: 'center', fontWeight: 600, marginBottom: 8 }}>
              Image {selectedContactImageIndex + 1} of {contactImages.length}
            </div>
          )}

          {/* Contact Details Section */}
          <div className="contacts-edit-contact-details-section">
            <h3 style={{ marginBottom: '20px', color: '#333', fontSize: '18px' }}>Contact Details</h3>
            
            {/* Location */}
            <div className="contacts-edit-detail-group">
              <h4 style={{ marginBottom: '10px', color: '#666' }}>Location</h4>
          <div className="contacts-edit-input-group">
            <div className="contacts-edit-input-header">
                  <span>Title</span>
                  <span className="contacts-edit-char-count">{(formData.location?.title || '').length}/100</span>
            </div>
            <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.location?.title || ''}
                      onChange={(e) => handleContactDetailChange('location', 'title', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="text" value={formData.location?.title || ''} readOnly />
                  )}
            </div>
          </div>

          <div className="contacts-edit-input-group">
            <div className="contacts-edit-input-header">
                  <span>Address</span>
                  <span className="contacts-edit-char-count">{(formData.location?.address || '').length}/200</span>
            </div>
            <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.location?.address || ''}
                      onChange={(e) => handleContactDetailChange('location', 'address', e.target.value)}
                      maxLength="200"
                    />
                  ) : (
                    <input type="text" value={formData.location?.address || ''} readOnly />
                  )}
            </div>
          </div>

          <div className="contacts-edit-input-group">
            <div className="contacts-edit-input-header">
                  <span>Subtext</span>
                  <span className="contacts-edit-char-count">{(formData.location?.subtext || '').length}/100</span>
            </div>
            <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.location?.subtext || ''}
                      onChange={(e) => handleContactDetailChange('location', 'subtext', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="text" value={formData.location?.subtext || ''} readOnly />
                  )}
                </div>
              </div>
            </div>

            {/* Phone */}
            <div className="contacts-edit-detail-group">
              <h4 style={{ marginBottom: '10px', color: '#666' }}>Phone</h4>
              <div className="contacts-edit-input-group">
                <div className="contacts-edit-input-header">
                  <span>Title</span>
                  <span className="contacts-edit-char-count">{(formData.phone?.title || '').length}/100</span>
                </div>
                <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.phone?.title || ''}
                      onChange={(e) => handleContactDetailChange('phone', 'title', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="text" value={formData.phone?.title || ''} readOnly />
                  )}
                </div>
              </div>
              
              <div className="contacts-edit-input-group">
                <div className="contacts-edit-input-header">
                  <span>Phone Number</span>
                  <span className="contacts-edit-char-count">{(formData.phone?.number || '').length}/50</span>
                </div>
                <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="tel"
                      value={formData.phone?.number || ''}
                      onChange={(e) => handleContactDetailChange('phone', 'number', e.target.value)}
                      maxLength="50"
                    />
                  ) : (
                    <input type="tel" value={formData.phone?.number || ''} readOnly />
                  )}
            </div>
          </div>

          <div className="contacts-edit-input-group">
            <div className="contacts-edit-input-header">
                  <span>Subtext</span>
                  <span className="contacts-edit-char-count">{(formData.phone?.subtext || '').length}/100</span>
                </div>
                <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.phone?.subtext || ''}
                      onChange={(e) => handleContactDetailChange('phone', 'subtext', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="text" value={formData.phone?.subtext || ''} readOnly />
                  )}
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="contacts-edit-detail-group">
              <h4 style={{ marginBottom: '10px', color: '#666' }}>Email</h4>
              <div className="contacts-edit-input-group">
                <div className="contacts-edit-input-header">
                  <span>Title</span>
                  <span className="contacts-edit-char-count">{(formData.email?.title || '').length}/100</span>
                </div>
                <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.email?.title || ''}
                      onChange={(e) => handleContactDetailChange('email', 'title', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="text" value={formData.email?.title || ''} readOnly />
                  )}
                </div>
              </div>
              
              <div className="contacts-edit-input-group">
                <div className="contacts-edit-input-header">
                  <span>Email Address</span>
                  <span className="contacts-edit-char-count">{(formData.email?.address || '').length}/100</span>
                </div>
                <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="email"
                      value={formData.email?.address || ''}
                      onChange={(e) => handleContactDetailChange('email', 'address', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="email" value={formData.email?.address || ''} readOnly />
                  )}
                </div>
              </div>
              
              <div className="contacts-edit-input-group">
                <div className="contacts-edit-input-header">
                  <span>Subtext</span>
                  <span className="contacts-edit-char-count">{(formData.email?.subtext || '').length}/100</span>
            </div>
            <div className="contacts-edit-input-field">
                  {editMode ? (
                    <input
                      type="text"
                      value={formData.email?.subtext || ''}
                      onChange={(e) => handleContactDetailChange('email', 'subtext', e.target.value)}
                      maxLength="100"
                    />
                  ) : (
                    <input type="text" value={formData.email?.subtext || ''} readOnly />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Update Button Section */}
          {editMode && (
            <div className="contacts-edit-update-section">
              <div className="contacts-edit-update-divider"></div>
              <div className="contacts-edit-update-actions">
                <button 
                  className="contacts-edit-update-button" 
                  onClick={handleSave} 
                  disabled={loading}
                  style={{
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
                    marginRight: '12px'
                  }}
                >
                  {loading ? 'Updating...' : 'Update Contacts'}
                </button>
                <button 
                  className="contacts-edit-cancel-button" 
                  onClick={handleCancel} 
                  disabled={loading}
                  style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '6px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactsEdit; 