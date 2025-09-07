import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import '../style/ticketpage.css';
import { getTransactionById as fetchTransactionById } from '../services/api';
import { AuthContext } from '../context/authcontext';

const TicketPage = () => {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext); // ✅ AuthContext token
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchTransaction = async () => {
      try {
        const data = await fetchTransactionById(transactionId, token); // Pass token
        if (data) {
          if (!data.qrCode) {
            const qrData = `Transaction ID: ${data.transactionId}\nSender: ${data.senderName}\nReceiver: ${data.receiverName}\nAmount: ${data.usdAmount} USD`;
            data.qrCode = await QRCode.toDataURL(qrData);
          }
          setTransaction(data);
        } else {
          setTransaction(null);
        }
      } catch (error) {
        console.error('Failed to fetch transaction:', error);
        setTransaction(null);
      } finally {
        setLoading(false);
      }
    };

    if (transactionId) fetchTransaction();
    else setLoading(false);
  }, [transactionId, token, navigate]);

  const generateTicket = async () => {
    if (!transaction) return;
    setPdfLoading(true);

    try {
      const ticketElement = document.getElementById('ticket');
      if (!ticketElement) throw new Error('Ticket element not found.');
      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas = await html2canvas(ticketElement, { scale: 3, useCORS: true });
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
    } finally {
      setPdfLoading(false);
    }
  };

  if (loading) return <p>Loading transaction...</p>;

  if (!transaction) {
    return (
      <div className="ticket-page">
        <h3>Transaction not found</h3>
        <button onClick={() => navigate(-1)}>Back</button>
        <button onClick={() => navigate('/tickets')}>History</button>
      </div>
    );
  }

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
              <td>{transaction.depositOffice || 'N/A'}</td>
              <td><strong>Withdrawal Office</strong></td>
              <td>{transaction.withdrawalOffice || 'N/A'}</td>
            </tr>
            <tr>
              <td><strong>Send Date</strong></td>
              <td>{transaction.sendDate || 'N/A'}</td>
              <td><strong>Collect Date</strong></td>
              <td>{transaction.collectDate || 'N/A'}</td>
            </tr>
            <tr>
              <td><strong>Bank</strong></td>
              <td>{transaction.bank || 'N/A'}</td>
              <td><strong>USD Amount</strong></td>
              <td>{transaction.usdAmount}</td>
            </tr>
            <tr>
              <td><strong>CNY Amount</strong></td>
              <td>{transaction.cnyAmount}</td>
            </tr>
          </tbody>
        </table>

        {transaction.qrCode && (
          <div className="qr-code">
            <h4>QR Code</h4>
            <img
              src={transaction.qrCode}
              alt="QR Code"
              style={{ width: '120px', marginTop: '10px' }}
            />
          </div>
        )}
      </div>

      <div className="ticket-actions">
        <button onClick={generateTicket} disabled={pdfLoading}>
          {pdfLoading ? 'Generating PDF...' : 'Download Ticket as PDF'}
        </button>
        <button onClick={() => navigate('/tickets')}>History</button>
        <button onClick={() => navigate(-1)}>Back</button>
      </div>
    </div>
  );
};

export default TicketPage;
