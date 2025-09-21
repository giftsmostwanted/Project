import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { auctionRegistrationAPI } from '../../../services/api';

const steps = [
  'Personal Info',
  'Address',
  'Document Upload',
  'Payment Summary',
  'Verification Review',
];

const BidderRegistration = () => {
  const { auctionId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [auction, setAuction] = useState(null);
  const [reserveAmount, setReserveAmount] = useState(0);
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [registrationId, setRegistrationId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    email: '',
    mobile: '',
    dob: { day: '', month: '', year: '' },
    gender: 'Male',
    agree: false,
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    idProof: null,
    addressProof: null,
    panCard: '',
    selfieWithId: null,
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'agree') {
      setForm((prev) => ({ ...prev, agree: checked }));
    } else if (["day", "month", "year"].includes(name)) {
      setForm((prev) => ({ ...prev, dob: { ...prev.dob, [name]: value } }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleGender = (gender) => setForm((prev) => ({ ...prev, gender }));

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files[0];
    
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setForm((prev) => ({ ...prev, [name]: event.target.result }));
      };
      reader.readAsDataURL(file);
    }
    
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (step <= 3 && !validateStep()) return;
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else if (step === 4) setStep(5);
  };

  const validateStep = () => {
    let newErrors = {};
    if (step === 1) {
      if (!form.firstName) newErrors.firstName = 'Full name is required';
      if (!form.email) newErrors.email = 'Email is required';
      if (!form.mobile) newErrors.mobile = 'Mobile number is required';
      if (!form.dob.day || !form.dob.month || !form.dob.year) newErrors.dob = 'Complete DOB required';
      if (!form.agree) newErrors.agree = 'You must agree to the privacy policy';
    } else if (step === 2) {
      if (!form.address) newErrors.address = 'Address is required';
      if (!form.city) newErrors.city = 'City is required';
      if (!form.state) newErrors.state = 'State is required';
      if (!form.country) newErrors.country = 'Country is required';
      if (!form.postalCode) newErrors.postalCode = 'Postal code is required';
    } else if (step === 3) {
      if (!form.idProof) newErrors.idProof = 'ID Proof is required';
      if (!form.addressProof) newErrors.addressProof = 'Address Proof is required';
      if (!form.selfieWithId) newErrors.selfieWithId = 'Selfie with ID is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };



  const handleRazorpayPayment = async () => {
    if (!isAuthenticated) {
      alert('Please login to complete the registration.');
      navigate('/login');
      return;
    }

    try {
      setIsProcessing(true);
      
      // Check if user has existing verified registration
      const userRegistrationsRes = await axios.get(`${process.env.REACT_APP_API_URL}/auction-registrations/user/${user?._id || user?.id}`);
      const userRegistrations = userRegistrationsRes.data;
      const hasVerifiedRegistration = userRegistrations.some(reg => reg.verification_status === 'verified');
      
      // 1. Create order on backend
      const orderRes = await axios.post('/api/payment/create-order', {
        amount: Math.round(reserveAmount + 499 - 400),
        currency: 'INR',
        receipt: `auction_reg_${auctionId}_${Date.now()}`
      });
      const order = orderRes.data;

      // 2. Open Razorpay modal
      const key = process.env.REACT_APP_RAZORPAY_KEY_ID;
      if (!key) {
        alert('Razorpay key is missing! Please check your .env file and restart the dev server.');
        return;
      }

      const options = {
        key: key,
        amount: order.amount,
        currency: order.currency,
        name: 'Auction Registration',
        description: `Bidder Registration for Auction ${auctionId}`,
        order_id: order.id,
        handler: async function (response) {
          try {
            let registrationData;
            
            if (hasVerifiedRegistration) {
              // User has existing verified registration - create simplified registration
              const previousReg = userRegistrations.find(reg => reg.verification_status === 'verified');
              registrationData = {
                userId: user?._id || user?.id,
                auctionId: auctionId,
                firstName: previousReg.full_name,
                email: previousReg.email,
                mobile: previousReg.phone,
                dob: previousReg.date_of_birth ? { 
                  day: new Date(previousReg.date_of_birth).getDate().toString(),
                  month: (new Date(previousReg.date_of_birth).getMonth() + 1).toString(),
                  year: new Date(previousReg.date_of_birth).getFullYear().toString()
                } : form.dob,
                gender: previousReg.gender || form.gender,
                address: previousReg.address_line1,
                city: previousReg.city,
                state: previousReg.state,
                country: previousReg.country,
                postalCode: previousReg.postal_code,
                idProof: previousReg.id_document_url,
                addressProof: previousReg.address_document_url,
                panCard: previousReg.id_document_number,
                selfieWithId: previousReg.selfie_document_url,
                payment_method: 'online',
                total: Math.round(reserveAmount + 499 - 400),
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                verification_status: 'verified' // Auto-verify since user already verified
              };
            } else {
              // New user - full registration data
              registrationData = {
                userId: user?._id || user?.id,
                auctionId: auctionId,
                firstName: form.firstName,
                email: form.email,
                mobile: form.mobile,
                dob: form.dob,
                gender: form.gender,
                address: form.address,
                city: form.city,
                state: form.state,
                country: form.country,
                postalCode: form.postalCode,
                idProof: form.idProof,
                addressProof: form.addressProof,
                panCard: form.panCard,
                selfieWithId: form.selfieWithId,
                payment_method: 'online',
                total: Math.round(reserveAmount + 499 - 400),
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              };
            }

            // 3. Save the registration to database
            await axios.post('/api/auction-registrations', registrationData);

            // Set registration as complete
            localStorage.setItem('auctionRegistered', 'true');
            
            if (hasVerifiedRegistration) {
              // Existing user - redirect directly to auction
              navigate(`/auctions/${auctionId}`);
            } else {
              // New user - show success and redirect to auctions list
              setShowSuccess(true);
              setTimeout(() => {
                navigate('/auctions');
              }, 2000);
            }
          } catch (err) {
            alert('Failed to save your registration after payment. Please contact support.');
            console.error('Failed to save registration:', err);
          }
        },
        prefill: {
          name: form.firstName,
          email: form.email,
          contact: form.mobile,
        },
        theme: { color: '#D7BB89' },
      };
      
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert('Payment failed: ' + (err?.response?.data?.error || err.message));
    } finally {
      setIsProcessing(false);
    }
  };

  // Bypass payment function for testing
  const handleBypassPayment = async () => {
    if (!isAuthenticated) {
      alert('Please login to complete the registration.');
      navigate('/login');
      return;
    }

    try {
      setIsProcessing(true);
      
      // Check if user has existing verified registration
      const userRegistrationsRes = await axios.get(`${process.env.REACT_APP_API_URL}/auction-registrations/user/${user?._id || user?.id}`);
      const userRegistrations = userRegistrationsRes.data;
      const hasVerifiedRegistration = userRegistrations.some(reg => reg.verification_status === 'verified');
      
      let registrationData;
      
      if (hasVerifiedRegistration) {
        // User has existing verified registration - create simplified registration
        const previousReg = userRegistrations.find(reg => reg.verification_status === 'verified');
        registrationData = {
          userId: user?._id || user?.id,
          auctionId: auctionId,
          firstName: previousReg.full_name,
          email: previousReg.email,
          mobile: previousReg.phone,
          dob: previousReg.date_of_birth ? { 
            day: new Date(previousReg.date_of_birth).getDate().toString(),
            month: (new Date(previousReg.date_of_birth).getMonth() + 1).toString(),
            year: new Date(previousReg.date_of_birth).getFullYear().toString()
          } : form.dob,
          gender: previousReg.gender || form.gender,
          address: previousReg.address_line1,
          city: previousReg.city,
          state: previousReg.state,
          country: previousReg.country,
          postalCode: previousReg.postal_code,
          idProof: previousReg.id_document_url,
          addressProof: previousReg.address_document_url,
          panCard: previousReg.id_document_number,
          selfieWithId: previousReg.selfie_document_url,
          payment_method: 'bypass_test',
          total: Math.round(reserveAmount + 499 - 400),
          razorpay_payment_id: 'test_bypass_' + Date.now(),
          razorpay_order_id: 'order_bypass_' + Date.now(),
          razorpay_signature: 'sig_bypass_test',
          verification_status: 'verified', // Auto-verify since user already verified
          payment_status: 'completed' // Auto-complete payment for bypass
        };
      } else {
        // New user - full registration data
        registrationData = {
          userId: user?._id || user?.id,
          auctionId: auctionId,
          firstName: form.firstName,
          email: form.email,
          mobile: form.mobile,
          dob: form.dob,
          gender: form.gender,
          address: form.address,
          city: form.city,
          state: form.state,
          country: form.country,
          postalCode: form.postalCode,
          idProof: form.idProof,
          addressProof: form.addressProof,
          panCard: form.panCard,
          selfieWithId: form.selfieWithId,
          payment_method: 'bypass_test',
          total: Math.round(reserveAmount + 499 - 400),
          razorpay_payment_id: 'test_bypass_' + Date.now(),
          razorpay_order_id: 'order_bypass_' + Date.now(),
          razorpay_signature: 'sig_bypass_test',
          verification_status: 'verified', // Auto-verify for bypass payment
          payment_status: 'completed' // Auto-complete payment for bypass
        };
      }

      let response;
      
      try {
        // Try CloudFront API first
        response = await axios.post(`${process.env.REACT_APP_API_URL}/auction-registrations`, registrationData);
        console.log('Registration saved via CloudFront API:', response.data);
      } catch (cloudFrontError) {
        console.log('CloudFront API failed, trying direct backend:', cloudFrontError.message);
        
        // Fallback to direct backend API
        try {
          response = await axios.post('https://production-api-v4.eba-defumizg.ap-south-1.elasticbeanstalk.com/api/auction-registrations', registrationData);
          console.log('Registration saved via direct backend API:', response.data);
        } catch (backendError) {
          console.error('Both APIs failed:', backendError);
          throw backendError;
        }
      }

      // Save registration ID and set verification status
      setRegistrationId(response.data.id);
      setVerificationStatus('verified'); // Set to verified for bypass payment
      
      // Set registration as complete
      localStorage.setItem('auctionRegistered', 'true');
      
      // All users using bypass payment are verified - redirect directly to auction
      navigate(`/auctions/${auctionId}`);
    } catch (err) {
      alert('Registration failed: ' + (err?.response?.data?.error || err.message));
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (!auctionId) {
      console.error('No auction ID provided');
      setReserveAmount(0);
      return;
    }

    const fetchAuctionData = async () => {
      try {
        console.log('Fetching auction registration data for ID:', auctionId);
        console.log('User authenticated:', isAuthenticated);
        console.log('User:', user);
        
        if (!isAuthenticated) {
          console.log('User not authenticated, fetching auction data directly');
          
          let response;
          try {
            // Try CloudFront API first
            response = await axios.get(`${process.env.REACT_APP_API_URL}/auctions/${auctionId}`);
            console.log('Direct auction API Response (CloudFront):', response.data);
          } catch (cloudFrontError) {
            console.log('CloudFront auction API failed, trying direct backend:', cloudFrontError.message);
            // Fallback to direct backend API
            response = await axios.get(`https://production-api-v4.eba-defumizg.ap-south-1.elasticbeanstalk.com/api/auctions/${auctionId}`);
            console.log('Direct auction API Response (Backend):', response.data);
          }
          
          // Handle both direct auction response and nested data response
          const auction = response.data.data || response.data;
          
          if (auction && (auction.reserve_price || auction.starting_price)) {
            const reservePrice = auction.reserve_price || auction.starting_price || 0;
            console.log('Setting reserve amount from direct API:', reservePrice);
            setReserveAmount(Number(reservePrice));
          } else {
            console.error('Invalid auction data or no reserve price set:', auction);
            setReserveAmount(0);
          }
          return;
        }
        
        // Try authenticated auction registration API first
        const response = await auctionRegistrationAPI.getRegistration(auctionId);
        console.log('Authenticated API Response:', response);
        const { auction } = response;
        
        // Set the reserve amount from the auction registration data
        if (auction && auction.reserve_price) {
          console.log('Setting reserve amount from registration API:', auction.reserve_price);
          setReserveAmount(Number(auction.reserve_price));
        } else {
          console.error('Invalid auction data or no reserve price set:', auction);
          setReserveAmount(0);
        }
      } catch (error) {
        console.error('Error fetching auction registration data:', error);
        console.log('Falling back to direct auction API');
        
        // Fallback to direct auction API if registration API fails                                     
        try {
          let response;
          try {
            // Try CloudFront API first
            response = await axios.get(`${process.env.REACT_APP_API_URL}/auctions/${auctionId}`);
            console.log('Fallback auction API Response (CloudFront):', response.data);
          } catch (cloudFrontError) {
            console.log('CloudFront fallback failed, trying direct backend:', cloudFrontError.message);
            // Fallback to direct backend API
            response = await axios.get(`https://production-api-v4.eba-defumizg.ap-south-1.elasticbeanstalk.com/api/auctions/${auctionId}`);
            console.log('Fallback auction API Response (Backend):', response.data);
          }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
          // Handle both direct auction response and nested data response
          const auction = response.data.data || response.data;
          
          if (auction && (auction.reserve_price || auction.starting_price)) {
            const reservePrice = auction.reserve_price || auction.starting_price || 0;
            console.log('Setting reserve amount from fallback API:', reservePrice);
            setReserveAmount(Number(reservePrice));
          } else {
            console.error('Fallback: Invalid auction data or no reserve price set:', auction);
            setReserveAmount(0);
          }
        } catch (fallbackError) {
          console.error('Fallback API also failed:', fallbackError);
          setReserveAmount(0);
        }
      }
    };

    fetchAuctionData();
  }, [auctionId]);

  useEffect(() => {
    if (isAuthenticated && user) {
      checkVerificationStatus();
    }
  }, [auctionId, isAuthenticated, user]);

  // Poll verification status every 30 seconds when on step 5
  useEffect(() => {
    let interval;
    if (step === 5 && verificationStatus === 'pending' && registrationId) {
      interval = setInterval(() => {
        checkVerificationStatus();
      }, 30000); // Check every 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, verificationStatus, registrationId]);

  const checkVerificationStatus = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/auction-registrations/user/${user?._id || user?.id}`);
      const userRegistrations = response.data;
      
      // Check for registration for current auction
      const currentAuctionRegistration = userRegistrations.find(reg => reg.auction_id == auctionId);
      
      if (currentAuctionRegistration) {
        setRegistrationId(currentAuctionRegistration.id);
        setVerificationStatus(currentAuctionRegistration.verification_status || 'pending');
        
        // If user has a registration for current auction
        if (currentAuctionRegistration.verification_status === 'verified') {
          // User is verified, they can bid - redirect to auction page
          navigate(`/auctions/${auctionId}`);
        } else if (currentAuctionRegistration.verification_status === 'rejected') {
          setStep(6); // Show rejection message
        } else {
          setStep(5); // Show verification pending
        }
      } else {
        // Check if user has any previous verified registration
        const hasVerifiedRegistration = userRegistrations.some(reg => reg.verification_status === 'verified');
        
        if (hasVerifiedRegistration) {
          // User has previous verified registration, skip directly to payment
          console.log('User has previous verified registration, showing only payment');
          
          // Pre-fill form with data from previous registration
          const previousReg = userRegistrations.find(reg => reg.verification_status === 'verified');
          if (previousReg) {
            setForm(prev => ({
              ...prev,
              firstName: previousReg.full_name || '',
              email: previousReg.email || '',
              mobile: previousReg.phone || '',
              address: previousReg.address_line1 || '',
              city: previousReg.city || '',
              state: previousReg.state || '',
              country: previousReg.country || '',
              postalCode: previousReg.postal_code || '',
              panCard: previousReg.id_document_number || ''
            }));
          }
          
          setStep(4); // Go directly to payment summary - no other steps shown
        }
        // If no previous registration, start from step 1 (default)
      }
    } catch (error) {
      console.error('Error checking verification status:', error);
    }
  };

  let progressText = 'Form 25% Completed';
  if (step === 2) progressText = 'Form 50% Completed';
  if (step === 3) progressText = 'Form 75% Completed';
  if (step === 4) progressText = 'Payment Summary';

  // Check if user has existing verified registration to determine UI layout
  const [hasExistingRegistration, setHasExistingRegistration] = useState(false);

  useEffect(() => {
    const checkExistingRegistration = async () => {
      if (isAuthenticated && user) {
        try {
          const response = await axios.get(`${process.env.REACT_APP_API_URL}/auction-registrations/user/${user?._id || user?.id}`);
          const userRegistrations = response.data;
          const hasVerified = userRegistrations.some(reg => reg.verification_status === 'verified');
          setHasExistingRegistration(hasVerified);
        } catch (error) {
          console.error('Error checking existing registration:', error);
        }
      }
    };
    checkExistingRegistration();
  }, [isAuthenticated, user]);

  return (
    <div className="registration-container" style={{ marginTop: '50px' }}> 
      <div className="registration-layout">
        {/* Left Side - Vertical Steps - Only show for new users */}
        {!hasExistingRegistration && (
          <div className="steps-sidebar">
            {/* Progress Text Above Steps */}
            <div className="progress-text-above">
              Registration Form {Math.round((step / steps.length) * 100)}% Completed
            </div>
            <div className="step-indicators">
              {steps.map((label, idx) => (
                <div key={label} className="step-item">
                <div 
                    className={`step-indicator ${idx + 1 === step ? 'active' : step > idx + 1 ? 'completed' : ''}`}
                  onClick={() => setStep(idx + 1)}
                >
                  <div className="step-number">{idx + 1}</div>
                  <div className="step-label">{label}</div>
                  {idx + 1 === step && <div className="active-indicator"></div>}
                  </div>
                  {idx < steps.length - 1 && (
                    <div className="step-divider"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Right Side - Form Content */}
        <div className={`form-content-side ${hasExistingRegistration ? 'full-width' : ''}`}>
          {hasExistingRegistration ? (
            // Existing users - Show only payment summary with simple header
            <div className="existing-user-payment">
              <div className="form-header">
                <h2>Complete Your Registration</h2>
                <p>You're already verified! Just complete the payment to start bidding.</p>
              </div>
              
              {step === 4 && (
                <div className="payment-summary">
                  <div className="summary-card">
                    <div className="summary-header">
                      <h3>Payment Summary</h3>
                      <div className="summary-subtitle">Complete your auction registration</div>
                    </div>
                    
                    <div className="summary-content">
                    {/* Row 1 */}
                    <div className="summary-row">
                        <div className="summary-label">
                          <span className="label-text">Reserve Amount</span>
                          <span className="label-description">Required for bidding</span>
                    </div>
                        <span className="summary-value">₹{Math.round(reserveAmount).toLocaleString()}</span>
                      </div>
                      
                    {/* Row 2 */}
                    <div className="summary-row">
                        <div className="summary-label">
                          <span className="label-text">Platform Charges</span>
                          <span className="label-description">Registration fee</span>
                    </div>
                        <span className="summary-value">₹499</span>
                      </div>
                      
                    {/* Row 3 */}
                      <div className="summary-row discount-row">
                        <div className="summary-label">
                          <span className="label-text">Discount</span>
                          <span className="label-description">Special offer</span>
                    </div>
                        <span className="summary-value discount">-₹400</span>
                      </div>
                      
                      {/* Divider */}
                      <div className="summary-divider"></div>
                      
                    {/* Net Payable */}
                    <div className="summary-total">
                        <div className="summary-label">
                          <span className="label-text">Net Payable</span>
                          <span className="label-description">Total amount to pay</span>
                    </div>
                        <span className="total-value">₹{Math.round(reserveAmount + 499 - 400).toLocaleString()}</span>
                      </div>
                    </div>
                    
                    {/* Info Note */}
                    <div className="summary-note">
                      <div className="note-icon">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M8 0C3.582 0 0 3.582 0 8C0 12.418 3.582 16 8 16C12.418 16 16 12.418 16 8C16 3.582 12.418 0 8 0ZM8 14C4.686 14 2 11.314 2 8C2 4.686 4.686 2 8 2C11.314 2 14 4.686 14 8C14 11.314 11.314 14 8 14Z" fill="#D7BB89"/>
                          <path d="M7 6H9V8H7V6ZM7 10H9V12H7V10Z" fill="#D7BB89"/>
                      </svg>
                      </div>
                      <div className="note-content">
                        <p>
                          {reserveAmount > 0 ? (
                            `In the event of a successful bid, the reserve amount of ₹${reserveAmount.toLocaleString()} will be refunded to your account within 7 working days.`
                          ) : (
                            'No reserve amount is set for this auction. You can bid without any reserve amount requirement.'
                          )}
                      </p>
                    </div>
                  </div>
                </div>
                  
                  {/* Payment Buttons - Outside the card */}
                  <div className="payment-action">
                    <button 
                      type="button" 
                      className="pay-now-btn"
                      onClick={handleRazorpayPayment}
                      disabled={isProcessing}
                    >
                      <div className="btn-content">
                        {isProcessing ? (
                          <>
                            <div className="loading-spinner"></div>
                            <span>Processing Payment...</span>
                          </>
                        ) : (
                          <>
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                              <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM8 15L3 10L4.41 8.59L8 12.17L15.59 4.58L17 6L8 15Z" fill="currentColor"/>
                        </svg>
                            <span>Pay ₹{Math.round(reserveAmount + 499 - 400).toLocaleString()}</span>
                          </>
                        )}
                      </div>
                    </button>

                    {/* Bypass Payment Button for Testing */}
                    <button 
                      type="button" 
                      className="bypass-payment-btn"
                      onClick={handleBypassPayment}
                      disabled={isProcessing}
                    >
                      Skip Payment (Test Mode)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // New users - Show full registration form
            <form onSubmit={handleContinue} className="registration-form">
              <div className="form-header">
            
              </div>

              {step === 1 && (
              <div className="personal-info-form">
                <div className="form-header">
                  <h3>Personal Information</h3>
                  <p>Please provide your basic details for auction registration</p>
                </div>
                
                <div className="form-content">
                {/* Name */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Full Name</span>
                      <span className="label-required">*</span>
                    </label>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`form-input ${errors.firstName ? 'error' : ''}`}
                  />
                  {errors.firstName && <span className="error-message">{errors.firstName}</span>}
                </div>
                
                {/* Email */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Email Address</span>
                      <span className="label-required">*</span>
                    </label>
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                      placeholder="your.email@example.com"
                      className={`form-input ${errors.email ? 'error' : ''}`}
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>
                
                {/* Mobile */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Mobile Number</span>
                      <span className="label-required">*</span>
                    </label>
                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={`form-input ${errors.mobile ? 'error' : ''}`}
                  />
                  {errors.mobile && <span className="error-message">{errors.mobile}</span>}
                </div>
                
                {/* DOB */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Date of Birth</span>
                      <span className="label-required">*</span>
                    </label>
                  <div className="dob-inputs">
                    <input
                      name="day"
                      value={form.dob.day}
                      onChange={handleChange}
                      placeholder="DD"
                        className={`form-input dob-input ${errors.dob ? 'error' : ''}`}
                    />
                    <input
                      name="month"
                      value={form.dob.month}
                      onChange={handleChange}
                      placeholder="MM"
                        className={`form-input dob-input ${errors.dob ? 'error' : ''}`}
                    />
                    <input
                      name="year"
                      value={form.dob.year}
                      onChange={handleChange}
                      placeholder="YYYY"
                        className={`form-input dob-input ${errors.dob ? 'error' : ''}`}
                    />
                  </div>
                  {errors.dob && <span className="error-message">{errors.dob}</span>}
                </div>
                
                {/* Gender */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Gender</span>
                      <span className="label-required">*</span>
                    </label>
                  <div className="gender-options">
                    {['Male', 'Female', 'Others'].map((g) => (
                      <label key={g} className="gender-option">
                        <input
                          type="radio"
                          name="gender"
                          checked={form.gender === g}
                          onChange={() => handleGender(g)}
                          className="gender-radio"
                        />
                        <span className="gender-label">{g}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Privacy Policy */}
                <div className="privacy-agreement">
                  <label className="checkbox-container">
                    <input
                      type="checkbox"
                      name="agree"
                      checked={form.agree}
                      onChange={handleChange}
                      className="privacy-checkbox"
                    />
                    <span className="checkmark"></span>
                  </label>
                    <div className="privacy-text">
                      <span>I agree to the </span>
                      <a href="#" className="privacy-link">Terms & Conditions</a>
                      <span> and </span>
                      <a href="#" className="privacy-link">Privacy Policy</a>
                    </div>
                  {errors.agree && <span className="error-message">{errors.agree}</span>}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="address-form">
                <div className="form-header">
                  <h3>Address Information</h3>
                  <p>Please provide your current residential address</p>
                </div>
                
                <div className="form-content">
                {/* Address */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Current Residential Address</span>
                      <span className="label-required">*</span>
                    </label>
                    <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                      placeholder="Enter your complete residential address"
                      className={`form-input form-textarea ${errors.address ? 'error' : ''}`}
                      rows="3"
                  />
                  {errors.address && <span className="error-message">{errors.address}</span>}
                </div>
                
                {/* City & State */}
                <div className="form-row">
                  <div className="form-group half-width">
                      <label className="form-label">
                        <span className="label-text">City</span>
                        <span className="label-required">*</span>
                      </label>
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                        placeholder="e.g., Mumbai"
                        className={`form-input ${errors.city ? 'error' : ''}`}
                    />
                    {errors.city && <span className="error-message">{errors.city}</span>}
                  </div>
                  <div className="form-group half-width">
                      <label className="form-label">
                        <span className="label-text">State</span>
                        <span className="label-required">*</span>
                      </label>
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                        placeholder="e.g., Maharashtra"
                        className={`form-input ${errors.state ? 'error' : ''}`}
                    />
                    {errors.state && <span className="error-message">{errors.state}</span>}
                  </div>
                </div>
                
                {/* Country & Postal Code */}
                <div className="form-row">
                  <div className="form-group half-width">
                      <label className="form-label">
                        <span className="label-text">Country</span>
                        <span className="label-required">*</span>
                      </label>
                    <input
                      name="country"
                      value={form.country}
                      onChange={handleChange}
                        placeholder="e.g., India"
                        className={`form-input ${errors.country ? 'error' : ''}`}
                    />
                    {errors.country && <span className="error-message">{errors.country}</span>}
                  </div>
                  <div className="form-group half-width">
                      <label className="form-label">
                        <span className="label-text">Postal Code</span>
                        <span className="label-required">*</span>
                      </label>
                    <input
                      name="postalCode"
                      value={form.postalCode}
                      onChange={handleChange}
                        placeholder="e.g., 400001"
                        className={`form-input ${errors.postalCode ? 'error' : ''}`}
                    />
                    {errors.postalCode && <span className="error-message">{errors.postalCode}</span>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="document-upload-form">
                <div className="form-header">
                  <h3>Document Upload</h3>
                  <p>Please upload the required documents for verification</p>
                </div>
                
                <div className="form-content">
                {/* Upload ID Proof */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">ID Proof</span>
                      <span className="label-required">*</span>
                    </label>
                  <label className="file-upload">
                    <input 
                      type="file" 
                      name="idProof" 
                      accept="image/*,application/pdf" 
                      onChange={handleFileChange} 
                    />
                    <div className="file-upload-content">
                        <div className="upload-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M12 2L12 16M12 2L8 6M12 2L16 6M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                        </div>
                        <div className="upload-text">
                          <div className="upload-title">
                            {form.idProof ? '✓ ID Proof Uploaded' : 'Upload ID Proof'}
                          </div>
                          <div className="upload-subtitle">PNG, JPG or PDF up to 5MB</div>
                        </div>
                    </div>
                  </label>
                  {errors.idProof && <span className="error-message">{errors.idProof}</span>}
                </div>
                
                {/* Upload Address Proof */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Address Proof</span>
                      <span className="label-required">*</span>
                    </label>
                  <label className="file-upload">
                    <input 
                      type="file" 
                      name="addressProof" 
                      accept="image/*,application/pdf" 
                      onChange={handleFileChange} 
                    />
                    <div className="file-upload-content">
                        <div className="upload-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M12 2L12 16M12 2L8 6M12 2L16 6M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <div className="upload-text">
                          <div className="upload-title">
                            {form.addressProof ? '✓ Address Proof Uploaded' : 'Upload Address Proof'}
                          </div>
                          <div className="upload-subtitle">Utility bill, Bank statement, etc.</div>
                        </div>
                    </div>
                  </label>
                  {errors.addressProof && <span className="error-message">{errors.addressProof}</span>}
                </div>
                
                {/* Pan Card Number */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">PAN Card Number</span>
                      <span className="label-optional">(Optional)</span>
                    </label>
                  <input
                    name="panCard"
                    value={form.panCard}
                    onChange={handleChange}
                      placeholder="e.g., ABCDE1234F"
                      className="form-input"
                  />
                </div>
                
                {/* Selfie With ID */}
                <div className="form-group">
                    <label className="form-label">
                      <span className="label-text">Selfie with ID</span>
                      <span className="label-required">*</span>
                    </label>
                  <label className="file-upload">
                    <input 
                      type="file" 
                      name="selfieWithId" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                    />
                    <div className="file-upload-content">
                        <div className="upload-icon">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path d="M12 2L12 16M12 2L8 6M12 2L16 6M4 20H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                        </div>
                        <div className="upload-text">
                          <div className="upload-title">
                            {form.selfieWithId ? '✓ Selfie with ID Uploaded' : 'Upload Selfie with ID'}
                          </div>
                          <div className="upload-subtitle">Hold your ID next to your face</div>
                        </div>
                    </div>
                  </label>
                  {errors.selfieWithId && <span className="error-message">{errors.selfieWithId}</span>}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="payment-summary">
                <div className="summary-card">
                  <div className="summary-header">
                    <h3>Payment Summary</h3>
                    <div className="summary-subtitle">Complete your auction registration</div>
                  </div>
                  
                  <div className="summary-content">
                  {/* Row 1 */}
                  <div className="summary-row">
                      <div className="summary-label">
                        <span className="label-text">Reserve Amount</span>
                        <span className="label-description">Required for bidding</span>
                  </div>
                      <span className="summary-value">₹{Math.round(reserveAmount).toLocaleString()}</span>
                    </div>
                    
                  {/* Row 2 */}
                  <div className="summary-row">
                      <div className="summary-label">
                        <span className="label-text">Platform Charges</span>
                        <span className="label-description">Registration fee</span>
                  </div>
                      <span className="summary-value">₹499</span>
                    </div>
                    
                  {/* Row 3 */}
                    <div className="summary-row discount-row">
                      <div className="summary-label">
                        <span className="label-text">Discount</span>
                        <span className="label-description">Special offer</span>
                  </div>
                      <span className="summary-value discount">-₹400</span>
                    </div>
                    
                    {/* Divider */}
                    <div className="summary-divider"></div>
                    
                  {/* Net Payable */}
                  <div className="summary-total">
                      <div className="summary-label">
                        <span className="label-text">Net Payable</span>
                        <span className="label-description">Total amount to pay</span>
                  </div>
                      <span className="total-value">₹{Math.round(reserveAmount + 499 - 400).toLocaleString()}</span>
                    </div>
                  </div>
                  
                  {/* Info Note */}
                  <div className="summary-note">
                    <div className="note-icon">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 0C3.582 0 0 3.582 0 8C0 12.418 3.582 16 8 16C12.418 16 16 12.418 16 8C16 3.582 12.418 0 8 0ZM8 14C4.686 14 2 11.314 2 8C2 4.686 4.686 2 8 2C11.314 2 14 4.686 14 8C14 11.314 11.314 14 8 14Z" fill="#D7BB89"/>
                        <path d="M7 6H9V8H7V6ZM7 10H9V12H7V10Z" fill="#D7BB89"/>
                    </svg>
                    </div>
                    <div className="note-content">
                      <p>
                        {reserveAmount > 0 ? (
                          `In the event of a successful bid, the reserve amount of ₹${reserveAmount.toLocaleString()} will be refunded to your account within 7 working days.`
                        ) : (
                          'No reserve amount is set for this auction. You can bid without any reserve amount requirement.'
                        )}
                    </p>
                  </div>
                </div>
              </div>
                
                {/* Payment Buttons - Outside the card */}
                <div className="payment-action">
                  <button 
                    type="button" 
                    className="pay-now-btn"
                    onClick={handleRazorpayPayment}
                    disabled={isProcessing}
                  >
                    <div className="btn-content">
                      {isProcessing ? (
                        <>
                          <div className="loading-spinner"></div>
                          <span>Processing Payment...</span>
                        </>
                      ) : (
                        <>
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM8 15L3 10L4.41 8.59L8 12.17L15.59 4.58L17 6L8 15Z" fill="currentColor"/>
                      </svg>
                          <span>Pay ₹{Math.round(reserveAmount + 499 - 400).toLocaleString()}</span>
                        </>
                      )}
                    </div>
                  </button>

                  {/* Bypass Payment Button for Testing */}
                  <button 
                    type="button" 
                    className="bypass-payment-btn"
                    onClick={handleBypassPayment}
                    disabled={isProcessing}
                    style={{
                      marginTop: '10px',
                      backgroundColor: '#ff9800',
                      color: 'white',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontSize: '16px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      width: '100%',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#f57c00'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#ff9800'}
                  >
                    <div className="btn-content">
                      {isProcessing ? (
                        <>
                          <div className="loading-spinner"></div>
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{marginRight: '8px'}}>
                            <path d="M10 2L13 9L20 9L15 14L17 20L10 16L3 20L5 14L0 9L7 9L10 2Z" fill="currentColor"/>
                          </svg>
                          <span>Bypass Payment (Test Mode)</span>
                        </>
                      )}
                    </div>
                  </button>
                  
                  <div className="payment-security">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 1L14 4V8C14 12.418 11.314 16 8 16C4.686 16 2 12.418 2 8V4L8 1Z" fill="#D7BB89"/>
                      <path d="M6 8L8 10L10 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Secure payment powered by Razorpay</span>
                      </div>
                    </div>
                      </div>
            )}
            
            {step === 5 && (
              <div className="verification-review">
                <div className="verification-card">
                  <div className="verification-header">
                    <h3>
                      {verificationStatus === 'verified' ? 'Verification Complete!' : 
                       verificationStatus === 'rejected' ? 'Verification Failed' : 
                       'Document Verification Review'}
                    </h3>
                    <p>
                      {verificationStatus === 'verified' ? 'Your documents have been approved. You can now participate in bidding!' : 
                       verificationStatus === 'rejected' ? 'Your documents were rejected. Please contact support for more information.' : 
                       'Please wait while we review your submitted documents. This process may take 24-48 hours.'}
                    </p>
                    </div>
                    
                  <div className="verification-content">
                    <div className="loading-animation">
                      <div className="verification-illustration">
                        <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
                          {/* Background */}
                          <rect width="200" height="200" fill="white"/>
                          
                          {/* Ground line */}
                          <path d="M0 180 Q50 175 100 180 Q150 185 200 180" stroke="#E3F2FD" strokeWidth="3" fill="none"/>
                          
                          {/* Chair */}
                          <rect x="60" y="120" width="40" height="30" fill="#26A69A" rx="5"/>
                          <rect x="65" y="125" width="30" height="5" fill="#26A69A"/>
                          <rect x="70" y="150" width="20" height="5" fill="#26A69A"/>
                          
                          {/* Desk */}
                          <rect x="50" y="100" width="80" height="8" fill="#FFD54F" rx="2"/>
                          <rect x="55" y="108" width="70" height="4" fill="#FFD54F"/>
                          
                          {/* Laptop */}
                          <rect x="65" y="85" width="50" height="30" fill="#424242" rx="3"/>
                          <rect x="67" y="87" width="46" height="26" fill="#212121" rx="1"/>
                          <rect x="70" y="90" width="40" height="20" fill="#4CAF50"/>
                          
                          {/* Plant */}
                          <rect x="20" y="110" width="15" height="15" fill="#FFD54F" rx="2"/>
                          <ellipse cx="27" cy="105" rx="8" ry="12" fill="#4CAF50"/>
                          <ellipse cx="32" cy="100" rx="6" ry="10" fill="#4CAF50"/>
                          
                          {/* Character Body */}
                          <ellipse cx="100" cy="110" rx="25" ry="30" fill="#E91E63"/>
                          
                          {/* Character Head */}
                          <circle cx="100" cy="75" r="12" fill="#F44336"/>
                          <circle cx="98" cy="73" r="2" fill="white"/>
                          <circle cx="102" cy="73" r="2" fill="white"/>
                          <path d="M96 80 Q100 85 104 80" stroke="white" strokeWidth="1.5" fill="none"/>
                          
                          {/* Left Arm with Thought Bubble */}
                          <ellipse cx="70" cy="95" rx="8" ry="12" fill="#E91E63"/>
                          <ellipse cx="60" cy="85" rx="6" ry="8" fill="#E91E63"/>
                          
                          {/* Thought Bubble */}
                          <circle cx="45" cy="70" r="8" fill="#E3F2FD"/>
                          <circle cx="35" cy="60" r="4" fill="#E3F2FD"/>
                          <circle cx="30" cy="55" r="2" fill="#E3F2FD"/>
                          <path d="M45 70 Q50 75 55 70" stroke="#2196F3" strokeWidth="1" fill="none"/>
                          
                          {/* Right Arm with Magnifying Glass */}
                          <ellipse cx="130" cy="95" rx="8" ry="12" fill="#E91E63"/>
                          <ellipse cx="140" cy="85" rx="6" ry="8" fill="#E91E63"/>
                          
                          {/* Magnifying Glass */}
                          <circle cx="155" cy="80" r="15" fill="none" stroke="#424242" strokeWidth="3"/>
                          <rect x="165" y="90" width="3" height="15" fill="#424242"/>
                          
                          {/* Pie Chart in Magnifying Glass */}
                          <circle cx="155" cy="80" r="10" fill="#FFD54F"/>
                          <path d="M155 80 L165 80 A10 10 0 0 1 155 70 Z" fill="#FF9800"/>
                        </svg>
                      </div>
                    </div>
                    
                    <div className="verification-message">
                      <h4>Please wait a few hours</h4>
                      <p>So we can review your details and verify your documents. You will receive a notification once the review is complete.</p>
                  </div>
                  
                    <div className="verification-status">
                      <div className="status-item">
                        <div className="status-icon">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM8 15L3 10L4.41 8.59L8 12.17L15.59 4.58L17 6L8 15Z" fill="#D7BB89"/>
                          </svg>
                </div>
                        <span>Documents Submitted</span>
              </div>
                      
                      <div className="status-item">
                        <div className="status-icon pending">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM10 18C5.59 18 2 14.41 2 10C2 5.59 5.59 2 10 2C14.41 2 18 5.59 18 10C18 14.41 14.41 18 10 18ZM10 6C8.9 6 8 6.9 8 8C8 9.1 8.9 10 10 10C11.1 10 12 9.1 12 8C12 6.9 11.1 6 10 6Z" fill="#D7BB89"/>
                          </svg>
                  </div>
                        <span>Under Review</span>
                  </div>
                  
                      <div className="status-item">
                        <div className="status-icon">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM8 15L3 10L4.41 8.59L8 12.17L15.59 4.58L17 6L8 15Z" fill="#e0e0e0"/>
                          </svg>
                  </div>
                        <span>Verification Complete</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}



            {/* Continue Button */}
            {step < 4 && (
              <button
                type={step >= 3 ? 'button' : 'submit'}
                onClick={step >= 3 ? handleContinue : undefined}
                className="continue-btn"
                disabled={
                  (step === 1 && (!form.firstName || !form.email || !form.mobile || !form.dob.day || !form.dob.month || !form.dob.year || !form.agree)) ||
                  (step === 2 && (!form.address || !form.city || !form.state || !form.country || !form.postalCode)) ||
                  (step === 3 && (!form.idProof || !form.addressProof || !form.selfieWithId))
                }
              >
                Continue
              </button>
            )}
            
            {/* Success message */}
            {showSuccess && (
              <div className="success-message">
                Registration Complete! Thank you for registering as a bidder.
              </div>
            )}
            </form>
          )}
        </div>
      </div>

      <style jsx>{`
        /* Progress Text Above Steps */
        .progress-text-above {
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          text-align: center;
          margin-bottom: 24px;
          padding: 16px;
          background: white;
          border-radius: 8px;
          border: 1px solid #e0e0e0;
        }
        
        /* Base Layout */
        .registration-container {
  margin-top: 80px; /* Fixed navbar height */
          width: 100%;
          min-height: 100vh;
          background: white;
          padding: 40px 0;
        }
        
        .registration-layout {
          display: flex;
          max-width: 1200px;
          margin: 0 auto;
          gap: 40px;
        }
        
        /* Left Sidebar - Steps */
        .steps-sidebar {
          width: 280px;
          padding: 40px 20px;
          background: #f9f9f9;
          border-radius: 12px;
          position: sticky;
          top: 20px;
          height: fit-content;
        }
        
        .step-indicators {
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        
        .step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        .step-indicator {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 8px;
          position: relative;
          cursor: pointer;
          transition: all 0.2s ease;
          width: 100%;
        }
        
        .step-divider {
          width: 2px;
          height: 24px;
          background: #e0e0e0;
          margin: 8px 0;
        }
        
        .step-indicator:hover {
          background: rgba(215, 187, 137, 0.1);
        }
        
        .step-indicator.active {
          background: rgba(215, 187, 137, 0.1);
        }
        
        .step-number {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #e0e0e0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
          color: #929292;
        }
        
        .step-indicator.active .step-number {
          background: #D7BB89;
          color: white;
        }
        
        .step-label {
          font-size: 14px;
          font-weight: 500;
          color: #929292;
        }
        
        .step-indicator.active .step-label {
          color: #D7BB89;
          font-weight: 600;
        }
        
        .step-indicator.completed .step-number {
          background: #22c55e;
          color: white;
        }
        
        .step-indicator.completed .step-label {
          color: #22c55e;
          font-weight: 600;
        }
        
        .active-indicator {
          position: absolute;
          right: 16px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #D7BB89;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 600;
          line-height: 44.8px;
          margin: 0;
        }
        
        .progress-text {
          color: #929292;
          font-size: 16px;
          font-family: 'Open Sans', sans-serif;
          font-weight: 400;
          line-height: 22.4px;
          margin-top: 4px;
        }
        
        /* Form Header */
        .form-header {
          text-align: center;
          margin-bottom: 32px;
        }
        
        .form-header h3 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 8px 0;
        }
        
        .form-header p {
          font-size: 14px;
          color: #666;
          font-weight: 400;
          margin: 0;
        }
        
        .form-content {
          width: 100%;
        }
        
        /* Form Groups */
        .form-group {
          margin-bottom: 24px;
          width: 100%;
        }
        
        .form-label {
          display: flex;
          align-items: center;
          gap: 4px;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 8px;
        }
        
        .label-text {
          font-weight: 600;
        }
        
        .label-required {
          color: #ef4444;
          font-weight: 600;
        }
        
        .label-optional {
          color: #666;
          font-weight: 400;
          font-size: 12px;
        }
        
        .form-input {
          width: 100%;
          padding: 16px;
          background: white;
          border-radius: 12px;
          border: 2px solid #f0f0f0;
          font-size: 16px;
          font-family: 'Inter', sans-serif;
          color: #1a1a1a;
          transition: all 0.3s ease;
        }
        
        .form-input:focus {
          outline: none;
          border-color: #D7BB89;
          box-shadow: 0 0 0 4px rgba(215, 187, 137, 0.1);
        }
        
        .form-input.error {
          border-color: #ef4444;
          box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
        }
        
        .form-textarea {
          resize: vertical;
          min-height: 100px;
          font-family: 'Inter', sans-serif;
        }
        
        .dob-input {
          text-align: center;
          font-weight: 500;
        }
        
        .error-message {
          color: #c53030;
          font-size: 13px;
          margin-top: 4px;
          display: block;
        }
        
        /* Form Rows */
        .form-row {
          display: flex;
          gap: 24px;
          margin-bottom: 24px;
        }
        
        .half-width {
          flex: 1;
        }
        
        .wide {
          flex: 2;
        }
        
        /* Personal Info Form */
        .personal-info-form {
          width: 100%;
        }
        
        .dob-inputs {
          display: flex;
          gap: 20px;
        }
        
        .dob-inputs input {
          text-align: center;
        }
        
        .gender-options {
          display: flex;
          gap: 32px;
          margin-top: 8px;
        }
        
        .gender-option {
          display: flex;
          align-items: center;
          cursor: pointer;
          padding: 12px 16px;
          border: 2px solid #f0f0f0;
          border-radius: 8px;
          transition: all 0.3s ease;
        }
        
        .gender-option:hover {
          border-color: #D7BB89;
          background: #fafafa;
        }
        
        .gender-radio {
          margin-right: 12px;
          accent-color: #D7BB89;
          transform: scale(1.2);
        }
        
        .gender-label {
          color: #1a1a1a;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
        }
        
        .privacy-agreement {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-top: 32px;
          padding: 20px;
          background: #f8f9fa;
          border-radius: 12px;
          border: 1px solid #e9ecef;
        }
        
        .checkbox-container {
          position: relative;
          display: inline-block;
          width: 24px;
          height: 24px;
          flex-shrink: 0;
          margin-top: 2px;
        }
        
        .privacy-checkbox {
          position: absolute;
          opacity: 0;
          cursor: pointer;
          height: 0;
          width: 0;
        }
        
        .checkmark {
          position: absolute;
          top: 0;
          left: 0;
          height: 24px;
          width: 24px;
          background-color: white;
          border: 2px solid #D0D5DD;
          border-radius: 6px;
          transition: all 0.3s ease;
        }
        
        .privacy-checkbox:checked ~ .checkmark {
          background-color: #D7BB89;
          border-color: #D7BB89;
        }
        
        .checkmark:after {
          content: "";
          position: absolute;
          display: none;
        }
        
        .privacy-checkbox:checked ~ .checkmark:after {
          display: block;
        }
        
        .checkmark:after {
          left: 8px;
          top: 4px;
          width: 8px;
          height: 12px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }
        
        .privacy-text {
          color: #1a1a1a;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          font-weight: 400;
          line-height: 1.5;
        }
        
        .privacy-link {
          color: #4C4C4C;
          text-decoration: underline;
          cursor: pointer;
        }
        
        /* File Upload */
        .file-upload {
          width: 100%;
          padding: 20px;
          background: white;
          border-radius: 12px;
          border: 2px dashed #D7BB89;
          display: flex;
          align-items: center;
          cursor: pointer;
          transition: all 0.3s ease;
          min-height: 80px;
        }
        
        .file-upload:hover {
          border-color: #e6c98c;
          background: #fafafa;
          transform: translateY(-2px);
          box-shadow: 0 4px 16px rgba(215, 187, 137, 0.2);
        }
        
        .file-upload input {
          display: none;
        }
        
        .file-upload-content {
          display: flex;
          align-items: center;
          gap: 16px;
          width: 100%;
        }
        
        .upload-icon {
          color: #D7BB89;
          flex-shrink: 0;
        }
        
        .upload-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        
        .upload-title {
          font-weight: 600;
          color: #1a1a1a;
          font-size: 16px;
        }
        
        .upload-subtitle {
          font-size: 12px;
          color: #666;
          font-weight: 400;
        }
        
        .file-name {
          font-weight: 600;
          color: #D7BB89;
          font-size: 14px;
        }
        
        /* Payment Summary */
        .payment-summary {
          width: 100%;
        }
        
        .summary-card {
          width: 100%;
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        
        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 28px;
          margin-bottom: 16px;
        }
        
        .summary-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 54px;
          border-top: 1px solid #414141;
          padding-top: 13px;
          margin-top: 16px;
        }
        
        .summary-total span {
          font-weight: 600;
        }
        
        .summary-note {
          display: flex;
          align-items: flex-start;
          margin-top: 16px;
        }
        
        .summary-note p {
          color: #414141;
          font-size: 12px;
          font-family: 'Open Sans', sans-serif;
          font-weight: 400;
          line-height: 16.8px;
          margin-left: 8px;
        }
        
        /* Payment Methods */
        .payment-methods {
          width: 100%;
        }
        
        .payment-method-group {
          margin-bottom: 24px;
        }
        
        .payment-method-group label {
          display: block;
          color: black;
          font-size: 16px;
          font-weight: 400;
          line-height: 22.4px;
          margin-bottom: 6px;
        }
        
        .payment-method-card {
          width: 100%;
          padding: 12px 16px;
          background: white;
          border-radius: 8px;
          border: 1px solid #D0D5DD;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .payment-method-card:hover {
          border-color: #D7BB89;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }
        
        .payment-method-icon {
          width: 44px;
          height: 44px;
        }
        
        .payment-method-name {
          flex: 1;
          color: #111111;
          font-size: 16px;
          font-family: 'Open Sans', sans-serif;
          font-weight: 400;
          line-height: 22.4px;
        }
        
        .payment-method-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          padding: 12px;
          background: white;
          border-radius: 8px;
          border: 1px solid #D0D5DD;
        }
        
        .payment-method-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 10px;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .payment-method-option:hover {
          background: #f9f9f9;
        }
        
        .payment-method-option span {
          color: black;
          font-size: 16px;
          font-weight: 600;
          line-height: 22.4px;
        }
        
        /* UPI Icons */
        .upi-icon {
          width: 44px;
          height: 44px;
          position: relative;
          border-radius: 50%;
          overflow: hidden;
        }
        
        .gpay-red {
          width: 22.39px;
          height: 24.41px;
          position: absolute;
          left: 20.69px;
          top: 9.81px;
          background: #E64A19;
        }
        
        .gpay-yellow {
          width: 24.06px;
          height: 29.39px;
          position: absolute;
          left: 10.42px;
          top: 10.60px;
          background: #FBC02D;
        }
        
        .gpay-green {
          width: 31.23px;
          height: 27.26px;
          position: absolute;
          left: 8.11px;
          top: 4.02px;
          background: #43A047;
        }
        
        .gpay-blue {
          width: 18.74px;
          height: 29.51px;
          position: absolute;
          left: 0.92px;
          top: 9.52px;
          background: #1E88E5;
        }
        
        .phonepe-bg {
          width: 42px;
          height: 42px;
          position: absolute;
          left: 1px;
          top: 1px;
          background: #4527A0;
          border-radius: 50%;
        }
        
        .phonepe-fg {
          width: 22px;
          height: 32px;
          position: absolute;
          left: 10px;
          top: 6px;
          background: white;
        }
        
        .paytm-blue {
          width: 23.83px;
          height: 11.92px;
          position: absolute;
          left: 0;
          top: 16.50px;
          background: #0D47A1;
        }
        
        .paytm-light-blue {
          width: 19.21px;
          height: 13.76px;
          position: absolute;
          left: 24.78px;
          top: 14.65px;
          background: #00ADEE;
        }
        
        .bhim-orange {
          width: 20.17px;
          height: 37.58px;
          position: absolute;
          left: 9.17px;
          top: 2.75px;
          background: #F57C00;
        }
        
        .bhim-green {
          width: 20.17px;
          height: 37.58px;
          position: absolute;
          left: 16.50px;
          top: 3.67px;
          background: #388E3C;
        }
        
        /* Card Payment Form */
        .card-payment-form {
          width: 100%;
        }
        
        .card-form-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 24px;
          position: relative;
          padding-bottom: 60px;
        }
        
        .card-form-fields {
          width: 100%;
        }
        
        .expiry-input {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: white;
          border-radius: 8px;
          border: 1px solid #D0D5DD;
        }
        
        .expiry-input input {
          border: none;
          outline: none;
          font-size: 16px;
          color: #101828;
          background: transparent;
          width: 30px;
        }
        
        .expiry-input input:last-child {
          width: 50px;
        }
        
        .expiry-input span {
          color: #D0D5DD;
          font-size: 16px;
        }
        
        .payment-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: black;
          font-size: 20px;
          font-weight: 600;
          line-height: 28px;
          margin-top: 16px;
        }
        
        /* UPI Payment Form */
        .upi-payment-form {
          width: 100%;
        }
        
        .upi-form-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 24px;
          position: relative;
          padding-bottom: 60px;
        }
        
        .divider {
          color: black;
          font-size: 20px;
          font-weight: 600;
          line-height: 28px;
          text-align: center;
          position: relative;
          margin: 16px 0;
        }
        
        .divider:before,
        .divider:after {
          content: "";
          flex: 1;
          border-bottom: 1px solid #D0D5DD;
          margin: auto;
        }
        
        .divider:before {
          margin-right: 16px;
        }
        
        .divider:after {
          margin-left: 16px;
        }
        
        .qr-container {
          width: 100%;
          text-align: center;
        }
        
        .qr-code {
          margin-top: 16px;
        }
        
        .qr-placeholder {
          width: 317px;
          height: 305px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f9f9f9;
          border-radius: 8px;
        }
        
        .qr-placeholder p {
          margin-top: 16px;
          color: #667085;
          font-size: 14px;
        }
        
        /* Net Banking Form */
        .netbanking-payment-form {
          width: 100%;
        }
        
        .netbanking-form-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 24px;
          position: relative;
          padding-bottom: 60px;
        }
        
        /* Buttons */
        .continue-btn {
          width: 100%;
          padding: 12px 20px;
          background: #D7BB89;
          border: none;
          border-radius: 8px;
          color: black;
          font-size: 16px;
          font-family: 'Inter', sans-serif;
          font-weight: 500;
          line-height: 24px;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-top: 32px;
        }
        
        .continue-btn:hover {
          background: #e6c98c;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        
        .continue-btn:disabled {
          background: #D0D5DD;
          cursor: not-allowed;
          opacity: 0.7;
        }
        
        .continue-btn:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(215, 187, 137, 0.5);
        }
        
        /* Payment Summary Styles */
        .payment-summary {
          width: 100%;
        }
        
        .summary-card {
          background: white;
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
          border: 1px solid #f0f0f0;
          margin-bottom: 24px;
        }
        
        .summary-header {
          text-align: center;
          margin-bottom: 32px;
        }
        
        .summary-header h3 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 8px 0;
        }
        
        .summary-subtitle {
          font-size: 14px;
          color: #666;
          font-weight: 400;
        }
        
        .summary-content {
          margin-bottom: 24px;
        }
        
        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid #f5f5f5;
        }
        
        .summary-row:last-child {
          border-bottom: none;
        }
        
        .summary-label {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        
        .label-text {
          font-weight: 500;
          color: #1a1a1a;
          font-size: 16px;
        }
        
        .label-description {
          font-size: 12px;
          color: #666;
          font-weight: 400;
        }
        
        .summary-value {
          font-weight: 600;
          color: #1a1a1a;
          font-size: 16px;
        }
        
        .discount-row .summary-value {
          color: #22c55e;
        }
        
        .summary-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, #D7BB89, transparent);
          margin: 20px 0;
        }
        
        .summary-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0;
          border-top: 2px solid #D7BB89;
          margin-top: 20px;
        }
        
        .total-value {
          font-weight: 700;
          color: #1a1a1a;
          font-size: 20px;
        }
        
        .summary-note {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-top: 24px;
          padding: 20px;
          background: linear-gradient(135deg, #f8f9fa 0%, #f0f0f0 100%);
          border-radius: 12px;
          border-left: 4px solid #D7BB89;
        }
        
        .note-icon {
          flex-shrink: 0;
          margin-top: 2px;
        }
        
        .note-content p {
          margin: 0;
          font-size: 14px;
          color: #666;
          line-height: 1.6;
        }
        
        /* Payment Action */
        .payment-action {
          width: 100%;
        }
        
        .pay-now-btn {
          width: 100%;
          padding: 18px 24px;
          background: linear-gradient(135deg, #D7BB89 0%, #e6c98c 100%);
          border: none;
          border-radius: 12px;
          color: #1a1a1a;
          font-size: 18px;
          font-family: 'Inter', sans-serif;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(215, 187, 137, 0.3);
          position: relative;
          overflow: hidden;
        }
        
        .pay-now-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(215, 187, 137, 0.4);
          background: linear-gradient(135deg, #e6c98c 0%, #f0d4a0 100%);
        }
        
        .pay-now-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }
        
        .btn-content {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        
        .loading-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid transparent;
          border-top: 2px solid #1a1a1a;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .payment-security {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 16px;
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
          font-size: 12px;
          color: #666;
        }
        
        /* Verification Review */
        .verification-review {
          width: 100%;
        }
        
        .verification-card {
          background: white;
          border-radius: 20px;
          padding: 40px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
          border: 1px solid #f0f0f0;
          text-align: center;
        }
        
        .verification-header {
          margin-bottom: 40px;
        }
        
        .verification-header h3 {
          font-family: 'Playfair Display', serif;
          font-size: 28px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 12px 0;
        }
        
        .verification-header p {
          font-size: 16px;
          color: #666;
          font-weight: 400;
          margin: 0;
        }
        
        .verification-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 32px;
        }
        
        .loading-animation {
          margin-bottom: 20px;
        }
        
        .verification-illustration {
          width: 200px;
          height: 200px;
          margin: 0 auto;
          animation: float 3s ease-in-out infinite;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .verification-message {
          max-width: 500px;
        }
        
        .verification-message h4 {
          font-family: 'Inter', sans-serif;
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 12px 0;
        }
        
        .verification-message p {
          font-size: 16px;
          color: #666;
          line-height: 1.6;
          margin: 0;
        }
        
        .verification-status {
          display: flex;
          justify-content: center;
          gap: 40px;
          margin-top: 20px;
        }
        
        .status-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        
        .status-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #f8f9fa;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #D7BB89;
        }
        
        .status-icon.pending {
          background: #D7BB89;
          animation: pulse 2s infinite;
        }
        
        .status-item span {
          font-size: 14px;
          font-weight: 500;
          color: #1a1a1a;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        
        /* Success Message */
        .success-message {
          margin-top: 24px;
          color: #2e7d32;
          background: #e6f4ea;
          padding: 16px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 18px;
          text-align: center;
          width: 100%;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
          animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        /* Responsive Adjustments */
        @media (max-width: 992px) {
          .registration-layout {
            flex-direction: column;
            padding: 0 20px;
          }
          
          .steps-sidebar {
            width: 100%;
            position: static;
            padding: 20px;
          }
          
          .step-indicators {
            flex-direction: row;
            flex-wrap: wrap;
          }
          
          .step-indicator {
            flex: 1;
            min-width: 120px;
          }
          
          .form-content-side {
            padding: 20px 0 40px;
          }
        }
        
        @media (max-width: 576px) {
          .step-indicator {
            min-width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default BidderRegistration;