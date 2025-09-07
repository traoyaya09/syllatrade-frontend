// src/component/TransactionDetails.js
import React, { useContext } from "react";
import { AuthContext } from "../context/authcontext";

const TransactionDetails = ({ transaction }) => {
  const { token } = useContext(AuthContext); // available if we need to call APIs here

  if (!transaction) return null;

  return (
    <div className="p-6 border rounded shadow-sm bg-white max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4">Transaction Details</h2>

      <div className="mb-2">
        <span className="font-semibold">Transaction ID:</span>{" "}
        <span>{transaction._id}</span>
      </div>

      <div className="mb-2">
        <span className="font-semibold">Sender:</span>{" "}
        <span>{transaction.user?.name || transaction.senderName || "Unknown"}</span>
      </div>

      <div className="mb-2">
        <span className="font-semibold">Receiver:</span>{" "}
        <span>{transaction.receiver?.name || transaction.receiverName || "Unknown"}</span>
      </div>

      <div className="mb-2">
        <span className="font-semibold">Amount (USD):</span>{" "}
        <span>${transaction.amountUSD ?? 0}</span>
      </div>

      <div className="mb-2">
        <span className="font-semibold">Amount (CNY):</span>{" "}
        <span>{transaction.amountCNY ?? 0}</span>
      </div>

      <div className="mb-2">
        <span className="font-semibold">Date:</span>{" "}
        <span>
          {transaction.timestamp?.split("T")[0] ||
            transaction.sendDate?.split("T")[0] ||
            transaction.createdAt?.split("T")[0] ||
            "-"}
        </span>
      </div>

      <div className="mb-2">
        <span className="font-semibold">Status:</span>{" "}
        <span>{transaction.status ?? "PENDING"}</span>
      </div>

      {transaction.notes && (
        <div className="mb-2">
          <span className="font-semibold">Notes:</span>{" "}
          <span>{transaction.notes}</span>
        </div>
      )}
    </div>
  );
};

export default TransactionDetails;
