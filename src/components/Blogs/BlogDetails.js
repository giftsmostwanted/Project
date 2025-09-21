import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import BlogComments from "./BlogComments";
import "./BlogDetails.css";

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081';

const BlogDetails = ({ onBack, blogData }) => {
  const [selectedBlog, setSelectedBlog] = useState(null);
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [blog, setBlog] = useState(blogData || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [likes, setLikes] = useState(0);
  const [comments, setComments] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [likeDate, setLikeDate] = useState(null);
  const [activeTab, setActiveTab] = useState("For You");
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [mostReadBlogs, setMostReadBlogs] = useState([]);

  useEffect(() => {
    // Always fetch blogs for mostReadBlogs, even when blogData is passed
    const fetchMostReadBlogs = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081';
        const apiUrl = baseUrl.includes('/api') ? `${baseUrl}/blogs` : `${baseUrl}/api/blogs`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        if (data.success && data.data && Array.isArray(data.data) && data.data.length > 0) {
          const sortedByViews = [...data.data].sort((a, b) => (b.views || 0) - (a.views || 0));
          setMostReadBlogs(sortedByViews);
        }
      } catch (error) {
        console.error('Error fetching most read blogs:', error);
      }
    };

    // If blogData is passed directly, use it and skip main blog API call
    if (blogData) {
      setBlog(blogData);
      setLikes(blogData.likes_count || 0);
      setComments(blogData.comments_count || 0);
      setLoading(false);
      
      // Check if user has liked this blog
      if (isAuthenticated) {
        checkLikeStatus(blogData.id);
      }
      
      // Still fetch most read blogs
      fetchMostReadBlogs();
      return;
    }

    const fetchBlog = async () => {
      try {
        setLoading(true);
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081';
        const apiUrl = baseUrl.includes('/api') ? `${baseUrl}/blogs` : `${baseUrl}/api/blogs`;
        console.log('Fetching from:', apiUrl);
        const response = await fetch(apiUrl);
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.success && data.data && Array.isArray(data.data) && data.data.length > 0) {
          // Sort blogs by views for most read section
          const sortedByViews = [...data.data].sort((a, b) => (b.views || 0) - (a.views || 0));
          setMostReadBlogs(sortedByViews);
          // Find blog by slug or use first blog if no slug
          const foundBlog = slug ? 
            data.data.find(b => b.slug === slug) : 
            data.data[0];
          
          if (foundBlog) {
            setBlog(foundBlog);
            setLikes(foundBlog.likes_count || 0);
            setComments(foundBlog.comments_count || 0);
            
            // Check if user has liked this blog
            if (isAuthenticated) {
              checkLikeStatus(foundBlog.id);
            }
          } else {
            setError('Blog not found');
          }
        } else {
          setError(data.message || 'No blogs available');
        }
      } catch (err) {
        console.error('Error fetching blog:', err);
        setError('Failed to load blog');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [slug, blogData, isAuthenticated]);

  const checkLikeStatus = async (blogId) => {
    try {
      const response = await fetch(`${API_URL}/api/blogs/${blogId}/like-status?user_identifier=${user.email}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      if (result.success) {
        setHasLiked(result.data.liked);
        setLikeDate(result.data.like_date);
      }
    } catch (error) {
      console.error('Error checking like status:', error);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      alert('Please login to like this blog');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/blogs/${blog.id}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_identifier: user.email,
          user_name: user.name || user.firstName || 'Anonymous User',
          user_email: user.email
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setHasLiked(data.data.liked);
        setLikes(data.data.likes_count);
        // Set current date when user likes the blog
        if (data.data.liked) {
          setLikeDate(new Date().toISOString());
        } else {
          setLikeDate(null);
        }
      } else {
        alert('Failed to like blog: ' + data.error);
      }
    } catch (error) {
      console.error('Error liking blog:', error);
      alert('Failed to like blog');
    }
  };

  const handleBackToBlogs = () => {
    setSelectedBlog(null);
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const blogDate = new Date(dateString);
    const diffInDays = Math.floor((now - blogDate) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return '1 day ago';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  const openImageModal = () => {
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
  };

  const handleModalClick = (e) => {
    if (e.target === e.currentTarget) {
      closeImageModal();
    }
  };

  if (selectedBlog) {
    return <BlogDetails onBack={handleBackToBlogs} blogData={selectedBlog} />;
  }

  if (loading) {
    return (
      <div className="blog-details-wrapper">
        <Navbar />
        <div className="blog-details-container">
          <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="blog-details-wrapper">
        <Navbar />
        <div className="blog-details-container">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            {error || 'Blog not found'}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="blog-details-wrapper">
      <Navbar />
      
      <div className="blog-details-container">
        {/* Back Button */}
        <button className="blog-details-back-btn" onClick={onBack}>
          ← Back to Blogs
        </button>
        
        {/* Blog Header */}
        <div className="blog-details-header">
          {/* Category Tag */}
          <div className="blog-details-category-tag">
            <div className="blog-details-category-text">{blog.category}</div>
          </div>
          
          {/* Title */}
          <div className="blog-details-title">
            {blog.title}
          </div>
          
          {/* Description */}
          <div className="blog-details-description">
            {blog.description}
          </div>
          
          {/* Meta Info */}
          <div className="blog-details-meta-container">
            <div className="blog-details-date">{new Date(blog.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: '2-digit' })}</div>
            <div className="blog-details-dot"></div>
            <div className="blog-details-read-time">{blog.read_time}</div>
          </div>
        </div>
            
        {/* Featured Image */}
        <div className="blog-featured-image">
          <img 
            src={blog.image} 
            alt={blog.title} 
            onClick={openImageModal}
            style={{ cursor: 'pointer' }}
            title="Click to expand image"
          />
        </div>

        {/* Image Modal */}
        {isImageModalOpen && (
          <div 
            className="blog-image-modal-overlay" 
            onClick={handleModalClick}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: '20px'
            }}
          >
            <div className="blog-image-modal-content" style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
              <button 
                onClick={closeImageModal}
                style={{
                  position: 'absolute',
                  top: '-40px',
                  right: '0',
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  fontSize: '30px',
                  cursor: 'pointer',
                  zIndex: 1001
                }}
                title="Close"
              >
                ×
              </button>
              <img 
                src={blog.image} 
                alt={blog.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  borderRadius: '8px'
                }}
              />
              <div 
                style={{
                  color: 'white',
                  textAlign: 'center',
                  marginTop: '15px',
                  fontSize: '16px',
                  fontWeight: '500'
                }}
              >
                {blog.title}
              </div>
            </div>
          </div>
        )}
        
        {/* Introduction Section */}
        {blog.intro_title && blog.intro_text && (
          <div className="blog-details-intro-section">
            <div className="blog-details-intro-title">{blog.intro_title}</div>
            <div className="blog-details-intro-text">
              {blog.intro_text}
            </div>
          </div>
        )}
        
        {/* Dynamic Zodiac Sections */}
        {blog.zodiac_sections && blog.zodiac_sections.map((section, index) => (
          <div key={index} className={`blog-details-zodiac-section ${section.layout === 'left' ? 'blog-details-zodiac-reverse' : ''}`}>
            {section.layout === 'left' ? (
              <>
                <div className="blog-details-product-card">
                  <div className="blog-details-product-image">
                    <img src={section.productImage || 'https://placehold.co/626x376'} alt={`${section.sign} Ring`} />
                  </div>
                  <div className="blog-details-product-overlay">
                    <div className="blog-details-product-price">{section.price}</div>
                    <div className="blog-details-product-actions">
                      <button className="blog-details-add-to-cart">
                        <div>Add to Cart</div>
                      </button>
                      <button className="blog-details-buy-now">
                        <div>Buy Now</div>
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="blog-details-zodiac-content">
                  <div className="blog-details-zodiac-title">{section.sign} ({section.dateRange})</div>
                  <div className="blog-details-zodiac-info">
                    <span className="blog-details-zodiac-detail">Recommended Ring: {section.recommendedRing}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Metal: {section.metal}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Finger: {section.finger}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Day: {section.day}</span><br/><br/>
                    <span className="blog-details-zodiac-description">💬 {section.description}</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="blog-details-zodiac-content">
                  <div className="blog-details-zodiac-title">{section.sign} ({section.dateRange})</div>
                  <div className="blog-details-zodiac-info">
                    <span className="blog-details-zodiac-detail">Recommended Ring: {section.recommendedRing}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Metal: {section.metal}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Finger: {section.finger}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Day: {section.day}</span><br/><br/>
                    <span className="blog-details-zodiac-description">💬 {section.description}</span>
                  </div>
                </div>
                
                <div className="blog-details-product-card">
                  <div className="blog-details-product-image">
                    <img src={section.productImage || 'https://placehold.co/626x376'} alt={`${section.sign} Ring`} />
                  </div>
                  <div className="blog-details-product-overlay">
                    <div className="blog-details-product-price">{section.price}</div>
                    <div className="blog-details-product-actions">
                      <button className="blog-details-add-to-cart">
                        <div>Add to Cart</div>
                      </button>
                      <button className="blog-details-buy-now">
                        <div>Buy Now</div>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}

        {/* Conclusion Section */}
        {blog.conclusion_title && blog.conclusion_text && (
          <div className="blog-details-conclusion-section">
            <div className="blog-details-conclusion-title">{blog.conclusion_title}</div>
            <div className="blog-details-conclusion-text">
              {blog.conclusion_text}
            </div>
          </div>
        )}

        {/* Dynamic Comments Section with Integrated Interaction Bar */}
        <BlogComments 
          blogId={blog.id} 
          interactionBar={{
            timestamp: "2 days ago",
            likes: likes,
            hasLiked: hasLiked,
            likeDate: likeDate,
            comments: comments,
            onLike: handleLike
          }}
        />

        {/* Most Read Section */}
        <div className="blog-most-read-title">Most Read</div>
        
        {/* Blog Cards Carousel */}
        <div className="blog-cards-container">
          <div className="blog-cards-scroll">
            {mostReadBlogs.map((blog, index) => (
              <div 
                key={blog.id || index} 
                className="blog-card"
                onClick={() => setSelectedBlog(blog)}
                onMouseEnter={(e) => {
                  const arrow = e.currentTarget.querySelector('.blog-card-bookmark-arrow');
                  if (arrow) arrow.textContent = '↗';
                }}
                onMouseLeave={(e) => {
                  const arrow = e.currentTarget.querySelector('.blog-card-bookmark-arrow');
                  if (arrow) arrow.textContent = '→';
                }}
              >
                <div className="blog-card-image">
                  <img src={blog.image || "https://placehold.co/350x406"} alt={blog.title} />
                </div>
                <div className="blog-card-overlay">
                  <div className="blog-card-tag">
                    <div className="blog-card-tag-text">{blog.category}</div>
                  </div>
                  <div className="blog-card-content">
                    <div className="blog-card-title">{blog.title}</div>
                    <div className="blog-card-description">
                      {blog.description}
                    </div>
                  </div>
                </div>
                <div className="blog-card-bookmark">
                  <span className="blog-card-bookmark-arrow">→</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Blog Feed Section */}
        <div className="blog-feed-section">
          {/* Feed Tabs */}
          <div className="blog-feed-tabs">
            {["For You", "Following", "Featured"].map((tab) => (
              <div
                key={tab}
                className={`blog-feed-tab ${activeTab === tab ? 'blog-feed-tab-active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </div>
            ))}
          </div>
          
          {/* Feed Content Container */}
          <div className="blog-feed-content">
            {/* Main Feed */}
            <div className="blog-feed-main">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="blog-feed-article">
                  <div className="blog-feed-article-image">
                    <img src="https://placehold.co/280x200" alt={`Article ${index + 1}`} />
                  </div>
                  <div className="blog-feed-article-content">
                    <div className="blog-feed-article-tag">Technology</div>
                    <div className="blog-feed-article-title">
                      The Future of Artificial Intelligence in Modern Business
                    </div>
                    <div className="blog-feed-article-description">
                      Explore how AI is transforming industries and reshaping the way we work, from automation to predictive analytics and beyond.
                    </div>
                    <div className="blog-feed-article-meta">
                      <div className="blog-feed-article-author">
                        <img src="https://placehold.co/32x32" alt="Author" className="blog-feed-author-avatar" />
                        <span className="blog-feed-author-name">John Smith</span>
                      </div>
                      <div className="blog-feed-article-date">Dec 15, 2024</div>
                      <div className="blog-feed-article-read-time">5 min read</div>
                    </div>
                  </div>
                  <div className="blog-feed-article-bookmark">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M3 2C3 1.44772 3.44772 1 4 1H12C12.5523 1 13 1.44772 13 2V14L8 11L3 14V2Z" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Sidebar */}
            <div className="blog-feed-sidebar">
              {/* Staff Picks */}
              <div className="blog-sidebar-section">
                <div className="blog-sidebar-title">Staff Picks</div>
                <div className="blog-sidebar-articles">
                  {Array.from({ length: 3 }, (_, index) => (
                    <div key={index} className="blog-sidebar-article">
                      <div className="blog-sidebar-article-content">
                        <div className="blog-sidebar-article-title">
                          Essential Design Principles for Modern Web Development
                        </div>
                        <div className="blog-sidebar-article-meta">
                          <span className="blog-sidebar-author">Sarah Johnson</span>
                          <span className="blog-sidebar-date">Dec 12</span>
                        </div>
                      </div>
                      <img src="https://placehold.co/80x60" alt="Article thumbnail" className="blog-sidebar-article-image" />
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Recommended Topics */}
              <div className="blog-sidebar-section">
                <div className="blog-sidebar-title">Recommended Topics</div>
                <div className="blog-sidebar-topics">
                  {["Technology", "Design", "Business", "Marketing", "Development", "AI & ML"].map((topic, index) => (
                    <div key={index} className="blog-sidebar-topic">
                      {topic}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default BlogDetails;
