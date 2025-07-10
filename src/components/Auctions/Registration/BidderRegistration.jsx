import React, { useState } from 'react';

const steps = [
  'Personal Info',
  'Address',
  'Document Upload',
  'Payment Summary',
  'Payment Method',
];

const BidderRegistration = () => {
  const [step, setStep] = useState(1);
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
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showNetBanking, setShowNetBanking] = useState(false);
  const [netBanking, setNetBanking] = useState({
    account: '',
    ifsc: '',
    branch: '',
  });
  const [showUPI, setShowUPI] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [showCard, setShowCard] = useState(false);
  const [card, setCard] = useState({
    name: '',
    expiryMonth: '',
    expiryYear: '',
    number: '',
    cvv: '',
  });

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
    setForm((prev) => ({ ...prev, [name]: files[0] }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (step <= 3 && !validateStep()) return;
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) setStep(4);
    else if (step === 4) setStep(5);
    else if (step === 5) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 4000);
      // Final submit (for now, just log)
      console.log('Registration:', form);
    }
  };

  // Validation for each step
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

  // Add handler for Net Banking input
  const handleNetBankingChange = (e) => {
    const { name, value } = e.target;
    setNetBanking((prev) => ({ ...prev, [name]: value }));
  };

  // Handler for UPI input
  const handleUpiChange = (e) => setUpiId(e.target.value);

  // Handler for Card input
  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCard((prev) => ({ ...prev, [name]: value }));
  };

  // Progress text
  let progressText = 'Form 21%  Completed';
  if (step === 2) progressText = 'Form 50%  Completed';
  if (step === 3) progressText = 'Form 75%  Completed';
  if (step === 4) progressText = 'Form 100%  Completed';
  if (step === 5) progressText = 'Payment Method';

  // Step progress bar
  const progressPercent = (step - 1) / (steps.length - 1) * 100;

  return (
    <div style={{width: '100%', height: '100%', position: 'relative', background: 'white', boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)', overflow: 'hidden', minHeight: 800, marginTop: 80}}>
      {/* Step Progress Indicator */}
      <div style={{width: 494, margin: '0 auto', marginTop: 32, marginBottom: 16}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8}}>
          {steps.map((label, idx) => (
            <div key={label} style={{flex: 1, textAlign: 'center', color: idx + 1 === step ? '#D7BB89' : '#929292', fontWeight: idx + 1 === step ? 700 : 400, fontFamily: 'Jost', fontSize: 14}}>
              {label}
            </div>
          ))}
        </div>
        <div style={{width: '100%', height: 6, background: '#F0F0F0', borderRadius: 3, overflow: 'hidden'}}>
          <div style={{width: `${progressPercent}%`, height: 6, background: '#D7BB89', borderRadius: 3, transition: 'width 0.4s'}} />
        </div>
      </div>
      <form onSubmit={handleContinue} style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'all 0.4s'}}>
          <div style={{width: 494, left: 41, top: 40, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'inline-flex'}}>
            <div style={{alignSelf: 'stretch', height: 67, position: 'relative'}}>
              <div style={{width: 378, height: 67, left: 0, top: 0, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                <div style={{alignSelf: 'stretch', color: 'black', fontSize: 32, fontFamily: 'Bricolage Grotesque', fontWeight: '600', lineHeight: '44.8px', wordWrap: 'break-word'}}>Bidders Registration</div>
                <div style={{alignSelf: 'stretch', color: '#929292', fontSize: 16, fontFamily: 'Open Sans', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>{progressText}</div>
              </div>
            </div>
            {step === 1 && (
              <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'flex'}}>
                {/* Name */}
                <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 32, display: 'inline-flex'}}>
                  <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                    <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                      <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Full name</div>
                      <input
                        name="firstName"
                        value={form.firstName}
                        onChange={handleChange}
                        placeholder="First name"
                        style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.firstName ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', marginTop: 6, border: 'none'}}
                      />
                      {errors.firstName && <div style={{color: '#c53030', fontSize: 13, marginTop: 2}}>{errors.firstName}</div>}
                    </div>
                  </div>
                </div>
                {/* Email */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', gap: 6, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Email</div>
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.email ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                  />
                  {errors.email && <div style={{color: '#c53030', fontSize: 13, marginTop: 2}}>{errors.email}</div>}
                </div>
                {/* Mobile */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', gap: 6, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Mobile no</div>
                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="+91 (555) 000-0000"
                    style={{alignSelf: 'stretch', paddingLeft: 10, paddingRight: 10, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.mobile ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                  />
                  {errors.mobile && <div style={{color: '#c53030', fontSize: 13, marginTop: 2}}>{errors.mobile}</div>}
                </div>
                {/* DOB */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', gap: 6, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Date of Birth</div>
                  <div style={{display: 'flex', gap: 20}}>
                    <input
                      name="day"
                      value={form.dob.day}
                      onChange={handleChange}
                      placeholder="DD"
                      style={{width: 72, paddingLeft: 10, paddingRight: 10, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.dob ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none', textAlign: 'center'}}
                    />
                    {errors.dob && <div style={{color: '#c53030', fontSize: 13, marginTop: 2}}>{errors.dob}</div>}
                    <input
                      name="month"
                      value={form.dob.month}
                      onChange={handleChange}
                      placeholder="MM"
                      style={{width: 72, paddingLeft: 10, paddingRight: 10, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.dob ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none', textAlign: 'center'}}
                    />
                    <input
                      name="year"
                      value={form.dob.year}
                      onChange={handleChange}
                      placeholder="YYYY"
                      style={{width: 99, paddingLeft: 10, paddingRight: 10, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.dob ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none', textAlign: 'center'}}
                    />
                  </div>
                </div>
                {/* Gender */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', gap: 10, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Gender</div>
                  <div style={{display: 'flex', gap: 46}}>
                    {['Male', 'Female', 'Others'].map((g) => (
                      <label key={g} style={{display: 'flex', alignItems: 'center', cursor: 'pointer'}}>
                        <input
                          type="radio"
                          name="gender"
                          checked={form.gender === g}
                          onChange={() => handleGender(g)}
                          style={{marginRight: 8, accentColor: g === 'Male' ? '#0066FF' : '#D8DAE5'}}
                        />
                        <span style={{color: '#474D66', fontSize: 12, fontFamily: 'Inter', fontWeight: '400', lineHeight: '20px'}}>{g}</span>
                      </label>
                    ))}
                  </div>
                </div>
                {/* Privacy Policy */}
                <div style={{alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: 12, marginTop: 16}}>
                  <input
                    type="checkbox"
                    name="agree"
                    checked={form.agree}
                    onChange={handleChange}
                    style={{width: 20, height: 20, borderRadius: 6, border: '1px #D0D5DD solid', marginRight: 8}}
                  />
                  <span style={{color: '#667085', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px'}}>You agree to our friendly </span>
                  <span style={{color: '#4C4C4C', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', textDecoration: 'underline', lineHeight: '22.4px', cursor: 'pointer'}}>privacy policy.</span>
                </div>
              </div>
            )}
            {step === 2 && (
              <div style={{width: 494, height: 444, background: 'white', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 127, display: 'flex'}}>
                <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'flex'}}>
                  {/* Address */}
                  <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 32, display: 'inline-flex'}}>
                    <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                      <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Current Residential Address</div>
                        <input
                          name="address"
                          value={form.address}
                          onChange={handleChange}
                          placeholder="Address"
                          style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.address ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                        />
                      </div>
                    </div>
                  </div>
                  {/* City & State */}
                  <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'inline-flex'}}>
                    <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'inline-flex'}}>
                      <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>City</div>
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="New Delhi"
                        style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.city ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                      />
                    </div>
                    <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'inline-flex'}}>
                      <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>State</div>
                      <input
                        name="state"
                        value={form.state}
                        onChange={handleChange}
                        placeholder="Delhi"
                        style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.state ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                      />
                    </div>
                  </div>
                  {/* Country & Postal Code */}
                  <div style={{justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'inline-flex'}}>
                    <div style={{width: 235, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex'}}>
                      <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'inline-flex'}}>
                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Country</div>
                        <input
                          name="country"
                          value={form.country}
                          onChange={handleChange}
                          placeholder="India"
                          style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.country ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                        />
                      </div>
                    </div>
                    <div style={{width: 235, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex'}}>
                      <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'inline-flex'}}>
                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Postal Code</div>
                        <input
                          name="postalCode"
                          value={form.postalCode}
                          onChange={handleChange}
                          placeholder="110001"
                          style={{alignSelf: 'stretch', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: errors.postalCode ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {step === 3 && (
              <div style={{width: 494, height: 444, background: 'white', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'flex'}}>
                {/* Upload ID Proof */}
                <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 32, display: 'inline-flex'}}>
                  <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                    <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                      <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Upload id Proof</div>
                      <label data-property-1="Default" style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex', cursor: 'pointer'}}>
                        <input type="file" name="idProof" accept="image/*,application/pdf" onChange={handleFileChange} style={{display:'none'}} />
                        <div style={{flex: '1 1 0', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'flex'}}>
                          <div style={{flex: '1 1 0', color: '#667085', fontSize: 16, fontFamily: 'Open Sans', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>{form.idProof ? form.idProof.name : 'Upload ID Proof (Aadhar, Passport, DL. etc)'}</div>
                        </div>
                        <div style={{width: 24, height: 24, position: 'relative', overflow: 'hidden'}}>
                          <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
                {/* Upload Address Proof */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Upload Address Proof</div>
                  <label data-property-1="Default" style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex', cursor: 'pointer'}}>
                    <input type="file" name="addressProof" accept="image/*,application/pdf" onChange={handleFileChange} style={{display:'none'}} />
                    <div style={{flex: '1 1 0', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'flex'}}>
                      <div style={{flex: '1 1 0', color: '#667085', fontSize: 16, fontFamily: 'Open Sans', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>{form.addressProof ? form.addressProof.name : 'Upload Address Proof (If Different)'}</div>
                    </div>
                    <div style={{width: 24, height: 24, position: 'relative', overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </label>
                </div>
                {/* Pan Card Number */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Pan Card Number  (India Specific - Optional)</div>
                  <input
                    name="panCard"
                    value={form.panCard}
                    onChange={handleChange}
                    placeholder="EMR PP1365218"
                    style={{alignSelf: 'stretch', paddingLeft: 10, paddingRight: 10, background: 'white', boxShadow: errors.panCard ? '0 0 0 2px #ffb3b3' : undefined, borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none', paddingTop: 12, paddingBottom: 12}}
                  />
                </div>
                {/* Selfie With ID */}
                <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                  <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>Selfie WIth ID</div>
                  <label data-property-1="Default" style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex', cursor: 'pointer'}}>
                    <input type="file" name="selfieWithId" accept="image/*" onChange={handleFileChange} style={{display:'none'}} />
                    <div style={{flex: '1 1 0', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'flex'}}>
                      <div style={{flex: '1 1 0', color: '#667085', fontSize: 16, fontFamily: 'Open Sans', fontWeight: '400', lineHeight: '22.4px', wordWrap: 'break-word'}}>{form.selfieWithId ? form.selfieWithId.name : 'Upload Selfie with iD'}</div>
                    </div>
                    <div style={{width: 24, height: 24, position: 'relative', overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </label>
                </div>
              </div>
            )}
            {step === 4 && (
              <div style={{width: '100%', minHeight: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', background: 'white'}}>
                <div style={{width: 494, background: 'white', boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)', borderRadius: 16, padding: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24}}>
                  {/* Header */}
                  <div style={{width: '100%', height: 67, position: 'relative', marginBottom: 8}}>
                    <div style={{width: 378, height: 67, position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                      <div style={{color: 'black', fontSize: 32, fontFamily: 'Bricolage Grotesque', fontWeight: 600, lineHeight: '44.8px'}}>Bidders Registration</div>
                      <div style={{color: '#929292', fontSize: 16, fontFamily: 'Open Sans', fontWeight: 400, lineHeight: '22.4px'}}>Form 100%  Completed</div>
                    </div>
                    <div style={{width: 24, height: 24, position: 'absolute', left: 470, top: 11, overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </div>
                  {/* Summary Card */}
                  <div style={{width: '100%', background: 'white', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'flex', padding: 0}}>
                    {/* Row 1 */}
                    <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 28, position: 'relative'}}>
                      <div style={{color: '#111111', fontSize: 20, fontFamily: 'Jost', fontWeight: 400, lineHeight: '28px'}}>Reserve Amount</div>
                      <div style={{color: '#111111', fontSize: 20, fontFamily: 'Jost', fontWeight: 400, lineHeight: '28px'}}>₹20,000</div>
                    </div>
                    {/* Row 2 */}
                    <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 28, position: 'relative'}}>
                      <div style={{color: '#111111', fontSize: 20, fontFamily: 'Jost', fontWeight: 400, lineHeight: '28px'}}>Platform Charges</div>
                      <div style={{color: '#111111', fontSize: 20, fontFamily: 'Jost', fontWeight: 400, lineHeight: '28px'}}>₹499</div>
                    </div>
                    {/* Row 3 */}
                    <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 28, position: 'relative'}}>
                      <div style={{color: '#111111', fontSize: 20, fontFamily: 'Jost', fontWeight: 400, lineHeight: '28px'}}>Discount</div>
                      <div style={{color: '#111111', fontSize: 20, fontFamily: 'Jost', fontWeight: 400, lineHeight: '28px'}}>-₹400</div>
                    </div>
                    {/* Net Payable */}
                    <div style={{width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 54, borderTop: '1px #414141 solid', marginTop: 8, paddingTop: 13}}>
                      <div style={{color: 'black', fontSize: 20, fontFamily: 'Jost', fontWeight: 600, lineHeight: '28px'}}>Net Payble</div>
                      <div style={{color: 'black', fontSize: 20, fontFamily: 'Jost', fontWeight: 600, lineHeight: '28px'}}>₹20,099</div>
                    </div>
                    {/* Info Note */}
                    <div style={{width: '100%', display: 'flex', alignItems: 'flex-start', marginTop: 8, position: 'relative'}}>
                      <div style={{width: 14, height: 14, marginRight: 8, marginTop: 2, position: 'relative', flexShrink: 0}}>
                        <div style={{width: 11.67, height: 11.67, left: 1.17, top: 1.17, position: 'absolute', background: '#1F1F1F'}} />
                      </div>
                      <div style={{color: '#414141', fontSize: 12, fontFamily: 'Open Sans', fontWeight: 400, lineHeight: '16.8px', width: 477}}>
                        In the event of a successful bid, the reserve amount of ₹20,000 will be refunded to your account within 7 working days.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {step === 5 && !showNetBanking && !showUPI && !showCard && (
              <div style={{width: '100%', minHeight: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', background: 'white'}}>
                <div style={{width: 494, height: 547, background: 'white', boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)', borderRadius: 16, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24, padding: 0}}>
                  {/* Header */}
                  <div style={{width: '100%', height: 67, position: 'relative'}}>
                    <div style={{width: 378, height: 67, position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                      <div style={{color: 'black', fontSize: 32, fontFamily: 'Bricolage Grotesque', fontWeight: 600, lineHeight: '44.8px'}}>Bidders Registration</div>
                    </div>
                    <div style={{width: 24, height: 24, position: 'absolute', left: 470, top: 11, overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </div>
                  {/* Preferred Methods */}
                  <div style={{width: 494, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                    <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 400, lineHeight: '22.4px'}}>Preferred Methods</div>
                    <div style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 16, display: 'inline-flex', cursor: 'pointer'}}
                      onClick={() => setShowCard(true)}
                    >
                      <img style={{width: 44, height: 44}} src="https://placehold.co/44x44" alt="Debit/Credit Card" />
                      <div style={{flex: '1 1 0', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'flex'}}>
                        <div style={{flex: '1 1 0', color: '#111111', fontSize: 16, fontFamily: 'Open Sans', fontWeight: 400, lineHeight: '22.4px'}}>Debit Card/Credit Card</div>
                      </div>
                    </div>
                  </div>
                  {/* All Payment Methods */}
                  <div style={{width: 494, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                    <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 400, lineHeight: '22.4px'}}>All Payment methods</div>
                    <div style={{width: 494, height: 129, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex'}}>
                      <div style={{flex: '1 1 0', justifyContent: 'space-between', alignItems: 'center', display: 'flex', width: '100%'}}>
                        {/* Gpay */}
                        <div data-property-1="Default" style={{width: 80, paddingTop: 10, paddingBottom: 10, background: 'white', borderRadius: 12, flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 17, display: 'inline-flex', cursor: 'pointer'}} onClick={() => setShowUPI(true)}>
                          <div style={{width: 44, height: 44, position: 'relative', overflow: 'hidden'}}>
                            <div style={{width: 22.39, height: 24.41, left: 20.69, top: 9.81, position: 'absolute', background: '#E64A19'}} />
                            <div style={{width: 24.06, height: 29.39, left: 10.42, top: 10.60, position: 'absolute', background: '#FBC02D'}} />
                            <div style={{width: 31.23, height: 27.26, left: 8.11, top: 4.02, position: 'absolute', background: '#43A047'}} />
                            <div style={{width: 18.74, height: 29.51, left: 0.92, top: 9.52, position: 'absolute', background: '#1E88E5'}} />
                          </div>
                          <div style={{alignSelf: 'stretch', textAlign: 'center', color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 600, lineHeight: '22.4px'}}>Gpay</div>
                        </div>
                        {/* PhonePe */}
                        <div data-property-1="Default" style={{width: 80, height: 103, position: 'relative', background: 'white', overflow: 'hidden', borderRadius: 12, cursor: 'pointer'}} onClick={() => setShowUPI(true)}>
                          <div style={{width: 80, left: 0, top: 71, position: 'absolute', textAlign: 'center', color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 600, lineHeight: '22.4px'}}>PhonePe</div>
                          <div style={{width: 42, height: 42, left: 19, top: 13, position: 'absolute', background: '#4527A0'}} />
                          <div style={{width: 22, height: 32, left: 29, top: 18, position: 'absolute', background: 'white'}} />
                        </div>
                        {/* Paytm */}
                        <div data-property-1="Default" style={{width: 80, height: 103, position: 'relative', background: 'white', overflow: 'hidden', borderRadius: 12, cursor: 'pointer'}} onClick={() => setShowUPI(true)}>
                          <div style={{width: 80, left: 0, top: 71, position: 'absolute', textAlign: 'center', color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 600, lineHeight: '22.4px'}}>Paytm</div>
                          <div style={{width: 44, height: 44, left: 18, top: 7, position: 'absolute', overflow: 'hidden'}}>
                            <div style={{width: 23.83, height: 11.92, left: 0, top: 16.50, position: 'absolute', background: '#0D47A1'}} />
                            <div style={{width: 19.21, height: 13.76, left: 24.78, top: 14.65, position: 'absolute', background: '#00ADEE'}} />
                          </div>
                        </div>
                        {/* BHIM UPI */}
                        <div data-property-1="Default" style={{width: 80, height: 103, position: 'relative', background: 'white', overflow: 'hidden', borderRadius: 12, cursor: 'pointer'}} onClick={() => setShowUPI(true)}>
                          <div style={{width: 80, left: 0, top: 71, position: 'absolute', textAlign: 'center', color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 600, lineHeight: '22.4px'}}>BHIM UPI</div>
                          <div style={{width: 44, height: 44, left: 18, top: 10, position: 'absolute', overflow: 'hidden'}}>
                            <div style={{width: 20.17, height: 37.58, left: 16.50, top: 3.67, position: 'absolute', background: '#388E3C'}} />
                            <div style={{width: 20.17, height: 37.58, left: 9.17, top: 2.75, position: 'absolute', background: '#F57C00'}} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Net Banking (Preferred) */}
                  <div style={{width: 494, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                    <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 400, lineHeight: '22.4px'}}>Preferred Methods</div>
                    <div style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 16, display: 'inline-flex', cursor: 'pointer'}}
                      onClick={() => setShowNetBanking(true)}
                    >
                      <img style={{width: 44, height: 44}} src="https://placehold.co/44x44" alt="Net Banking" />
                      <div style={{flex: '1 1 0', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'flex'}}>
                        <div style={{flex: '1 1 0', color: '#111111', fontSize: 16, fontFamily: 'Open Sans', fontWeight: 400, lineHeight: '22.4px'}}>Net Banking</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* Card Payment Step */}
            {step === 5 && showCard && (
              <div style={{width: '100%', height: '100%', position: 'relative', background: 'white', boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)', overflow: 'hidden'}}>
                <div style={{width: 494, height: 578, margin: '40px auto 0', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 24, background: 'white', borderRadius: 16, boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)'}}>
                  {/* Header */}
                  <div style={{alignSelf: 'stretch', height: 67, position: 'relative'}}>
                    <div style={{width: 378, height: 67, left: 0, top: 0, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                      <div style={{alignSelf: 'stretch', color: 'black', fontSize: 32, fontFamily: 'Bricolage Grotesque', fontWeight: '600', lineHeight: 44.80, wordWrap: 'break-word'}}>Bidders Registration</div>
                    </div>
                    <div style={{width: 24, height: 24, left: 470, top: 11, position: 'absolute', overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </div>
                  {/* Card Form */}
                  <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-end', gap: 16, display: 'flex'}}>
                    <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 16, display: 'inline-flex'}}>
                      <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                        <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                          <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                            <div style={{color: '#344054', fontSize: 14, fontFamily: 'Inter', fontWeight: '500', lineHeight: 20, wordWrap: 'break-word'}}>Name on card</div>
                            <input
                              name="name"
                              value={card.name}
                              onChange={handleCardChange}
                              placeholder="Name on card"
                              style={{alignSelf: 'stretch', paddingLeft: 14, paddingRight: 14, paddingTop: 10, paddingBottom: 10, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Inter', color: '#101828', border: 'none'}}
                            />
                          </div>
                        </div>
                      </div>
                      <div style={{width: 112, height: 70, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                        <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                          <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                            <div style={{color: '#344054', fontSize: 14, fontFamily: 'Inter', fontWeight: '500', lineHeight: 20, wordWrap: 'break-word'}}>Expiry</div>
                            <div style={{alignSelf: 'stretch', paddingLeft: 14, paddingRight: 14, paddingTop: 10, paddingBottom: 10, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'center', gap: 8, display: 'inline-flex'}}>
                              <input
                                name="expiryMonth"
                                value={card.expiryMonth}
                                onChange={handleCardChange}
                                placeholder="MM"
                                style={{width: 30, border: 'none', outline: 'none', fontSize: 16, color: '#101828', background: 'transparent'}}
                              />
                              <span style={{color: '#D0D5DD', fontSize: 16, fontFamily: 'Inter', fontWeight: '400', lineHeight: 24, wordWrap: 'break-word'}}> / </span>
                              <input
                                name="expiryYear"
                                value={card.expiryYear}
                                onChange={handleCardChange}
                                placeholder="YYYY"
                                style={{width: 50, border: 'none', outline: 'none', fontSize: 16, color: '#101828', background: 'transparent'}}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 16, display: 'inline-flex'}}>
                      <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                        <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                          <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                            <div style={{color: '#344054', fontSize: 14, fontFamily: 'Inter', fontWeight: '500', lineHeight: 20, wordWrap: 'break-word'}}>Card number</div>
                            <input
                              name="number"
                              value={card.number}
                              onChange={handleCardChange}
                              placeholder="1234 1234 1234 1234"
                              style={{alignSelf: 'stretch', paddingTop: 10, paddingBottom: 10, paddingLeft: 10, paddingRight: 14, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Inter', color: '#101828', border: 'none'}}
                            />
                          </div>
                        </div>
                      </div>
                      <div style={{width: 112, height: 70, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                        <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                          <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                            <div style={{color: '#344054', fontSize: 14, fontFamily: 'Inter', fontWeight: '500', lineHeight: 20, wordWrap: 'break-word'}}>CVV</div>
                            <input
                              name="cvv"
                              value={card.cvv}
                              onChange={handleCardChange}
                              placeholder="•••"
                              style={{alignSelf: 'stretch', paddingLeft: 14, paddingRight: 14, paddingTop: 10, paddingBottom: 10, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Inter', color: '#101828', border: 'none'}}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Net Payable */}
                  <div style={{alignSelf: 'stretch', height: 28, position: 'relative'}}>
                    <div style={{left: 0, top: 0, position: 'absolute', color: 'black', fontSize: 20, fontFamily: 'Jost', fontWeight: '600', lineHeight: 28, wordWrap: 'break-word'}}>Net Payble</div>
                    <div style={{left: 456, top: 0, position: 'absolute', color: 'black', fontSize: 20, fontFamily: 'Jost', fontWeight: '600', lineHeight: 28, wordWrap: 'break-word'}}>₹99</div>
                  </div>
                  {/* Pay Now Button */}
                  <div style={{width: 494, paddingLeft: 20, paddingRight: 20, paddingTop: 12, paddingBottom: 12, position: 'absolute', left: 0, bottom: 0, background: '#D7BB89', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 8, display: 'inline-flex', cursor: 'pointer'}}>
                    <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: 500, lineHeight: 24, wordWrap: 'break-word'}}>Pay now</div>
                  </div>
                </div>
              </div>
            )}
            {/* UPI/QR Payment Step */}
            {step === 5 && showUPI && (
              <div style={{width: '100%', height: '100%', position: 'relative', background: 'white', boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)', overflow: 'hidden'}}>
                <div style={{width: 494, height: 578, margin: '40px auto 0', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 24, background: 'white', borderRadius: 16, boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)'}}>
                  {/* Header */}
                  <div style={{alignSelf: 'stretch', height: 67, position: 'relative'}}>
                    <div style={{width: 378, height: 67, left: 0, top: 0, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                      <div style={{alignSelf: 'stretch', color: 'black', fontSize: 32, fontFamily: 'Bricolage Grotesque', fontWeight: '600', lineHeight: 44.80, wordWrap: 'break-word'}}>Bidders Registration</div>
                    </div>
                    <div style={{width: 24, height: 24, left: 470, top: 11, position: 'absolute', overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </div>
                  {/* UPI ID input */}
                  <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex'}}>
                    <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                      <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: 22.40, wordWrap: 'break-word'}}>Your UPi number</div>
                      <div style={{alignSelf: 'stretch', paddingLeft: 10, paddingRight: 10, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                        <input
                          name="upiId"
                          value={upiId}
                          onChange={handleUpiChange}
                          placeholder="Enter UPI ID here.."
                          style={{flex: '1 1 0', paddingTop: 12, paddingBottom: 12, paddingRight: 16, border: 'none', outline: 'none', fontSize: 16, fontFamily: 'Inter', fontWeight: 500, color: '#667085', background: 'transparent'}}
                        />
                      </div>
                    </div>
                  </div>
                  <div style={{color: 'black', fontSize: 20, fontFamily: 'Jost', fontWeight: '600', lineHeight: 28, wordWrap: 'break-word'}}>OR</div>
                  {/* QR code */}
                  <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                    <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                      <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: '400', lineHeight: 22.40, wordWrap: 'break-word'}}>Scan QR to pay</div>
                      <img style={{width: 317, height: 305}} src="https://placehold.co/317x305" alt="QR Code" />
                    </div>
                  </div>
                  {/* Send Payment Request Button */}
                  <div style={{width: 494, paddingLeft: 20, paddingRight: 20, paddingTop: 12, paddingBottom: 12, position: 'absolute', left: 0, bottom: 0, background: '#D7BB89', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 8, display: 'inline-flex', cursor: 'pointer'}}>
                    <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: 500, lineHeight: 24, wordWrap: 'break-word'}}>Send Payment request</div>
                  </div>
                </div>
              </div>
            )}
            {/* Net Banking Form Step */}
            {step === 5 && showNetBanking && (
              <div style={{width: '100%', minHeight: 800, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', background: 'white'}}>
                <div style={{width: 494, height: 547, background: 'white', boxShadow: '5px 0px 134px rgba(0, 0, 0, 0.05)', borderRadius: 16, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24, padding: 0}}>
                  {/* Header */}
                  <div style={{width: '100%', height: 67, position: 'relative'}}>
                    <div style={{width: 378, height: 67, position: 'absolute', left: 0, top: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start'}}>
                      <div style={{color: 'black', fontSize: 32, fontFamily: 'Bricolage Grotesque', fontWeight: 600, lineHeight: '44.8px'}}>Bidders Registration</div>
                    </div>
                    <div style={{width: 24, height: 24, position: 'absolute', left: 470, top: 11, overflow: 'hidden'}}>
                      <div style={{width: 16, height: 16, left: 4, top: 4, position: 'absolute', background: '#1F1F1F'}} />
                    </div>
                  </div>
                  {/* Net Banking Form */}
                  <div style={{width: 494, height: 456, background: 'white', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 24, display: 'flex'}}>
                    {/* Account Number */}
                    <div style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 32, display: 'inline-flex'}}>
                      <div style={{flex: '1 1 0', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'inline-flex'}}>
                        <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                          <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 400, lineHeight: '22.4px'}}>Bank Account Number</div>
                          <input
                            name="account"
                            value={netBanking.account}
                            onChange={handleNetBankingChange}
                            placeholder="Enter Account no here.."
                            style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                          />
                        </div>
                      </div>
                    </div>
                    {/* IFSC/SWIFT */}
                    <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex'}}>
                      <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 400, lineHeight: '22.4px'}}>IFSC Code / SWIFT Code</div>
                        <input
                          name="ifsc"
                          value={netBanking.ifsc}
                          onChange={handleNetBankingChange}
                          placeholder="Enter IFSC Code / SWIFT Code no here.."
                          style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                        />
                      </div>
                    </div>
                    {/* Branch Name */}
                    <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', display: 'flex'}}>
                      <div style={{alignSelf: 'stretch', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 6, display: 'flex'}}>
                        <div style={{color: 'black', fontSize: 16, fontFamily: 'Jost', fontWeight: 400, lineHeight: '22.4px'}}>Branch Name</div>
                        <input
                          name="branch"
                          value={netBanking.branch}
                          onChange={handleNetBankingChange}
                          placeholder="Enter branch name"
                          style={{width: 494, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, background: 'white', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', borderRadius: 8, outline: '1px #D0D5DD solid', outlineOffset: '-1px', fontSize: 16, fontFamily: 'Open Sans', color: '#667085', border: 'none'}}
                        />
                      </div>
                    </div>
                  </div>
                  {/* Pay Now Button */}
                  <div style={{width: 494, paddingLeft: 20, paddingRight: 20, paddingTop: 12, paddingBottom: 12, position: 'absolute', left: 0, bottom: 0, background: '#D7BB89', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.05)', overflow: 'hidden', borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 8, display: 'inline-flex', cursor: 'pointer'}}>
                    <div style={{color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: 500, lineHeight: 24, wordWrap: 'break-word'}}>Pay Now</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {/* Continue Button - always visible */}
        {((!showNetBanking && !showUPI && !showCard) || step !== 5) && (
          <button
            type={step >= 3 ? 'button' : 'submit'}
            onClick={step >= 3 ? handleContinue : undefined}
            style={{width: 494, marginTop: 32, paddingLeft: 20, paddingRight: 20, paddingTop: 12, paddingBottom: 12, background: '#D7BB89', boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.08)', overflow: 'hidden', borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 8, display: 'flex', color: 'black', fontSize: 16, fontFamily: 'Inter', fontWeight: 500, lineHeight: '24px', border: 'none', cursor: 'pointer', transition: 'box-shadow 0.2s, background 0.2s'}}
            disabled={
              (step === 1 && (!form.firstName || !form.email || !form.mobile || !form.dob.day || !form.dob.month || !form.dob.year || !form.agree)) ||
              (step === 2 && (!form.address || !form.city || !form.state || !form.country || !form.postalCode)) ||
              (step === 3 && (!form.idProof || !form.addressProof || !form.selfieWithId))
            }
            onMouseOver={e => e.currentTarget.style.background = '#e6c98c'}
            onMouseOut={e => e.currentTarget.style.background = '#D7BB89'}
            onFocus={e => e.currentTarget.style.boxShadow = '0 0 0 2px #D7BB89'}
            onBlur={e => e.currentTarget.style.boxShadow = '0px 1px 2px rgba(16, 24, 40, 0.08)'}
          >
            Continue
          </button>
        )}
        {/* Success message */}
        {showSuccess && (
          <div style={{marginTop: 24, color: '#2e7d32', background: '#e6f4ea', padding: 16, borderRadius: 8, fontWeight: 600, fontSize: 18, fontFamily: 'Jost', textAlign: 'center', width: 494, boxShadow: '0 2px 8px #e6f4ea'}}>Registration Complete! Thank you for registering as a bidder.</div>
        )}
      </form>
    </div>
  );
};

export default BidderRegistration; 