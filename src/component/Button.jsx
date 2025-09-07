// TicketButton.jsx (or any page-specific name)
import React from "react";
import "./TicketButton.css"; // optional, local CSS for styling

const TicketButton = ({ children, onClick, type = "button", disabled, variant = "primary" }) => {
  const baseClass = "ticket-btn";
  const variantClass = variant === "primary" ? "ticket-btn-primary" : "ticket-btn-secondary";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClass} ${variantClass}`}
    >
      {children}
    </button>
  );
};

export default TicketButton;
