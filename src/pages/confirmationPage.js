import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../style/confirmationPage.css';

const ConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Destructure the state and provide default values
  const {
    status = 'Unknown',
    message = 'No message provided.',
    transactionId,
    senderName,
    receiverName,
    usdAmount,
    cnyAmount,
    depositOffice,
    withdrawalOffice,
    timestamp,
  } = location.state || {};

  // Function to navigate back to the home/dashboard page
  const handleBackToHome = () => {
    navigate('/');
  };

  // Function to handle the printing of the ticket
  const handlePrintTicket = () => {
    window.print();
  };

  // Format timestamp to a more readable form
  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <div className="confirmation-page">
      <div className={`ticket ${status.toLowerCase()}`}>
        <h2>Transaction {status}</h2>
        <p className="message">{message}</p>

        {transactionId ? (
          <div className="ticket-details">
            <p><strong>Transaction ID:</strong> {transactionId}</p>
            {senderName && <p><strong>Sender:</strong> {senderName}</p>}
            {receiverName && <p><strong>Receiver:</strong> {receiverName}</p>}
            {usdAmount && <p><strong>Amount (USD):</strong> ${usdAmount}</p>}
            {cnyAmount && <p><strong>Amount (CNY):</strong> ¥{cnyAmount}</p>}
            {depositOffice && <p><strong>Deposit Office:</strong> {depositOffice}</p>}
            {withdrawalOffice && <p><strong>Withdrawal Office:</strong> {withdrawalOffice}</p>}
            {timestamp && <p><strong>Timestamp:</strong> {formatDate(timestamp)}</p>}
          </div>
        ) : (
          <p>Transaction details not available.</p>
        )}

<div className="button-group">
  <button className="back-btn" onClick={() => navigate(-1)}>
    Back
  </button>
  <button className="home-btn" onClick={handleBackToHome}>
    Return to Dashboard
  </button>
  <button className="print-btn" onClick={handlePrintTicket}>
    Print Ticket
  </button>
</div>

      </div>

      <p className="support-note">If you have any questions, please contact customer support.</p>
    </div>
  );
};

export default ConfirmationPage;
