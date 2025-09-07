import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TransactionForm from './component/TransactionForm';
import TicketPage from './pages/ticketpage';
import VerifyWithdrawal from './pages/VerifyWithdrawal';
import QrScanner from './component/QrScanner';
import ConfirmationPage from './pages/confirmationPage';
import TicketHistoryPage from './pages/TicketHistoryPage';
import UserManagementPage from './component/UserManagementPage';
import Layout from "./component/Layout";
// Auth Pages
import Login from './pages/login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Auth from './pages/Auth';

// User Pages
import Profile from './pages/profile';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import TransactionList from './component/TransactionList';
import TransactionDetails from './component/TransactionDetails';
import EditUserPage from './pages/EditUserPage';

import './style/App.css';

function App() {
  return (
    <Router>
      <Layout>
      <Routes>
        <Route path="/" element={<TransactionForm />} />
        <Route path="/ticket/:transactionId" element={<TicketPage />} />
        <Route path="/verify" element={<VerifyWithdrawal />} />
        <Route path="/scanner" element={<QrScanner />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/tickets" element={<TicketHistoryPage />} />

        {/* Auth */}
        <Route path="/auth" element={<Auth />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* User */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/tickets" element={<TicketHistoryPage />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/transactions" element={<TransactionList />} />
        <Route path="/admin/transactions/:id" element={<TransactionDetails />} />
        <Route path="/admin/users" element={<UserManagementPage />} />
        <Route path="/admin/users/create" element={<EditUserPage />} />
        <Route path="/admin/users/:id/edit" element={<EditUserPage />} />

        {/* 404 Fallback */}
        <Route path="*" element={<h1>404 - Page Not Found</h1>} />
      </Routes>
      </Layout>
    </Router>
  );
}

export default App;
