import React from 'react';
import './LegalPages.css';

const RefundCancellationFees = () => {
  return (
    <div className="legal-content">
      <div className="legal-title">Refund & Cancellation Fees</div>

      <div className="legal-content">
        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">1. Refund Policy</div>
          </div>
          <div className="section-content">
            Refunds are only available for damaged items or significant misdescription. Refund requests must be made within 7 days of receiving the item. Refunds are processed within 5-7 business days after approval.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">2. Cancellation Fees</div>
          </div>
          <div className="section-content">
            <strong>Auction Cancellation:</strong> 10% of the final bid amount or $500, whichever is higher.<br/><br/>
            <strong>Order Cancellation:</strong> 5% of the purchase amount or $250, whichever is higher.<br/><br/>
            <strong>Shipping Cancellation:</strong> $100 processing fee plus any shipping costs incurred.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">3. Processing Fees</div>
          </div>
          <div className="section-content">
            <strong>Administrative Fee:</strong> $50 for processing refund requests.<br/><br/>
            <strong>Inspection Fee:</strong> $75 for item inspection and authentication.<br/><br/>
            <strong>Restocking Fee:</strong> 3% of the item value for returned items.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">4. Exceptions</div>
          </div>
          <div className="section-content">
            Fees may be waived in cases of:<br/><br/>
            <strong>Quality Issues:</strong> When the item significantly differs from its description.<br/><br/>
            <strong>Shipping Damage:</strong> When the item is damaged during transit.<br/><br/>
            <strong>Authentication Issues:</strong> When the item's authenticity cannot be verified.
          </div>
        </div>

        <div className="legal-section">
          <div className="section-header">
            <div className="section-title">5. Contact Information</div>
          </div>
          <div className="section-content">
            For questions about refunds and cancellations, please contact our customer service team at support@luxuryauctions.com
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefundCancellationFees; 