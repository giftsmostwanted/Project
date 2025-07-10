import React from 'react';
import './LegalPages.css';
import LegalNav from './LegalNav';

const ShippingPolicy = () => {
  return (
    <div className="legal-container">
      <LegalNav />
      <div className="legal-title">Shipping Policy</div>

      <div className="legal-content">
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Shipping Locations</div>
          </div>
          <div className="section-content">
            - We ship domestically and internationally via verified logistics partners.<br/>
            - Unserviceable locations will be notified at checkout or via email.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. Shipping Time</div>
          </div>
          <div className="section-content">
            - Domestic: 5–7 business days<br/>
            - International: 7–14 business days<br/>
            - Tracking details sent via email/SMS after dispatch.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Shipping Charges</div>
          </div>
          <div className="section-content">
            Charges calculated based on:<br/>
            - Destination (domestic/international)<br/>
            - Item weight & insurance<br/>
            - Shipping vendor (Bluedart, DTDC, FedEx, DHL)<br/><br/>
            Note: Handling fee ₹150–₹500 / $5–$20 for secure packaging & documentation.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Secure Packaging & Insurance</div>
          </div>
          <div className="section-content">
            - Tamper-proof sealed packaging<br/>
            - Insured up to declared value<br/>
            - High-value items require double signature upon delivery
          </div>
        </div>

      
<div className="legal-title">Return & Replacement Policy</div>
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Return Eligibility</div>
          </div>
          <div className="section-content">
            Returns accepted if:<br/>
            - Item is damaged or defective<br/>
            - Product doesn't match description<br/><br/>
            Must be reported within 3 days of delivery
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. Non-Returnable Items</div>
          </div>
          <div className="section-content">
            - Custom-made, engraved, or resized jewelry<br/>
            - Final Sale or Private Auction items<br/>
            - Items damaged after delivery due to mishandling
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Return Process</div>
          </div>
          <div className="section-content">
            - Email returns@[yourdomain].com with Order ID, issue details & photos<br/>
            - Reverse pickup arranged after approval (if applicable)<br/>
            - Item must be returned in original packaging & condition
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Refunds</div>
          </div>
          <div className="section-content">
            - Processed to original payment method within 7 working days post-inspection<br/>
            - Shipping & handling charges are non-refundable<br/>
            - Replacements (if available) shipped at no extra cost
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">5. Disputes</div>
          </div>
          <div className="section-content">
            - Governed by Auction Terms, Consumer Protection Act (India), or relevant international law
          </div>
        </div>
      </div>

      <div className="fade-gradient" />
    </div>
  );
};

export default ShippingPolicy; 