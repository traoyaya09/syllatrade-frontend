import React, { useState } from 'react';
import { createTransaction } from '../services/api';
import { useNavigate } from 'react-router-dom';
import './TransactionForm.css';

const TransactionForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    serialNumber: '',
    senderName: '',
    receiverName: '',
    autoCode: '',
    senderContact: '',
    receiverContact: '',
    depositOffice: '',
    withdrawalOffice: '',
    sendDate: '',
    collectDate: '',
    bank: '',
    usdAmount: '',
    cnyAmount: ''
  });

  const [loading, setLoading] = useState(false); // For loading state
  const [error, setError] = useState(''); // For error handling

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
  
    if (!formData.serialNumber || !formData.senderName || !formData.receiverName || !formData.usdAmount || !formData.cnyAmount) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }
  
    try {
      const response = await createTransaction(formData);
      const transaction = response.data;
  
      // Save transaction to localStorage
      const history = JSON.parse(localStorage.getItem('ticketHistory')) || [];
      history.unshift(transaction); // add to beginning
      localStorage.setItem('ticketHistory', JSON.stringify(history));
  
      navigate('/ticket', { state: { transaction } });
    } catch (error) {
      console.error('Error creating transaction:', error);
      setError('An error occurred while creating the transaction. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  

   
  const handleVerifyWithdrawal = () => {
    navigate('/verify');
  };

 

  return (
    <div className="transaction-form">
      <h2>Deposit Money</h2>

      {/* Quick Access Buttons */}
      <div className="quick-access-buttons">
        
        <button onClick={() => navigate('/tickets')}>View Ticket History</button>

        <button onClick={handleVerifyWithdrawal} className="quick-btn">
          Verify Withdrawal
        </button>
      </div>

      {error && <p className="error-message">{error}</p>} {/* Display error message if any */}

      <form onSubmit={handleSubmit}>
        {/* Form Fields */}
        <div className="form-group">
          <label htmlFor="serialNumber">Serial Number</label>
          <input
            type="text"
            id="serialNumber"
            name="serialNumber"
            placeholder="Enter Serial Number"
            value={formData.serialNumber}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="senderName">Sender Name</label>
          <input
            type="text"
            id="senderName"
            name="senderName"
            placeholder="Enter Sender Name"
            value={formData.senderName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="receiverName">Receiver Name</label>
          <input
            type="text"
            id="receiverName"
            name="receiverName"
            placeholder="Enter Receiver Name"
            value={formData.receiverName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="autoCode">Auto Code (Optional)</label>
          <input
            type="text"
            id="autoCode"
            name="autoCode"
            placeholder="Enter Auto Code"
            value={formData.autoCode}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="senderContact">Sender Contact</label>
          <input
            type="text"
            id="senderContact"
            name="senderContact"
            placeholder="Enter Sender Contact"
            value={formData.senderContact}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="receiverContact">Receiver Contact</label>
          <input
            type="text"
            id="receiverContact"
            name="receiverContact"
            placeholder="Enter Receiver Contact"
            value={formData.receiverContact}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="depositOffice">Deposit Office</label>
          <input
            type="text"
            id="depositOffice"
            name="depositOffice"
            placeholder="Enter Deposit Office"
            value={formData.depositOffice}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="withdrawalOffice">Withdrawal Office</label>
          <input
            type="text"
            id="withdrawalOffice"
            name="withdrawalOffice"
            placeholder="Enter Withdrawal Office"
            value={formData.withdrawalOffice}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="sendDate">Send Date</label>
          <input
            type="date"
            id="sendDate"
            name="sendDate"
            value={formData.sendDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="collectDate">Collect Date</label>
          <input
            type="date"
            id="collectDate"
            name="collectDate"
            value={formData.collectDate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="bank">Bank</label>
          <input
            type="text"
            id="bank"
            name="bank"
            placeholder="Enter Bank"
            value={formData.bank}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="usdAmount">USD Amount</label>
          <input
            type="number"
            id="usdAmount"
            name="usdAmount"
            placeholder="Enter USD Amount"
            value={formData.usdAmount}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="cnyAmount">CNY Amount</label>
          <input
            type="number"
            id="cnyAmount"
            name="cnyAmount"
            placeholder="Enter CNY Amount"
            value={formData.cnyAmount}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? (
            <div className="spinner"></div> // Add a spinner for the loading state
          ) : (
            'Generate QR Code'
          )}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
