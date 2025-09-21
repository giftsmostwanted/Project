import React from 'react';
import { useLocation } from 'react-router-dom';
import './LegalPages.css';
import LegalNav from './LegalNav';
import TermsAndConditions from './TermsAndConditions';
import PrivacyPolicy from './PrivacyPolicy';
import RefundPolicy from './RefundPolicy';
import RefundCancellationFees from './RefundCancellationFees';
import AuctionTerms from './AuctionTerms';
import ShippingPolicy from './ShippingPolicy';

const LegalDocument = () => {
  const location = useLocation();
  const path = location.pathname;

  const renderContent = () => {
    switch (path) {
      case '/legal/terms':
        return <TermsAndConditions />;
      case '/legal/privacy':
        return <PrivacyPolicy />;
      case '/legal/shipping-return':
        return <ShippingPolicy />;
      case '/legal/refund':
        return <RefundPolicy />;
      case '/legal/refund-cancellation':
        return <RefundCancellationFees />;
      case '/legal/auction-terms':
        return <AuctionTerms />;
      default:
        return <TermsAndConditions />;
    }
  };

  return (
    <div className="legal-container">
      <LegalNav />
      {renderContent()}
    </div>
  );
};

export default LegalDocument; 