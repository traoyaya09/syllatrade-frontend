import React, { createContext, useState, useEffect, useContext } from "react";
import { AuthContext } from "./authcontext";
import {
  createTransaction,
  getTransactions,
  getAllTransactions,
  verifyTransaction,
  confirmWithdrawal,
  rejectTransaction,
} from "../services/api";

export const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const { user, token } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({}); // per-transaction

  // Fetch transactions on user/token change
  useEffect(() => {
    if (!user || !token) return;
    fetchTransactions();
  }, [user, token]);

  // Function to fetch transactions (can also be used for refresh)
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      let data;
      if (user.role === "admin") {
        data = await getAllTransactions(token);
      } else {
        data = await getTransactions(token);
      }
      const txList = Array.isArray(data) ? data : data?.transactions || [];
      setTransactions(txList);
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  // Create transaction
  const addTransaction = async (transactionData) => {
    setLoading(true);
    try {
      const response = await createTransaction(transactionData, token);
      setTransactions((prev) => [...prev, response]);
      return response;
    } catch (err) {
      console.error("Failed to create transaction:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update a transaction locally
  const updateTransactionLocal = (_id, updated) => {
    setTransactions((prev) => prev.map((t) => (t._id === _id ? updated : t)));
  };

  // Admin actions with loading and error handling
  const performAdminAction = async (_id, actionFn) => {
    if (!token || !_id) return;
    setActionLoading((prev) => ({ ...prev, [_id]: true }));
    try {
      const res = await actionFn(_id, token);
      if (res?.transaction) updateTransactionLocal(_id, res.transaction);
      // Refresh transactions after successful action
      //await fetchTransactions();
      return res?.transaction;
    } catch (err) {
      console.error("Transaction action failed:", err);
      throw err;
    } finally {
      setActionLoading((prev) => ({ ...prev, [_id]: false }));
    }
  };

  const verify = (_id) => performAdminAction(_id, verifyTransaction);
  const confirm = (_id) => performAdminAction(_id, confirmWithdrawal);
  const reject = (_id) => performAdminAction(_id, rejectTransaction);

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        setTransactions,
        addTransaction,
        verify,
        confirm,
        reject,
        loading,
        actionLoading,
        refreshTransactions: fetchTransactions, // <-- expose refresh
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};
