import React from 'react';
import { useLocation } from 'react-router-dom';
import './LegalPages.css';
import LegalNav from './LegalNav';
import TermsAndConditions from './TermsAndConditions';
import PrivacyPolicy from './PrivacyPolicy';
import RefundPolicy from './RefundPolicy';
import AuctionTerms from './AuctionTerms';
import ShippingPolicy from './ShippingPolicy';

const LegalDocument = () => {
  const location = useLocation();
  const path = location.pathname;

  switch (path) {
    case '/legal/terms':
      return <TermsAndConditions />;
    case '/legal/privacy':
      return <PrivacyPolicy />;
    case '/legal/refund':
      return <RefundPolicy />;
    case '/legal/auction-terms':
      return <AuctionTerms />;
    case '/legal/shipping-return':
      return <ShippingPolicy />;
    default:
      return <TermsAndConditions />;
  }
};

export default LegalDocument; 