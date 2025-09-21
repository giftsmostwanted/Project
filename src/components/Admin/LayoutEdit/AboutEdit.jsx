import React, { useState, useEffect, useRef } from 'react';
import './AboutEdit.css';
import { useAbout } from '../../../context/AboutContext';

const AboutEdit = () => {
  const { aboutData, loading, error, saveAboutData } = useAbout();
  const fileInputRef = useRef(null);
  const whatWeDoFileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    about_description: '',
    main_image: '',
    what_we_do_image: '',
    team_description: '',
    our_story: '',
    overlay_text: '',
    what_we_do: '',
    mission_values: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [mainImages, setMainImages] = useState([]);
  const [whatWeDoImages, setWhatWeDoImages] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isWhatWeDoDragOver, setIsWhatWeDoDragOver] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedWhatWeDoImageIndex, setSelectedWhatWeDoImageIndex] = useState(0);
  const [imagePreview, setImagePreview] = useState(null);
  const [whatWeDoImagePreview, setWhatWeDoImagePreview] = useState(null);

  // Team members state
  const [teamMembers, setTeamMembers] = useState([]);
  const [editingTeamMember, setEditingTeamMember] = useState(null);
  const [isAddingTeamMember, setIsAddingTeamMember] = useState(false);

  // Add at the top, after useState, useEffect, useRef
  const teamImageInputRef = useRef(null);
  const [isTeamImageDragOver, setIsTeamImageDragOver] = useState(false);

  // Load data when component mounts
  useEffect(() => {
    if (aboutData) {
      setFormData({
        about_description: aboutData.about_description || '',
        main_image: aboutData.main_image || '',
        what_we_do_image: aboutData.what_we_do_image || '',
        team_description: aboutData.team_description || '',
        our_story: aboutData.our_story || '',
        overlay_text: aboutData.overlay_text || '',
        what_we_do: aboutData.what_we_do || '',
        mission_values: aboutData.mission_values || ''
      });
      
      // Initialize main images from existing data
      if (aboutData.main_images && Array.isArray(aboutData.main_images)) {
        setMainImages(aboutData.main_images);
        setImagePreview(aboutData.main_images[0] || null);
        setSelectedImageIndex(0);
      } else if (aboutData.main_image) {
        setMainImages([aboutData.main_image]);
        setImagePreview(aboutData.main_image);
        setSelectedImageIndex(0);
      }

      // Initialize what we do images from existing data
      if (aboutData.what_we_do_images && Array.isArray(aboutData.what_we_do_images)) {
        setWhatWeDoImages(aboutData.what_we_do_images);
        setWhatWeDoImagePreview(aboutData.what_we_do_images[0] || null);
        setSelectedWhatWeDoImageIndex(0);
      } else if (aboutData.what_we_do_image) {
        setWhatWeDoImages([aboutData.what_we_do_image]);
        setWhatWeDoImagePreview(aboutData.what_we_do_image);
        setSelectedWhatWeDoImageIndex(0);
      }
    }
  }, [aboutData]);

  // Load team members
  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/about/team`);
      if (response.ok) {
        const data = await response.json();
        setTeamMembers(Array.isArray(data.data || data) ? (data.data || data) : []);
      } else {
        setTeamMembers([]);
      }
    } catch (error) {
      console.error('Error fetching team members:', error);
      setTeamMembers([]);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Main Images upload handlers
  const handleImageUpload = (file) => {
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
        setMainImages(prevImages => {
          if (prevImages.length >= 6) {
            alert('Maximum 6 images allowed. Please remove an image first or replace an existing one.');
            return prevImages;
          }
          const newImages = [...prevImages, e.target.result];
          setImagePreview(e.target.result);
          setSelectedImageIndex(newImages.length - 1);
          // Update form data with the first image as main image if this is the first image
          if (newImages.length === 1) {
            setFormData(prev => ({
              ...prev,
              main_image: e.target.result
            }));
          }
          return newImages;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // What We Do Images upload handlers
  const handleWhatWeDoImageUpload = (file) => {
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
        setWhatWeDoImages(prevImages => {
          if (prevImages.length >= 6) {
            alert('Maximum 6 images allowed. Please remove an image first or replace an existing one.');
            return prevImages;
          }
          const newImages = [...prevImages, e.target.result];
          setWhatWeDoImagePreview(e.target.result);
          setSelectedWhatWeDoImageIndex(newImages.length - 1);
          // Update form data with the first image as what we do image if this is the first image
          if (newImages.length === 1) {
            setFormData(prev => ({
              ...prev,
              what_we_do_image: e.target.result
            }));
          }
          return newImages;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleWhatWeDoFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleWhatWeDoImageUpload(file);
    }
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
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleWhatWeDoDragOver = (e) => {
    e.preventDefault();
    setIsWhatWeDoDragOver(true);
  };

  const handleWhatWeDoDragLeave = (e) => {
    e.preventDefault();
    setIsWhatWeDoDragOver(false);
  };

  const handleWhatWeDoDrop = (e) => {
    e.preventDefault();
    setIsWhatWeDoDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleWhatWeDoImageUpload(file);
    }
  };

  const handleImageUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleWhatWeDoImageUploadClick = () => {
    whatWeDoFileInputRef.current?.click();
  };

  const removeImage = () => {
    const newImages = mainImages.filter((_, index) => index !== selectedImageIndex);
    setMainImages(newImages);
    if (newImages.length > 0) {
      setImagePreview(newImages[0]);
      setSelectedImageIndex(0);
      // Update main image if we removed the first one
      setFormData(prev => ({
        ...prev,
        main_image: newImages[0]
      }));
    } else {
      setImagePreview(null);
      setSelectedImageIndex(0);
      setFormData(prev => ({
        ...prev,
        main_image: ''
      }));
    }
  };

  const removeWhatWeDoImage = () => {
    const newImages = whatWeDoImages.filter((_, index) => index !== selectedWhatWeDoImageIndex);
    setWhatWeDoImages(newImages);
    if (newImages.length > 0) {
      setWhatWeDoImagePreview(newImages[0]);
      setSelectedWhatWeDoImageIndex(0);
      // Update what we do image if we removed the first one
      setFormData(prev => ({
        ...prev,
        what_we_do_image: newImages[0]
      }));
    } else {
      setWhatWeDoImagePreview(null);
      setSelectedWhatWeDoImageIndex(0);
      setFormData(prev => ({
        ...prev,
        what_we_do_image: ''
      }));
    }
  };

  const removeAllImages = () => {
    setMainImages([]);
    setImagePreview(null);
    setSelectedImageIndex(0);
    setFormData(prev => ({
      ...prev,
      main_image: ''
    }));
  };

  const removeAllWhatWeDoImages = () => {
    setWhatWeDoImages([]);
    setWhatWeDoImagePreview(null);
    setSelectedWhatWeDoImageIndex(0);
    setFormData(prev => ({
      ...prev,
      what_we_do_image: ''
    }));
  };

  const selectImage = (index) => {
    if (index >= 0 && index < mainImages.length) {
      setSelectedImageIndex(index);
      setImagePreview(mainImages[index]);
      setFormData(prev => ({
        ...prev,
        main_image: mainImages[index]
      }));
    }
  };

  const selectWhatWeDoImage = (index) => {
    if (index >= 0 && index < whatWeDoImages.length) {
      setSelectedWhatWeDoImageIndex(index);
      setWhatWeDoImagePreview(whatWeDoImages[index]);
      setFormData(prev => ({
        ...prev,
        what_we_do_image: whatWeDoImages[index]
      }));
    }
  };

  const nextImage = () => {
    if (mainImages.length > 1) {
      const nextIndex = (selectedImageIndex + 1) % mainImages.length;
      selectImage(nextIndex);
    }
  };

  const prevImage = () => {
    if (mainImages.length > 1) {
      const prevIndex = selectedImageIndex === 0 ? mainImages.length - 1 : selectedImageIndex - 1;
      selectImage(prevIndex);
    }
  };

  const nextWhatWeDoImage = () => {
    if (whatWeDoImages.length > 1) {
      const nextIndex = (selectedWhatWeDoImageIndex + 1) % whatWeDoImages.length;
      selectWhatWeDoImage(nextIndex);
    }
  };

  const prevWhatWeDoImage = () => {
    if (whatWeDoImages.length > 1) {
      const prevIndex = selectedWhatWeDoImageIndex === 0 ? whatWeDoImages.length - 1 : selectedWhatWeDoImageIndex - 1;
      selectWhatWeDoImage(prevIndex);
    }
  };

  // Team member handlers
  const handleAddTeamMember = () => {
    setEditingTeamMember({
      id: null,
      name: '',
      designation: '',
      quote: '',
      image: ''
    });
    setIsAddingTeamMember(true);
  };

  const handleEditTeamMember = (member) => {
    setEditingTeamMember({ ...member });
    setIsAddingTeamMember(false);
  };

  const handleCancelTeamMember = () => {
    setEditingTeamMember(null);
    setIsAddingTeamMember(false);
  };

  const handleSaveTeamMember = async () => {
    if (!editingTeamMember.name || !editingTeamMember.designation) {
      alert('Name and designation are required');
      return;
    }

    try {
      const url = isAddingTeamMember 
        ? `${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/about/team` 
        : `${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/about/team/${editingTeamMember.id}`;
      
      const method = isAddingTeamMember ? 'POST' : 'PUT';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          name: editingTeamMember.name,
          designation: editingTeamMember.designation,
          quote: editingTeamMember.quote,
          image: editingTeamMember.image
        })
      });

      if (response.ok) {
        await fetchTeamMembers();
        setEditingTeamMember(null);
        setIsAddingTeamMember(false);
        setSuccessMessage('Team member saved successfully!');
      } else {
        throw new Error('Failed to save team member');
      }
    } catch (error) {
      console.error('Error saving team member:', error);
      setErrorMessage('Failed to save team member. Please try again.');
    }
  };

  const handleDeleteTeamMember = async (id) => {
    if (!window.confirm('Are you sure you want to delete this team member?')) {
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/about/team/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchTeamMembers();
        setSuccessMessage('Team member deleted successfully!');
      } else {
        throw new Error('Failed to delete team member');
      }
    } catch (error) {
      console.error('Error deleting team member:', error);
      setErrorMessage('Failed to delete team member. Please try again.');
    }
  };

  const handleTeamMemberInputChange = (field, value) => {
    setEditingTeamMember(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTeamImageUpload = (file) => {
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
        return;
      }
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert('Image size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setEditingTeamMember((prev) => ({ ...prev, image: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTeamImageFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) handleTeamImageUpload(file);
  };

  const handleTeamImageUploadClick = () => {
    teamImageInputRef.current?.click();
  };

  const handleTeamImageDragOver = (e) => {
    e.preventDefault();
    setIsTeamImageDragOver(true);
  };

  const handleTeamImageDragLeave = (e) => {
    e.preventDefault();
    setIsTeamImageDragOver(false);
  };

  const handleTeamImageDrop = (e) => {
    e.preventDefault();
    setIsTeamImageDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleTeamImageUpload(file);
  };

  const removeTeamImage = () => {
    setEditingTeamMember((prev) => ({ ...prev, image: '' }));
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');
    
    try {
      const dataToSave = {
        ...formData,
        main_images: mainImages,
        what_we_do_images: whatWeDoImages
      };
      await saveAboutData(dataToSave);
      setSuccessMessage('About page data saved successfully!');
    } catch (error) {
      setErrorMessage('Failed to save about page data. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add auto-advance for main images
  useEffect(() => {
    if (mainImages.length > 1) {
      const interval = setInterval(() => {
        setSelectedImageIndex((prev) => (prev + 1) % mainImages.length);
        setImagePreview(mainImages[(selectedImageIndex + 1) % mainImages.length]);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [mainImages, selectedImageIndex]);

  // Add auto-advance for What We Do images
  useEffect(() => {
    if (whatWeDoImages.length > 1) {
      const interval = setInterval(() => {
        setSelectedWhatWeDoImageIndex((prev) => (prev + 1) % whatWeDoImages.length);
        setWhatWeDoImagePreview(whatWeDoImages[(selectedWhatWeDoImageIndex + 1) % whatWeDoImages.length]);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [whatWeDoImages, selectedWhatWeDoImageIndex]);

  if (loading) {
    return (
      <div className="about-edit-container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <p>Loading about page data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="about-edit-container">
        <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>
          <p>Error loading about page data: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="about-edit-container">
      <div className="about-edit-content-section">
        {/* Success/Error Messages */}
        {successMessage && (
          <div style={{ 
            padding: '10px', 
            marginBottom: '20px', 
            backgroundColor: '#d4edda', 
            color: '#155724', 
            borderRadius: '4px',
            border: '1px solid #c3e6cb'
          }}>
            {successMessage}
          </div>
        )}
        
        {errorMessage && (
          <div style={{ 
            padding: '10px', 
            marginBottom: '20px', 
            backgroundColor: '#f8d7da', 
            color: '#721c24', 
            borderRadius: '4px',
            border: '1px solid #f5c6cb'
          }}>
            {errorMessage}
          </div>
        )}

        {/* About Section */}
        <div className="about-edit-section-card">
          <div className="about-edit-section-content">
            <div className="about-edit-input-group">
              <div className="about-edit-input-header">
                <span>About Description</span>
                <span className="about-edit-char-count">{formData.about_description.length}/500</span>
              </div>
              <div className="about-edit-input-field">
                <textarea 
                  value={formData.about_description}
                  onChange={(e) => handleInputChange('about_description', e.target.value)}
                  placeholder="Enter about description..."
                  style={{ 
                    width: '100%', 
                    minHeight: '80px', 
                    resize: 'vertical',
                    border: 'none',
                    outline: 'none',
                    fontFamily: 'inherit',
                    fontSize: 'inherit'
                  }}
                />
              </div>
            </div>

            <div className="about-edit-input-group">
              <div className="about-edit-input-header">
                <span>Our Story</span>
                <span className="about-edit-char-count">{formData.our_story.length}/1000</span>
              </div>
              <div className="about-edit-input-field">
                <textarea 
                  value={formData.our_story}
                  onChange={(e) => handleInputChange('our_story', e.target.value)}
                  placeholder="Enter our story content... (Use \n for line breaks)"
                  style={{ 
                    width: '100%', 
                    minHeight: '120px', 
                    resize: 'vertical',
                    border: 'none',
                    outline: 'none',
                    fontFamily: 'inherit',
                    fontSize: 'inherit'
                  }}
                />
              </div>
            </div>

            {/* Main Images Upload Section - Product Showcase Style */}
            <div className="about-edit-input-group">
              <div className="about-edit-input-header">
                <span>Main Images</span>
                <span className="about-edit-char-count">{mainImages.length}/6 images</span>
              </div>
              
              <div className="about-edit-main-images-showcase">
                <div className="about-edit-image-number-selector">
                  {[1, 2, 3, 4, 5, 6].map((number) => (
                    <div 
                      key={number}
                      className={`about-edit-image-number ${selectedImageIndex === number - 1 ? 'about-edit-selected' : ''} ${mainImages.length >= number ? 'about-edit-has-image' : ''}`}
                      onClick={() => selectImage(number - 1)}
                    >
                      <div className="about-edit-number-text">{number}</div>
                    </div>
                  ))}
                </div>
                
                {/* Image Upload Area */}
                <div className="about-edit-image-upload-area">
                  {imagePreview ? (
                    <div className="about-edit-image-preview-container">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="about-edit-image-preview" 
                      />
                      
                      {/* Navigation arrows for multiple images */}
                      {mainImages.length > 1 && (
                        <>
                          <button 
                            type="button" 
                            className="about-edit-image-nav-btn about-edit-image-nav-prev"
                            onClick={prevImage}
                            disabled={isSubmitting}
                          >
                            ‹
                          </button>
                          <button 
                            type="button" 
                            className="about-edit-image-nav-btn about-edit-image-nav-next"
                            onClick={nextImage}
                            disabled={isSubmitting}
                          >
                            ›
                          </button>
                          <div className="about-edit-image-counter">
                            {selectedImageIndex + 1} / {mainImages.length}
                          </div>
                        </>
                      )}
                      
                      <div className="about-edit-image-actions">
                        <button 
                          type="button" 
                          className="about-edit-change-image-btn"
                          onClick={handleImageUploadClick}
                          disabled={isSubmitting}
                        >
                          {mainImages.length >= 6 ? 'Replace Image' : 'Add Image'}
                        </button>
                        <button 
                          type="button" 
                          className="about-edit-remove-image-btn"
                          onClick={removeImage}
                          disabled={isSubmitting}
                        >
                          Remove
                        </button>
                        {mainImages.length > 1 && (
                          <button 
                            type="button" 
                            className="about-edit-remove-all-images-btn"
                            onClick={removeAllImages}
                            disabled={isSubmitting}
                          >
                            Remove All
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div 
                      className={`about-edit-image-upload-dropzone ${isDragOver ? 'about-edit-drag-over' : ''}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={handleImageUploadClick}
                    >
                      <div className="about-edit-upload-icon">📷</div>
                      <p className="about-edit-upload-text">Click to upload or drag and drop</p>
                      <p className="about-edit-upload-hint">PNG, JPG, GIF up to 5MB (Max 6 images)</p>
                    </div>
                  )}
                  
                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                    disabled={isSubmitting}
                  />
                </div>
                
                {/* Image thumbnails */}
                {mainImages.length > 1 && (
                  <div className="about-edit-image-thumbnails">
                    {mainImages.map((image, index) => (
                      <div 
                        key={index}
                        className={`about-edit-image-thumbnail ${selectedImageIndex === index ? 'about-edit-active' : ''}`}
                        onClick={() => selectImage(index)}
                      >
                        <img src={image} alt={`Thumbnail ${index + 1}`} />
                        <div className="about-edit-thumbnail-number">{index + 1}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Image count display */}
            {mainImages.length > 0 && (
              <div style={{ textAlign: 'center', fontWeight: 600, marginBottom: 8 }}>
                Image {selectedImageIndex + 1} of {mainImages.length}
              </div>
            )}

            {/* What We Do Images Upload Section - Product Showcase Style */}
            <div className="about-edit-input-group">
              <div className="about-edit-input-header">
                <span>What We Do Images</span>
                <span className="about-edit-char-count">{whatWeDoImages.length}/6 images</span>
              </div>
              
              <div className="about-edit-main-images-showcase">
                <div className="about-edit-image-number-selector">
                  {[1, 2, 3, 4, 5, 6].map((number) => (
                    <div 
                      key={number}
                      className={`about-edit-image-number ${selectedWhatWeDoImageIndex === number - 1 ? 'about-edit-selected' : ''} ${whatWeDoImages.length >= number ? 'about-edit-has-image' : ''}`}
                      onClick={() => selectWhatWeDoImage(number - 1)}
                    >
                      <div className="about-edit-number-text">{number}</div>
                    </div>
                  ))}
                </div>
                
                {/* Image Upload Area */}
                <div className="about-edit-image-upload-area">
                  {whatWeDoImagePreview ? (
                    <div className="about-edit-image-preview-container">
                      <img 
                        src={whatWeDoImagePreview} 
                        alt="What We Do Preview" 
                        className="about-edit-image-preview" 
                      />
                      
                      {/* Navigation arrows for multiple images */}
                      {whatWeDoImages.length > 1 && (
                        <>
                          <button 
                            type="button" 
                            className="about-edit-image-nav-btn about-edit-image-nav-prev"
                            onClick={prevWhatWeDoImage}
                            disabled={isSubmitting}
                          >
                            ‹
                          </button>
                          <button 
                            type="button" 
                            className="about-edit-image-nav-btn about-edit-image-nav-next"
                            onClick={nextWhatWeDoImage}
                            disabled={isSubmitting}
                          >
                            ›
                          </button>
                          <div className="about-edit-image-counter">
                            {selectedWhatWeDoImageIndex + 1} / {whatWeDoImages.length}
                          </div>
                        </>
                      )}
                      
                      <div className="about-edit-image-actions">
                        <button 
                          type="button" 
                          className="about-edit-change-image-btn"
                          onClick={handleWhatWeDoImageUploadClick}
                          disabled={isSubmitting}
                        >
                          {whatWeDoImages.length >= 6 ? 'Replace Image' : 'Add Image'}
                        </button>
                        <button 
                          type="button" 
                          className="about-edit-remove-image-btn"
                          onClick={removeWhatWeDoImage}
                          disabled={isSubmitting}
                        >
                          Remove
                        </button>
                        {whatWeDoImages.length > 1 && (
                          <button 
                            type="button" 
                            className="about-edit-remove-all-images-btn"
                            onClick={removeAllWhatWeDoImages}
                            disabled={isSubmitting}
                          >
                            Remove All
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div 
                      className={`about-edit-image-upload-dropzone ${isWhatWeDoDragOver ? 'about-edit-drag-over' : ''}`}
                      onDragOver={handleWhatWeDoDragOver}
                      onDragLeave={handleWhatWeDoDragLeave}
                      onDrop={handleWhatWeDoDrop}
                      onClick={handleWhatWeDoImageUploadClick}
                    >
                      <div className="about-edit-upload-icon">📷</div>
                      <p className="about-edit-upload-text">Click to upload or drag and drop</p>
                      <p className="about-edit-upload-hint">PNG, JPG, GIF up to 5MB (Max 6 images)</p>
                    </div>
                  )}
                  
                  {/* Hidden file input */}
                  <input
                    ref={whatWeDoFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleWhatWeDoFileSelect}
                    style={{ display: 'none' }}
                    disabled={isSubmitting}
                  />
                </div>
                
                {/* Image thumbnails */}
                {whatWeDoImages.length > 1 && (
                  <div className="about-edit-image-thumbnails">
                    {whatWeDoImages.map((image, index) => (
                      <div 
                        key={index}
                        className={`about-edit-image-thumbnail ${selectedWhatWeDoImageIndex === index ? 'about-edit-active' : ''}`}
                        onClick={() => selectWhatWeDoImage(index)}
                      >
                        <img src={image} alt={`What We Do Thumbnail ${index + 1}`} />
                        <div className="about-edit-thumbnail-number">{index + 1}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Image count display */}
            {whatWeDoImages.length > 0 && (
              <div style={{ textAlign: 'center', fontWeight: 600, marginBottom: 8 }}>
                Image {selectedWhatWeDoImageIndex + 1} of {whatWeDoImages.length}
              </div>
            )}

            <div className="about-edit-input-group">
              <div className="about-edit-input-header">
                <span>Team Description</span>
                <span className="about-edit-char-count">{formData.team_description.length}/500</span>
              </div>
              <div className="about-edit-input-field">
                <textarea 
                  value={formData.team_description}
                  onChange={(e) => handleInputChange('team_description', e.target.value)}
                  placeholder="Enter team description..."
                  style={{ 
                    width: '100%', 
                    minHeight: '80px', 
                    resize: 'vertical',
                    border: 'none',
                    outline: 'none',
                    fontFamily: 'inherit',
                    fontSize: 'inherit'
                  }}
                />
              </div>
            </div>

            {/* Team Members Section */}
            <div className="about-edit-input-group">
              <div className="about-edit-input-header">
                <span>Meet the Team</span>
                <button 
                  onClick={handleAddTeamMember}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#DBBA80',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  + Add Team Member
                </button>
              </div>
              
              {/* Team Members List */}
              <div className="about-edit-team-members-list">
                {teamMembers.map((member) => (
                  <div key={member.id} className="about-edit-team-member-card">
                    <div className="about-edit-member-image-container">
                      <img 
                        src={member.image || 'https://placehold.co/275x237'} 
                        alt={member.name}
                        className="about-edit-member-image"
                      />
              </div>
                    <div className="about-edit-member-details">
                      <h4>{member.name}</h4>
                      <p className="about-edit-designation">{member.designation}</p>
                      <p className="about-edit-quote">"{ member.quote}"</p>
            </div>
                    <div className="about-edit-member-actions">
                      <button 
                        onClick={() => handleEditTeamMember(member)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#007bff',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          marginRight: '8px'
                        }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteTeamMember(member.id)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Team Member Edit Form */}
              {editingTeamMember && (
                <div className="about-edit-team-member-edit-form">
                  <h3>{isAddingTeamMember ? 'Add New Team Member' : 'Edit Team Member'}</h3>
                  <div className="about-edit-form-row">
                    <div className="about-edit-form-group">
                      <label>Name *</label>
                      <input
                        type="text"
                        value={editingTeamMember.name}
                        onChange={(e) => handleTeamMemberInputChange('name', e.target.value)}
                        placeholder="Enter team member name"
                        required
                      />
                    </div>
                    <div className="about-edit-form-group">
                      <label>Designation *</label>
                      <input
                        type="text"
                        value={editingTeamMember.designation}
                        onChange={(e) => handleTeamMemberInputChange('designation', e.target.value)}
                        placeholder="Enter designation"
                        required
                      />
                    </div>
                  </div>
                  <div className="about-edit-form-group">
                    <label>Quote</label>
                    <textarea
                      value={editingTeamMember.quote}
                      onChange={(e) => handleTeamMemberInputChange('quote', e.target.value)}
                      placeholder="Enter team member quote"
                      rows="3"
                    />
                  </div>
                  <div className="about-edit-form-group">
                    <label>Image</label>
                    {editingTeamMember.image ? (
                      <div style={{ position: 'relative', width: '120px', height: '120px', marginBottom: '10px' }}>
                        <img
                          src={editingTeamMember.image}
                          alt="Preview"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid #ccc' }}
                        />
                        <button
                          type="button"
                          onClick={removeTeamImage}
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            background: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: 24,
                            height: 24,
                            cursor: 'pointer',
                            fontWeight: 'bold',
                          }}
                          title="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`about-edit-image-upload-dropzone ${isTeamImageDragOver ? 'about-edit-drag-over' : ''}`}
                        style={{ width: '120px', height: '120px', border: '2px dashed #ccc', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: '#fafafa', marginBottom: '10px' }}
                        onDragOver={handleTeamImageDragOver}
                        onDragLeave={handleTeamImageDragLeave}
                        onDrop={handleTeamImageDrop}
                        onClick={handleTeamImageUploadClick}
                      >
                        <span style={{ color: '#888', fontSize: 32 }}>📷</span>
                      </div>
                    )}
                    <input
                      ref={teamImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleTeamImageFileSelect}
                      style={{ display: 'none' }}
                    />
                    <div style={{ fontSize: 12, color: '#888' }}>PNG, JPG, GIF up to 5MB</div>
                  </div>
                  <div className="about-edit-form-actions">
                    <button 
                      onClick={handleSaveTeamMember}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '600',
                        marginRight: '10px'
                      }}
                    >
                      {isAddingTeamMember ? 'Add Member' : 'Save Changes'}
                    </button>
                    <button 
                      onClick={handleCancelTeamMember}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Save Button */}
            <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                marginTop: '30px',
                padding: '20px'
              }}>
                <button
                  type="submit"
                  className="about-edit-submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutEdit; 