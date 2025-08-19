import React, { useState, useEffect, useRef } from 'react';
import './Contacts.css';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';
import { useContacts } from '../../context/ContactsContext';

const Contacts = () => {
  const { contactsData, loading, error, refreshContactsData } = useContacts();
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    message: ''
  });
  const [animatedElements, setAnimatedElements] = useState(new Set());

  // Slideshow state for contact images
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Refs for animation elements
  const contactsHeaderRef = useRef(null);
  const contactFormRef = useRef(null);
  const contactDetailsRef = useRef(null);
  const faqRef = useRef(null);

  // Slideshow effect
  useEffect(() => {
    if (!contactsData || !Array.isArray(contactsData.contact_images) || contactsData.contact_images.length <= 1) {
      setCurrentImageIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % contactsData.contact_images.length);
    }, 3000); // 3 seconds
    return () => clearInterval(interval);
  }, [contactsData]);

  // Intersection Observer for animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const elementId = entry.target.dataset.animationId;
          if (elementId) {
            setAnimatedElements(prev => new Set([...prev, elementId]));
          }
        }
      });
    }, observerOptions);

    // Observe all animation elements
    const animationElements = [
      contactsHeaderRef.current,
      contactFormRef.current,
      contactDetailsRef.current,
      faqRef.current
    ].filter(Boolean);

    animationElements.forEach((element) => {
      observer.observe(element);
    });

    return () => {
      animationElements.forEach((element) => {
        observer.unobserve(element);
      });
    };
  }, [contactsData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would typically send the form data to your backend
    console.log('Form submitted:', formData);
    // Reset form after submission
    setFormData({
      fullName: '',
      phoneNumber: '',
      email: '',
      message: ''
    });
    // Show success message
    alert('Your message has been sent. We will get back to you soon!');
  };

  return (
    <div className="contacts-container">
      {/* Navbar */}
      <div className="navbar-wrapper">
        <Navbar />
      </div>
      
      <div className="contacts-content">
        <div 
          ref={contactsHeaderRef}
          data-animation-id="contacts-header"
          className={`contacts-header ${animatedElements.has('contacts-header') ? 'animate-in' : ''}`}
        >
          <div className="gold-accents-top"></div>
          <h1 className="contacts-title">Get in Touch with Us</h1>
          <p className="contacts-description">
            {contactsData?.contacts_description || "Have questions about a piece, need help with bidding, or want to learn more? Our team is here to assist you with anything you need."}
          </p>
          <div className="contacts-subtitle">
            <span className="elegant-quote">"</span>
            Every gem has a story, and every inquiry begins a new chapter
            <span className="elegant-quote">"</span>
          </div>
        </div>
        
        <div 
          ref={contactFormRef}
          data-animation-id="contact-form"
          className={`contact-form-section ${animatedElements.has('contact-form') ? 'animate-in' : ''}`}
        >
          <div className="contact-form-container">
            {/* Image first on mobile, second on desktop */}
            <div className="contact-image-container">
              {/* Contact Images Slideshow */}
              {contactsData?.contact_images && contactsData.contact_images.length > 0 && (
                <>
                  <img
                    src={contactsData.contact_images[currentImageIndex]}
                    alt={`Contact ${currentImageIndex + 1}`}
                    className="contact-image"
                  />
                </>
              )}
              <div className="image-overlay">
                <div className="overlay-text">
                  <h3>Our Commitment</h3>
                  <p>We respond to all inquiries within 24 hours</p>
                </div>
              </div>
            </div>
            
            <div className="contact-form-content">
              <div className="contact-form-info">
                <h2 className="contact-form-title">Get in Touch with our team</h2>
                <div className="gold-accent"></div>
                <p className="contact-form-description">
                  {contactsData?.contact_form_description || "Have questions about a piece, need help with bidding, or want to learn more? Our team is here to assist you with anything you need."}
                </p>
              </div>
              
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <input 
                    type="text" 
                    name="fullName" 
                    value={formData.fullName} 
                    onChange={handleChange} 
                    placeholder="Full name" 
                    required 
                    className="form-input"
                  />
                </div>
                
                <div className="form-group phone-input-group">
                  <input 
                    type="tel" 
                    name="phoneNumber" 
                    value={formData.phoneNumber} 
                    onChange={handleChange} 
                    placeholder="Phone number" 
                    className="form-input phone-input"
                  />
                </div>
                
                <div className="form-group">
                  <input 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    placeholder="Enter your email" 
                    required 
                    className="form-input"
                  />
                </div>
                
                <div className="form-group">
                  <textarea 
                    name="message" 
                    value={formData.message} 
                    onChange={handleChange} 
                    placeholder="Your Message" 
                    required 
                    className="form-input message-input"
                    rows="4"
                  ></textarea>
                </div>
                
                <button type="submit" className="submit-button">
                  Submit Query
                </button>
              </form>
            </div>
          </div>
        </div>
        
        <div 
          ref={contactDetailsRef}
          data-animation-id="contact-details"
          className={`contacts-page-contact-details-section ${animatedElements.has('contact-details') ? 'contacts-page-animate-in' : ''}`}
        >
          <div className="contacts-page-contact-details-container">
            <div className="contacts-page-contact-detail-item">
              <div className="contacts-page-detail-icon">📍</div>
              <div className="contacts-page-detail-content">
                <h3>{contactsData?.location?.title || "Visit Our Gallery"}</h3>
                <p>{contactsData?.location?.address || "1212 Ramphal Chowk, New Delhi"}</p>
                <p className="contacts-page-detail-subtext">{contactsData?.location?.subtext || "Open Monday to Friday, 11am—6pm"}</p>
              </div>
            </div>
            
            <div className="contacts-page-contact-detail-item">
              <div className="contacts-page-detail-icon">📞</div>
              <div className="contacts-page-detail-content">
                <h3>{contactsData?.phone?.title || "Call Us"}</h3>
                <p>{contactsData?.phone?.number || "+91 84865656"}</p>
                <p className="contacts-page-detail-subtext">{contactsData?.phone?.subtext || "Available during business hours"}</p>
              </div>
            </div>
            
            <div className="contacts-page-contact-detail-item">
              <div className="contacts-page-detail-icon">✉️</div>
              <div className="contacts-page-detail-content">
                <h3>{contactsData?.email?.title || "Email Us"}</h3>
                <p>{contactsData?.email?.address || "hello@silphonyauctions.com"}</p>
                <p className="contacts-page-detail-subtext">{contactsData?.email?.subtext || "We respond within 24 hours"}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div 
          ref={faqRef}
          data-animation-id="faq"
          className={`faq-section ${animatedElements.has('faq') ? 'animate-in' : ''}`}
        >
          <h2 className="faq-title">Frequently Asked Questions</h2>
          <div className="gold-accent center-accent"></div>
          <div className="faq-container">
            <div className="faq-item">
              <h3 className="faq-question">How do I place a bid in an auction?</h3>
              <p className="faq-answer">
                To place a bid, you'll need to create an account and verify your identity. Once registered, you can place bids on any active auction by clicking the "Place Bid" button and entering your bid amount.
              </p>
            </div>
            
            <div className="faq-item">
              <h3 className="faq-question">What payment methods do you accept?</h3>
              <p className="faq-answer">
                We accept all major credit cards, bank transfers, and select cryptocurrency payments. All transactions are secured with industry-standard encryption.
              </p>
            </div>
            
            <div className="faq-item">
              <h3 className="faq-question">How is shipping handled for international buyers?</h3>
              <p className="faq-answer">
                All items are shipped fully insured via our premium logistics partners. International shipping includes customs documentation and tracking. Delivery times vary by destination.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default Contacts;
