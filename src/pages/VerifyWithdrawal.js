import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import QrScanner from '../component/QrScanner';
import '../style/VerifyWithdrawal.css';
import { AuthContext } from '../context/authcontext';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

const VerifyWithdrawal = () => {
  const navigate = useNavigate();
  const { token } = useContext(AuthContext); // ✅ AuthContext token
  const [transactionId, setTransactionId] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  if (!token) {
    navigate('/login');
    return null;
  }

  const authHeaders = { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } };

  const handleScanSuccess = async (data) => {
    let parsedData;
    try {
      parsedData = typeof data === 'string' ? JSON.parse(data) : data;
    } catch (err) {
      console.error('Invalid QR data format', err);
      setVerificationResult({ status: 'Error', message: 'Invalid QR code data format' });
      return;
    }

    if (!parsedData?.transactionId) {
      setVerificationResult({ status: 'Error', message: 'Missing transaction ID in QR code' });
      return;
    }

    const tid = parsedData.transactionId;
    setTransactionId(tid);
    setIsLoading(true);
    setErrorMessage('');

    try {
      const { data: resData } = await axios.post(
        `${API_BASE_URL}/transactions/verify`,
        { transactionId: tid },
        authHeaders
      );
      setVerificationResult({ status: 'Verified', ...resData.transaction });
    } catch (error) {
      console.error('Error verifying transaction:', error);
      setVerificationResult({
        status: 'Error',
        message: error?.response?.data?.message || 'An error occurred during verification.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmWithdrawal = async () => {
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/transactions/confirm-withdrawal`,
        { transactionId },
        authHeaders
      );

      const updatedResult = { ...verificationResult, status: 'Withdrawn', message: data.message };
      setVerificationResult(updatedResult);
      setIsConfirmed(true);

      navigate('/confirmation', {
        state: {
          status: 'Withdrawn',
          message: data.message,
          transactionId,
          senderName: updatedResult.senderName,
          receiverName: updatedResult.receiverName,
          usdAmount: updatedResult.usdAmount,
          cnyAmount: updatedResult.cnyAmount,
          depositOffice: updatedResult.depositOffice,
          withdrawalOffice: updatedResult.withdrawalOffice,
          timestamp: updatedResult.timestamp || new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('Error confirming withdrawal:', error);
      setErrorMessage(error?.response?.data?.message || 'Error confirming the withdrawal');
    }
  };

  const handleRejectTransaction = async () => {
    try {
      const { data } = await axios.post(
        `${API_BASE_URL}/transactions/reject`,
        { transactionId },
        authHeaders
      );

      const updatedResult = { ...verificationResult, status: 'Rejected', message: data.message };
      setVerificationResult(updatedResult);

      navigate('/confirmation', {
        state: {
          status: 'Rejected',
          message: data.message,
          transactionId,
          senderName: updatedResult.senderName,
          receiverName: updatedResult.receiverName,
          usdAmount: updatedResult.usdAmount,
          cnyAmount: updatedResult.cnyAmount,
          depositOffice: updatedResult.depositOffice,
          withdrawalOffice: updatedResult.withdrawalOffice,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('Error rejecting transaction:', error);
      setErrorMessage(error?.response?.data?.message || 'Error rejecting the transaction');
    }
  };

  return (
    <div className="verify-withdrawal">
      <div className="header">
        <h2>Verify Withdrawal</h2>
        <p>Please scan the QR code to verify the transaction for withdrawal.</p>
      </div>

      <div className="scanner-container">
        <QrScanner onScanSuccess={handleScanSuccess} />
      </div>

      {isLoading && (
        <div className="loading">
          <p>Verifying transaction...</p>
        </div>
      )}

      {!isLoading && verificationResult && (
        <div className="verification-result">
          <h3>Transaction Details</h3>
          <div className="transaction-info">
            <p><strong>Transaction ID:</strong> {transactionId}</p>
            <p><strong>Status:</strong> {verificationResult.status}</p>
            <p><strong>Sender:</strong> {verificationResult.senderName || 'N/A'}</p>
            <p><strong>Receiver:</strong> {verificationResult.receiverName || 'N/A'}</p>
            <p><strong>Deposit Office:</strong> {verificationResult.depositOffice || 'N/A'}</p>
            <p><strong>Withdrawal Office:</strong> {verificationResult.withdrawalOffice || 'N/A'}</p>

            {verificationResult.status === 'Verified' && !isConfirmed && (
              <div>
                <p><strong>Amount (USD):</strong> {verificationResult.usdAmount}</p>
                <p><strong>Amount (CNY):</strong> {verificationResult.cnyAmount}</p>
                <button onClick={handleConfirmWithdrawal}>✅ Confirm Withdrawal</button>
                <button onClick={handleRejectTransaction}>❌ Reject Transaction</button>
              </div>
            )}

            {verificationResult.status === 'Verified' && isConfirmed && (
              <p>✅ Withdrawal Confirmed!</p>
            )}

            {verificationResult.status !== 'Verified' && (
              <p>{verificationResult.message}</p>
            )}
          </div>
        </div>
      )}

      {errorMessage && <p className="error">{errorMessage}</p>}
      <button className="back-btn" onClick={() => navigate(-1)}>
        Back
      </button>
    </div>
  );
};

export default VerifyWithdrawal;
