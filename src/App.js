import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import TransactionForm from './component/TransactionForm';
import TicketPage from './pages/ticketpage';
import VerifyWithdrawal from './pages/VerifyWithdrawal';
import QrScanner from './component/QrScanner';
import ConfirmationPage from './pages/confirmationPage';
import TicketHistoryPage from './pages/TicketHistoryPage';

import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<TransactionForm />} />
        <Route path="/ticket" element={<TicketPage />} />
        <Route path="/verify" element={<VerifyWithdrawal />} />
        <Route path="/scanner" element={<QrScanner />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/tickets" element={<TicketHistoryPage />} />
        {/* Add a 404 page route if desired */}
      </Routes>
    </Router>
  );
}

export default App;
