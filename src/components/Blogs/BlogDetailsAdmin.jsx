import React, { useState, useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import "./BlogDetails.css";

const BlogDetailsAdmin = ({ blogId, onBack }) => {
  const [blog, setBlog] = useState(null);
  const [votes, setVotes] = useState(1200);
  const [comments, setComments] = useState(44);
  const [hasVoted, setHasVoted] = useState(false);
  const [activeTab, setActiveTab] = useState("For You");

  // Load blog data from localStorage
  useEffect(() => {
    const savedBlogs = localStorage.getItem('blogs');
    if (savedBlogs) {
      const blogs = JSON.parse(savedBlogs);
      const foundBlog = blogs.find(b => b.id === parseInt(blogId));
      if (foundBlog) {
        setBlog(foundBlog);
      }
    }
  }, [blogId]);

  const handleVote = () => {
    if (!hasVoted) {
      setVotes(votes + 1);
      setHasVoted(true);
    }
  };

  if (!blog) {
    return (
      <div className="blog-details-wrapper">
        <Navbar />
        <div className="blog-details-container">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>Blog not found</h2>
            <button className="blog-details-back-btn" onClick={onBack}>
              ← Back to Blogs
            </button>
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
            <div className="blog-details-date">{blog.date}</div>
            <div className="blog-details-dot"></div>
            <div className="blog-details-read-time">{blog.readTime}</div>
          </div>
        </div>
            
        {/* Featured Image */}
        <div className="blog-details-image">
          <img src={blog.image} alt={blog.title} />
        </div>
        
        {/* Introduction Section */}
        {blog.introTitle && blog.introText && (
          <div className="blog-details-intro-section">
            <div className="blog-details-intro-title">{blog.introTitle}</div>
            <div className="blog-details-intro-text">
              {blog.introText}
            </div>
          </div>
        )}
        
        {/* Zodiac Sections */}
        {blog.zodiacSections && blog.zodiacSections.map((section, index) => (
          <div 
            key={index} 
            className={`blog-details-zodiac-section ${section.layout === 'left' ? 'blog-details-zodiac-reverse' : ''}`}
          >
            {section.layout === 'right' ? (
              <>
                <div className="blog-details-zodiac-content">
                  <div className="blog-details-zodiac-title">
                    {section.sign} ({section.dateRange})
                  </div>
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
                    <img src={section.productImage || "https://placehold.co/626x376"} alt={`${section.sign} Ring`} />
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
            ) : (
              <>
                <div className="blog-details-product-card">
                  <div className="blog-details-product-image">
                    <img src={section.productImage || "https://placehold.co/626x376"} alt={`${section.sign} Ring`} />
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
                  <div className="blog-details-zodiac-title">
                    {section.sign} ({section.dateRange})
                  </div>
                  <div className="blog-details-zodiac-info">
                    <span className="blog-details-zodiac-detail">Recommended Ring: {section.recommendedRing}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Metal: {section.metal}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Finger: {section.finger}</span><br/><br/>
                    <span className="blog-details-zodiac-detail">Day: {section.day}</span><br/><br/>
                    <span className="blog-details-zodiac-description">💬 {section.description}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}

        {/* Conclusion Section */}
        {blog.conclusionTitle && blog.conclusionText && (
          <div className="blog-details-conclusion-section">
            <div className="blog-details-conclusion-title">{blog.conclusionTitle}</div>
            <div className="blog-details-conclusion-text">
              {blog.conclusionText}
            </div>
          </div>
        )}

        {/* Comments Section */}
        <div className="blog-details-comments-section">
          <div className="blog-details-comments-header">
            <div className="blog-details-comments-icon">
              <div className="blog-details-comment-icon-inner"></div>
            </div>
            <div className="blog-details-comments-title">Comments</div>
          </div>
          
          <div className="blog-details-comments-container">
            <div className="blog-details-comment-divider"></div>
            
            {/* First Comment */}
            <div className="blog-details-comment">
              <img className="blog-details-comment-avatar" src="https://placehold.co/32x32" alt="User Avatar" />
              <div className="blog-details-comment-content">
                <div className="blog-details-comment-meta">
                  <div className="blog-details-comment-time">2 mins</div>
                  <div className="blog-details-comment-menu">
                    <div className="blog-details-menu-dot"></div>
                    <div className="blog-details-menu-dot"></div>
                    <div className="blog-details-menu-dot"></div>
                  </div>
                </div>
                <div className="blog-details-comment-text">
                  Lorem ipsum dolor sit amet, coetur adipiscing elit ut aliquam, purus sit amet luctus Lorem ipsum dolor sit amet aliquam, purus sit amet luctus
                </div>
                <div className="blog-details-comment-actions">
                  <div className="blog-details-comment-vote">
                    <div className="blog-details-vote-icon-small">
                      <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                        <path d="M7.5 0L9.18 5.18H15L10.41 8.36L12.09 13.54L7.5 10.36L2.91 13.54L4.59 8.36L0 5.18H5.82L7.5 0Z" fill="#1F1F1F"/>
                      </svg>
                    </div>
                    <div className="blog-details-vote-count">1.2K Votes</div>
                  </div>
                  <div className="blog-details-comment-reply">
                    <div className="blog-details-reply-icon">
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                        <path d="M7.5 0C11.6421 0 15 3.35786 15 7.5C15 11.6421 11.6421 15 7.5 15C6.04131 15 4.69738 14.5392 3.59835 13.7411L0 15L1.25893 11.4017C0.460754 10.3026 0 8.95869 0 7.5C0 3.35786 3.35786 0 7.5 0Z" fill="#1F1F1F"/>
                      </svg>
                    </div>
                    <div className="blog-details-reply-count">44 Comments</div>
                  </div>
                </div>
              </div>
            </div>

            {/* View All Comments */}
            <div className="blog-details-view-all-comments">
              <div className="blog-details-view-all-text">View all 124 comments</div>
              <div className="blog-details-view-all-arrow">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 13.33L10 8.33L5 13.33" stroke="#047857" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {/* Second Comment */}
            <div className="blog-details-comment blog-details-comment-nested">
              <img className="blog-details-comment-avatar" src="https://placehold.co/32x32" alt="User Avatar" />
              <div className="blog-details-comment-content">
                <div className="blog-details-comment-meta">
                  <div className="blog-details-comment-time">2 mins</div>
                  <div className="blog-details-comment-menu">
                    <div className="blog-details-menu-dot"></div>
                    <div className="blog-details-menu-dot"></div>
                    <div className="blog-details-menu-dot"></div>
                  </div>
                </div>
                <div className="blog-details-comment-text">
                  Lorem ipsum dolor sit amet, coetur adipiscing elit ut.
                </div>
                <div className="blog-details-comment-actions">
                  <div className="blog-details-comment-vote">
                    <div className="blog-details-vote-icon-small">
                      <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                        <path d="M7.5 0L9.18 5.18H15L10.41 8.36L12.09 13.54L7.5 10.36L2.91 13.54L4.59 8.36L0 5.18H5.82L7.5 0Z" fill="#1F1F1F"/>
                      </svg>
                    </div>
                    <div className="blog-details-vote-count">1.2K Votes</div>
                  </div>
                  <div className="blog-details-comment-reply">
                    <div className="blog-details-reply-icon">
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                        <path d="M7.5 0C11.6421 0 15 3.35786 15 7.5C15 11.6421 11.6421 15 7.5 15C6.04131 15 4.69738 14.5392 3.59835 13.7411L0 15L1.25893 11.4017C0.460754 10.3026 0 8.95869 0 7.5C0 3.35786 3.35786 0 7.5 0Z" fill="#1F1F1F"/>
                      </svg>
                    </div>
                    <div className="blog-details-reply-count">44 Comments</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Comment Input */}
          <div className="blog-details-comment-input-section">
            <input 
              type="text" 
              className="blog-details-comment-input" 
              placeholder="Start typing..."
            />
            <button className="blog-details-comment-submit">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M18 2L9 11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M18 2L12 18L9 11L2 8L18 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
         {/* Interaction Bar */}
         <div className="blog-details-interaction-bar">
          <div className="blog-details-interaction-row">
            <div className="blog-details-time-ago">2 Days ago</div>
            
            <div className="blog-details-votes" onClick={handleVote}>
              <div className="blog-details-vote-icon">
                <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                  <path d="M7.5 0L9.18 5.18H15L10.41 8.36L12.09 13.54L7.5 10.36L2.91 13.54L4.59 8.36L0 5.18H5.82L7.5 0Z" fill="#1F1F1F"/>
                </svg>
              </div>
              <div className="blog-details-vote-text">{votes.toLocaleString()} Votes</div>
            </div>
            
            <div className="blog-details-comments">
              <div className="blog-details-comment-icon">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <path d="M7.5 0C11.6421 0 15 3.35786 15 7.5C15 11.6421 11.6421 15 7.5 15C6.04131 15 4.69738 14.5392 3.59835 13.7411L0 15L1.25893 11.4017C0.460754 10.3026 0 8.95869 0 7.5C0 3.35786 3.35786 0 7.5 0Z" fill="#1F1F1F"/>
                </svg>
              </div>
              <div className="blog-details-comment-text">{comments} Comments</div>
            </div>
          </div>
        </div>

        {/* Most Read Section */}
        <div className="blog-most-read-title">Most Read</div>
        
        {/* Blog Cards Carousel */}
        <div className="blog-cards-container">
          <div className="blog-cards-scroll">
            {Array.from({ length: 12 }, (_, index) => (
              <div key={index} className="blog-card">
                <img className="blog-card-image" src="https://placehold.co/350x406" alt={`Blog ${index + 1}`} />
                <div className="blog-card-overlay">
                  <div className="blog-card-tag">
                    <div className="blog-card-tag-text">Fashion</div>
                  </div>
                  <div className="blog-card-content">
                    <div className="blog-card-title">Essence of Gold</div>
                    <div className="blog-card-description">
                      Defeating Watcher Summons in The Catacombs - Floor V and above with the Golden modifier. Defeating certain mobs (e.g. Golden Goblins). Salvaging Dungeon items that require Gold Essence to be upgraded.
                    </div>
                  </div>
                </div>
                <div className="blog-card-bookmark" />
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

export default BlogDetailsAdmin;
