import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Login from '../Auth/Login';
import './BlogComments.css';

const BlogComments = ({ blogId, interactionBar }) => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [expandedComments, setExpandedComments] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (blogId) {
      fetchComments();
    }
  }, [blogId]);

  const fetchComments = async () => {
    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081';
      const apiUrl = baseUrl.includes('/api') ? `${baseUrl}/blogs/${blogId}/comments` : `${baseUrl}/api/blogs/${blogId}/comments`;
      
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      if (data.success) {
        setComments(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    if (!newComment.trim()) {
      alert('Please enter your comment');
      return;
    }

    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081';
      const apiUrl = baseUrl.includes('/api') ? `${baseUrl}/blogs/${blogId}/comments` : `${baseUrl}/api/blogs/${blogId}/comments`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_name: user.name || user.firstName || 'Anonymous User',
          user_email: user.email,
          comment_text: newComment,
          parent_comment_id: replyingTo
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Reset form
        setNewComment('');
        setShowCommentForm(false);
        setReplyingTo(null);
        
        // Refresh comments
        fetchComments();
      } else {
        alert('Failed to add comment: ' + data.error);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    }
  };

  const handleVote = async (commentId) => {
    try {
      const userIdentifier = localStorage.getItem('userIdentifier') || 
        'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userIdentifier', userIdentifier);

      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8081';
      const apiUrl = baseUrl.includes('/api') ? `${baseUrl}/comments/${commentId}/vote` : `${baseUrl}/api/comments/${commentId}/vote`;
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_identifier: userIdentifier,
          vote_type: 'up'
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Update the comment vote count in state
        setComments(prevComments => 
          (prevComments || []).map(comment => 
            comment.id === commentId 
              ? { ...comment, votes: data.data.votes }
              : comment
          )
        );
      } else {
        if (data.error.includes('already voted')) {
          alert('You have already voted on this comment');
        } else {
          alert('Failed to vote: ' + data.error);
        }
      }
    } catch (error) {
      console.error('Error voting:', error);
      alert('Failed to vote');
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const commentDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - commentDate) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} mins`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours`;
    return `${Math.floor(diffInMinutes / 1440)} days`;
  };

  const parentComments = (comments || []).filter(comment => !comment.parent_comment_id);
  const childComments = (comments || []).filter(comment => comment.parent_comment_id);
  
  const getChildComments = (parentId) => {
    return childComments.filter(comment => comment.parent_comment_id === parentId);
  };

  const visibleParentComments = expandedComments ? parentComments : parentComments.slice(0, 2);

  if (loading) {
    return <div className="blog-comments-loading">Loading comments...</div>;
  }

  return (
    <div className="blog-details-comments-section">
      {/* Integrated Interaction Bar */}
      {interactionBar && (
        <div className="blog-details-interaction-bar-integrated">
          <div className="blog-details-interaction-row">
            <div className="blog-details-time-ago">{interactionBar.timestamp}</div>
            
            <div className={`blog-details-votes ${interactionBar.hasLiked ? 'liked' : ''}`} onClick={interactionBar.onLike}>
              <div className="blog-details-vote-icon">
                <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                  <path d="M7.5 1.5L6.75 0.75C5.25 -0.75 2.25 -0.75 0.75 0.75C-0.75 2.25 -0.75 5.25 0.75 6.75L7.5 13.5L14.25 6.75C15.75 5.25 15.75 2.25 14.25 0.75C12.75 -0.75 9.75 -0.75 8.25 0.75L7.5 1.5Z" fill={interactionBar.hasLiked ? "#d7bb89" : "#1F1F1F"}/>
                </svg>
              </div>
              <div className="blog-details-vote-text">
                {interactionBar.hasLiked && interactionBar.likeDate 
                  ? `Liked 2 days ago` 
                  : `${interactionBar.likes.toLocaleString()} Likes`
                }
              </div>
            </div>
            
            <div className="blog-details-comments-count">
              <div className="blog-details-comment-icon">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <path d="M7.5 0C11.6421 0 15 3.35786 15 7.5C15 11.6421 11.6421 15 7.5 15C6.04131 15 4.69738 14.5392 3.59835 13.7411L0 15L1.25893 11.4017C0.460754 10.3026 0 8.95869 0 7.5C0 3.35786 3.35786 0 7.5 0Z" fill="#1F1F1F"/>
                </svg>
              </div>
              <div className="blog-details-comment-text">{interactionBar.comments} Comments</div>
            </div>
          </div>
        </div>
      )}

      <div className="blog-details-comments-header">
        <div className="blog-details-comments-icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 0C15.5228 0 20 4.47715 20 10C20 15.5228 15.5228 20 10 20C8.05508 20 6.26318 19.3856 4.79781 18.3215L0 20L1.67857 15.2022C0.614533 13.737 0 11.945 0 10C0 4.47715 4.47715 0 10 0Z" fill="white"/>
          </svg>
        </div>
        <div className="blog-details-comments-title">Comments ({parentComments.length})</div>
      </div>
      
      <div className="blog-details-comments-container">
        <div className="blog-details-comment-divider"></div>
        
        {visibleParentComments.length === 0 ? (
          <div className="blog-comments-empty">
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          visibleParentComments.map((comment) => (
            <div key={comment.id}>
              {/* Parent Comment */}
              <div className="blog-details-comment">
                <img 
                  className="blog-details-comment-avatar" 
                  src={comment.user_avatar || "https://placehold.co/32x32"} 
                  alt="User Avatar" 
                />
                <div className="blog-details-comment-content">
                  <div className="blog-details-comment-meta">
                    <div className="blog-details-comment-author">{comment.user_name}</div>
                    <div className="blog-details-comment-time">{formatTimeAgo(comment.created_at)}</div>
                    <div className="blog-details-comment-menu">
                      <div className="blog-details-menu-dot"></div>
                      <div className="blog-details-menu-dot"></div>
                      <div className="blog-details-menu-dot"></div>
                    </div>
                  </div>
                  <div className="blog-details-comment-text">
                    {comment.comment_text}
                  </div>
                  <div className="blog-details-comment-actions">
                    <div className="blog-details-comment-vote" onClick={() => handleVote(comment.id)}>
                      <div className="blog-details-vote-icon-small">
                        <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                          <path d="M7.5 0L9.18 5.18H15L10.41 8.36L12.09 13.54L7.5 10.36L2.91 13.54L4.59 8.36L0 5.18H5.82L7.5 0Z" fill="#1F1F1F"/>
                        </svg>
                      </div>
                      <div className="blog-details-vote-count">{comment.votes || 0} Votes</div>
                    </div>
                    <div className="blog-details-comment-reply" onClick={() => setReplyingTo(comment.id)}>
                      <div className="blog-details-reply-icon">
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                          <path d="M7.5 0C11.6421 0 15 3.35786 15 7.5C15 11.6421 11.6421 15 7.5 15C6.04131 15 4.69738 14.5392 3.59835 13.7411L0 15L1.25893 11.4017C0.460754 10.3026 0 8.95869 0 7.5C0 3.35786 3.35786 0 7.5 0Z" fill="#1F1F1F"/>
                        </svg>
                      </div>
                      <div className="blog-details-reply-count">Reply</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Child Comments (Replies) */}
              {getChildComments(comment.id).map((reply) => (
                <div key={reply.id} className="blog-details-comment blog-details-comment-nested">
                  <img 
                    className="blog-details-comment-avatar" 
                    src={reply.user_avatar || "https://placehold.co/32x32"} 
                    alt="User Avatar" 
                  />
                  <div className="blog-details-comment-content">
                    <div className="blog-details-comment-meta">
                      <div className="blog-details-comment-author">{reply.user_name}</div>
                      <div className="blog-details-comment-time">{formatTimeAgo(reply.created_at)}</div>
                      <div className="blog-details-comment-menu">
                        <div className="blog-details-menu-dot"></div>
                        <div className="blog-details-menu-dot"></div>
                        <div className="blog-details-menu-dot"></div>
                      </div>
                    </div>
                    <div className="blog-details-comment-text">
                      {reply.comment_text}
                    </div>
                    <div className="blog-details-comment-actions">
                      <div className="blog-details-comment-vote" onClick={() => handleVote(reply.id)}>
                        <div className="blog-details-vote-icon-small">
                          <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                            <path d="M7.5 0L9.18 5.18H15L10.41 8.36L12.09 13.54L7.5 10.36L2.91 13.54L4.59 8.36L0 5.18H5.82L7.5 0Z" fill="#1F1F1F"/>
                          </svg>
                        </div>
                        <div className="blog-details-vote-count">{reply.votes || 0} Votes</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Reply Form */}
              {replyingTo === comment.id && (
                <div className="blog-reply-form">
                  {!isAuthenticated ? (
                    <div className="blog-reply-auth-prompt">
                      <p>Please login to reply to this comment</p>
                      <button 
                        className="blog-auth-login-btn-small" 
                        onClick={() => setShowLoginModal(true)}
                      >
                        Login to Reply
                      </button>
                      <button 
                        className="blog-reply-cancel-btn" 
                        onClick={() => setReplyingTo(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitComment}>
                      <div className="blog-reply-user-info">
                        <span>Replying as: <strong>{user.name || user.firstName || 'Anonymous User'}</strong></span>
                      </div>
                      <textarea
                        placeholder="Write your reply..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        required
                      />
                      <div className="blog-reply-actions">
                        <button type="button" onClick={() => setReplyingTo(null)}>Cancel</button>
                        <button type="submit">Reply</button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          ))
        )}

        {/* View All Comments Button */}
        {parentComments.length > 2 && (
          <div className="blog-details-view-all-comments" onClick={() => setExpandedComments(!expandedComments)}>
            <div className="blog-details-view-all-text">
              {expandedComments ? 'Show less' : `View all ${parentComments.length} comments`}
            </div>
            <div className="blog-details-view-all-arrow">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path 
                  d={expandedComments ? "M5 7.33L10 12.33L15 7.33" : "M15 13.33L10 8.33L5 13.33"} 
                  stroke="#d7bb89" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Comment Input Section */}
      {!showCommentForm ? (
        <div className="blog-details-comment-input-section">
          <input 
            type="text" 
            className="blog-details-comment-input" 
            placeholder={isAuthenticated ? `What do you think, ${user.name || user.firstName || 'there'}?` : "Start typing..."}
            onClick={() => isAuthenticated ? setShowCommentForm(true) : setShowLoginModal(true)}
            readOnly
          />
          <button 
            className="blog-details-comment-submit" 
            onClick={() => isAuthenticated ? setShowCommentForm(true) : setShowLoginModal(true)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M18 2L9 11" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18 2L12 18L9 11L2 8L18 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      ) : (
        <div className="blog-comment-form">
          <div className="blog-comment-user-info">
            <span>Commenting as: <strong>{user.name || user.firstName || 'Anonymous User'}</strong></span>
          </div>
          <form onSubmit={handleSubmitComment}>
            <textarea
              placeholder="Share your thoughts..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            />
            <div className="blog-comment-actions">
              <button type="button" onClick={() => setShowCommentForm(false)}>Cancel</button>
              <button type="submit">Post Comment</button>
            </div>
          </form>
        </div>
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <Login 
          isOpen={showLoginModal} 
          onClose={() => setShowLoginModal(false)} 
        />
      )}
    </div>
  );
};

export default BlogComments;
