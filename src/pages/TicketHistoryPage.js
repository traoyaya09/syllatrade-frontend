import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";
import { TransactionContext } from "../context/transactionContext";
import "../style/TicketHistoryPage.css";

// Toast component
const Toast = ({ message, type }) => (
  <div className={`toast ${type}`}>{message}</div>
);

const ITEMS_PER_PAGE = 10;
const MAX_PAGE_BUTTONS = 5; // max visible page buttons

const TicketHistoryPage = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useContext(AuthContext);
  const { transactions, loading: txLoading, verify, confirm, reject, actionLoading } =
    useContext(TransactionContext);

  const [redirecting, setRedirecting] = useState(false);
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      setRedirecting(true);
      navigate("/login");
    }
  }, [authLoading, user, navigate]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (authLoading || txLoading || redirecting) {
    return (
      <div className="ticket-history-page">
        <h2>Ticket History</h2>
        <table className="ticket-history-table">
          <thead>
            <tr>
              {[
                "Transaction ID",
                "Sender",
                "Receiver",
                "Amount (USD)",
                "Amount (CNY)",
                "Date",
                "Status",
                "Actions",
                "View",
              ].map((th) => (
                <th key={th}>{th}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx}>
                {Array.from({ length: 9 }).map((__, jdx) => (
                  <td key={jdx} className="skeleton-cell">&nbsp;</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!user) return null;
  if (!transactions || transactions.length === 0) {
    return <p className="ticket-history-page">No valid tickets found.</p>;
  }

  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleViewTicket = (transactionId) =>
    transactionId && navigate(`/ticket/${transactionId}`);

  const statusColor = (status) => {
    switch (status) {
      case "Verified":
        return "blue";
      case "Confirmed":
        return "green";
      case "Rejected":
        return "red";
      default:
        return "gray";
    }
  };

  const handleAdminAction = async (action, ticket) => {
    const id = ticket._id || ticket.transactionId;
    if (!id) return;

    const previousStatus = ticket.status;
    const optimisticStatus =
      action === "verify" ? "Verified" : action === "confirm" ? "Confirmed" : "Rejected";
    ticket.status = optimisticStatus;

    try {
      switch (action) {
        case "verify":
          await verify(id);
          showToast("Transaction verified!", "success");
          break;
        case "confirm":
          await confirm(id);
          showToast("Withdrawal confirmed!", "success");
          break;
        case "reject":
          await reject(id);
          showToast("Transaction rejected!", "success");
          break;
      }
    } catch (err) {
      ticket.status = previousStatus;
      console.error(`${action} failed:`, err);
      showToast(`Failed to ${action} transaction`, "error");
    }
  };

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Smart pagination with ellipsis
  const getPaginationButtons = () => {
    const pages = [];
    const half = Math.floor(MAX_PAGE_BUTTONS / 2);
    let start = Math.max(currentPage - half, 1);
    let end = Math.min(start + MAX_PAGE_BUTTONS - 1, totalPages);

    if (end - start < MAX_PAGE_BUTTONS - 1) {
      start = Math.max(end - MAX_PAGE_BUTTONS + 1, 1);
    }

    if (start > 1) pages.push(1, "start-ellipsis");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages) pages.push("end-ellipsis", totalPages);

    return pages;
  };

  return (
    <div className="ticket-history-page">
      <h2>Ticket History</h2>
      {toast && <Toast message={toast.message} type={toast.type} />}

      <table className="ticket-history-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Sender</th>
            <th>Receiver</th>
            <th>Amount (USD)</th>
            <th>Amount (CNY)</th>
            <th>Date</th>
            <th>Status</th>
            {user.role === "admin" && <th>Actions</th>}
            <th>View</th>
          </tr>
        </thead>
        <tbody>
          {paginatedTransactions.map((ticket) => {
            const isDisabled = ticket.status && ticket.status !== "Pending";
            const loading = actionLoading[ticket._id];
            return (
              <tr key={ticket._id || ticket.transactionId}>
                <td>{ticket.transactionId}</td>
                <td>{ticket.senderName || "Unknown"}</td>
                <td>{ticket.receiverName || "Unknown"}</td>
                <td>{ticket.usdAmount ?? "N/A"}</td>
                <td>{ticket.cnyAmount ?? "N/A"}</td>
                <td>{ticket.sendDate || ticket.createdAt || "Unknown"}</td>
                <td style={{ color: statusColor(ticket.status) }}>{ticket.status || "Pending"}</td>

                {user.role === "admin" && (
                  <td className="admin-actions">
                    {/*<button onClick={() => handleAdminAction("verify", ticket)} disabled={isDisabled || loading}>
                      {loading ? "..." : "Verify"}
                    </button>*/}
                    
                    <button onClick={() => handleAdminAction("confirm", ticket)} disabled={isDisabled || loading}>
                      {loading ? "..." : "Confirm"}
                    </button>
                    <button onClick={() => handleAdminAction("reject", ticket)} disabled={isDisabled || loading}>
                      {loading ? "..." : "Reject"}
                    </button>
                  </td>
                )}

                <td>
                  <button onClick={() => handleViewTicket(ticket.transactionId)}>View</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Smart Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
            Prev
          </button>

          {getPaginationButtons().map((p, idx) =>
            p === "start-ellipsis" || p === "end-ellipsis" ? (
              <span key={idx} className="ellipsis">…</span>
            ) : (
              <button
                key={idx}
                className={currentPage === p ? "active-page" : ""}
                onClick={() => goToPage(p)}
              >
                {p}
              </button>
            )
          )}

          <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
            Next
          </button>
        </div>
      )}

      <button className="back-btn" onClick={() => navigate(-1)}>Back</button>
    </div>
  );
};

export default TicketHistoryPage;
