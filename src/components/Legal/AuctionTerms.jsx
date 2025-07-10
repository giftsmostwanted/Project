import React from 'react';
import './LegalPages.css';
import LegalNav from './LegalNav';

const AuctionTerms = () => {
  return (
    <div className="legal-container">
      <LegalNav />
      <div className="legal-title">Auction Terms & Conditions</div>

      <div className="legal-content">
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Participation Eligibility</div>
          </div>
          <div className="section-content">
            - Must be 18+ years old<br/>
            - KYC required before bidding or winning<br/>
            - Acceptance of terms is mandatory
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. Bidding Process</div>
          </div>
          <div className="section-content">
            - All bids are legally binding<br/>
            - No bid retractions allowed<br/>
            - Minimum bid increments apply<br/>
            - Auto-bidding available with limits
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Payment Terms</div>
          </div>
          <div className="section-content">
            - Full payment within 48 hours of winning<br/>
            - Buyer's premium of 5-10% applies<br/>
            - Multiple payment methods accepted<br/>
            - Currency conversion rates apply
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Auction Rules</div>
          </div>
          <div className="section-content">
            - Reserve prices may apply<br/>
            - Auction may be extended for last-minute bids<br/>
            - Seller reserves right to withdraw items<br/>
            - Disputes resolved by auction house
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">5. Item Conditions</div>
          </div>
          <div className="section-content">
            - Items sold "as is" unless specified<br/>
            - Condition reports available on request<br/>
            - Authenticity guaranteed<br/>
            - No returns on auction purchases
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">6. Shipping & Insurance</div>
          </div>
          <div className="section-content">
            - Shipping arranged after payment<br/>
            - Insurance mandatory for all items<br/>
            - Buyer responsible for shipping costs<br/>
            - Special handling for high-value items
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">7. Privacy & Security</div>
          </div>
          <div className="section-content">
            - Bidder information kept confidential<br/>
            - Secure payment processing<br/>
            - Data protection compliant<br/>
            - Fraud prevention measures
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">8. Dispute Resolution</div>
          </div>
          <div className="section-content">
            - Governed by auction house rules<br/>
            - Arbitration for disputes<br/>
            - Legal jurisdiction specified<br/>
            - Time limits for claims
          </div>
        </div>
      </div>

      <div className="fade-gradient" />
    </div>
  );
};

export default AuctionTerms;
