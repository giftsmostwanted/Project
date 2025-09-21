import React, { useState, useRef, useEffect } from 'react';
import { auctionAPI, getDeletedAuctions, restoreDeletedAuction, permanentlyDeleteAuction, clearAllDeletedAuctions, productAPI } from '../../../services/api';
import './AddtoAuction.css';
import { useAuction } from '../../../context/AuctionContext';

const AddtoAuction = () => {
  const { 
    auctionItems,
    loading,
    error,
    getLiveAuctions, 
    getScheduledAuctions,
    getCompletedAuctions,
    loadAuctions
  } = useAuction();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    prodId: '',
    images: [],
    basePrice: '',
    reservePrice: '',
    estimatedValue: '',
    startDate: '',
    endDate: '',
    incrementValue: '',
    extensionRule: '',
    status: '',
    visibility: '',
    condition: '',
    location: '',
    variantType: 'Select',
    variantValue: 'Select',
    size: 'Select',
    stones: 'Select',
    plating: 'Select',
    weight: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [editingAuctionId, setEditingAuctionId] = useState(null);
  const [deletedAuctions, setDeletedAuctions] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('live');
  const [showProductModal, setShowProductModal] = useState(false);
  const [productList, setProductList] = useState([]);
  const [productLoading, setProductLoading] = useState(false);
  const [productError, setProductError] = useState('');

  // Load deleted auctions from database on component mount
  useEffect(() => {
    loadDeletedAuctions();
    loadAuctions(); // Also load fresh auction data
  }, []);

  // Load deleted auctions from database
  const loadDeletedAuctions = async () => {
    try {
      const data = await getDeletedAuctions();
      setDeletedAuctions(data);
    } catch (error) {
      console.error('Error loading deleted auctions:', error);
      setErrors({ submit: 'Failed to load deleted auctions' });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    // Clear success message when user starts editing
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleImageUpload = (file) => {
    if (file) {
      // Check if we already have 6 images
      if (formData.images.length >= 6) {
        alert('Maximum 6 images allowed. Please remove an image first or replace an existing one.');
        return;
      }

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
        setFormData(prev => {
          const newImages = [...prev.images, e.target.result];
          // Set the newly added image as preview
          setImagePreview(e.target.result);
          setSelectedImageIndex(newImages.length - 1); // Select the new image
          return {
            ...prev,
            images: newImages
          };
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageUpload(file);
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

  const handleImageUploadClick = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== selectedImageIndex)
    }));
    setImagePreview(null);
    setSelectedImageIndex(0);
  };

  const removeAllImages = () => {
    setFormData(prev => ({
      ...prev,
      images: []
    }));
    setImagePreview(null);
    setSelectedImageIndex(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const selectImage = (index) => {
    if (index < formData.images.length) {
      setSelectedImageIndex(index);
      setImagePreview(formData.images[index]);
    }
  };

  const nextImage = () => {
    if (formData.images.length > 0) {
      const nextIndex = (selectedImageIndex + 1) % formData.images.length;
      selectImage(nextIndex);
    }
  };

  const prevImage = () => {
    if (formData.images.length > 0) {
      const prevIndex = selectedImageIndex === 0 ? formData.images.length - 1 : selectedImageIndex - 1;
      selectImage(prevIndex);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Auction title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category || formData.category === 'Select') newErrors.category = 'Category is required';
    if (!formData.basePrice) newErrors.basePrice = 'Base price is required';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    if (!formData.status) newErrors.status = 'Status is required';
    if (!formData.visibility) newErrors.visibility = 'Visibility is required';
    
    // Validate new product attributes (optional for now)
    // if (!formData.variantType || formData.variantType === 'Select') newErrors.variantType = 'Variant Type is required';
    // if (!formData.variantValue || formData.variantValue === 'Select') newErrors.variantValue = 'Variant Value is required';
    // if (!formData.size || formData.size === 'Select') newErrors.size = 'Size is required';
    // if (!formData.stones || formData.stones === 'Select') newErrors.stones = 'Stones is required';
    // if (!formData.plating || formData.plating === 'Select') newErrors.plating = 'Plating is required';
    // if (!formData.weight.trim()) newErrors.weight = 'Weight is required';
    // if (!formData.prodId.trim()) newErrors.prodId = 'Product ID is required';
    
    // Validate end date is after start date
    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      if (endDate <= startDate) {
        newErrors.endDate = 'End date must be after start date';
      }
    }
    
    // Validate base price is positive
    if (formData.basePrice && parseFloat(formData.basePrice) <= 0) {
      newErrors.basePrice = 'Base price must be greater than 0';
    }
    
    // Validate reserve price is greater than base price
    // Reserve price validation removed - can be any value
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Generate SKU for the auction
      const auctionSku = generateSKU(
        formData.variantValue,
        formData.plating,
        formData.category,
        formData.stones,
        formData.prodId
      );

      const auctionData = {
        title: formData.name.trim(),
        description: formData.description.trim(),
        starting_price: parseFloat(formData.basePrice),
        current_price: editingAuctionId ? undefined : parseFloat(formData.basePrice), // Don't update current_price when editing
        reserve_price: formData.reservePrice ? parseFloat(formData.reservePrice) : null,
        start_date: formData.startDate,
        end_date: formData.endDate,
        status: formData.status,
        images: formData.images,
        category: formData.category,
        condition: formData.condition || '',
        location: formData.location || '',
        variant_type: (formData.variantType && formData.variantType !== 'Select') ? formData.variantType : null,
        variant_value: (formData.variantValue && formData.variantValue !== 'Select') ? formData.variantValue : null,
        size: (formData.size && formData.size !== 'Select') ? formData.size : null,
        stones: (formData.stones && formData.stones !== 'Select') ? formData.stones : null,
        plating: (formData.plating && formData.plating !== 'Select') ? formData.plating : null,
        weight: formData.weight || '',
        sku: auctionSku,
        prod_id: formData.prodId || '00001'
      };

      if (editingAuctionId) {
        // Update existing auction
        console.log('Updating auction with data:', auctionData);
        console.log('End date being sent:', auctionData.end_date);
        await auctionAPI.updateAuction(editingAuctionId, auctionData);
        setSuccessMessage('Auction updated successfully!');
      } else {
        // Create new auction
        await auctionAPI.createAuction(auctionData);
        setSuccessMessage('Auction item added successfully!');
      }
      
      // Refresh auction list from database
      await loadAuctions();
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        category: '',
        prodId: '',
        images: [],
        basePrice: '',
        reservePrice: '',
        estimatedValue: '',
        startDate: '',
        endDate: '',
        incrementValue: '',
        extensionRule: '',
        status: '',
        visibility: '',
        condition: '',
        location: '',
        variantType: 'Select',
        variantValue: 'Select',
        size: 'Select',
        stones: 'Select',
        plating: 'Select',
        weight: ''
      });
      
      // Reset image preview and editing state
      setImagePreview(null);
      setEditingAuctionId(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
      
    } catch (error) {
      console.error('Error saving auction item:', error);
      setErrors({ submit: `Failed to ${editingAuctionId ? 'update' : 'add'} auction item. Please try again.` });
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateEndTime = (endDate) => {
    if (!endDate) return '';
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return 'Ended';
    if (diffDays === 1) return '1 day';
    return `${diffDays} days`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: '2-digit' 
    });
  };

  const handleAddExistingProduct = () => {
    setShowProductModal(true);
  };

  const handleEditDescription = () => {
    // This would typically enable editing mode
    alert('Edit mode feature coming soon!');
  };

  const handleEditAuction = (item) => {
    // Get all images from the auction item
    const auctionImages = item.images && item.images.length > 0 ? item.images : [getFirstImage(item)];
    
    // Debug logging for dates
    console.log('Original start date:', item.start_date || item.startDate);
    console.log('Original end date:', item.end_date || item.endDate);
    console.log('Formatted start date:', formatDateForInput(item.start_date || item.startDate));
    console.log('Formatted end date:', formatDateForInput(item.end_date || item.endDate));
    
    // Set editing state
    setEditingAuctionId(item.id);
    
    // Populate form with existing auction data
    setFormData({
      name: getTitle(item),
      description: item.description || '',
      category: item.category || '',
      prodId: item.prodId || '',
      images: auctionImages,
      basePrice: getBasePrice(item).toString(),
      reservePrice: getReservePrice(item)?.toString() || '',
      estimatedValue: item.estimatedValue?.toString() || '',
      startDate: formatDateForInput(item.start_date || item.startDate),
      endDate: formatDateForInput(item.end_date || item.endDate),
      incrementValue: item.incrementValue?.toString() || '1000',
      extensionRule: item.extensionRule || '',
      status: item.status || '',
      visibility: item.visibility || '',
      condition: item.condition || '',
      location: item.location || '',
      variantType: item.variant_type || 'Select',
      variantValue: item.variant_value || 'Select',
      size: item.size || 'Select',
      stones: item.stones || 'Select',
      plating: item.plating || 'Select',
      weight: item.weight || ''
    });
    
    // Set the first image as preview and select it
    setImagePreview(auctionImages[0]);
    setSelectedImageIndex(0);
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Show success message
    setSuccessMessage('Auction data loaded for editing. Update the fields and submit to save changes.');
  };

  const handleDeleteAuction = async (item) => {
    if (window.confirm(`Are you sure you want to delete "${getTitle(item)}"? This action can be undone from the Deleted Auctions section.`)) {
      try {
        // Delete from active auctions (this will move it to deleted_auctions table)
        await auctionAPI.deleteAuction(item.id);
        
        // Reload deleted auctions to show the newly deleted item
        await loadDeletedAuctions();
        
        setSuccessMessage('Auction moved to deleted section successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error('Error deleting auction:', error);
        setErrors({ submit: 'Failed to delete auction. Please try again.' });
      }
    }
  };

  const handleCancelEdit = () => {
    // Reset form
    setFormData({
      name: '',
      description: '',
      category: '',
      prodId: '',
      images: [],
      basePrice: '',
      reservePrice: '',
      estimatedValue: '',
      startDate: '',
      endDate: '',
      incrementValue: '',
      extensionRule: '',
      status: '',
      visibility: '',
      condition: '',
      location: '',
      variantType: 'Select',
      variantValue: 'Select',
      size: 'Select',
      stones: 'Select',
      plating: 'Select',
      weight: ''
    });
    
    // Reset image preview and editing state
    setImagePreview(null);
    setEditingAuctionId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    // Clear any messages
    setSuccessMessage('');
    setErrors({});
  };

  const handleRestoreAuction = async (deletedItem) => {
    if (window.confirm(`Are you sure you want to restore "${getTitle(deletedItem)}"?`)) {
      try {
        // Restore from deleted auctions
        await restoreDeletedAuction(deletedItem.id);
        
        // Reload deleted auctions to update the list
        await loadDeletedAuctions();
        await loadAuctions();
        
        setSuccessMessage('Auction restored successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error('Error restoring auction:', error);
        setErrors({ submit: 'Failed to restore auction. Please try again.' });
      }
    }
  };

  const handlePermanentlyDelete = async (deletedItem) => {
    if (window.confirm(`Are you sure you want to permanently delete "${getTitle(deletedItem)}"? This action cannot be undone.`)) {
      try {
        // Permanently delete from deleted auctions
        await permanentlyDeleteAuction(deletedItem.id);
        
        // Reload deleted auctions to update the list
        await loadDeletedAuctions();
        await loadAuctions();
        
        setSuccessMessage('Auction permanently deleted!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error('Error permanently deleting auction:', error);
        setErrors({ submit: 'Failed to permanently delete auction. Please try again.' });
      }
    }
  };

  const handleClearAllDeleted = async () => {
    if (window.confirm(`Are you sure you want to permanently delete all ${deletedAuctions.length} deleted auctions? This action cannot be undone.`)) {
      try {
        // Clear all deleted auctions from database
        await clearAllDeletedAuctions();
        
        // Clear local state
        setDeletedAuctions([]);
        
        // Refresh auction list from database
        await loadAuctions();
        
        setSuccessMessage('All deleted auctions cleared!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error('Error clearing all deleted auctions:', error);
        setErrors({ submit: 'Failed to clear deleted auctions. Please try again.' });
      }
    }
  };

  // Helper function to get the first image from images array
  const getFirstImage = (item) => {
    if (item.images && item.images.length > 0) {
      return item.images[0];
    }
    return item.image || 'https://placehold.co/400x400';
  };

  // Helper function to get the title
  const getTitle = (item) => {
    return item.title || item.name || 'Untitled Auction';
  };

  // Helper function to get the description
  const getDescription = (item) => {
    return item.description || item.desc || 'No description available';
  };

  // Helper function to get the category
  const getCategory = (item) => {
    return item.category || item.product_category || 'Uncategorized';
  };

  // Helper function to get the product ID
  const getProductId = (item) => {
    return item.product_id || item.prod_id || item.original_id || 'N/A';
  };

  // Helper function to get the current bid amount
  const getCurrentBid = (item) => {
    return item.current_price || item.currentBid || item.starting_price || item.basePrice || 0;
  };

  // Helper function to get the base price
  const getBasePrice = (item) => {
    return item.starting_price || item.basePrice || 0;
  };

  // Helper function to get the reserve price
  const getReservePrice = (item) => {
    return item.reserve_price || item.reservePrice || null;
  };

  // Helper function to format date for datetime-local input
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // Format as YYYY-MM-DDTHH:MM for datetime-local input
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // Helper function to format deletion date
  const formatDeletionDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Truncate description if too long
  const truncateDescription = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const liveAuctions = getLiveAuctions();
  const scheduledAuctions = getScheduledAuctions();
  const completedAuctions = getCompletedAuctions();

  // Debug logging
  console.log('Admin Page - All auction items:', auctionItems);
  console.log('Admin Page - Live auctions:', liveAuctions);
  console.log('Admin Page - Scheduled auctions:', scheduledAuctions);
  console.log('Admin Page - Completed auctions:', completedAuctions);

  // Fetch products when modal opens
  useEffect(() => {
    if (showProductModal) {
      setProductLoading(true);
      setProductError('');
      productAPI.getAllProducts()
        .then(data => setProductList(data))
        .catch(() => setProductError('Failed to load products'))
        .finally(() => setProductLoading(false));
    }
  }, [showProductModal]);

  // Handler for selecting a product
  const handleSelectProduct = (product) => {
    setFormData(prev => ({
      ...prev,
      name: product.title || product.name || '',
      description: product.description || '',
      category: product.category || '',
      prodId: product.productId || product.product_id || '',
      images: product.images || [],
      basePrice: product.price ? String(product.price) : '',
      variantType: product.variant_type || 'Select',
      variantValue: product.variant_value || 'Select',
      size: product.size || 'Select',
      stones: product.stones || 'Select',
      plating: product.plating || 'Select',
      weight: product.weight || ''
    }));
    setImagePreview(product.images && product.images[0] ? product.images[0] : null);
    setSelectedImageIndex(0);
    setShowProductModal(false);
  };

  // Add dropdown options
  const variantTypeOptions = ['Select', 'Gold', 'Silver'];
  const goldVariants = ['14', '18', '22', '24'];
  const silverVariants = ['925', '999'];
  const sizeOptions = ['Select', '2', '2.1', '2.2', '2.3', '2.5', '2.6', '2.7', '2.8', '2.9', '2.10', '2.11'];
  const stonesOptions = ['Select', 'Red', 'Green', 'Blue', 'Yellow', 'Pearl', 'White'];
  const platingOptions = ['Select', 'White', 'Gold', 'Rose'];

  // Add category options for product attributes
  const productCategoryOptions = [
    'Select',
    'Bangle',
    'Bracelet',
    'Pendant',
    'Anklet',
    'Nose Pin',
    'Necklace',
    'Earings',
    'Rings'
  ];
  
  const categoryOptions = productCategoryOptions;

  // Add mapping objects for SKU generation
  const variantMap = {
    "14": "G14",
    "18": "G18",
    "22": "G22",
    "24": "G24",
    "925": "S925",
    "999": "S999"
  };
  const platingMap = {
    "Rose": "R",
    "White": "W",
    "Gold": "G"
  };
  const categoryMap = {
    "Bangle": "BA",
    "Bracelet": "BR",
    "Pendant": "PE",
    "Anklet": "AN",
    "Nose Pin": "NP",
    "Necklace": "NE",
    "Earings": "EA",
    "Rings": "RI"
  };
  const stonesMap = {
    "Red": "R",
    "Green": "G",
    "Blue": "B",
    "Yellow": "Y",
    "Pearl": "P",
    "White": "W"
  };
  // SKU generator
  function generateSKU(variant, plating, category, stones, prodId) {
    // Handle cases where values are 'Select' or empty
    const v = (variant && variant !== 'Select') ? (variantMap[variant] || "") : "";
    const p = (plating && plating !== 'Select') ? (platingMap[plating] || "") : "";
    const c = (category && category !== 'Select') ? (categoryMap[category] || "") : "";
    const s = (stones && stones !== 'Select') ? (stonesMap[stones] || "") : "";
    const pid = prodId || "00001";
    return `PROD-${v}-${p}-${c}-${s}-${pid}`;
  }
  // Compute SKU live
  const sku = generateSKU(
    formData.variantValue,
    formData.plating,
    formData.category,
    formData.stones,
    formData.prodId
  );
  // On mount, auto-increment Prod ID (5 digits) if productList available
  useEffect(() => {
    if (productList && productList.length > 0) {
      const maxId = Math.max(...productList.map(p => parseInt(p.productId || p.prodId || '0', 10)));
      setFormData(prev => ({
        ...prev,
        prodId: String(maxId + 1).padStart(5, '0')
      }));
    } else {
      setFormData(prev => ({ ...prev, prodId: '00001' }));
    }
    // eslint-disable-next-line
  }, [productList]);

  return (
    <div className="auction-add-container">
      <div className="auction-add-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className="auction-add-title">
            {editingAuctionId ? 'Edit Auction' : 'Add to Auction'}
          </h2>
          <button 
            onClick={loadAuctions}
            disabled={loading}
            style={{
              padding: '8px 16px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'Loading...' : 'Refresh Data'}
          </button>
        </div>
        
        {error && (
          <div style={{ 
            padding: '10px', 
            background: '#fed7d7', 
            color: '#c53030', 
            borderRadius: '4px', 
            marginBottom: '20px' 
          }}>
            Error: {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="auction-add-content">
          {/* Success Message */}
          {successMessage && (
            <div className="success-message">
              {successMessage}
            </div>
          )}
          
          {/* Submit Error */}
          {errors.submit && (
            <div className="error-message">
              {errors.submit}
            </div>
          )}

          {/* Auction Product Title */}
          <div className="auction-add-input-group-title">
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter auction title"
              className={errors.name ? 'error' : ''}
              disabled={isSubmitting}
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
            <div className="auction-add-product-btn" onClick={handleAddExistingProduct}>
              <span>Add existing Product</span>
              <div className="auction-add-product-icon"></div>
            </div>
          </div>

          {/* Description */}
          <div className="auction-add-input-group-description">
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter description"
              className={errors.description ? 'error' : ''}
              rows="3"
              disabled={isSubmitting}
            />
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          {/* Product Attributes */}
          <h3 className="auction-add-section-subtitle">Product Attributes</h3>
          <div className="auction-add-product-details-section">
            {/* Variant Type and Variant in one row */}
            <div className="auction-details-row">
              <div className="auction-add-dropdown-input-group">
                <span className="auction-add-input-label">Variant Type</span>
                <select
                  name="variantType"
                  value={formData.variantType}
                  onChange={handleInputChange}
                  className={errors.variantType ? 'error' : ''}
                  disabled={isSubmitting}
                >
                  {variantTypeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                {errors.variantType && <span className="error-message">{errors.variantType}</span>}
              </div>
              <div className="auction-add-dropdown-input-group">
                <span className="auction-add-input-label">Variant</span>
                <select
                  name="variantValue"
                  value={formData.variantValue}
                  onChange={handleInputChange}
                  className={errors.variantValue ? 'error' : ''}
                  disabled={isSubmitting || formData.variantType === 'Select'}
                >
                  <option value="Select">Select</option>
                  {formData.variantType === 'Gold' && goldVariants.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  {formData.variantType === 'Silver' && silverVariants.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
                {errors.variantValue && <span className="error-message">{errors.variantValue}</span>}
              </div>
            </div>
          </div>

          {/* Plating and Stones in one row below */}
          <div className="auction-details-row">
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Plating</span>
              <select
                name="plating"
                value={formData.plating}
                onChange={handleInputChange}
                className={errors.plating ? 'error' : ''}
                disabled={isSubmitting}
              >
                {platingOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              {errors.plating && <span className="error-message">{errors.plating}</span>}
            </div>
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Stones</span>
              <select
                name="stones"
                value={formData.stones}
                onChange={handleInputChange}
                className={errors.stones ? 'error' : ''}
                disabled={isSubmitting}
              >
                {stonesOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              {errors.stones && <span className="error-message">{errors.stones}</span>}
            </div>
          </div>
          {/* Category and Size in one row below */}
          <div className="auction-details-row">
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Category</span>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className={errors.category ? 'error' : ''}
                disabled={isSubmitting}
              >
                {categoryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              {errors.category && <span className="error-message">{errors.category}</span>}
            </div>
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Size</span>
              <select
                name="size"
                value={formData.size}
                onChange={handleInputChange}
                className={errors.size ? 'error' : ''}
                disabled={isSubmitting}
              >
                {sizeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              {errors.size && <span className="error-message">{errors.size}</span>}
            </div>
          </div>
          {/* Weight and Prod ID (SKU) in one row below Category/Size */}
          <div className="auction-details-row">
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Weight</span>
              <input
                type="text"
                name="weight"
                value={formData.weight}
                onChange={handleInputChange}
                placeholder="e.g. 40gm"
                className={errors.weight ? 'error' : ''}
                disabled={isSubmitting}
                maxLength={20}
              />
              {errors.weight && <span className="error-message">{errors.weight}</span>}
            </div>
            <div className="auction-add-prod-id-input-group">
              <span className="auction-add-input-label">Prod ID (SKU)</span>
              <div className="auction-add-prod-id-field">
                <span className="auction-add-prod-id-prefix">PROD-</span>
                <input
                  type="text"
                  name="prodId"
                  value={formData.prodId}
                  onChange={handleInputChange}
                  placeholder="00001"
                  className="prod-id-input"
                  disabled={isSubmitting}
                  maxLength={5}
                />
                <span className="auction-add-prod-id-value">-{sku.split('-').slice(1).join('-')}</span>
              </div>
              {errors.prodId && <span className="error-message">{errors.prodId}</span>}
            </div>
          </div>

          {/* Product Details */}
          <h3 className="auction-add-section-subtitle">Product Details</h3>
          <div className="auction-add-product-details-section">
            <div className="auction-add-product-showcase-group">
              <span className="auction-add-input-label">Product Showcase</span>
              <div className="auction-add-product-showcase-numbers">
                {[1, 2, 3, 4, 5, 6].map((number) => (
                  <div 
                    key={number}
                    className={`auction-add-showcase-number ${selectedImageIndex === number - 1 ? 'active' : ''} ${formData.images.length >= number ? 'has-image' : ''}`}
                    onClick={() => selectImage(number - 1)}
                  >
                    {number}
                  </div>
                ))}
              </div>
              
              {/* Image Upload Area */}
              <div className="image-upload-area">
                {imagePreview ? (
                  <div className="image-preview-container">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="image-preview" 
                    />
                    
                    {/* Navigation arrows for multiple images */}
                    {formData.images.length > 1 && (
                      <>
                        <button 
                          type="button" 
                          className="image-nav-btn image-nav-prev"
                          onClick={prevImage}
                          disabled={isSubmitting}
                        >
                          <i className="fas fa-chevron-left"></i>
                        </button>
                        <button 
                          type="button" 
                          className="image-nav-btn image-nav-next"
                          onClick={nextImage}
                          disabled={isSubmitting}
                        >
                          <i className="fas fa-chevron-right"></i>
                        </button>
                        <div className="image-counter">
                          {selectedImageIndex + 1} / {formData.images.length}
                        </div>
                      </>
                    )}
                    
                    <div className="image-actions">
                      <button 
                        type="button" 
                        className="change-image-btn"
                        onClick={handleImageUploadClick}
                        disabled={isSubmitting}
                      >
                        {formData.images.length >= 6 ? 'Replace Image' : 'Add Image'}
                      </button>
                      <button 
                        type="button" 
                        className="remove-image-btn"
                        onClick={removeImage}
                        disabled={isSubmitting}
                      >
                        Remove
                      </button>
                      {formData.images.length > 1 && (
                        <button 
                          type="button" 
                          className="remove-all-images-btn"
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
                    className={`image-upload-dropzone ${isDragOver ? 'drag-over' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleImageUploadClick}
                  >
                    <div className="upload-icon">📷</div>
                    <p className="upload-text">Click to upload or drag and drop</p>
                    <p className="upload-hint">PNG, JPG, GIF up to 5MB (Max 6 images)</p>
                  </div>
                )}
                
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  style={{ display: 'none' }}
                  disabled={isSubmitting}
                />
              </div>
              
              {/* Image thumbnails */}
              {formData.images.length > 1 && (
                <div className="image-thumbnails">
                  {formData.images.map((image, index) => (
                    <div 
                      key={index}
                      className={`image-thumbnail ${selectedImageIndex === index ? 'active' : ''}`}
                      onClick={() => selectImage(index)}
                    >
                      <img src={image} alt={`Thumbnail ${index + 1}`} />
                      <div className="thumbnail-number">{index + 1}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="price-inputs-row">
              <div className="price-input-group">
                <input 
                  type="number" 
                  name="basePrice"
                  value={formData.basePrice}
                  onChange={handleInputChange}
                  placeholder="Base Price"
                  className={errors.basePrice ? 'error' : ''}
                  min="0"
                  step="100"
                  disabled={isSubmitting}
                />
                {errors.basePrice && <span className="error-message">{errors.basePrice}</span>}
              </div>
              <div className="price-input-group">
                <input 
                  type="number" 
                  name="reservePrice"
                  value={formData.reservePrice}
                  onChange={handleInputChange}
                  placeholder="Reserve Price (optional)"
                  min="0"
                  step="100"
                  disabled={isSubmitting}
                />
                {errors.reservePrice && <span className="error-message">{errors.reservePrice}</span>}
              </div>
              <div className="price-input-group">
                <input 
                  type="number" 
                  name="estimatedValue"
                  value={formData.estimatedValue}
                  onChange={handleInputChange}
                  placeholder="Estimated Value (optional)"
                  min="0"
                  step="100"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Auction Settings */}
          <h3 className="auction-add-section-subtitle">Auction Settings</h3>
          <div className="auction-add-settings-section">
            <div className="auction-add-date-time-row">
              <div className="auction-add-date-time-group">
                <span className="auction-add-input-label">Start Date & Time</span>
                <input 
                  type="datetime-local" 
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className={errors.startDate ? 'error' : ''}
                  disabled={isSubmitting}
                />
                {errors.startDate && <span className="error-message">{errors.startDate}</span>}
              </div>
              <div className="auction-add-date-time-group">
                <span className="auction-add-input-label">End Date & Time</span>
                <input 
                  type="datetime-local" 
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className={errors.endDate ? 'error' : ''}
                  disabled={isSubmitting}
                />
                {errors.endDate && <span className="error-message">{errors.endDate}</span>}
              </div>
            </div>
            <div className="auction-add-increment-extension-row">
              <div className="auction-add-increment-value-group">
                <span className="auction-add-input-label">Increment Value (₹)</span>
                <input 
                  type="number" 
                  name="incrementValue"
                  value={formData.incrementValue}
                  onChange={handleInputChange}
                  placeholder="Increment Value"
                  min="100"
                  step="100"
                  disabled={isSubmitting}
                />
              </div>
              <div className="dropdown-input-group">
                <div className="dropdown-field">
                  <select 
                    name="extensionRule"
                    value={formData.extensionRule}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  >
                    <option value="">Select Extension Rule</option>
                    <option value="auto">Auto Extend</option>
                    <option value="manual">Manual Extend</option>
                    <option value="none">No Extension</option>
                  </select>
                  <div className="dropdown-arrow"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Visibility and Status */}
          <h3 className="auction-add-section-subtitle">Visibility and Status</h3>
          <div className="auction-add-visibility-status-section">
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Status</span>
              <select 
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className={errors.status ? 'error' : ''}
                disabled={isSubmitting}
              >
                <option value="">Select Status</option>
                <option value="live">Live</option>
                <option value="scheduled">Scheduled</option>
                <option value="draft">Draft</option>
              </select>
              {errors.status && <span className="error-message">{errors.status}</span>}
            </div>
            <div className="auction-add-dropdown-input-group">
              <span className="auction-add-input-label">Visibility</span>
              <select 
                name="visibility"
                value={formData.visibility}
                onChange={handleInputChange}
                className={errors.visibility ? 'error' : ''}
                disabled={isSubmitting}
              >
                <option value="">Select Visibility</option>
                <option value="public">Public</option>
                <option value="private">Private</option>
                <option value="admin">Admin Only</option>
              </select>
              {errors.visibility && <span className="error-message">{errors.visibility}</span>}
            </div>
          </div>

          {/* Submit Button */}
          <div className="submit-buttons-row">
            <button 
              type="submit" 
              className="submit-button-auction" 
              disabled={isSubmitting}
            >
              {isSubmitting 
                ? (editingAuctionId ? 'Updating Auction...' : 'Adding Auction...') 
                : (editingAuctionId ? 'Update Auction' : 'Submit')
              }
            </button>
            {editingAuctionId && (
              <button 
                type="button" 
                className="cancel-edit-button" 
                onClick={handleCancelEdit}
                disabled={isSubmitting}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="auction-add-list-section">
        {/* Tab Navigation */}
        <div className="auction-add-tabs-container">
          <button 
            className={`auction-add-tab ${activeTab === 'live' ? 'active' : ''}`}
            onClick={() => setActiveTab('live')}
          >
            <div className="tab-icon auction-add-live-icon"></div>
            <span>Live Auctions</span>
            <div className="tab-count">{liveAuctions.length}</div>
          </button>
          <button 
            className={`auction-add-tab ${activeTab === 'scheduled' ? 'active' : ''}`}
            onClick={() => setActiveTab('scheduled')}
          >
            <div className="tab-icon auction-add-scheduled-icon"></div>
            <span>Scheduled Auctions</span>
            <div className="tab-count">{scheduledAuctions.length}</div>
          </button>
          <button 
            className={`auction-add-tab ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            <div className="tab-icon auction-add-completed-icon"></div>
            <span>Auction Results</span>
            <div className="tab-count">{completedAuctions.length}</div>
          </button>
          <button 
            className={`auction-add-tab ${activeTab === 'deleted' ? 'active' : ''}`}
            onClick={() => setActiveTab('deleted')}
          >
            <div className="tab-icon auction-add-deleted-icon"></div>
            <span>Deleted Auctions</span>
            <div className="tab-count">{deletedAuctions.length}</div>
          </button>
        </div>

        {/* Tab Content */}
        <div className="auction-add-tab-content">
          {/* Live Auctions Tab */}
          {activeTab === 'live' && (
            <div className="auction-tab-panel">
              <div className="tab-panel-header">
                <h3 className="auction-add-section-subtitle">Live Auctions</h3>
                <div className="tab-panel-stats">
                  <span className="stat-badge auction-add-live-badge">
                    {liveAuctions.length} Active
                  </span>
                </div>
              </div>
              <div className="auction-items-container">
                {loading ? (
                  <div className="no-auctions-message">
                    <p>Loading auctions...</p>
                  </div>
                ) : liveAuctions.length > 0 ? (
                  liveAuctions.map((item) => (
                    <AdminAuctionCard key={item.id} item={item} onEdit={handleEditAuction} onDelete={handleDeleteAuction} type="live" />
                  ))
                ) : (
                  <div className="no-auctions-message">
                    <p>No live auctions at the moment.</p>
                    <p>Add a new auction to see it here!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scheduled Auctions Tab */}
          {activeTab === 'scheduled' && (
            <div className="auction-tab-panel">
              <div className="tab-panel-header">
                <h3 className="auction-add-section-subtitle">Scheduled Auctions</h3>
                <div className="tab-panel-stats">
                  <span className="stat-badge auction-add-scheduled-badge">
                    {scheduledAuctions.length} Upcoming
                  </span>
                </div>
              </div>
              <div className="auction-items-container">
                {loading ? (
                  <div className="no-auctions-message">
                    <p>Loading auctions...</p>
                  </div>
                ) : scheduledAuctions.length > 0 ? (
                  scheduledAuctions.map((item) => (
                    <AdminAuctionCard key={item.id} item={item} onEdit={handleEditAuction} onDelete={handleDeleteAuction} type="scheduled" />
                  ))
                ) : (
                  <div className="no-auctions-message">
                    <p>No scheduled auctions at the moment.</p>
                    <p>Add a new auction to see it here!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Completed Auctions Tab */}
          {activeTab === 'completed' && (
            <div className="auction-tab-panel">
              <div className="tab-panel-header">
                <h3 className="auction-add-section-subtitle">Auction Results</h3>
                {completedAuctions.length > 0 && (
                  <div className="tab-panel-stats">
                    <span className="stat-badge auction-add-completed-badge">
                      {completedAuctions.length} Completed
                    </span>
                    <span className="stat-badge auction-add-revenue-badge">
                      ₹{completedAuctions.reduce((sum, item) => {
                        const price = parseFloat(item.current_price || item.currentBid || item.starting_price || 0);
                        return sum + price;
                      }, 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
              </div>
              <div className="auction-items-container">
                {loading ? (
                  <div className="no-auctions-message">
                    <p>Loading auctions...</p>
                  </div>
                ) : completedAuctions.length > 0 ? (
                  completedAuctions.map((item) => (
                    <AdminAuctionCard key={item.id} item={item} onEdit={handleEditAuction} onDelete={handleDeleteAuction} type="completed" />
                  ))
                ) : (
                  <div className="no-auctions-message">
                    <p>No completed auctions at the moment.</p>
                    <p>Completed auctions will appear here!</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Deleted Auctions Tab */}
          {activeTab === 'deleted' && (
            <div className="auction-tab-panel">
              <div className="tab-panel-header">
                <h3 className="auction-add-section-subtitle">Deleted Auctions</h3>
                {deletedAuctions.length > 0 && (
                  <div className="tab-panel-stats">
                    <span className="stat-badge auction-add-deleted-badge">
                      {deletedAuctions.length} Deleted
                    </span>
                    <button 
                      onClick={handleClearAllDeleted}
                      className="clear-all-deleted-button"
                      title="Permanently delete all deleted auctions"
                    >
                      <i className="fas fa-trash-alt"></i>
                      Delete All
                    </button>
                  </div>
                )}
              </div>
              <div className="auction-items-container">
                {loading ? (
                  <div className="no-auctions-message">
                    <p>Loading deleted auctions...</p>
                  </div>
                ) : deletedAuctions.length > 0 ? (
                  deletedAuctions.map((item) => (
                    <AdminAuctionCard key={item.original_id || item.id} item={item} onEdit={handleRestoreAuction} onDelete={handlePermanentlyDelete} type="deleted" />
                  ))
                ) : (
                  <div className="no-auctions-message">
                    <p>No deleted auctions at the moment.</p>
                    <p>Deleted auctions will appear here for restoration!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Deleted Auctions Section */}
      {deletedAuctions.length > 0 && (
        <div className="deleted-auctions-section">
          <div className="deleted-auctions-header">
            <div>
              <h3 className="deleted-section-title">
                <i className="fas fa-trash"></i>
                Deleted Auctions ({deletedAuctions.length})
              </h3>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              {deletedAuctions.length > 0 && (
                <button 
                  onClick={handleClearAllDeleted}
                  className="clear-all-deleted-button"
                  style={{ background: '#dc3545' }}
                  title="Permanently delete all deleted auctions"
                >
                  <i className="fas fa-trash-alt"></i>
                  Delete All
                </button>
              )}
            </div>
          </div>
          <div className="deleted-auctions-container">
            {deletedAuctions.map((item) => (
              <AdminAuctionCard key={item.original_id || item.id} item={item} onEdit={handleRestoreAuction} onDelete={handlePermanentlyDelete} type="deleted" />
            ))}
          </div>
        </div>
      )}

      {showProductModal && (
        <div className="product-modal-overlay" style={{position:'fixed',top:0,left:0,right:0,bottom:0,background:'rgba(0,0,0,0.4)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div className="product-modal" style={{background:'#fff',padding:24,borderRadius:8,maxHeight:'80vh',overflowY:'auto',minWidth:350,minHeight:200}}>
            <h2>Select a Product</h2>
            <button style={{position:'absolute',top:16,right:24,fontSize:20,background:'none',border:'none',cursor:'pointer'}} onClick={()=>setShowProductModal(false)}>&times;</button>
            {productLoading && <div>Loading products...</div>}
            {productError && <div style={{color:'red'}}>{productError}</div>}
            {!productLoading && !productError && (
              <ul style={{listStyle:'none',padding:0,maxHeight:400,overflowY:'auto'}}>
                {productList.length === 0 && <li>No products found.</li>}
                {productList.map(product => (
                  <li key={product.productId || product.id} style={{borderBottom:'1px solid #eee',padding:'8px 0',display:'flex',alignItems:'center',cursor:'pointer'}} onClick={()=>handleSelectProduct(product)}>
                    <img src={product.images && product.images[0] ? product.images[0] : 'https://placehold.co/60x60'} alt={product.title || product.name} style={{width:60,height:60,objectFit:'cover',borderRadius:6,marginRight:16}} />
                    <div>
                      <div style={{fontWeight:'bold'}}>{product.title || product.name}</div>
                      <div style={{fontSize:12,color:'#666'}}>{product.category}</div>
                      <div style={{fontSize:12,color:'#999'}}>ID: {product.productId || product.id}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Admin Auction Card Component with Multiple Image Support
const AdminAuctionCard = ({ item, onEdit, onDelete, type = 'live' }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Get all images from the auction item
  const getAllImages = (item) => {
    // Handle both full data structure and simplified deleted auction data
    if (item.images && item.images.length > 0) {
      return item.images;
    }
    if (item.image) {
      return [item.image];
    }
    return ['https://placehold.co/400x400'];
  };
  
  const imageArray = getAllImages(item);
  const currentImage = imageArray[currentImageIndex];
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

  // Auto-rotation for multiple images (every 6 seconds)
  useEffect(() => {
    if (!hasMultipleImages) return;
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % imageArray.length);
    }, 6000);
    
    return () => clearInterval(interval);
  }, [hasMultipleImages, imageArray.length]);

  // Helper functions
  const getTitle = (item) => {
    return item.title || item.name || 'Untitled Auction';
  };

  const getDescription = (item) => {
    return item.description || item.desc || 'No description available';
  };

  const getCategory = (item) => {
    return item.category || item.product_category || 'Uncategorized';
  };

  const getProductId = (item) => {
    return item.product_id || item.prod_id || item.original_id || 'N/A';
  };

  const getCurrentBid = (item) => {
    return item.current_price || item.currentBid || item.starting_price || item.basePrice || 0;
  };

  const getBasePrice = (item) => {
    return item.starting_price || item.basePrice || 0;
  };

  const getReservePrice = (item) => {
    return item.reserve_price || item.reservePrice || null;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: '2-digit' 
    });
  };

  const formatDeletionDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Truncate description if too long
  const truncateDescription = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Add helper functions for new fields in AdminAuctionCard
  const getVariantType = (item) => {
    return item.variant_type || 'N/A';
  };

  const getVariantValue = (item) => {
    return item.variant_value || 'N/A';
  };

  const getSize = (item) => {
    return item.size || 'N/A';
  };

  const getStones = (item) => {
    return item.stones || 'N/A';
  };

  const getPlating = (item) => {
    return item.plating || 'N/A';
  };

  const getWeight = (item) => {
    return item.weight || 'N/A';
  };

  const getSku = (item) => {
    return item.sku || 'N/A';
  };

  const getProdId = (item) => {
    return item.prod_id || item.prodId || 'N/A';
  };

  return (
    <div className={`admin-auction-item ${type}`}>
      <div className="admin-auction-image-container">
        <img src={currentImage} alt={getTitle(item)} className="admin-auction-item-image" />
        
        {/* Navigation arrows for multiple images */}
        {hasMultipleImages && (
          <>
            <button 
              className="admin-image-nav-btn admin-image-nav-prev"
              onClick={prevImage}
              aria-label="Previous image"
            />
            <button 
              className="admin-image-nav-btn admin-image-nav-next"
              onClick={nextImage}
              aria-label="Next image"
            />
            <div className="admin-image-counter">
              {currentImageIndex + 1} / {imageArray.length}
            </div>
          </>
        )}
        
        {/* Image indicators/dots */}
        {hasMultipleImages && (
          <div className="admin-image-indicators">
            {imageArray.map((_, index) => (
              <div 
                key={index}
                className={`admin-image-indicator ${currentImageIndex === index ? 'active' : ''}`}
                onClick={() => selectImage(index)}
              />
            ))}
          </div>
        )}
      </div>
      
      <div className="admin-auction-item-details">
        <div className="admin-auction-item-content">
          <div className="admin-auction-item-title-group">
            <div className="admin-auction-item-title">{getTitle(item)}</div>
            <div className="admin-auction-item-date">
              {formatDate(item.start_date || item.startDate)} - {formatDate(item.end_date || item.endDate)}
            </div>
            {type === 'completed' && (
              <div className="completion-date">
                Completed: {formatDate(item.end_date || item.endDate)}
              </div>
            )}
            {type === 'deleted' && (
              <div className="deletion-date">
                Deleted: {formatDeletionDate(item.deletedAt)}
              </div>
            )}
          </div>
          
          {/* Product Details Section */}
          <div className="admin-product-details">
            <div className="admin-product-info">
              <div className="admin-info-label">SKU</div>
              <div className="admin-info-value">{getSku(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Product ID</div>
              <div className="admin-info-value">#{getProdId(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Category</div>
              <div className="admin-info-value">{getCategory(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Variant</div>
              <div className="admin-info-value">{getVariantType(item)} {getVariantValue(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Size</div>
              <div className="admin-info-value">{getSize(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Stones</div>
              <div className="admin-info-value">{getStones(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Plating</div>
              <div className="admin-info-value">{getPlating(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Weight</div>
              <div className="admin-info-value">{getWeight(item)}</div>
            </div>
            <div className="admin-product-info">
              <div className="admin-info-label">Description</div>
              <div className="admin-info-value description-text">
                {truncateDescription(getDescription(item))}
              </div>
            </div>
          </div>
          
          <div className="admin-auction-prices">
            <div className="admin-price-info">
              <div className="admin-price-label">Starting Price</div>
              <div className="admin-price-value">₹{getBasePrice(item).toLocaleString('en-IN')}</div>
            </div>
            <div className="admin-price-info">
              <div className="admin-price-label">Reserve Price</div>
              <div className="admin-price-value">₹{getReservePrice(item)?.toLocaleString('en-IN') || 'N/A'}</div>
            </div>
            <div className="admin-price-info">
              <div className="admin-price-label">Current Price</div>
              <div className="admin-price-value">₹{getCurrentBid(item).toLocaleString('en-IN')}</div>
            </div>
            {type === 'completed' && (
              <div className="admin-price-info">
                <div className="admin-price-label">Final Sale Price</div>
                <div className="admin-price-value final-sale-price">₹{getCurrentBid(item).toLocaleString('en-IN')}</div>
              </div>
            )}
          </div>
          <div className="admin-auction-actions">
            {type === 'live' && (
              <div className="admin-live-indicator">
                <div className="admin-live-dot"></div>
                <div className="admin-live-text">LIVE</div>
              </div>
            )}
            {type === 'completed' && (
              <div className="admin-completed-indicator">
                <div className="admin-completed-dot"></div>
                <div className="admin-completed-text">COMPLETED</div>
              </div>
            )}
            {type === 'deleted' && (
              <div className="admin-deleted-indicator">
                <div className="admin-deleted-dot"></div>
                <div className="admin-deleted-text">DELETED</div>
              </div>
            )}
            <div className="admin-action-buttons">
              {type === 'deleted' ? (
                <>
                  <button 
                    onClick={() => onEdit(item)}
                    className="admin-restore-button"
                    title="Restore Auction"
                  >
                    <i className="fas fa-undo"></i>
                    Restore
                  </button>
                  <button 
                    onClick={() => onDelete(item)}
                    className="admin-permanent-delete-button"
                    title="Permanently Delete"
                  >
                    <i className="fas fa-trash-alt"></i>
                    Delete Forever
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => onEdit(item)}
                    className="admin-edit-button"
                    title="Edit Auction"
                  >
                    <i className="fas fa-edit"></i>
                    Edit
                  </button>
                  <button 
                    onClick={() => onDelete(item)}
                    className="admin-delete-button"
                    title="Delete Auction"
                  >
                    <i className="fas fa-trash"></i>
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddtoAuction; 