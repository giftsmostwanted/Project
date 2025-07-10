import React from 'react';
import './RefundCancellationFees.css'; // Reusing the same styles


const RefundCancellationFees = () => {
  return (
    <div className="terms-container">
      <div className="terms-header">
        <h1>Refund & Cancellation Fees</h1>
        <p className="last-updated">Last Updated: March 15, 2024</p>
      </div>

      <div className="terms-content">
        <section className="terms-section">
          <h2>1. Refund Policy</h2>
          <div className="terms-table">
            <div className="table-row">
              <div className="table-cell">Eligibility</div>
              <div className="table-cell">Refunds are only available for damaged items or significant misdescription.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Timeframe</div>
              <div className="table-cell">Refund requests must be made within 7 days of receiving the item.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Processing Time</div>
              <div className="table-cell">Refunds are processed within 5-7 business days after approval.</div>
            </div>
          </div>
        </section>

        <section className="terms-section">
          <h2>2. Cancellation Fees</h2>
          <div className="terms-table">
            <div className="table-row">
              <div className="table-cell">Auction Cancellation</div>
              <div className="table-cell">10% of the final bid amount or $500, whichever is higher.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Order Cancellation</div>
              <div className="table-cell">5% of the purchase amount or $250, whichever is higher.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Shipping Cancellation</div>
              <div className="table-cell">$100 processing fee plus any shipping costs incurred.</div>
            </div>
          </div>
        </section>

        <section className="terms-section">
          <h2>3. Processing Fees</h2>
          <div className="terms-table">
            <div className="table-row">
              <div className="table-cell">Administrative Fee</div>
              <div className="table-cell">$50 for processing refund requests.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Inspection Fee</div>
              <div className="table-cell">$75 for item inspection and authentication.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Restocking Fee</div>
              <div className="table-cell">3% of the item value for returned items.</div>
            </div>
          </div>
        </section>

        <section className="terms-section">
          <h2>4. Exceptions</h2>
          <p>Fees may be waived in cases of:</p>
          <div className="terms-table">
            <div className="table-row">
              <div className="table-cell">Quality Issues</div>
              <div className="table-cell">When the item significantly differs from its description.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Shipping Damage</div>
              <div className="table-cell">When the item is damaged during transit.</div>
            </div>
            <div className="table-row">
              <div className="table-cell">Authentication Issues</div>
              <div className="table-cell">When the item's authenticity cannot be verified.</div>
            </div>
          </div>
        </section>

        <section className="terms-section">
          <h2>5. Contact Information</h2>
          <p>For questions about refunds and cancellations, please contact our customer service team at support@luxuryauctions.com</p>
        </section>
      </div>
    </div>
  );
};

export default RefundCancellationFees; 