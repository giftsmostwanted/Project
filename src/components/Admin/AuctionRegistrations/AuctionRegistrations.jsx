import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AuctionRegistrations.css';

const AuctionRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, verified, rejected

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      console.log('Fetching registrations from:', `${process.env.REACT_APP_API_URL}/auction-registrations`);
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/auction-registrations`);
      console.log('Registrations response:', response.data);
      
      // Ensure we always set an array
      const registrationsData = response.data;
      if (Array.isArray(registrationsData)) {
        setRegistrations(registrationsData);
      } else if (registrationsData && Array.isArray(registrationsData.registrations)) {
        setRegistrations(registrationsData.registrations);
      } else {
        console.warn('Unexpected API response format:', registrationsData);
        setRegistrations([]);
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
      setRegistrations([]);
    } finally {
      setLoading(false);
    }
  };

  const updateVerificationStatus = async (registrationId, status, notes = '') => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/auction-registrations/${registrationId}/verify`, {
        verification_status: status,
        verification_notes: notes
      });
      
      // Update local state
      setRegistrations(prev => 
        prev.map(reg => 
          reg.id === registrationId 
            ? { ...reg, verification_status: status, verification_notes: notes }
            : reg
        )
      );
      
      alert(`Registration ${status} successfully!`);
      setSelectedRegistration(null);
    } catch (error) {
      console.error('Error updating verification status:', error);
      alert('Failed to update verification status');
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      verified: 'status-verified',
      rejected: 'status-rejected'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-pending'}`}>
        {status || 'pending'}
      </span>
    );
  };

  const filteredRegistrations = Array.isArray(registrations) ? registrations.filter(reg => {
    if (filter === 'all') return true;
    return (reg.verification_status || 'pending') === filter;
  }) : [];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDOB = (dobData) => {
    if (!dobData) return 'Not provided';
    
    // Handle if it's already a string
    if (typeof dobData === 'string') return dobData;
    
    // Handle if it's a JSON object with day, month, year
    try {
      const parsed = typeof dobData === 'string' ? JSON.parse(dobData) : dobData;
      if (parsed && parsed.day && parsed.month && parsed.year) {
        return `${parsed.day}/${parsed.month}/${parsed.year}`;
      }
      return 'Not provided';
    } catch (error) {
      console.error('Error parsing DOB:', error);
      return 'Not provided';
    }
  };


  return (
    <div className="auction-registrations-container">
      <div className="registrations-header">
        <h1>Auction Registrations</h1>
        <div className="registrations-filters">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All ({Array.isArray(registrations) ? registrations.length : 0})
          </button>
          <button 
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending ({Array.isArray(registrations) ? registrations.filter(r => (r.verification_status || 'pending') === 'pending').length : 0})
          </button>
          <button 
            className={filter === 'verified' ? 'active' : ''}
            onClick={() => setFilter('verified')}
          >
            Verified ({Array.isArray(registrations) ? registrations.filter(r => r.verification_status === 'verified').length : 0})
          </button>
          <button 
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected ({Array.isArray(registrations) ? registrations.filter(r => r.verification_status === 'rejected').length : 0})
          </button>
        </div>
      </div>

      <div className="registrations-grid">
        {filteredRegistrations.map(registration => (
          <div key={registration.id} className="registration-card">
            <div className="registration-header">
              <div className="registration-info">
                <h3>{registration.first_name || registration.full_name}</h3>
                <p>{registration.email}</p>
                <p>{registration.mobile || registration.phone}</p>
              </div>
              <div className="registration-status">
                {getStatusBadge(registration.verification_status)}
              </div>
            </div>
            
            <div className="registration-details">
              <div className="detail-row">
                <span className="label">Auction ID:</span>
                <span className="value">{registration.auction_id}</span>
              </div>
              <div className="detail-row">
                <span className="label">Registration Date:</span>
                <span className="value">{formatDate(registration.created_at)}</span>
              </div>
              <div className="detail-row">
                <span className="label">Total Amount:</span>
                <span className="value">₹{registration.total || registration.total_amount}</span>
              </div>
              <div className="detail-row">
                <span className="label">Payment Method:</span>
                <span className="value">{registration.payment_method}</span>
              </div>
            </div>

            <div className="registration-actions">
              <button 
                className="btn-review"
                onClick={() => {
                  console.log('Selected registration:', registration);
                  setSelectedRegistration(registration);
                }}
              >
                Review Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredRegistrations.length === 0 && (
        <div className="no-registrations">
          <p>No registrations found for the selected filter.</p>
        </div>
      )}

      {/* Registration Detail Modal */}
      {selectedRegistration && (
        <div className="modal-overlay" onClick={() => setSelectedRegistration(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Registration Review</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedRegistration(null)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="registration-full-details">
                <div className="details-section">
                  <h3>Personal Information</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <label>Full Name:</label>
                      <span>{selectedRegistration.first_name || selectedRegistration.full_name}</span>
                    </div>
                    <div className="detail-item">
                      <label>Email:</label>
                      <span>{selectedRegistration.email}</span>
                    </div>
                    <div className="detail-item">
                      <label>Mobile:</label>
                      <span>{selectedRegistration.mobile || selectedRegistration.phone}</span>
                    </div>
                    <div className="detail-item">
                      <label>Date of Birth:</label>
                      <span>{formatDOB(selectedRegistration.dob || selectedRegistration.date_of_birth)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Gender:</label>
                      <span>{selectedRegistration.gender || 'Not provided'}</span>
                    </div>
                  </div>
                </div>

                <div className="details-section">
                  <h3>Address Information</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <label>Address:</label>
                      <span>{selectedRegistration.address || selectedRegistration.address_line1 || 'Not provided'}</span>
                    </div>
                    <div className="detail-item">
                      <label>City:</label>
                      <span>{selectedRegistration.city || 'Not provided'}</span>
                    </div>
                    <div className="detail-item">
                      <label>State:</label>
                      <span>{selectedRegistration.state || 'Not provided'}</span>
                    </div>
                    <div className="detail-item">
                      <label>Country:</label>
                      <span>{selectedRegistration.country || 'Not provided'}</span>
                    </div>
                    <div className="detail-item">
                      <label>Postal Code:</label>
                      <span>{selectedRegistration.postal_code || 'Not provided'}</span>
                    </div>
                  </div>
                </div>

                <div className="details-section">
                  <h3>Documents</h3>
                  <div className="documents-grid">
                    {selectedRegistration.id_proof && (
                      <div className="document-item">
                        <label>ID Proof:</label>
                        <img src={selectedRegistration.id_proof} alt="ID Proof" className="document-image" />
                      </div>
                    )}
                    {selectedRegistration.address_proof && (
                      <div className="document-item">
                        <label>Address Proof:</label>
                        <img src={selectedRegistration.address_proof} alt="Address Proof" className="document-image" />
                      </div>
                    )}
                    {selectedRegistration.pan_card && (
                      <div className="document-item">
                        <label>PAN Card:</label>
                        <img src={selectedRegistration.pan_card} alt="PAN Card" className="document-image" />
                      </div>
                    )}
                    {selectedRegistration.selfie_with_id && (
                      <div className="document-item">
                        <label>Selfie with ID:</label>
                        <img src={selectedRegistration.selfie_with_id} alt="Selfie with ID" className="document-image" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="details-section">
                  <h3>Payment Information</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <label>Total Amount:</label>
                      <span>₹{selectedRegistration.total || selectedRegistration.total_amount}</span>
                    </div>
                    <div className="detail-item">
                      <label>Payment Method:</label>
                      <span>{selectedRegistration.payment_method}</span>
                    </div>
                    <div className="detail-item">
                      <label>Payment ID:</label>
                      <span>{selectedRegistration.razorpay_payment_id || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <label>Order ID:</label>
                      <span>{selectedRegistration.razorpay_order_id || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {selectedRegistration.verification_notes && (
                  <div className="details-section">
                    <h3>Verification Notes</h3>
                    <p>{selectedRegistration.verification_notes}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-footer">
              <div className="verification-actions">
                {(!selectedRegistration.verification_status || selectedRegistration.verification_status === 'pending') && (
                  <>
                    <button 
                      className="btn-verify"
                      onClick={() => updateVerificationStatus(selectedRegistration.id, 'verified')}
                    >
                      Verify Registration
                    </button>
                    <button 
                      className="btn-reject"
                      onClick={() => {
                        const notes = prompt('Enter rejection reason:');
                        if (notes) {
                          updateVerificationStatus(selectedRegistration.id, 'rejected', notes);
                        }
                      }}
                    >
                      Reject Registration
                    </button>
                  </>
                )}
                {selectedRegistration.verification_status === 'verified' && (
                  <button 
                    className="btn-reject"
                    onClick={() => {
                      const notes = prompt('Enter reason for rejection:');
                      if (notes) {
                        updateVerificationStatus(selectedRegistration.id, 'rejected', notes);
                      }
                    }}
                  >
                    Reject Registration
                  </button>
                )}
                {selectedRegistration.verification_status === 'rejected' && (
                  <button 
                    className="btn-verify"
                    onClick={() => updateVerificationStatus(selectedRegistration.id, 'verified')}
                  >
                    Verify Registration
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuctionRegistrations;
