import React from 'react';
import './LegalPages.css';
import LegalNav from './LegalNav';

const RefundPolicy = () => {
  return (
    <div className="legal-container">
      <LegalNav />
      <div className="legal-title">Refund Policy</div>

      <div className="legal-content">
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Refund Eligibility</div>
          </div>
          <div className="section-content">
            - Items must be returned within 7 days of delivery<br/>
            - Items must be in original condition with all tags and packaging<br/>
            - Custom or personalized items are not eligible for refund
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. Cancellation Fees</div>
          </div>
          <div className="section-content">
            - 5% cancellation fee for orders cancelled within 24 hours
            - 10% cancellation fee for orders cancelled after 24 hours
            - 15% cancellation fee for custom orders
            - No cancellation allowed after shipping
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Auction Terms</div>
          </div>
          <div className="section-content">
            - All bids are legally binding
            - Buyer's premium of 5-10% applies
            - Payment must be completed within 48 hours
            - No bid retractions allowed
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Payment Terms</div>
          </div>
          <div className="section-content">
            - Full payment required before shipping
            - Multiple payment methods accepted
            - Secure payment processing
            - Payment verification required
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">5. Shipping and Returns</div>
          </div>
          <div className="section-content">
            - Free shipping on orders above $500
            - Insurance included for all shipments
            - Return shipping costs borne by customer
            - 30-day return window for eligible items
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">6. Contact Information</div>
          </div>
          <div className="section-content">
            Email: refunds@[yourdomain].com
            Phone: +1 (555) 123-4567
            Hours: Monday-Friday, 9 AM - 6 PM EST
          </div>
        </div>
      </div>

      <div className="fade-gradient" />
    </div>
  );
};

export default RefundPolicy; 