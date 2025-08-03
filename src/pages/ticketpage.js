import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import './ticketpage.css';

const TicketPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const transaction = state?.transaction;
  const [loading, setLoading] = useState(false);

  if (!transaction) {
    return (
      <div className="ticket-page">
        <h3>No transaction found</h3>
        <button onClick={() => navigate('/')}>Go Back</button>
      </div>
    );
  }

  const generateTicket = async () => {
    setLoading(true);

    try {
      const ticketElement = document.getElementById('ticket');
      if (!ticketElement) throw new Error('Ticket element not found.');

      // Ensure DOM is fully rendered
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(ticketElement, {
        scale: 3,
        useCORS: true,
        logging: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(imgData);
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth - 20, pdfHeight);
      pdf.save(`ticket-${transaction.transactionId}.pdf`);
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('Failed to generate the ticket. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="ticket-page">
      <h2>Transaction Ticket</h2>
      <div id="ticket" className="ticket-layout">
        <h3>Transaction Details</h3>
        <table>
          <tbody>
            <tr>
              <td><strong>Transaction ID</strong></td>
              <td>{transaction.transactionId}</td>
              <td><strong>Serial Number</strong></td>
              <td>{transaction.serialNumber}</td>
            </tr>
            <tr>
              <td><strong>Sender Name</strong></td>
              <td>{transaction.senderName}</td>
              <td><strong>Receiver Name</strong></td>
              <td>{transaction.receiverName}</td>
            </tr>
            <tr>
              <td><strong>Auto Code</strong></td>
              <td>{transaction.autoCode || 'N/A'}</td>
              <td><strong>Manual Code</strong></td>
              <td>{transaction.manualCode || 'N/A'}</td>
            </tr>
            <tr>
              <td><strong>Sender Contact</strong></td>
              <td>{transaction.senderContact || 'N/A'}</td>
              <td><strong>Receiver Contact</strong></td>
              <td>{transaction.receiverContact || 'N/A'}</td>
            </tr>
            <tr>
              <td><strong>Deposit Office</strong></td>
              <td>{transaction.depositOffice}</td>
              <td><strong>Withdrawal Office</strong></td>
              <td>{transaction.withdrawalOffice}</td>
            </tr>
            <tr>
              <td><strong>Send Date</strong></td>
              <td>{transaction.sendDate}</td>
              <td><strong>Collect Date</strong></td>
              <td>{transaction.collectDate}</td>
            </tr>
            <tr>
              <td><strong>Bank</strong></td>
              <td>{transaction.bank}</td>
              <td><strong>USD Amount</strong></td>
              <td>{transaction.usdAmount}</td>
            </tr>
            <tr>
              <td><strong>CNY Amount</strong></td>
              <td>{transaction.cnyAmount} CNY</td>
              <td><strong>Payable Amount</strong></td>
              <td>{transaction.cnyAmount} CNY</td>
            </tr>
          </tbody>
        </table>

        {transaction.qrCode && (
          <div className="qr-code">
            <h4>QR Code</h4>
            <img src={transaction.qrCode} alt="QR Code" style={{ width: '120px', marginTop: '10px' }} />
          </div>
        )}
      </div>

      <button onClick={generateTicket} className="download-button" disabled={loading}>
        {loading ? 'Generating PDF...' : 'Download Ticket as PDF'}
      </button>

      <button className="back-btn" onClick={() => navigate(-1)}>
        Back
      </button>
    </div>
  );
};

export default TicketPage;
