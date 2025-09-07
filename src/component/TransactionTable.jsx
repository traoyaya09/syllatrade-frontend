import React from "react";

const TransactionTable = ({ transactions }) => {
  return (
    <table className="transaction-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>User</th>
          <th>Amount</th>
          <th>Status</th>
          <th>Date</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {transactions?.length > 0 ? (
          transactions.map((tx) => (
            <tr key={tx.id}>
              <td>{tx.id}</td>
              <td>{tx.user}</td>
              <td>{tx.amount}</td>
              <td>{tx.status}</td>
              <td>{new Date(tx.createdAt).toLocaleString()}</td>
              <td>
                {/* Verify / Confirm / Reject buttons go here */}
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6">No transactions found</td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

export default TransactionTable;
