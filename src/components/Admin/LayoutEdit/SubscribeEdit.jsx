import React, { useState, useRef } from 'react';
import './LayoutEdit.css';

const defaultBg = '';
const defaultRect = '';

const SubscribeEdit = () => {
  const [bgImage, setBgImage] = useState(defaultBg);
  const [rectImage, setRectImage] = useState(defaultRect);
  const bgInputRef = useRef(null);
  const rectInputRef = useRef(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleBgChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setBgImage(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRectChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setRectImage(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8081/api'}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          background_image: bgImage,
          rectangle_image: rectImage
        })
      });
      if (!res.ok) throw new Error('Failed to save images');
      setSuccess('Images saved successfully!');
    } catch (err) {
      setError('Failed to save images.');
    }
  };

  return (
    <div className="section-card">
      <h2 className="section-title">Edit Subscribe Section Images</h2>
      <div className="section-content">
        {success && <div style={{ color: 'green', marginBottom: 10 }}>{success}</div>}
        {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}
        <form onSubmit={handleSave}>
          <div className="input-group">
            <div className="input-header">
              <span>Background Image (.subscription-section)</span>
            </div>
            <div className="input-field">
              <input
                type="file"
                accept="image/*"
                ref={bgInputRef}
                style={{ display: 'none' }}
                onChange={handleBgChange}
              />
              <button type="button" className="edit-btn" onClick={() => bgInputRef.current.click()}>
                {bgImage ? 'Change' : 'Upload'}
              </button>
              {bgImage && (
                <img src={bgImage} alt="Background Preview" style={{ height: 80, marginLeft: 16, borderRadius: 8 }} />
              )}
            </div>
          </div>

          <div className="input-group">
            <div className="input-header">
              <span>Rectangle Image (img.rectangle)</span>
            </div>
            <div className="input-field">
              <input
                type="file"
                accept="image/*"
                ref={rectInputRef}
                style={{ display: 'none' }}
                onChange={handleRectChange}
              />
              <button type="button" className="edit-btn" onClick={() => rectInputRef.current.click()}>
                {rectImage ? 'Change' : 'Upload'}
              </button>
              {rectImage && (
                <img src={rectImage} alt="Rectangle Preview" style={{ height: 80, marginLeft: 16, borderRadius: 8 }} />
              )}
            </div>
          </div>

          <button type="submit" className="submit-button" style={{ marginTop: 24 }}>
            Save Images
          </button>
        </form>
      </div>
    </div>
  );
};

export default SubscribeEdit; 