import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './TicketHistoryPage.css'; // Optional CSS for styling

const TicketHistoryPage = () => {
  const [tickets, setTickets] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('ticketHistory')) || [];
    setTickets(history);
  }, []);

  const handleViewTicket = (ticket) => {
    // Instead of using localStorage, pass the ticket directly via state
    navigate('/ticket', { state: { transaction: ticket } });
  };

  const clearHistory = () => {
    localStorage.removeItem('ticketHistory');
    setTickets([]);
  };

  return (
    <div className="ticket-history-page">
      <h2>Ticket History</h2>
      {tickets.length === 0 ? (
        <p>No tickets saved yet.</p>
      ) : (
        <table className="ticket-history-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Sender</th>
              <th>Receiver</th>
              <th>Amount (USD)</th>
              <th>Amount (CNY)</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket, index) => (
              <tr key={index}>
                <td>{ticket.transactionId}</td>
                <td>{ticket.senderName}</td>
                <td>{ticket.receiverName}</td>
                <td>{ticket.usdAmount}</td>
                <td>{ticket.cnyAmount}</td>
                <td>{ticket.sendDate || ticket.timestamp?.split('T')[0]}</td>
                <td>
                  <button onClick={() => handleViewTicket(ticket)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {tickets.length > 0 && (
        <button onClick={clearHistory} className="clear-history-btn">
          Clear History
        </button>
      )}
      <button className="back-btn" onClick={() => navigate(-1)}>
      Back
    </button>
    
    </div>
  );
};

export default TicketHistoryPage;
