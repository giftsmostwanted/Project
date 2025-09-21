import React, { useState, useEffect, useRef } from 'react';
import './TopBidderEdit.css';

const TopBidderEdit = () => {
  const [topBidders, setTopBidders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editingBidder, setEditingBidder] = useState(null);
  const [isAddingBidder, setIsAddingBidder] = useState(false);
  
  // Form states for adding/editing
  const [formData, setFormData] = useState({
    name: '',
    bid: '',
    item: '',
    image: ''
  });
  
  const fileInputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Fetch top bidders data
  useEffect(() => {
    fetchTopBidders();
  }, []);

  const fetchTopBidders = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/top-bidders`);
      if (!response.ok) {
        throw new Error('Failed to fetch top bidders');
      }
      const data = await response.json();
      const biddersData = data.data || data;
      setTopBidders(Array.isArray(biddersData) ? biddersData : []);
    } catch (err) {
      setError('Failed to load top bidders data');
      console.error('Error fetching top bidders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (file) => {
    if (!file) return;
    
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target.result);
      setFormData(prev => ({ ...prev, image: e.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleImageUpload(file);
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

  const handleAddBidder = () => {
    setIsAddingBidder(true);
    setEditingBidder(null);
    setFormData({
      name: '',
      bid: '',
      item: '',
      image: ''
    });
    setImagePreview(null);
    setError(null);
    setSuccess(null);
  };

  const handleEditBidder = (bidder) => {
    setEditingBidder(bidder);
    setIsAddingBidder(false);
    setFormData({
      name: bidder.name || '',
      bid: bidder.bid || '',
      item: bidder.item || '',
      image: bidder.image || ''
    });
    setImagePreview(bidder.image || null);
    setError(null);
    setSuccess(null);
  };

  const handleCancel = () => {
    setIsAddingBidder(false);
    setEditingBidder(null);
    setFormData({
      name: '',
      bid: '',
      item: '',
      image: ''
    });
    setImagePreview(null);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.bid.trim() || !formData.item.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    if (!formData.image) {
      setError('Please upload an image');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const url = editingBidder 
        ? `${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/top-bidders/${editingBidder.id}` 
        : `${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/top-bidders`;
      
      const method = editingBidder ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to save bidder');
      }

      setSuccess(editingBidder ? 'Bidder updated successfully!' : 'Bidder added successfully!');
      await fetchTopBidders();
      handleCancel();
    } catch (err) {
      setError('Failed to save bidder');
      console.error('Error saving bidder:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBidder = async (bidderId) => {
    if (!window.confirm('Are you sure you want to delete this bidder?')) {
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/top-bidders/${bidderId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete bidder');
      }

      setSuccess('Bidder deleted successfully!');
      await fetchTopBidders();
    } catch (err) {
      setError('Failed to delete bidder');
      console.error('Error deleting bidder:', err);
    } finally {
      setLoading(false);
    }
  };

  // Reorder logic
  const handleReorder = async (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= topBidders.length) return;
    const newBidders = [...topBidders];
    const [movedBidder] = newBidders.splice(fromIndex, 1);
    newBidders.splice(toIndex, 0, movedBidder);
    setTopBidders(newBidders);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/top-bidders/reorder`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bidders: newBidders.map((b, idx) => ({ id: b.id, display_order: idx })) })
      });
      if (!response.ok) throw new Error('Failed to reorder bidders');
    } catch (err) {
      setError('Failed to reorder bidders');
      console.error('Error reordering bidders:', err);
      await fetchTopBidders(); // revert
    }
  };

  return (
    <div className="top-bidder-edit-container">
      <div className="top-bidder-edit-section-card">
        <div className="top-bidder-edit-section-header">
          <h2 className="top-bidder-edit-section-title">Top Bidders Management</h2>
          <button 
            className="top-bidder-edit-add-bidder-btn" 
            onClick={handleAddBidder}
            disabled={isAddingBidder || editingBidder}
          >
            Add New Bidder
          </button>
        </div>

        <div className="top-bidder-edit-section-content">
          {success && <div className="top-bidder-edit-success-message">{success}</div>}
          {error && <div className="top-bidder-edit-error-message">{error}</div>}
          
          {loading && <div className="top-bidder-edit-loading-message">Loading...</div>}

          {/* Add/Edit Form */}
          {(isAddingBidder || editingBidder) && (
            <div className="top-bidder-edit-bidder-form-container">
              <h3 className="top-bidder-edit-form-title">
                {isAddingBidder ? 'Add New Bidder' : 'Edit Bidder'}
              </h3>
              
              <form onSubmit={handleSubmit} className="top-bidder-edit-bidder-form">
                <div className="top-bidder-edit-form-row">
                  <div className="top-bidder-edit-input-group">
                    <div className="top-bidder-edit-input-header">
                      <span>Bidder Name *</span>
                      <span className="top-bidder-edit-char-count">{formData.name.length}/100</span>
                    </div>
                    <div className="top-bidder-edit-input-field">
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        maxLength="100"
                        placeholder="Enter bidder name"
                        required
                      />
                    </div>
                  </div>

                  <div className="top-bidder-edit-input-group">
                    <div className="top-bidder-edit-input-header">
                      <span>Bid Amount *</span>
                      <span className="top-bidder-edit-char-count">{formData.bid.length}/20</span>
                    </div>
                    <div className="top-bidder-edit-input-field">
                      <input
                        type="text"
                        value={formData.bid}
                        onChange={(e) => handleInputChange('bid', e.target.value)}
                        maxLength="20"
                        placeholder="e.g., 32000"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="top-bidder-edit-input-group">
                  <div className="top-bidder-edit-input-header">
                    <span>Item Description *</span>
                    <span className="top-bidder-edit-char-count">{formData.item.length}/200</span>
                  </div>
                  <div className="top-bidder-edit-input-field">
                    <input
                      type="text"
                      value={formData.item}
                      onChange={(e) => handleInputChange('item', e.target.value)}
                      maxLength="200"
                      placeholder="e.g., Master vase made in Turkey"
                      required
                    />
                  </div>
                </div>

                <div className="top-bidder-edit-input-group">
                  <div className="top-bidder-edit-input-header">
                    <span>Bidder Image *</span>
                  </div>
                  <div 
                    className={`top-bidder-edit-image-upload-area ${isDragOver ? 'top-bidder-edit-drag-over' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {imagePreview ? (
                      <div className="top-bidder-edit-image-preview-container">
                        <img src={imagePreview} alt="Preview" className="top-bidder-edit-image-preview" />
                        <button 
                          type="button" 
                          className="top-bidder-edit-change-image-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                        >
                          Change Image
                        </button>
                      </div>
                    ) : (
                      <div className="top-bidder-edit-upload-placeholder">
                        <div className="top-bidder-edit-upload-icon">📷</div>
                        <p>Click to upload or drag and drop</p>
                        <p className="top-bidder-edit-upload-hint">PNG, JPG, GIF up to 5MB</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    style={{ display: 'none' }}
                  />
                </div>

                <div className="top-bidder-edit-form-actions">
                  <button type="submit" className="top-bidder-edit-save-btn" disabled={loading}>
                    {loading ? 'Saving...' : (editingBidder ? 'Update Bidder' : 'Add Bidder')}
                  </button>
                  <button type="button" className="top-bidder-edit-cancel-btn" onClick={handleCancel}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Bidders List */}
          {!isAddingBidder && !editingBidder && (
            <div className="top-bidder-edit-bidders-list">
              <h3 className="top-bidder-edit-list-title">Current Top Bidders</h3>
              
              {topBidders.length === 0 ? (
                <div className="top-bidder-edit-empty-state">
                  <p>No top bidders found. Click "Add New Bidder" to get started.</p>
                </div>
              ) : (
                <div className="top-bidder-edit-bidders-grid">
                  {topBidders.map((bidder, index) => (
                    <div key={bidder.id} className="top-bidder-edit-bidder-card">
                      <div className="top-bidder-edit-bidder-image">
                        <img src={bidder.image} alt={bidder.name} />
                      </div>
                      <div className="top-bidder-edit-bidder-details">
                        <h4 className="top-bidder-edit-bidder-name">{bidder.name}</h4>
                        <p className="top-bidder-edit-bidder-bid">Won bid by ₹{bidder.bid}</p>
                        <p className="top-bidder-edit-bidder-item">{bidder.item}</p>
                      </div>
                      <div className="top-bidder-edit-bidder-actions">
                        <button 
                          className="top-bidder-edit-edit-btn"
                          onClick={() => handleEditBidder(bidder)}
                        >
                          Edit
                        </button>
                        <button 
                          className="top-bidder-edit-delete-btn"
                          onClick={() => handleDeleteBidder(bidder.id)}
                        >
                          Delete
                        </button>
                      </div>
                      <div className="top-bidder-edit-reorder-controls">
                        {index > 0 && (
                          <button 
                            className="top-bidder-edit-move-up-btn"
                            onClick={() => handleReorder(index, index - 1)}
                          >
                            ↑
                          </button>
                        )}
                        {index < topBidders.length - 1 && (
                          <button 
                            className="top-bidder-edit-move-down-btn"
                            onClick={() => handleReorder(index, index + 1)}
                          >
                            ↓
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBidderEdit; 