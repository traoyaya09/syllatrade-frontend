import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  verifyTransaction,
  confirmWithdrawal,
  rejectTransaction,
} from '../../services/api';

// ==================== Async Thunks ====================

// Fetch all transactions
export const fetchTransactions = createAsyncThunk(
  'transactions/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await getTransactions();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to fetch transactions'
      );
    }
  }
);

// Add a new transaction
export const addTransaction = createAsyncThunk(
  'transactions/add',
  async (data, { rejectWithValue }) => {
    try {
      return await createTransaction(data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to create transaction'
      );
    }
  }
);

// Fetch transaction by ID
export const fetchTransactionById = createAsyncThunk(
  'transactions/fetchById',
  async (transactionId, { rejectWithValue }) => {
    try {
      return await getTransactionById(transactionId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to fetch transaction by ID'
      );
    }
  }
);

// Verify transaction
export const verifyTransactionById = createAsyncThunk(
  'transactions/verify',
  async (transactionId, { rejectWithValue }) => {
    try {
      return await verifyTransaction(transactionId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to verify transaction'
      );
    }
  }
);

// Confirm withdrawal
export const confirmTransactionById = createAsyncThunk(
  'transactions/confirm',
  async (transactionId, { rejectWithValue }) => {
    try {
      return await confirmWithdrawal(transactionId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to confirm transaction'
      );
    }
  }
);

// Reject transaction
export const rejectTransactionById = createAsyncThunk(
  'transactions/reject',
  async (transactionId, { rejectWithValue }) => {
    try {
      return await rejectTransaction(transactionId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message || 'Failed to reject transaction'
      );
    }
  }
);

// ==================== LocalStorage Helpers ====================

const loadTransactions = () => {
  try {
    const stored = localStorage.getItem('transactions');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const saveTransactions = (transactions) => {
  try {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  } catch {}
};

// ==================== Slice ====================

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    transactions: loadTransactions(),
    loading: false,
    error: null,
    actionLoading: false,
    actionError: null,
    actionSuccess: false,
  },
  reducers: {
    resetActionState: (state) => {
      state.actionLoading = false;
      state.actionError = null;
      state.actionSuccess = false;
    },
    setTransactions: (state, action) => {
      const transactions = {};
      action.payload.forEach((tx) => {
        transactions[tx.transactionId] = tx;
      });
      state.transactions = transactions;
      saveTransactions(transactions);
    },
  },
  extraReducers: (builder) => {
    const setLoading = (state) => {
      state.loading = true;
      state.error = null;
    };
    const setRejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };
    const setActionLoading = (state) => {
      state.actionLoading = true;
      state.actionError = null;
      state.actionSuccess = false;
    };
    const setActionRejected = (state, action) => {
      state.actionLoading = false;
      state.actionError = action.payload;
      state.actionSuccess = false;
    };

    // Fetch Transactions
    builder
      .addCase(fetchTransactions.pending, setLoading)
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.loading = false;
        const transactions = {};
        action.payload.forEach((tx) => {
          transactions[tx.transactionId] = tx;
        });
        state.transactions = transactions;
        saveTransactions(transactions);
      })
      .addCase(fetchTransactions.rejected, setRejected);

    // Add Transaction
    builder
      .addCase(addTransaction.pending, setActionLoading)
      .addCase(addTransaction.fulfilled, (state, action) => {
        state.actionLoading = false;
        const tx = action.payload;
        if (tx?.transactionId) {
          state.transactions[tx.transactionId] = tx;
          saveTransactions(state.transactions);
          state.actionSuccess = true;
        } else {
          state.actionError = 'Invalid transaction response';
        }
      })
      .addCase(addTransaction.rejected, setActionRejected);

    // Fetch Transaction By ID
    builder
      .addCase(fetchTransactionById.pending, setActionLoading)
      .addCase(fetchTransactionById.fulfilled, (state, action) => {
        state.actionLoading = false;
        const tx = action.payload;
        if (tx?.transactionId) {
          state.transactions[tx.transactionId] = tx;
          saveTransactions(state.transactions);
          state.actionSuccess = true;
        } else {
          state.actionError = 'Transaction not found';
        }
      })
      .addCase(fetchTransactionById.rejected, setActionRejected);

    // Verify / Confirm / Reject
    [verifyTransactionById, confirmTransactionById, rejectTransactionById].forEach((thunk) => {
      builder
        .addCase(thunk.pending, setActionLoading)
        .addCase(thunk.fulfilled, (state, action) => {
          state.actionLoading = false;
          const tx = action.payload;
          if (tx?.transactionId) {
            state.transactions[tx.transactionId] = tx;
            saveTransactions(state.transactions);
            state.actionSuccess = true;
          } else {
            state.actionError = 'Invalid transaction response';
          }
        })
        .addCase(thunk.rejected, setActionRejected);
    });
  },
});

// ==================== Exports ====================

export const { resetActionState, setTransactions } = transactionSlice.actions;

// Selectors
export const selectTransactions = (state) => Object.values(state.transactions.transactions);
export const selectTransactionsLoading = (state) => state.transactions.loading;
export const selectTransactionsError = (state) => state.transactions.error;
export const selectTransactionActionLoading = (state) => state.transactions.actionLoading;
export const selectTransactionActionError = (state) => state.transactions.actionError;
export const selectTransactionActionSuccess = (state) => state.transactions.actionSuccess;
export const selectTransactionById = (state, transactionId) =>
  state.transactions.transactions[transactionId];

export default transactionSlice.reducer;
