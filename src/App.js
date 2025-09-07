import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./component/Layout";
import ProtectedRoute from "./component/ProtectedRoute";
import AuthRedirectRoute from "./component/AuthRedirectRoute";

// Auth Pages
import Login from "./pages/login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Auth from "./pages/Auth";

// User Pages
import Profile from "./pages/profile";
import TicketHistoryPage from "./pages/TicketHistoryPage";
import TransactionForm from "./component/TransactionForm";
import TicketPage from "./pages/ticketpage";
import VerifyWithdrawal from "./pages/VerifyWithdrawal";
import QrScanner from "./component/QrScanner";
import ConfirmationPage from "./pages/confirmationPage";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import TransactionList from "./component/TransactionList";
import TransactionDetails from "./component/TransactionDetails";
import UserManagementPage from "./component/UserManagementPage";
import EditUserPage from "./pages/EditUserPage";

import "./style/App.css";

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Landing page redirects to login */}
          <Route
            path="/"
            element={
              <AuthRedirectRoute>
                <Login />
              </AuthRedirectRoute>
            }
          />

          {/* Auth Routes */}
          <Route
            path="/login"
            element={
              <AuthRedirectRoute>
                <Login />
              </AuthRedirectRoute>
            }
          />
          <Route
            path="/register"
            element={
              <AuthRedirectRoute>
                <Register />
              </AuthRedirectRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <AuthRedirectRoute>
                <ForgotPassword />
              </AuthRedirectRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <AuthRedirectRoute>
                <ResetPassword />
              </AuthRedirectRoute>
            }
          />
          <Route path="/auth" element={<Auth />} />

          {/* User Protected Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tickets"
            element={
              <ProtectedRoute>
                <TicketHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ticket/:transactionId"
            element={
              <ProtectedRoute>
                <TicketPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/verify"
            element={
              <ProtectedRoute>
                <VerifyWithdrawal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scanner"
            element={
              <ProtectedRoute>
                <QrScanner />
              </ProtectedRoute>
            }
          />
          <Route
            path="/confirmation"
            element={
              <ProtectedRoute>
                <ConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/transaction-form"
            element={
              <ProtectedRoute>
                <TransactionForm />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <ProtectedRoute role="admin">
                <TransactionList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/transactions/:id"
            element={
              <ProtectedRoute role="admin">
                <TransactionDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role="admin">
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/create"
            element={
              <ProtectedRoute role="admin">
                <EditUserPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users/:id/edit"
            element={
              <ProtectedRoute role="admin">
                <EditUserPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<h1>404 - Page Not Found</h1>} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
