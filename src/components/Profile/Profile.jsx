import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <div className="profile-container">
        <div className="profile-content">
          <h2>Profile</h2>
          <p>Loading user information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-content">
        <div className="profile-header">
          <h2>User Profile</h2>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
        
        <div className="profile-info">
          <div className="info-group">
            <label>Full Name:</label>
            <span>{user.fullName}</span>
          </div>
          
          <div className="info-group">
            <label>Email:</label>
            <span>{user.email}</span>
          </div>
          
          <div className="info-group">
            <label>Phone:</label>
            <span>{user.phone}</span>
          </div>
          
          <div className="info-group">
            <label>User ID:</label>
            <span>{user.id}</span>
          </div>
        </div>
        
        <div className="profile-actions">
          <button className="edit-profile-button">
            Edit Profile
          </button>
          <button className="change-password-button">
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile; 