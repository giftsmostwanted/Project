import React from 'react';
import './LegalPages.css';
import LegalNav from './LegalNav';

const PrivacyPolicy = () => {
  return (
    <div className="legal-container">
      <LegalNav />
      <div className="legal-title">Privacy Policy</div>

      <div className="legal-content">
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Information We Collect</div>
          </div>
          <div className="section-content">
            - Full Name, Email, Phone, Address<br/>
            - Government ID for KYC<br/>
            - Payment Information (secured via gateway)<br/>
            - Device, browser, and usage data
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. How We Use Your Data</div>
          </div>
          <div className="section-content">- To verify identity (KYC)         - Process auctions, payments & deliveries         - Send updates & promotions (optional)         - Legal compliance (e.g., IT Act 2000)</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Data Sharing & Third Parties</div>
          </div>
          <div className="section-content">- Shared only with trusted partners (e.g., payment gateways, courier services)         - Never sold or rented         - Disclosed to authorities only when legally required</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Cookies & Tracking</div>
          </div>
          <div className="section-content">- Used for session tracking, cart activity, analytics         - Users may disable cookies via browser settings</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">5. Data Retention</div>
          </div>
          <div className="section-content">- Stored while your account is active         - Financial/KYC data kept for at least 5 years (as per Indian laws)</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">6. User Rights</div>
          </div>
          <div className="section-content">- Access, update, or delete data via your account         - Request data deletion (subject to legal obligations)         - Opt out of marketing emails anytime</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">7. Data Security</div>
          </div>
          <div className="section-content">- SSL encryption         - Secure servers, firewalls         - 2FA (Two-Factor Authentication) recommended for users</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">8. International Users</div>
          </div>
          <div className="section-content">- Your data may be stored/processed in India or other countries with adequate data protection safeguards</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">9. Children's Privacy</div>
          </div>
          <div className="section-content">- Services not intended for individuals under 18 years old</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">10. Policy Updates</div>
          </div>
          <div className="section-content">- We may revise this policy periodically         - Changes posted on this page with updated "Effective Date"</div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">11. Contact Information</div>
          </div>
          <div className="section-content">Email: privacy@[yourdomain].com         Subject: Privacy Policy Inquiry</div>
        </div>
      </div>

      <div className="fade-gradient" />
    </div>
  );
};

export default PrivacyPolicy; 