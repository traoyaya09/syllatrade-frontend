// src/component/TransactionList.js
import React, { useContext } from "react";
import { AuthContext } from "../context/authcontext";

const TransactionList = ({ transactions, onSelect, onAction, actionLoading }) => {
  const { token } = useContext(AuthContext); // token available for future API calls

  if (!transactions || transactions.length === 0) {
    return <p className="text-center p-4">No transactions found.</p>;
  }

  return (
    <table className="w-full border">
      <thead>
        <tr className="bg-gray-200">
          <th className="p-2 border">Transaction ID</th>
          <th className="p-2 border">Sender</th>
          <th className="p-2 border">Receiver</th>
          <th className="p-2 border">Amount (USD)</th>
          <th className="p-2 border">Amount (CNY)</th>
          <th className="p-2 border">Date</th>
          <th className="p-2 border">Actions</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((tx) => {
          const isLoading = actionLoading[tx._id];

          return (
            <tr
              key={tx._id}
              className="border-b cursor-pointer hover:bg-gray-100"
              onClick={() => onSelect(tx)}
            >
              <td className="p-2 border">{tx._id}</td>
              <td className="p-2 border">{tx.user?.name || tx.senderName || "Unknown"}</td>
              <td className="p-2 border">{tx.receiver?.name || tx.receiverName || "Unknown"}</td>
              <td className="p-2 border">${tx.amountUSD ?? 0}</td>
              <td className="p-2 border">{tx.amountCNY ?? 0}</td>
              <td className="p-2 border">
                {tx.timestamp ? new Date(tx.timestamp).toLocaleDateString() : "-"}
              </td>
              <td className="p-2 border space-x-2">
                <button
                  disabled={isLoading}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction(tx._id, "verify", token);
                  }}
                  className={`px-3 py-1 rounded ${
                    isLoading
                      ? "bg-blue-300 cursor-not-allowed"
                      : "bg-blue-500 text-white hover:bg-blue-600"
                  }`}
                >
                  {isLoading ? "..." : "Verify"}
                </button>
                <button
                  disabled={isLoading}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction(tx._id, "confirm", token);
                  }}
                  className={`px-3 py-1 rounded ${
                    isLoading
                      ? "bg-green-300 cursor-not-allowed"
                      : "bg-green-500 text-white hover:bg-green-600"
                  }`}
                >
                  {isLoading ? "..." : "Confirm"}
                </button>
                <button
                  disabled={isLoading}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction(tx._id, "reject", token);
                  }}
                  className={`px-3 py-1 rounded ${
                    isLoading
                      ? "bg-red-300 cursor-not-allowed"
                      : "bg-red-500 text-white hover:bg-red-600"
                  }`}
                >
                  {isLoading ? "..." : "Reject"}
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default TransactionList;
