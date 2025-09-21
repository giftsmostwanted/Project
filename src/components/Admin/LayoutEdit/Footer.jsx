import React, { useEffect, useState } from 'react';
import './LayoutEdit.css';
import { getFooterData, updateFooterData } from '../../../services/footerApi';

const defaultFooterData = {
  contact: '',
  email: '',
  location: '',
  timings: ''
};

const Footer = () => {
  const [footerData, setFooterData] = useState(defaultFooterData);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState(defaultFooterData);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getFooterData();
        console.log('Admin Footer - Received data:', data);
        
        const processedData = {
          contact: data.contact || '',
          email: data.email || '',
          location: data.location || '',
          timings: data.timings || ''
        };
        
        console.log('Admin Footer - Processed data:', processedData);
        setFooterData({ ...defaultFooterData, ...processedData });
        setForm({ ...defaultFooterData, ...processedData });
      } catch (err) {
        console.error('Admin Footer - Error fetching data:', err);
        setError('Failed to load footer data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleInputChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleEdit = () => {
    setEditMode(true);
    setForm({ ...defaultFooterData, ...footerData });
    setSuccess(null);
    setError(null);
  };

  const handleCancel = () => {
    setEditMode(false);
    setForm({ ...defaultFooterData, ...footerData });
    setSuccess(null);
    setError(null);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await updateFooterData(form);
      setFooterData({ ...defaultFooterData, ...form });
      setEditMode(false);
      setSuccess('Footer updated successfully!');
    } catch (err) {
      setError('Failed to update footer data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="footer-edit-section-card"><div className="footer-edit-section-content">Loading footer...</div></div>;
  }
  if (error) {
    return <div className="footer-edit-section-card"><div className="footer-edit-section-content" style={{color: 'red'}}>{error}</div></div>;
  }

  const contact = form.contact || '';
  const email = form.email || '';
  const location = form.location || '';
  const timings = form.timings || '';

  return (
    <div className="footer-edit-section-card">
      <div className="footer-edit-section-header">
        <h2 className="footer-edit-section-title">Footer</h2>
        {!editMode && (
          <button className="footer-edit-edit-btn" onClick={handleEdit} style={{ marginLeft: 'auto' }}>
            Edit Footer
          </button>
        )}
      </div>
      
      <div className="footer-edit-section-content footer-edit-footer-content">
        {success && <div style={{ color: 'green', marginBottom: 10 }}>{success}</div>}
        {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}
        
        {/* Contact Information Section */}
        <div className="footer-edit-contact-section">
          <h3 style={{ marginBottom: '20px', color: '#333', fontSize: '18px' }}>Contact Information</h3>
          
          <div className="footer-edit-detail-group">
            <div className="footer-edit-input-header">
              <span>Contact Phone</span>
              <span className="footer-edit-char-count">{contact.length}/250</span>
            </div>
            <div className="footer-edit-input-field">
              {editMode ? (
                <input type="text" value={contact} onChange={e => handleInputChange('contact', e.target.value)} />
              ) : (
                <input type="text" value={contact} readOnly />
              )}
            </div>
          </div>

          <div className="footer-edit-detail-group">
            <div className="footer-edit-input-header">
              <span>Email</span>
              <span className="footer-edit-char-count">{email.length}/250</span>
            </div>
            <div className="footer-edit-input-field">
              {editMode ? (
                <input type="email" value={email} onChange={e => handleInputChange('email', e.target.value)} />
              ) : (
                <input type="email" value={email} readOnly />
              )}
            </div>
          </div>

          <div className="footer-edit-detail-group">
            <div className="footer-edit-input-header">
              <span>Location</span>
              <span className="footer-edit-char-count">{location.length}/250</span>
            </div>
            <div className="footer-edit-input-field">
              {editMode ? (
                <input type="text" value={location} onChange={e => handleInputChange('location', e.target.value)} />
              ) : (
                <input type="text" value={location} readOnly />
              )}
            </div>
          </div>

          <div className="footer-edit-detail-group">
            <div className="footer-edit-input-header">
              <span>Business Hours</span>
              <span className="footer-edit-char-count">{timings.length}/250</span>
            </div>
            <div className="footer-edit-input-field">
              {editMode ? (
                <input type="text" value={timings} onChange={e => handleInputChange('timings', e.target.value)} />
              ) : (
                <input type="text" value={timings} readOnly />
              )}
            </div>
          </div>
        </div>

        {/* Hardcoded Sections Info */}
        <div className="footer-edit-hardcoded-info" style={{ 
          marginTop: '30px', 
          padding: '20px', 
          backgroundColor: '#f8f9fa', 
          borderRadius: '8px',
          border: '1px solid #e9ecef'
        }}>
          <h3 style={{ marginBottom: '15px', color: '#6c757d', fontSize: '16px' }}>Static Footer Sections</h3>
          <p style={{ color: '#6c757d', fontSize: '14px', marginBottom: '10px' }}>
            The following sections are hardcoded and cannot be edited:
          </p>
          <ul style={{ color: '#6c757d', fontSize: '14px', marginLeft: '20px' }}>
            <li><strong>Quick Links:</strong> Home, Shop, Auctions, Gallery, Contact Us, FAQ, Support</li>
            <li><strong>Consumer Policies:</strong> Return Policy, Shipping Info, Warranty, Customer Care, Gift Cards</li>
            <li><strong>Legal:</strong> Terms of Service, Privacy Policy, Cookie Policy, Legal Notice, Compliance</li>
          </ul>
        </div>

        {/* Update Button Section */}
        {editMode && (
          <div className="footer-edit-update-section">
            <div className="footer-edit-update-divider"></div>
            <div className="footer-edit-update-actions">
              <button 
                className="footer-edit-update-button" 
                onClick={handleSave} 
                disabled={loading}
                style={{
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  marginRight: '12px'
                }}
              >
                {loading ? 'Updating...' : 'Update Footer'}
              </button>
              <button 
                className="footer-edit-cancel-button" 
                onClick={handleCancel} 
                disabled={loading}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Footer;

