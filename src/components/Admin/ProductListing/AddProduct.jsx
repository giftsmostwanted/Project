import React, { useState, useRef, useEffect } from 'react';
import './AddProduct.css';
import { productAPI } from '../../../services/api';

const AddProduct = () => {
  const fileInputRef = useRef(null);
  const [stonesDropdownOpen, setStonesDropdownOpen] = useState(false);
  const stonesDropdownRef = useRef(null);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Select");
  const categoryDropdownRef = useRef(null);
  const [platingDropdownOpen, setPlatingDropdownOpen] = useState(false);
  const [selectedPlating, setSelectedPlating] = useState("Select");
  const platingDropdownRef = useRef(null);
  const [sizesDropdownOpen, setSizesDropdownOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("Select");
  const sizesDropdownRef = useRef(null);
  const [selectedStone, setSelectedStone] = useState("Select");
  const [selectedVariantType, setSelectedVariantType] = useState("Select");
  const [selectedVariant, setSelectedVariant] = useState("Select");
  const [variantTypeDropdownOpen, setVariantTypeDropdownOpen] = useState(false);
  const variantTypeDropdownRef = useRef(null);
  
  // Image upload state
  const [images, setImages] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Auto-incrementing Product ID
  const [nextProductId, setNextProductId] = useState(1);
  const [productId, setProductId] = useState("");
  
  // Initialize product ID on component mount
  useEffect(() => {
    getNextProductId();
  }, []);

  // Ensure productId is set when nextProductId changes
  useEffect(() => {
    if (!productId && nextProductId) {
      setProductId(String(nextProductId).padStart(5, '0'));
    }
  }, [productId, nextProductId]);
  
  const sizeOptions = [
    { size: "2", diameter: "50.8mm (Diameter)" },
    { size: "2.1", diameter: "52.4mm (Diameter)" },
    { size: "2.2", diameter: "54mm (Diameter)" },
    { size: "2.3", diameter: "55.6mm (Diameter)" },
    { size: "2.5", diameter: "58.7mm (Diameter)" },
    { size: "2.6", diameter: "60.3mm (Diameter)" },
    { size: "2.7", diameter: "61.9mm (Diameter)" },
    { size: "2.8", diameter: "63.5mm (Diameter)" },
    { size: "2.9", diameter: "65.1mm (Diameter)" },
    { size: "2.10", diameter: "66.7mm (Diameter)" },
    { size: "2.11", diameter: "68.3mm (Diameter)" },
  ];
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
  const [productTitle, setProductTitle] = useState("");
  const [description, setDescription] = useState("");
  const [productDetails, setProductDetails] = useState("");
  const [weight, setWeight] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [products, setProducts] = useState([]);
  const [selectedAudience, setSelectedAudience] = useState('Select');
  const [editingProductId, setEditingProductId] = useState(null);
  const [activeTab, setActiveTab] = useState('stored');
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [loadingDeleted, setLoadingDeleted] = useState(false);
  const [deletedError, setDeletedError] = useState('');

  // Get next available Product ID on component mount
  useEffect(() => {
    getNextProductId();
  }, []);

  // Ensure productId is set if it's empty
  useEffect(() => {
    if (!productId && nextProductId) {
      setProductId(String(nextProductId).padStart(5, '0'));
    }
  }, [productId, nextProductId]);

  // Function to get the next available Product ID
  const getNextProductId = async () => {
    try {
      console.log('Fetching products for next ID...');
      // Get all products to find the highest Product ID
      const products = await productAPI.getAllProducts();
      console.log('Products fetched:', products);
      
      if (products && products.length > 0) {
        const productCodes = products.map(p => {
          const code = p.product_code || p.productId || 0;
          console.log('Product code:', code, 'Type:', typeof code);
          return Number(code);
        }).filter(code => !isNaN(code) && code > 0);
        
        console.log('Valid product codes:', productCodes);
        
        const maxId = productCodes.length > 0 ? Math.max(...productCodes) : 0;
        console.log('Max ID found:', maxId);
        
        const nextId = maxId + 1;
        setNextProductId(nextId);
        setProductId(String(nextId).padStart(5, '0'));
        console.log('Set next product ID:', nextId, 'Formatted:', String(nextId).padStart(5, '0'));
      } else {
        console.log('No products found, starting from 1');
        setNextProductId(1);
        setProductId('00001');
      }
    } catch (error) {
      console.error('Error getting next Product ID:', error);
      // Fallback to starting from 1
      setNextProductId(1);
      setProductId('00001');
    }
  };

  // Function to update Product ID after successful submission
  const updateNextProductId = () => {
    const newId = nextProductId + 1;
    setNextProductId(newId);
    setProductId(String(newId).padStart(5, '0'));
  };

  // Image upload handlers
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
        setImages(prevImages => {
          if (prevImages.length >= 6) {
            alert('Maximum 6 images allowed. Please remove an image first or replace an existing one.');
            return prevImages;
          }
          const newImages = [...prevImages, e.target.result];
          setImagePreview(e.target.result);
          setSelectedImageIndex(newImages.length - 1);
          return newImages;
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
    const newImages = images.filter((_, index) => index !== selectedImageIndex);
    setImages(newImages);
    if (newImages.length > 0) {
      setImagePreview(newImages[0]);
      setSelectedImageIndex(0);
    } else {
      setImagePreview(null);
      setSelectedImageIndex(0);
    }
  };

  const removeAllImages = () => {
    setImages([]);
    setImagePreview(null);
    setSelectedImageIndex(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const selectImage = (index) => {
    if (index < images.length) {
      setSelectedImageIndex(index);
      setImagePreview(images[index]);
    }
  };

  const nextImage = () => {
    if (images.length > 0) {
      const nextIndex = (selectedImageIndex + 1) % images.length;
      selectImage(nextIndex);
    }
  };

  const prevImage = () => {
    if (images.length > 0) {
      const prevIndex = selectedImageIndex === 0 ? images.length - 1 : selectedImageIndex - 1;
      selectImage(prevIndex);
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        stonesDropdownRef.current &&
        !stonesDropdownRef.current.contains(event.target)
      ) {
        setStonesDropdownOpen(false);
      }
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target)
      ) {
        setCategoryDropdownOpen(false);
      }
      if (
        platingDropdownRef.current &&
        !platingDropdownRef.current.contains(event.target)
      ) {
        setPlatingDropdownOpen(false);
      }
      if (
        sizesDropdownRef.current &&
        !sizesDropdownRef.current.contains(event.target)
      ) {
        setSizesDropdownOpen(false);
      }
      if (
        variantTypeDropdownRef.current &&
        !variantTypeDropdownRef.current.contains(event.target)
      ) {
        setVariantTypeDropdownOpen(false);
      }
    }
    if (stonesDropdownOpen || categoryDropdownOpen || platingDropdownOpen || sizesDropdownOpen || variantTypeDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [stonesDropdownOpen, categoryDropdownOpen, platingDropdownOpen, sizesDropdownOpen, variantTypeDropdownOpen]);

  // Helper for checkmark SVG
  const Checkmark = () => (
    <span className="dropdown-checkmark">
      <svg viewBox="0 0 18 18"><polyline points="4,10 8,14 14,6" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
    </span>
  );

  function generateSKU(variant, plating, category, stones, productId) {
    const v = variantMap[variant] || "";
    const p = platingMap[plating] || "";
    const c = categoryMap[category] || "";
    const s = stonesMap[stones] || "";
    return `PROD-${v}-${p}-${c}-${s}-${productId}`;
  }
  const sku = generateSKU(selectedVariant, selectedPlating, selectedCategory, selectedStone, productId);

  // Fetch products
  const fetchProducts = async () => {
    try {
      const data = await productAPI.getAllProducts();
      setProducts(data);
    } catch (err) {
      // Optionally handle error
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchDeletedProducts(); // Load deleted products on component mount
  }, []);

  // Fetch deleted products
  const fetchDeletedProducts = async () => {
    setLoadingDeleted(true);
    setDeletedError('');
    try {
      const data = await productAPI.getDeletedProducts();
      setDeletedProducts(data);
    } catch (err) {
      setDeletedError('Failed to load deleted products.');
    } finally {
      setLoadingDeleted(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'deleted') {
      fetchDeletedProducts();
    }
  }, [activeTab]);

  // Restore and permanently delete handlers
  const handleRestoreProduct = async (id) => {
    try {
      await productAPI.restoreDeletedProduct(id);
      fetchDeletedProducts();
      fetchProducts();
    } catch (err) {
      alert('Failed to restore product.');
    }
  };
  const handlePermanentlyDeleteProduct = async (id) => {
    if (!window.confirm('Permanently delete this product? This cannot be undone.')) return;
    try {
      await productAPI.permanentlyDeleteProduct(id);
      fetchDeletedProducts();
    } catch (err) {
      alert('Failed to permanently delete product.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    
    // Debug logging to identify which field is missing
    const validationChecks = {
      productTitle: !productTitle.trim(),
      selectedVariantType: !selectedVariantType || selectedVariantType === 'Select',
      selectedVariant: !selectedVariant || selectedVariant === 'Select',
      selectedCategory: !selectedCategory || selectedCategory === 'Select',
      selectedPlating: !selectedPlating || selectedPlating === 'Select',
      selectedStone: !selectedStone || selectedStone === 'Select',
      selectedSize: !selectedSize || selectedSize === 'Select',
      selectedAudience: !selectedAudience || selectedAudience === 'Select',
      weight: !weight.trim(),
      price: !price,
      productId: !productId.trim()
    };
    
    console.log('Form validation checks:', validationChecks);
    console.log('Current form values:', {
      productTitle,
      selectedVariantType,
      selectedVariant,
      selectedCategory,
      selectedPlating,
      selectedStone,
      selectedSize,
      selectedAudience,
      weight,
      price,
      productId
    });
    
    const failedFields = Object.keys(validationChecks).filter(key => validationChecks[key]);
    
    if (failedFields.length > 0) {
      console.log('Failed validation fields:', failedFields);
      setErrorMsg(`Please fill all required fields. Missing: ${failedFields.join(', ')}`);
      return;
    }
    setLoading(true);
    try {
      const productData = {
        title: productTitle,
        description,
        details: productDetails,
        weight,
        price: Number(price),
        sku,
        product_code: Number(productId),
        variant_type: selectedVariantType,
        variant_value: selectedVariant,
        category: selectedCategory,
        plating: selectedPlating,
        stones: selectedStone,
        size: selectedSize,
        audience: selectedAudience,
        images: images, // Include images in the product data
      };
      if (editingProductId) {
        // Update existing product
        await productAPI.updateProduct(editingProductId, productData);
        setSuccessMsg('Product updated successfully!');
      } else {
        // Create new product
      await productAPI.createProduct(productData);
      setSuccessMsg('Product added successfully!');
      }
      fetchProducts(); // Refresh product list
      // Reset form
      setProductTitle('');
      setDescription('');
      setProductDetails('');
      setWeight('');
      setPrice('');
      setSelectedVariantType('Select');
      setSelectedVariant('Select');
      setSelectedCategory('Select');
      setSelectedPlating('Select');
      setSelectedStone('Select');
      setSelectedSize('Select');
      setSelectedAudience('Select');
      setImages([]);
      setImagePreview(null);
      setSelectedImageIndex(0);
      setEditingProductId(null);
      updateNextProductId();
    } catch (err) {
      setErrorMsg('Failed to ' + (editingProductId ? 'update' : 'add') + ' product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ProductImageCarousel: matches AuctionCard UX
  const ProductImageCarousel = ({ images = [], alt, id }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const imageArray = Array.isArray(images) ? images : [];
    const hasMultipleImages = imageArray.length > 1;
    const intervalRef = useRef();

    // Auto-rotation every 5 seconds
    useEffect(() => {
      if (!hasMultipleImages) return;
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % imageArray.length);
      }, 5000);
      return () => clearInterval(intervalRef.current);
    }, [hasMultipleImages, imageArray.length]);

    const nextImage = () => {
      if (hasMultipleImages) setCurrentIndex(prev => (prev + 1) % imageArray.length);
    };
    const prevImage = () => {
      if (hasMultipleImages) setCurrentIndex(prev => (prev === 0 ? imageArray.length - 1 : prev - 1));
    };
    const selectImage = (idx) => setCurrentIndex(idx);

    const currentImage = imageArray[currentIndex] || 'https://placehold.co/400x400?text=No+Image';

    return (
      <div className="product-table-carousel-container" style={{ width: 180, height: 180 }}>
        <img
          src={currentImage}
          alt={alt}
          style={{ width: 180, height: 180, objectFit: 'cover', borderRadius: 10, border: '1px solid #eee' }}
        />
        {hasMultipleImages && (
          <>
            {/* Arrows */}
            <button
              className="product-table-carousel-arrow product-table-carousel-arrow-left"
              onClick={prevImage}
              aria-label="Previous image"
            >&#8249;</button>
            <button
              className="product-table-carousel-arrow product-table-carousel-arrow-right"
              onClick={nextImage}
              aria-label="Next image"
            >&#8250;</button>
            {/* Dots */}
            <div className="product-table-carousel-dots">
              {imageArray.map((_, idx) => (
                <div
                  key={idx}
                  className={
                    'product-table-carousel-dot' + (currentIndex === idx ? ' product-table-carousel-dot-active' : '')
                  }
                  onClick={() => selectImage(idx)}
                />
              ))}
            </div>
            {/* Counter */}
            <div className="product-table-carousel-counter">
              {currentIndex + 1} / {imageArray.length}
            </div>
          </>
        )}
      </div>
    );
  };

  // Add handleDeleteProduct and handleEditProduct functions
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await productAPI.deleteProduct(id);
      fetchProducts();
      fetchDeletedProducts(); // Refresh deleted products list
    } catch (err) {
      alert('Failed to delete product.');
    }
  };

  const handleEditProduct = (product) => {
    setProductTitle(product.title || '');
    setDescription(product.description || '');
    setProductDetails(product.details || '');
    setWeight(product.weight || '');
    setPrice(product.price || '');
    setSelectedVariantType(product.variant_type || 'Select');
    setSelectedVariant(product.variant_value || 'Select');
    setSelectedCategory(product.category || 'Select');
    setSelectedPlating(product.plating || 'Select');
    setSelectedStone(product.stones || 'Select');
    setSelectedSize(product.size || 'Select');
    setSelectedAudience(product.audience || 'Select');
    setImages(Array.isArray(product.images) ? product.images : []);
    setImagePreview(Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : null);
    setSelectedImageIndex(0);
    setProductId(product.product_code ? String(product.product_code).padStart(5, '0') : '');
    setEditingProductId(product.id);
  };

  // Cancel edit handler
  const handleCancelEdit = () => {
    setProductTitle('');
    setDescription('');
    setProductDetails('');
    setWeight('');
    setPrice('');
    setSelectedVariantType('Select');
    setSelectedVariant('Select');
    setSelectedCategory('Select');
    setSelectedPlating('Select');
    setSelectedStone('Select');
    setSelectedSize('Select');
    setSelectedAudience('Select');
    setImages([]);
    setImagePreview(null);
    setSelectedImageIndex(0);
    setEditingProductId(null);
    setSuccessMsg('');
    setErrorMsg('');
  };

  // Extract unique filter options from products and deletedProducts
  const getUniqueOptions = (arr, key) => Array.from(new Set((Array.isArray(arr) ? arr : []).map(p => p[key]).filter(Boolean)));
  const storedCategories = getUniqueOptions(products, 'category');
  const storedVariants = getUniqueOptions(products, 'variant_type');
  const storedPlatings = getUniqueOptions(products, 'plating');
  const storedStones = getUniqueOptions(products, 'stones');
  const storedAudiences = getUniqueOptions(products, 'audience');
  const deletedCategories = getUniqueOptions(deletedProducts, 'category');
  const deletedVariants = getUniqueOptions(deletedProducts, 'variant_type');
  const deletedPlatings = getUniqueOptions(deletedProducts, 'plating');
  const deletedStones = getUniqueOptions(deletedProducts, 'stones');
  const deletedAudiences = getUniqueOptions(deletedProducts, 'audience');

  // Filter state
  const [storedFilter, setStoredFilter] = useState({ category: 'All', variant: 'All', plating: 'All', stones: 'All', audience: 'All' });
  const [deletedFilter, setDeletedFilter] = useState({ category: 'All', variant: 'All', plating: 'All', stones: 'All', audience: 'All' });

  // Filtered data
  const filteredStoredProducts = (Array.isArray(products) ? products : []).filter(p =>
    (storedFilter.category === 'All' || p.category === storedFilter.category) &&
    (storedFilter.variant === 'All' || p.variant_type === storedFilter.variant) &&
    (storedFilter.plating === 'All' || p.plating === storedFilter.plating) &&
    (storedFilter.stones === 'All' || p.stones === storedFilter.stones) &&
    (storedFilter.audience === 'All' || p.audience === storedFilter.audience)
  );
  const filteredDeletedProducts = (Array.isArray(deletedProducts) ? deletedProducts : []).filter(p =>
    (deletedFilter.category === 'All' || p.category === deletedFilter.category) &&
    (deletedFilter.variant === 'All' || p.variant_type === deletedFilter.variant) &&
    (deletedFilter.plating === 'All' || p.plating === deletedFilter.plating) &&
    (deletedFilter.stones === 'All' || p.stones === deletedFilter.stones) &&
    (deletedFilter.audience === 'All' || p.audience === deletedFilter.audience)
  );

  // Filter dropdown component
  const FilterDropdown = ({ label, options, value, onChange }) => (
    <div style={{ marginRight: 16, marginBottom: 8 }}>
      <label style={{ fontWeight: 500, marginRight: 6 }}>{label}:</label>
      <select value={value} onChange={onChange} style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #e3e3e3', fontSize: '1rem', background: '#faf8f3' }}>
        <option value="All">All</option>
        {options.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );

  // ProductAdminCard: Card UI for product display (carousel, details, actions)
  const ProductAdminCard = ({ product, onEdit, onDelete, type = 'stored' }) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : ['https://placehold.co/400x400?text=No+Image'];
    const hasMultipleImages = images.length > 1;
    const currentImage = images[currentImageIndex];

    // Auto-rotation for multiple images (every 5s)
    useEffect(() => {
      if (!hasMultipleImages) return;
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
      }, 5000);
      return () => clearInterval(interval);
    }, [hasMultipleImages, images.length]);

    const nextImage = () => {
      if (hasMultipleImages) setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };
    const prevImage = () => {
      if (hasMultipleImages) setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };
    const selectImage = (idx) => setCurrentImageIndex(idx);

    // Truncate description/details
    const truncate = (text, max = 100) => (text && text.length > max ? text.slice(0, max) + '...' : text);

    return (
      <div className={`admin-auction-item product-card ${type}`} style={{ marginBottom: 24 }}>
        <div className="admin-auction-image-container">
          <img src={currentImage} alt={product.title} className="admin-auction-item-image" />
          {hasMultipleImages && (
            <>
              <button className="admin-image-nav-btn admin-image-nav-prev" onClick={prevImage} aria-label="Previous image" />
              <button className="admin-image-nav-btn admin-image-nav-next" onClick={nextImage} aria-label="Next image" />
              <div className="admin-image-counter">{currentImageIndex + 1} / {images.length}</div>
              <div className="admin-image-indicators">
                {images.map((_, idx) => (
                  <div key={idx} className={`admin-image-indicator${currentImageIndex === idx ? ' active' : ''}`} onClick={() => selectImage(idx)} />
                ))}
              </div>
            </>
          )}
        </div>
        <div className="admin-auction-item-details">
          <div className="admin-auction-item-content">
            <div className="admin-auction-item-title-group">
              <div className="admin-auction-item-title">{product.title}</div>
              <div className="admin-auction-item-date">
                {type === 'stored' && product.created_at && `Created: ${new Date(product.created_at).toLocaleDateString()}`}
                {type === 'deleted' && product.deleted_at && `Deleted: ${new Date(product.deleted_at).toLocaleDateString()}`}
              </div>
            </div>
            <div className="admin-product-details">
              <div className="admin-product-info"><div className="admin-info-label">SKU</div><div className="admin-info-value">{product.sku}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Product Code</div><div className="admin-info-value">{product.product_code}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Category</div><div className="admin-info-value">{product.category}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Audience</div><div className="admin-info-value">{product.audience}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Size</div><div className="admin-info-value">{product.size}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Price</div><div className="admin-info-value">₹{product.price?.toLocaleString()}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Weight</div><div className="admin-info-value">{product.weight}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Variant</div><div className="admin-info-value">{product.variant_type} {product.variant_value}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Plating</div><div className="admin-info-value">{product.plating}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Stones</div><div className="admin-info-value">{product.stones}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Description</div><div className="admin-info-value description-text">{truncate(product.description, 120)}</div></div>
              <div className="admin-product-info"><div className="admin-info-label">Details</div><div className="admin-info-value description-text">{truncate(product.details, 120)}</div></div>
            </div>
          </div>
          <div className="admin-auction-actions">
            <div className="admin-action-buttons">
              {type === 'deleted' ? (
                <>
                  <button onClick={() => { console.log('Restore clicked', product); onEdit(product.id); }} className="admin-restore-button" title="Restore Product">Restore</button>
                  <button onClick={() => { console.log('Delete Forever clicked', product); onDelete(product.id); }} className="admin-permanent-delete-button" title="Delete Forever">Delete Forever</button>
                </>
              ) : (
                <>
                  <button onClick={() => { console.log('Edit clicked', product); onEdit(product); }} className="admin-edit-button" title="Edit Product">Edit</button>
                  <button onClick={() => { console.log('Delete clicked', product); onDelete(product.id); }} className="admin-delete-button" title="Delete Product">Delete</button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="add-product-card">
      <div className="add-product-content-area">
        <div className="add-product-title">Add Product</div>
        <div className="product-title-input-wrapper">
          <input
            type="text"
            className="product-title-input"
            placeholder="Product Title"
            value={productTitle}
            onChange={e => setProductTitle(e.target.value)}
            style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', fontSize: '1.1rem', fontWeight: 500, color: '#414141' }}
            maxLength={100}
          />
        </div>
        {successMsg && <div className="form-success-msg">{successMsg}</div>}
        {errorMsg && <div className="form-error-msg">{errorMsg}</div>}
        <form className="add-product-form-sections" onSubmit={handleSubmit}>
          <div className="input-group-row">
            <div className="product-showcase-section">
              <div className="product-showcase-group">
                <div className="product-showcase-header">
                  <div className="product-showcase-label">Product Showcase</div>
                  <div className="image-number-selector">
                    {[1, 2, 3, 4, 5, 6].map((number) => (
                      <div 
                        key={number}
                        className={`image-number ${selectedImageIndex === number - 1 ? 'selected' : ''} ${images.length >= number ? 'has-image' : ''}`}
                        onClick={() => selectImage(number - 1)}
                      >
                        <div className="number-text">{number}</div>
                      </div>
                    ))}
                  </div>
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
                      {images.length > 1 && (
                        <>
                          <button 
                            type="button" 
                            className="image-nav-btn image-nav-prev"
                            onClick={prevImage}
                            disabled={loading}
                          >
                            ‹
                          </button>
                          <button 
                            type="button" 
                            className="image-nav-btn image-nav-next"
                            onClick={nextImage}
                            disabled={loading}
                          >
                            ›
                          </button>
                          <div className="image-counter">
                            {selectedImageIndex + 1} / {images.length}
                          </div>
                        </>
                      )}
                      
                      <div className="image-actions">
                        <button 
                          type="button" 
                          className="change-image-btn"
                          onClick={handleImageUploadClick}
                          disabled={loading}
                        >
                          {images.length >= 6 ? 'Replace Image' : 'Add Image'}
                        </button>
                        <button 
                          type="button" 
                          className="remove-image-btn"
                          onClick={removeImage}
                          disabled={loading}
                        >
                          Remove
                        </button>
                        {images.length > 1 && (
                          <button 
                            type="button" 
                            className="remove-all-images-btn"
                            onClick={removeAllImages}
                            disabled={loading}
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
                    disabled={loading}
                  />
                </div>
                
                {/* Image thumbnails */}
                {images.length > 1 && (
                  <div className="image-thumbnails">
                    {images.map((image, index) => (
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
            </div>
            <div className="variant-section">
              <div className="variant-header">
                <div className="variant-label">Variant</div>
              </div>
              {selectedVariantType !== "Select" && (
                <div className="variant-options">
                  {selectedVariantType === "Silver"
                    ? ["925", "999"].map((v) => (
                        <div
                          key={v}
                          className={`dropdown-option${selectedVariant === v ? " selected" : ""}`}
                          onClick={() => setSelectedVariant(v)}
                        >
                          {v}
                          {selectedVariant === v && (
                            <span className="dropdown-checkmark">
                              <svg viewBox="0 0 18 18"><polyline points="4,10 8,14 14,6" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
                            </span>
                          )}
                        </div>
                      ))
                    : ["14", "18", "22", "24"].map((v) => (
                        <div
                          key={v}
                          className={`dropdown-option${selectedVariant === v ? " selected" : ""}`}
                          onClick={() => setSelectedVariant(v)}
                        >
                          {v}
                          {selectedVariant === v && (
                            <span className="dropdown-checkmark">
                              <svg viewBox="0 0 18 18"><polyline points="4,10 8,14 14,6" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
                            </span>
                          )}
                        </div>
                      ))}
                </div>
              )}
              <div className="variant-color-input" ref={variantTypeDropdownRef}>
                <div
                  className={`variant-color-field${variantTypeDropdownOpen ? ' dropdown-open' : ''}`}
                  onClick={() => setVariantTypeDropdownOpen((open) => !open)}
                  tabIndex={0}
                  style={{ cursor: 'pointer' }}
                  aria-haspopup="listbox"
                  aria-expanded={variantTypeDropdownOpen}
                >
                  <div className="variant-color-label">{selectedVariantType}</div>
                  <div className="dropdown-arrow-down" />
                </div>
                {variantTypeDropdownOpen && (
                  <div className="dropdown-panel" role="listbox">
                    {["Select", "Gold", "Silver"].map((type) => (
                      <div
                        className={`dropdown-option${selectedVariantType === type ? ' selected' : ''}`}
                        key={type}
                        role="option"
                        aria-selected={selectedVariantType === type}
                        onClick={() => {
                          setSelectedVariantType(type);
                          setSelectedVariant("Select");
                          setVariantTypeDropdownOpen(false);
                        }}
                      >
                        {type}
                        {selectedVariantType === type && (
                          <span className="dropdown-checkmark">
                            <svg viewBox="0 0 18 18"><polyline points="4,10 8,14 14,6" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="sizes-section" ref={sizesDropdownRef}>
              <div className="sizes-label-wrapper">
                <div className="sizes-label">Sizes</div>
          </div>
              <div
                className={`sizes-input-wrapper${sizesDropdownOpen ? ' dropdown-open' : ''}`}
                onClick={() => setSizesDropdownOpen((open) => !open)}
                tabIndex={0}
                style={{ cursor: 'pointer' }}
                aria-haspopup="listbox"
                aria-expanded={sizesDropdownOpen}
              >
                <div className="sizes-input-field">
                  <div className="sizes-value">{selectedSize}</div>
                  <div className="dropdown-arrow-down" />
                </div>
              </div>
              {sizesDropdownOpen && (
                <div className="dropdown-panel" role="listbox">
                  {["Select", ...sizeOptions.map(opt => opt.size)].map(size => (
                    <div
                      className={`dropdown-option${selectedSize === size ? ' selected' : ''}`}
                      key={size}
                      role="option"
                      aria-selected={selectedSize === size}
                      onClick={() => {
                        setSelectedSize(size);
                        setSizesDropdownOpen(false);
                      }}
                    >
                      <div className="size-value">{size}</div>
                      {size !== "Select" && (
                        <div className="size-diameter">{sizeOptions.find(opt => opt.size === size)?.diameter}</div>
                      )}
                      {selectedSize === size && <Checkmark />}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="category-section" ref={categoryDropdownRef}>
              <div className="category-dropdown-group">
                <div className="category-label">Category</div>
                <div
                  className={`category-input-wrapper${categoryDropdownOpen ? ' dropdown-open' : ''}`}
                  onClick={() => setCategoryDropdownOpen((open) => !open)}
                  tabIndex={0}
                  style={{ cursor: 'pointer' }}
                  aria-haspopup="listbox"
                  aria-expanded={categoryDropdownOpen}
                >
                  <div className="category-input-field">
                    <div className="category-value">{selectedCategory}</div>
                    <div className="dropdown-arrow-down" />
                  </div>
                </div>
                {categoryDropdownOpen && (
                  <div className="dropdown-panel" role="listbox">
                    {["Select", "Bangle", "Bracelet", "Pendant", "Anklet","Nose Pin", "Necklace", "Earings", "Rings"].map((cat) => (
                      <div
                        className={`dropdown-option${selectedCategory === cat ? ' selected' : ''}`}
                        key={cat}
                        role="option"
                        aria-selected={selectedCategory === cat}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setCategoryDropdownOpen(false);
                        }}
                      >
                        {cat}
                        {selectedCategory === cat && <Checkmark />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="stones-section" ref={stonesDropdownRef}>
              <div className="stones-dropdown-group">
                <div className="stones-label">Stones</div>
              <div
                  className={`stones-input-wrapper${stonesDropdownOpen ? ' dropdown-open' : ''}`}
                  onClick={() => setStonesDropdownOpen((open) => !open)}
                tabIndex={0}
                style={{ cursor: 'pointer' }}
                aria-haspopup="listbox"
                  aria-expanded={stonesDropdownOpen}
              >
                  <div className="stones-input-field">
                    <div className="stones-value">{selectedStone}</div>
                  <div className="dropdown-arrow-down" />
                </div>
              </div>
                {stonesDropdownOpen && (
                <div className="dropdown-panel" role="listbox">
                    {["Select", "Red", "Green", "Blue", "Yellow", "Pearl", "White"].map((stone) => (
                    <div
                        className={`dropdown-option${selectedStone === stone ? ' selected' : ''}`}
                        key={stone}
                      role="option"
                        aria-selected={selectedStone === stone}
                      onClick={() => {
                          setSelectedStone(stone);
                          setStonesDropdownOpen(false);
                      }}
                    >
                        {stone}
                        {selectedStone === stone && <Checkmark />}
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
            <div className="plating-section" ref={platingDropdownRef}>
              <div className="plating-dropdown-group">
                <div className="plating-label">Plating</div>
                <div
                  className={`plating-input-wrapper${platingDropdownOpen ? ' dropdown-open' : ''}`}
                  onClick={() => setPlatingDropdownOpen((open) => !open)}
                  tabIndex={0}
                  style={{ cursor: 'pointer' }}
                  aria-haspopup="listbox"
                  aria-expanded={platingDropdownOpen}
                >
                  <div className="plating-input-field">
                    <div className="plating-value">{selectedPlating}</div>
                    <div className="dropdown-arrow-down" />
                  </div>
                </div>
                {platingDropdownOpen && (
                  <div className="dropdown-panel" role="listbox">
                    {["Select", "White", "Gold", "Rose"].map((plating) => (
                      <div
                        className={`dropdown-option${selectedPlating === plating ? ' selected' : ''}`}
                        key={plating}
                        role="option"
                        aria-selected={selectedPlating === plating}
                        onClick={() => {
                          setSelectedPlating(plating);
                          setPlatingDropdownOpen(false);
                        }}
                      >
                        {plating}
                        {selectedPlating === plating && <Checkmark />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="input-group-row">
            <div className="weight-section">
              <div className="weight-header">
                <div className="weight-label">weight</div>
              </div>
              <div className="weight-input-wrapper">
                <div className="weight-input-field">
                  <input
                    type="text"
                    className="weight-value"
                    placeholder="e.g. 40gm"
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                    style={{ width: '100px', border: 'none', background: 'transparent', outline: 'none', fontSize: '1rem', color: '#606060', fontWeight: 400 }}
                    maxLength={20}
                  />
                  <div className="weight-unit-selector">
                    <div className="dropdown-arrow-up" />
                    <div className="dropdown-arrow-down" />
                  </div>
                </div>
                      </div>
                  </div>
            <div className="audience-section">
              <div className="audience-label" style={{ marginBottom: 4, fontWeight: 500 }}>Audience</div>
              <div className="audience-dropdown-wrapper">
                <select
                  className="audience-dropdown"
                  value={selectedAudience}
                  onChange={e => setSelectedAudience(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e3e3e3', fontSize: '1rem', fontFamily: 'Open Sans', color: '#414141', background: '#faf8f3' }}
                  required
                >
                  <option value="Select">Select</option>
                  <option value="Women">Women</option>
                  <option value="Men">Men</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>
            </div>
          </div>
          <div className="description-section">
            <div className="description-header">
              <div className="description-label">Description</div>
              <div className="character-count">{description.length}/250</div>
            </div>
            <div className="description-input-wrapper">
              <textarea
                className="description-textarea"
                placeholder="Enter product description..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                maxLength={250}
                style={{ width: '100%', border: 'none', background: 'transparent', outline: 'none', resize: 'none', fontSize: '1rem', color: '#111', fontFamily: 'Open Sans', fontWeight: 400, lineHeight: '22.4px' }}
                rows={2}
              />
            </div>
          </div>
          <div className="add-product-details-section">
            <div className="product-details-header">
              <div className="product-details-label">Product Details</div>
              <div className="character-count">{productDetails.length}/250</div>
            </div>
            <div className="product-details-input-wrapper">
              <textarea
                className="product-details-textarea"
                placeholder="Enter product details..."
                value={productDetails}
                onChange={e => setProductDetails(e.target.value)}
                maxLength={250}
                rows={2}
              />
            </div>
          </div>
          <div className="input-group-row">
            <div className="prod-id-section">
              <div className="prod-id-group">
                <div className="prod-id-label">Prod ID</div>
                <div className="prod-id-input-wrapper">
                  <div className="prod-id-input-field">
                    <input
                      type="number"
                      className="prod-id-input"
                      placeholder="Auto-generated"
                      value={productId}
                      onChange={e => setProductId(e.target.value)}
                      min="1"
                      readOnly
                      style={{ width: '120px', marginRight: '12px', backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
                    />
                    <div className="sku-preview" style={{ fontWeight: 600, color: '#414141', fontFamily: 'monospace', fontSize: '1rem' }}>
                      {sku}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="price-section-container">
              <div className="price-section">
                <div className="price-label-wrapper">
                  <div className="price-label">Price</div>
                </div>
                <div className="price-input-wrapper">
                  <div className="price-input-field">
                   
                    <input
                      type="number"
                      className="price-value"
                      placeholder=" eg. 6000 rs"
                      value={price}
                      onChange={e => setPrice(e.target.value)}
                      style={{ width: '84px', border: 'none', background: 'transparent', outline: 'none', fontSize: '1rem', color: '#111', fontWeight: 400 }}
                      min="0"
                    />
                  </div>
                </div>
              </div>
              <div className="total-price-card">
                <div className="total-label">Total</div>
                <div className="total-value">
                  {price ? `₹ ${Number(price).toLocaleString()}` : '₹ --'}
                </div>
              </div>
            </div>
          </div>
          <button type="submit" className="submit-btn" aria-label="Submit Add Product Form" disabled={loading}>
            {loading ? (editingProductId ? 'Updating...' : 'Submitting...') : (editingProductId ? 'Update' : 'Submit')}
          </button>
          {editingProductId && (
            <button
              type="button"
              className="cancel-edit-btn"
              style={{ marginLeft: 16, background: '#fff0f0', color: '#d32f2f', border: '1.5px solid #e57373', borderRadius: 8, padding: '8px 20px', fontWeight: 500, cursor: 'pointer' }}
              onClick={handleCancelEdit}
              disabled={loading}
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>
      {/* Tab UI for product lists */}
      <div className="product-list-tabs" style={{ display: 'flex', gap: 24, marginBottom: 16, marginTop: 32 }}>
        <div
          className={`product-list-tab${activeTab === 'stored' ? ' active' : ''}`}
          onClick={() => setActiveTab('stored')}
          style={{ cursor: 'pointer', fontWeight: activeTab === 'stored' ? 700 : 400 }}
        >
          Previously Stored Products
        </div>
        <div
          className={`product-list-tab${activeTab === 'deleted' ? ' active' : ''}`}
          onClick={() => setActiveTab('deleted')}
          style={{ cursor: 'pointer', fontWeight: activeTab === 'deleted' ? 700 : 400 }}
        >
          Deleted Products
        </div>
      </div>
      {/* Product List Section */}
      <div className="product-list-section" style={{ marginTop: '2rem' }}>
        {activeTab === 'stored' && (
          <>
            {/* Filters for stored products */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
              <FilterDropdown label="Category" options={storedCategories} value={storedFilter.category} onChange={e => setStoredFilter(f => ({ ...f, category: e.target.value }))} />
              <FilterDropdown label="Variant" options={storedVariants} value={storedFilter.variant} onChange={e => setStoredFilter(f => ({ ...f, variant: e.target.value }))} />
              <FilterDropdown label="Plating" options={storedPlatings} value={storedFilter.plating} onChange={e => setStoredFilter(f => ({ ...f, plating: e.target.value }))} />
              <FilterDropdown label="Stones" options={storedStones} value={storedFilter.stones} onChange={e => setStoredFilter(f => ({ ...f, stones: e.target.value }))} />
              <FilterDropdown label="Audience" options={storedAudiences} value={storedFilter.audience} onChange={e => setStoredFilter(f => ({ ...f, audience: e.target.value }))} />
              <button onClick={() => setStoredFilter({ category: 'All', variant: 'All', plating: 'All', stones: 'All', audience: 'All' })} style={{ marginLeft: 8, padding: '4px 14px', borderRadius: 6, border: '1px solid #d7bb89', background: '#fff8eb', color: '#a67c00', fontWeight: 500, cursor: 'pointer' }}>Clear</button>
            </div>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Previously Stored Products</h2>
            {filteredStoredProducts.length === 0 ? (
          <div style={{ color: '#888', fontStyle: 'italic' }}>No products stored yet.</div>
        ) : (
              <div className="auction-items-container">
                {filteredStoredProducts.map((p) => (
                  <ProductAdminCard key={p.id} product={p} onEdit={handleEditProduct} onDelete={handleDeleteProduct} type="stored" />
                ))}
              </div>
            )}
          </>
        )}
        {activeTab === 'deleted' && (
          <>
            {/* Filters for deleted products */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
              <FilterDropdown label="Category" options={deletedCategories} value={deletedFilter.category} onChange={e => setDeletedFilter(f => ({ ...f, category: e.target.value }))} />
              <FilterDropdown label="Variant" options={deletedVariants} value={deletedFilter.variant} onChange={e => setDeletedFilter(f => ({ ...f, variant: e.target.value }))} />
              <FilterDropdown label="Plating" options={deletedPlatings} value={deletedFilter.plating} onChange={e => setDeletedFilter(f => ({ ...f, plating: e.target.value }))} />
              <FilterDropdown label="Stones" options={deletedStones} value={deletedFilter.stones} onChange={e => setDeletedFilter(f => ({ ...f, stones: e.target.value }))} />
              <FilterDropdown label="Audience" options={deletedAudiences} value={deletedFilter.audience} onChange={e => setDeletedFilter(f => ({ ...f, audience: e.target.value }))} />
              <button onClick={() => setDeletedFilter({ category: 'All', variant: 'All', plating: 'All', stones: 'All', audience: 'All' })} style={{ marginLeft: 8, padding: '4px 14px', borderRadius: 6, border: '1px solid #d7bb89', background: '#fff8eb', color: '#a67c00', fontWeight: 500, cursor: 'pointer' }}>Clear</button>
            </div>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Deleted Products</h2>
            {loadingDeleted ? (
              <div style={{ color: '#888' }}>Loading deleted products...</div>
            ) : deletedError ? (
              <div style={{ color: '#d32f2f' }}>{deletedError}</div>
            ) : filteredDeletedProducts.length === 0 ? (
              <div style={{ color: '#888', fontStyle: 'italic' }}>No deleted products.</div>
            ) : (
              <div className="auction-items-container">
                {filteredDeletedProducts.map((p) => (
                  <ProductAdminCard key={p.id} product={p} onEdit={handleRestoreProduct} onDelete={handlePermanentlyDeleteProduct} type="deleted" />
                ))}
          </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AddProduct; 