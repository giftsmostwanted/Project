import React, { useEffect, useState } from 'react';
import './Footer.css';
import { Link } from 'react-router-dom';
import instaLogo from '../../images/LandingPage/instagram.png';
import facebookLogo from '../../images/LandingPage/facebook.png';
import pinLogo from '../../images/LandingPage/pinterest.png';
import logoWhite from '../../assets/logo/Fulllogo-white-tp-bg.svg';
import { FaGem, FaShieldAlt, FaLeaf, FaStar, FaMapMarkerAlt, FaClock, FaPhone, FaEnvelope } from 'react-icons/fa';
import { getFooterData } from '../../services/footerApi';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [footerData, setFooterData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Hardcoded footer links
  const quickLinks = [
    { text: 'Home', path: '/' },
    { text: 'Collection', path: '/collection' },
    { text: 'Auctions', path: '/auctions' },
    { text: 'About Us', path: '/about' },
    { text: 'Contact Us', path: '/contact' },
    { text: 'Blog', path: '/blog' }
  ];

  const consumerPolicies = [
    { text: 'Return Policy', path: '/return-policy' },
    { text: 'Shipping Info', path: '/shipping-info' },
    { text: 'Warranty', path: '/warranty' },
    { text: 'Customer Care', path: '/customer-care' },
    { text: 'Gift Cards', path: '/gift-cards' }
  ];

  const legal = [
    { text: 'Terms and Conditions', path: '/legal/terms' },
    { text: 'Shipping Policy', path: '/legal/shipping-return' },
    { text: 'Refund Policy', path: '/legal/refund' },
    { text: 'Refund Cancellation', path: '/legal/refund-cancellation' },
    { text: 'Privacy Policy', path: '/legal/privacy' },
    { text: 'Auction Terms', path: '/legal/auction-terms' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getFooterData();
        console.log('Received footer data:', data);
        setFooterData(data);
      } catch (err) {
        console.error('Error fetching footer data:', err);
        setError('Failed to load footer data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <footer className="footer"><div className="footer-content">Loading footer...</div></footer>;
  }
  if (error) {
    return <footer className="footer"><div className="footer-content" style={{color: 'red'}}>{error}</div></footer>;
  }

  return (
    <footer className="footer">
      {/* Luxurious decorative elements */}
      <div className="footer-decorative-elements">
        <div className="diamond-separator"></div>
        <div className="gold-accent-top"></div>
      </div>
      
      <div className="footer-content">
        {/* Branding Section */}
        <div className="footer-logo-section">
          <img src={logoWhite} alt="Company Logo" className="footer-logo-image" />
          <div className="footer-tagline">Timeless Elegance, Exceptional Craftsmanship</div>
          
          {/* Social Media with hover effects */}
          <div className="footer-social-icons">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <div className="social-icon-wrapper">
                <img src={instaLogo} alt="Instagram" className="social-logo" />
              </div>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <div className="social-icon-wrapper">
                <img src={facebookLogo} alt="Facebook" className="social-logo" />
              </div>
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="social-icon">
              <div className="social-icon-wrapper">
                <img src={pinLogo} alt="Pinterest" className="social-logo" />
              </div>
            </a>
          </div>
          
          {/* Enhanced Newsletter Section */}
          <div className="newsletter-signup">
            <h4 className="newsletter-title">Join Our Exclusive Circle</h4>
            <p className="newsletter-description">Be the first to receive our curated collection updates and exclusive invitations</p>
            <div className="newsletter-form">
              <input type="email" placeholder="Your email address" className="newsletter-input" />
              <button className="newsletter-button">Subscribe</button>
            </div>
          </div>
        </div>
        
        {/* Navigation Columns */}
        <div className="footer-nav">
          <div className="footer-column">
            <h3 className="footer-heading">Quick Links</h3>
            <div className="gold-accent"></div>
            <ul className="footer-links">
              {quickLinks.map((link, idx) => (
                <li key={idx}><Link to={link.path}>{link.text}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer-column">
            <h3 className="footer-heading">Consumer Policies</h3>
            <div className="gold-accent"></div>
            <ul className="footer-links">
              {consumerPolicies.map((policy, idx) => (
                <li key={idx}><Link to={policy.path}>{policy.text}</Link></li>
              ))}
            </ul>
          </div>

          <div className="footer-column">
            <h3 className="footer-heading">Contact Us</h3>
            <div className="gold-accent"></div>
            <div className="contact-info">
              <div className="contact-item">
                <FaMapMarkerAlt className="contact-icon" />
                <div className="contact-text">
                  <span className="contact-label">Location</span>
                  <span className="contact-value">{footerData?.location || 'Location not available'}</span>
                </div>
              </div>
              <div className="contact-item">
                <FaClock className="contact-icon" />
                <div className="contact-text">
                  <span className="contact-label">Timings</span>
                  <span className="contact-value">{footerData?.timings || 'Timings not available'}</span>
                </div>
              </div>
              <div className="contact-item">
                <FaPhone className="contact-icon" />
                <div className="contact-text">
                  <span className="contact-label">Phone</span>
                  <span className="contact-value">{footerData?.contact || 'Contact not available'}</span>
                </div>
              </div>
              <div className="contact-item">
                <FaEnvelope className="contact-icon" />
                <div className="contact-text">
                  <span className="contact-label">Email</span>
                  <span className="contact-value">{footerData?.email || 'Email not available'}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="footer-column">
            <h3 className="footer-heading">Legal</h3>
            <div className="gold-accent"></div>
            <ul className="footer-links">
              {legal.map((item, idx) => (
                <li key={idx}><Link to={item.path}>{item.text}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        
        {/* Enhanced Certifications with Icons */}
        <div className="footer-certifications">
          <div className="certification-item">
            <div className="certification-icon"><FaGem /></div>
            <span>Certified Gemologists</span>
          </div>
          <div className="certification-item">
            <div className="certification-icon"><FaShieldAlt /></div>
            <span>Secure Transactions</span>
          </div>
          <div className="certification-item">
            <div className="certification-icon"><FaLeaf /></div>
            <span>Ethical Sourcing</span>
          </div>
          <div className="certification-item">
            <div className="certification-icon"><FaStar /></div>
            <span>Lifetime Guarantee</span>
          </div>
        </div>
        
        {/* Decorative Divider */}
        <div className="footer-divider">
          <div className="divider-line"></div>
          <div className="divider-diamond">◆</div>
          <div className="divider-line"></div>
        </div>
        
        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="copyright">© {currentYear} Silphony Auctions — All Rights Reserved</div>
          <div className="footer-disclaimer">
            All gemstones are ethically sourced and certified. Each piece comes with authenticity documentation.
          </div>
        </div>
        
        {/* Elegant Frame */}
        <div className="footer-frame">
          <div className="frame">
            <div className="line-top" />
            <div className="vector">⚜</div>
            <div className="explore-our-success">Explore our legacy of excellence</div>
            <div className="line-bottom" />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
