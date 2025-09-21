import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import BlogDetails from "./BlogDetails";
import "./Blogs.css";

const Blogs = () => {
  const [activeTab, setActiveTab] = useState("For You");
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [featuredBlog, setFeaturedBlog] = useState(null);
  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState(0);
  const [mostReadBlogs, setMostReadBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081';
        const apiUrl = baseUrl.includes('/api') ? `${baseUrl}/blogs` : `${baseUrl}/api/blogs`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        if (data.success && data.data && data.data.length > 0) {
          // Find featured blogs or use first blog as fallback
          const featuredBlogsList = data.data.filter(blog => blog.is_featured);
          const finalFeaturedBlogs = featuredBlogsList.length > 0 ? featuredBlogsList : [data.data[0]];
          
          setFeaturedBlogs(finalFeaturedBlogs);
          setFeaturedBlog(finalFeaturedBlogs[0]);
          
          // Sort blogs by views for most read section - show all blogs
          const sortedByViews = [...data.data].sort((a, b) => (b.views || 0) - (a.views || 0));
          setMostReadBlogs(sortedByViews); // Show all blogs
        }
      } catch (error) {
        console.error('Error fetching blogs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Featured blog carousel - cycle through featured blogs every 5 seconds
  useEffect(() => {
    if (featuredBlogs.length > 1) {
      const interval = setInterval(() => {
        setCurrentFeaturedIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % featuredBlogs.length;
          setFeaturedBlog(featuredBlogs[nextIndex]);
          return nextIndex;
        });
      }, 5000); // Change every 5 seconds

      return () => clearInterval(interval);
    }
  }, [featuredBlogs]);
  
  const handleFeaturedBlogClick = () => {
    if (featuredBlog) {
      setSelectedBlog(featuredBlog);
    }
  };
  
  const handleBackToBlogs = () => {
    setSelectedBlog(null);
  };
  
  if (selectedBlog) {
    return <BlogDetails onBack={handleBackToBlogs} blogData={selectedBlog} />;
  }
  return (
    <div className="blog-page-wrapper">
      <Navbar />
      
      {/* Main Title */}
      <div className="blog-main-title">
        Discover our Latest News
      </div>
      
      {/* Subtitle */}
      <div className="blog-subtitle">
        Discover the achievments that set us apart. From ground breaking projects to industry accolades.
      </div>
      
      {/* Featured Blog Image */}
      <div className="blog-featured-image" onClick={handleFeaturedBlogClick}>
        <img src={featuredBlog?.image || "https://placehold.co/1400x900"} alt={featuredBlog?.title || "Featured blog"} />
        {featuredBlog && (
          <div className="blog-featured-overlay">
            <div className="blog-featured-tag">
              <div className="blog-featured-tag-text">{featuredBlog.category}</div>
            </div>
            <div className="blog-featured-title">{featuredBlog.title}</div>
            <div className="blog-featured-subtitle">{featuredBlog.description}</div>
            <div className="blog-featured-meta">
              <div className="blog-featured-date-info">
                <div className="blog-featured-date">{new Date(featuredBlog.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: '2-digit' })}</div>
                <div className="blog-featured-dot"></div>
                <div className="blog-featured-read-time">{featuredBlog.read_time}</div>
              </div>
            </div>
          </div>
        )}
      </div>
      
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
                <img src={blog.image || "https://placehold.co/400x300"} alt={blog.title} />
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
      
      <Footer />
    </div>
  );
};

export default Blogs;