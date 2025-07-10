import React from 'react';
import './LegalPages.css';
import LegalNav from './LegalNav';

const TermsAndConditions = () => {
  return (
    <div className="legal-container">
      <LegalNav />
      <div className="legal-title">Terms & Conditions</div>

      <div className="legal-content">
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Acceptance of Terms</div>
          </div>
          <div className="section-content">
            By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. Use License</div>
          </div>
          <div className="section-content">
            Permission is granted to temporarily download one copy of the materials (information or software) on our website for personal, non-commercial transitory viewing only.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Disclaimer</div>
          </div>
          <div className="section-content">
            The materials on our website are provided on an 'as is' basis. We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Limitations</div>
          </div>
          <div className="section-content">
            In no event shall we or our suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on our website.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">5. Accuracy of Materials</div>
          </div>
          <div className="section-content">
            The materials appearing on our website could include technical, typographical, or photographic errors. We do not warrant that any of the materials on our website are accurate, complete or current.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">6. Links</div>
          </div>
          <div className="section-content">
            We have not reviewed all of the sites linked to our website and are not responsible for the contents of any such linked site. The inclusion of any link does not imply endorsement by us of the site.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">7. Modifications</div>
          </div>
          <div className="section-content">
            We may revise these terms of service for our website at any time without notice. By using this website you are agreeing to be bound by the then current version of these terms of service.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">8. Governing Law</div>
          </div>
          <div className="section-content">
            These terms and conditions are governed by and construed in accordance with the laws of India and you irrevocably submit to the exclusive jurisdiction of the courts in that location.
          </div>
        </div>
      </div>

      <div className="fade-gradient" />
    </div>
  );
};

export default TermsAndConditions; 