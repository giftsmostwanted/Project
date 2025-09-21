import React, { useState, useRef } from 'react';
import './ImageUpload.css';

const ImageUpload = ({ onImageSelect, selectedImage, placeholder = "Upload image from device" }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(selectedImage || null);
  const fileInputRef = useRef(null);

  const handleFiles = (files) => {
    if (files && files[0]) {
      const file = files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target.result;
        setPreview(imageUrl);
        onImageSelect(file, imageUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setPreview(null);
    onImageSelect(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-upload-container">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        style={{ display: 'none' }}
      />
      
      {preview ? (
        <div className="image-preview">
          <img src={preview} alt="Preview" className="preview-image" />
          <div className="image-overlay">
            <button
              type="button"
              className="change-image-btn"
              onClick={onButtonClick}
            >
              Change Image
            </button>
            <button
              type="button"
              className="remove-image-btn"
              onClick={removeImage}
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`image-upload-area ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
        >
          <div className="upload-content">
            <div className="upload-icon">📁</div>
            <p className="upload-text">{placeholder}</p>
            <p className="upload-subtext">
              Drag and drop an image here, or click to select
            </p>
            <p className="upload-formats">
              Supports: JPG, PNG, GIF, WebP (Max 5MB)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
