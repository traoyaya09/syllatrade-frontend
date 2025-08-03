import axios from 'axios';

// Load base URL from environment variables
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

// ✅ Create a transaction
export const createTransaction = async (transactionData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/transactions`, transactionData);
    return response;
  } catch (error) {
    console.error('API error creating transaction:', error);
    throw error;
  }
};

// ✅ Verify a transaction
export const verifyTransaction = async (transactionId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/transactions/verify`, { transactionId });
    return response;
  } catch (error) {
    console.error('API error verifying transaction:', error);
    throw error;
  }
};

// ✅ Confirm withdrawal
export const confirmWithdrawal = async (transactionId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/transactions/confirm-withdrawal`, { transactionId });
    return response;
  } catch (error) {
    console.error('API error confirming withdrawal:', error);
    throw error;
  }
};

// ✅ Reject a transaction
export const rejectTransaction = async (transactionId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/transactions/reject`, { transactionId });
    return response;
  } catch (error) {
    console.error('API error rejecting transaction:', error?.response?.data || error.message || error);
    throw error;
  }
};
