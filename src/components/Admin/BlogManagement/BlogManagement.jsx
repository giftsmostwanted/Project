import React, { useState, useEffect } from 'react';
import { unifiedBlogService } from '../../../services/blogService';
import { productService } from '../../../services/productService';
import ProductSelector from './ProductSelector';
import ImageUpload from './ImageUpload';
import './BlogManagement.css';

const BlogManagement = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);

  // Zodiac signs with symbols and date ranges
  const zodiacSigns = [
    { symbol: '♈', name: 'Aries', dateRange: 'March 21 – April 19' },
    { symbol: '♉', name: 'Taurus', dateRange: 'April 20 – May 20' },
    { symbol: '♊', name: 'Gemini', dateRange: 'May 21 – June 20' },
    { symbol: '♋', name: 'Cancer', dateRange: 'June 21 – July 22' },
    { symbol: '♌', name: 'Leo', dateRange: 'July 23 – August 22' },
    { symbol: '♍', name: 'Virgo', dateRange: 'August 23 – September 22' },
    { symbol: '♎', name: 'Libra', dateRange: 'September 23 – October 22' },
    { symbol: '♏', name: 'Scorpio', dateRange: 'October 23 – November 21' },
    { symbol: '♐', name: 'Sagittarius', dateRange: 'November 22 – December 21' },
    { symbol: '♑', name: 'Capricorn', dateRange: 'December 22 – January 19' },
    { symbol: '♒', name: 'Aquarius', dateRange: 'January 20 – February 18' },
    { symbol: '♓', name: 'Pisces', dateRange: 'February 19 – March 20' }
  ];
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Horoscope',
    date: '',
    readTime: '',
    image: '',
    uploadedImage: null,
    featuredProduct: null,
    introTitle: 'Introductions',
    introText: '',
    zodiacSections: [],
    conclusionTitle: '',
    conclusionText: ''
  });

  // Load blogs on component mount
  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 BlogManagement: Loading blogs via unifiedBlogService...');
      const response = await unifiedBlogService.getAllBlogs();
      console.log('📊 BlogManagement: Response from unifiedBlogService:', response);
      if (response.success) {
        console.log('✅ BlogManagement: Successfully loaded blogs:', response.data);
        setBlogs(response.data || []);
      } else {
        console.log('⚠️ BlogManagement: Response not successful:', response);
        setBlogs([]);
      }
    } catch (error) {
      console.error('❌ BlogManagement: Error loading blogs:', error);
      setError('Failed to load blogs');
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleZodiacSectionChange = (index, field, value) => {
    const updatedSections = [...formData.zodiacSections];
    updatedSections[index] = {
      ...updatedSections[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      zodiacSections: updatedSections
    }));
  };

  const handleZodiacSignSelect = (index, zodiacIndex) => {
    const selectedZodiac = zodiacSigns[zodiacIndex];
    const updatedSections = [...formData.zodiacSections];
    updatedSections[index] = {
      ...updatedSections[index],
      selectedZodiacIndex: zodiacIndex,
      sign: `${selectedZodiac.symbol} ${selectedZodiac.name}`,
      dateRange: selectedZodiac.dateRange
    };
    setFormData(prev => ({
      ...prev,
      zodiacSections: updatedSections
    }));
  };

  const addZodiacSection = () => {
    setFormData(prev => ({
      ...prev,
      zodiacSections: [
        ...prev.zodiacSections,
        {
          sign: '',
          dateRange: '',
          selectedZodiacIndex: -1,
          recommendedRing: '',
          metal: '',
          finger: '',
          day: '',
          description: '',
          selectedProduct: null,
          layout: 'right' // 'right' or 'left'
        }
      ]
    }));
  };

  const removeZodiacSection = (index) => {
    setFormData(prev => ({
      ...prev,
      zodiacSections: prev.zodiacSections.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      console.log('💾 BlogManagement: Starting blog save process...');
      
      // Process form data to extract product information
      const processedZodiacSections = formData.zodiacSections.map(section => ({
        ...section,
        productImage: section.selectedProduct ? productService.getPrimaryImage(section.selectedProduct.images) : '',
        price: section.selectedProduct ? productService.formatPrice(section.selectedProduct.price) : '',
        productId: section.selectedProduct ? section.selectedProduct.id : null
      }));

      const blogData = {
        ...formData,
        image: formData.featuredProduct 
          ? productService.getPrimaryImage(formData.featuredProduct.images) 
          : formData.uploadedImage || formData.image,
        featuredProductId: formData.featuredProduct ? formData.featuredProduct.id : null,
        zodiacSections: processedZodiacSections,
        id: editingBlog ? editingBlog.id : Date.now(),
        createdAt: editingBlog ? editingBlog.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log('📝 BlogManagement: Prepared blog data:', blogData);

      let response;
      if (editingBlog) {
        console.log('✏️ BlogManagement: Updating existing blog with ID:', editingBlog.id);
        response = await unifiedBlogService.updateBlog(editingBlog.id, blogData);
      } else {
        console.log('➕ BlogManagement: Creating new blog...');
        response = await unifiedBlogService.createBlog(blogData);
      }

      console.log('📊 BlogManagement: Save response:', response);

      if (response.success) {
        console.log('✅ BlogManagement: Blog saved successfully, reloading list...');
        await loadBlogs(); // Reload blogs from service
        resetForm();
        alert(response.message || `Blog ${editingBlog ? 'updated' : 'created'} successfully!`);
      } else {
        console.log('⚠️ BlogManagement: Save response not successful:', response);
        alert('Blog save was not successful. Please check the console for details.');
      }
    } catch (error) {
      console.error('❌ BlogManagement: Error saving blog:', error);
      alert('Error saving blog. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'Horoscope',
      date: '',
      readTime: '',
      image: '',
      uploadedImage: null,
      featuredProduct: null,
      introTitle: 'Introductions',
      introText: '',
      zodiacSections: [],
      conclusionTitle: '',
      conclusionText: ''
    });
    setShowForm(false);
    setEditingBlog(null);
  };

  const handleEdit = (blog) => {
    // Process blog data to restore product selections
    const processedBlog = {
      ...blog,
      uploadedImage: null,
      featuredProduct: null, // Will be loaded if featuredProductId exists
      zodiacSections: blog.zodiacSections?.map(section => ({
        ...section,
        selectedProduct: null // Will be loaded if productId exists
      })) || []
    };
    
    setFormData(processedBlog);
    setEditingBlog(blog);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this blog?')) {
      try {
        const response = await unifiedBlogService.deleteBlog(id);
        if (response.success) {
          await loadBlogs(); // Reload blogs from service
          alert(response.message || 'Blog deleted successfully!');
        }
      } catch (error) {
        console.error('Error deleting blog:', error);
        alert('Error deleting blog. Please try again.');
      }
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      const response = await unifiedBlogService.toggleFeaturedBlog(id);
      if (response.success) {
        await loadBlogs(); // Reload blogs to show updated featured status
        alert(response.message || 'Blog featured status updated successfully!');
      }
    } catch (error) {
      console.error('Error toggling featured blog:', error);
      alert('Error updating featured status. Please try again.');
    }
  };

  const handleSetAllFeatured = async () => {
    if (window.confirm('Are you sure you want to set ALL blogs as featured?')) {
      try {
        const response = await unifiedBlogService.setAllBlogsFeatured();
        if (response.success) {
          await loadBlogs();
          alert('All blogs set as featured successfully!');
        }
      } catch (error) {
        console.error('Error setting all blogs as featured:', error);
        alert('Error setting all blogs as featured. Please try again.');
      }
    }
  };

  const handleClearAllFeatured = async () => {
    if (window.confirm('Are you sure you want to remove featured status from ALL blogs?')) {
      try {
        const response = await unifiedBlogService.clearAllFeatured();
        if (response.success) {
          await loadBlogs();
          alert('All featured statuses cleared successfully!');
        }
      } catch (error) {
        console.error('Error clearing all featured:', error);
        alert('Error clearing featured statuses. Please try again.');
      }
    }
  };

  return (
    <div className="blog-management">
      <div className="blog-management-header">
        <h1>Blog Management</h1>
        <div className="header-actions">
          <div className="featured-controls">
            <button 
              className="btn-featured-all"
              onClick={handleSetAllFeatured}
            >
              ★ Set All Featured
            </button>
            <button 
              className="btn-clear-all"
              onClick={handleClearAllFeatured}
            >
              Clear All Featured
            </button>
          </div>
          <button 
            className="btn-primary"
            onClick={() => setShowForm(true)}
          >
            Add New Blog
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-state">
          <p>Loading blogs...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="error-state">
          <p>Error: {error}</p>
          <button onClick={loadBlogs} className="btn-primary">
            Retry
          </button>
        </div>
      )}

      {/* Blog List */}
      <div className="blog-list">
        {!loading && !error && blogs && blogs.length > 0 ? (
          blogs.map(blog => (
            <div key={blog.id} className="blog-item">
              <div className="blog-item-image">
                <img src={blog.image || 'https://placehold.co/200x120'} alt={blog.title} />
              </div>
              <div className="blog-item-content">
                <h3>{blog.title}</h3>
                <p>{blog.description}</p>
                <div className="blog-item-meta">
                  <span className="category">{blog.category}</span>
                  <span className="date">{blog.date}</span>
                  <span className="read-time">{blog.readTime}</span>
                  {blog.is_featured && <span className="featured-badge">★ FEATURED</span>}
                </div>
              </div>
              <div className="blog-item-actions">
                <button 
                  className={`btn-featured ${blog.is_featured ? 'featured-active' : ''}`}
                  onClick={() => handleToggleFeatured(blog.id)}
                >
                  {blog.is_featured ? '★ Remove Featured' : '★ Set Featured'}
                </button>
                <button 
                  className="btn-edit"
                  onClick={() => handleEdit(blog)}
                >
                  Edit
                </button>
                <button 
                  className="btn-delete"
                  onClick={() => handleDelete(blog.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          !loading && !error && (
            <div className="empty-state">
              <p>No blogs found. Create your first blog post!</p>
            </div>
          )
        )}
      </div>

      {/* Blog Form Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingBlog ? 'Edit Blog' : 'Add New Blog'}</h2>
              <button 
                className="modal-close"
                onClick={resetForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="blog-form">
              {/* Header Section */}
              <div className="form-section">
                <h3>Blog Header</h3>
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      <option value="Horoscope">Horoscope</option>
                      <option value="Fashion">Fashion</option>
                      <option value="Lifestyle">Lifestyle</option>
                      <option value="Technology">Technology</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Date</label>
                    <input
                      type="text"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      placeholder="e.g., 8 June, 25"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Read Time</label>
                    <input
                      type="text"
                      name="readTime"
                      value={formData.readTime}
                      onChange={handleInputChange}
                      placeholder="e.g., 10mins read"
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Featured Image</label>
                  <div className="image-input-options">
                    <div className="image-option">
                      <label className="option-label">Select from Products</label>
                      <ProductSelector
                        selectedProduct={formData.featuredProduct}
                        onProductSelect={(product) => setFormData(prev => ({ 
                          ...prev, 
                          featuredProduct: product,
                          uploadedImage: product ? null : prev.uploadedImage
                        }))}
                        placeholder="Choose a product for featured image"
                      />
                    </div>
                    <div className="image-option-divider">OR</div>
                    <div className="image-option">
                      <label className="option-label">Upload from Device</label>
                      <ImageUpload
                        onImageSelect={(file, imageUrl) => setFormData(prev => ({
                          ...prev,
                          uploadedImage: imageUrl,
                          featuredProduct: imageUrl ? null : prev.featuredProduct
                        }))}
                        selectedImage={formData.uploadedImage}
                        placeholder="Upload image from device"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Introduction Section */}
              <div className="form-section">
                <h3>Introduction Section</h3>
                <div className="form-group">
                  <label>Introduction Title</label>
                  <input
                    type="text"
                    name="introTitle"
                    value={formData.introTitle}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Introduction Text</label>
                  <textarea
                    name="introText"
                    value={formData.introText}
                    onChange={handleInputChange}
                    rows="4"
                    required
                  />
                </div>
              </div>

              {/* Zodiac Sections */}
              <div className="form-section">
                <div className="section-header">
                  <h3>Zodiac Sections</h3>
                  <button 
                    type="button"
                    className="btn-add"
                    onClick={addZodiacSection}
                  >
                    Add Zodiac Section
                  </button>
                </div>
                
                {formData.zodiacSections.map((section, index) => (
                  <div key={index} className="zodiac-section-form">
                    <div className="zodiac-section-header">
                      <h4>Zodiac Section {index + 1}</h4>
                      <button 
                        type="button"
                        className="btn-remove"
                        onClick={() => removeZodiacSection(index)}
                      >
                        Remove
                      </button>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Zodiac Sign</label>
                        <select
                          value={section.selectedZodiacIndex}
                          onChange={(e) => handleZodiacSignSelect(index, parseInt(e.target.value))}
                          className="zodiac-select"
                        >
                          <option value={-1}>Select a zodiac sign</option>
                          {zodiacSigns.map((zodiac, zodiacIndex) => (
                            <option key={zodiacIndex} value={zodiacIndex}>
                              {zodiac.symbol} {zodiac.name} ({zodiac.dateRange})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Layout</label>
                        <select
                          value={section.layout}
                          onChange={(e) => handleZodiacSectionChange(index, 'layout', e.target.value)}
                        >
                          <option value="right">Image Right</option>
                          <option value="left">Image Left</option>
                        </select>
                      </div>
                    </div>
                    
                    {section.selectedZodiacIndex >= 0 && (
                      <div className="zodiac-preview">
                        <div className="zodiac-info">
                          <span className="zodiac-symbol">{zodiacSigns[section.selectedZodiacIndex].symbol}</span>
                          <span className="zodiac-name">{zodiacSigns[section.selectedZodiacIndex].name}</span>
                          <span className="zodiac-dates">{zodiacSigns[section.selectedZodiacIndex].dateRange}</span>
                        </div>
                      </div>
                    )}
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Recommended Ring</label>
                        <input
                          type="text"
                          value={section.recommendedRing}
                          onChange={(e) => handleZodiacSectionChange(index, 'recommendedRing', e.target.value)}
                          placeholder="e.g., Red Coral"
                        />
                      </div>
                      <div className="form-group">
                        <label>Metal</label>
                        <input
                          type="text"
                          value={section.metal}
                          onChange={(e) => handleZodiacSectionChange(index, 'metal', e.target.value)}
                          placeholder="e.g., Gold"
                        />
                      </div>
                    </div>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label>Finger</label>
                        <input
                          type="text"
                          value={section.finger}
                          onChange={(e) => handleZodiacSectionChange(index, 'finger', e.target.value)}
                          placeholder="e.g., Ring finger of the right hand"
                        />
                      </div>
                      <div className="form-group">
                        <label>Day</label>
                        <input
                          type="text"
                          value={section.day}
                          onChange={(e) => handleZodiacSectionChange(index, 'day', e.target.value)}
                          placeholder="e.g., Tuesday"
                        />
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        value={section.description}
                        onChange={(e) => handleZodiacSectionChange(index, 'description', e.target.value)}
                        placeholder="Description about the zodiac sign and ring benefits"
                        rows="3"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Product Selection</label>
                      <ProductSelector
                        selectedProduct={section.selectedProduct}
                        onProductSelect={(product) => handleZodiacSectionChange(index, 'selectedProduct', product)}
                        placeholder="Choose a product for this zodiac section"
                      />
                      {section.selectedProduct && (
                        <div className="selected-product-preview">
                          <small className="product-preview-label">Selected Product:</small>
                          <div className="product-preview-info">
                            <span>{section.selectedProduct.title}</span>
                            <span className="product-preview-price">
                              {productService.formatPrice(section.selectedProduct.price)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Conclusion Section */}
              <div className="form-section">
                <h3>Conclusion Section</h3>
                <div className="form-group">
                  <label>Conclusion Title</label>
                  <input
                    type="text"
                    name="conclusionTitle"
                    value={formData.conclusionTitle}
                    onChange={handleInputChange}
                    placeholder="e.g., 🧘‍♀️ Conclusion: Let the Stars Choose Your Ring"
                  />
                </div>
                <div className="form-group">
                  <label>Conclusion Text</label>
                  <textarea
                    name="conclusionText"
                    value={formData.conclusionText}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Conclusion content"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {editingBlog ? 'Update Blog' : 'Create Blog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogManagement;
