// TransactionForm.jsx
import React, { useState, useContext } from "react";
import { createTransaction } from "../services/api";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";
import "../style/TransactionForm.css";

const TransactionForm = () => {
  const navigate = useNavigate();
  const { token } = useContext(AuthContext); // ✅ get token from AuthContext

  const [formData, setFormData] = useState({
    serialNumber: "",
    senderName: "",
    receiverName: "",
    autoCode: "",
    senderContact: "",
    receiverContact: "",
    depositOffice: "",
    withdrawalOffice: "",
    sendDate: "",
    collectDate: "",
    bank: "",
    usdAmount: "",
    cnyAmount: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate required fields
    const requiredFields = ["serialNumber", "senderName", "receiverName", "usdAmount", "cnyAmount"];
    const missingFields = requiredFields.filter((field) => !formData[field]);
    if (missingFields.length > 0) {
      setError("Please fill in all required fields.");
      setLoading(false);
      return;
    }

    try {
      if (!token) throw new Error("You must be logged in to create a transaction.");

      // Pass token to API
      const createResponse = await createTransaction(formData, token);
      console.log("API response:", createResponse);

      if (!createResponse?.transactionId) throw new Error("Transaction creation failed");

      const transactionId = createResponse.transactionId;

      // Save to localStorage history
      const history = JSON.parse(localStorage.getItem("ticketHistory")) || [];
      history.unshift(createResponse);
      localStorage.setItem("ticketHistory", JSON.stringify(history));

      // Redirect to the ticket page
      navigate(`/ticket/${transactionId}`);
    } catch (err) {
      console.error("Transaction submission error:", err);
      setError(err.message || "An error occurred while processing the transaction.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWithdrawal = () => {
    navigate("/verify");
  };

  return (
    <div className="transaction-form">
      <h2>Deposit Money</h2>

      <div className="quick-access-buttons">
        <button onClick={() => navigate("/tickets")}>View Ticket History</button>
        <button onClick={handleVerifyWithdrawal} className="quick-btn">
          Verify Withdrawal
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <form onSubmit={handleSubmit}>
        {Object.entries(formData).map(([key, value]) => (
          <div className="form-group" key={key}>
            <label htmlFor={key}>{key.replace(/([A-Z])/g, " $1")}</label>
            <input
              type={key.includes("Amount") ? "number" : key.includes("Date") ? "date" : "text"}
              id={key}
              name={key}
              placeholder={`Enter ${key.replace(/([A-Z])/g, " $1")}`}
              value={value}
              onChange={handleChange}
              required={["serialNumber", "senderName", "receiverName", "usdAmount", "cnyAmount"].includes(key)}
            />
          </div>
        ))}

        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? <div className="spinner"></div> : "Generate QR Code"}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
