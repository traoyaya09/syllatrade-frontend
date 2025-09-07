import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";
import "../style/Navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // call the context logout
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <h1>SYLLA TRADE</h1>
      </div>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
            <Link to="/transaction-form" className="nav-link">
              transaction
            </Link>
            <Link to="/tickets" className="nav-link">
              Ticket History
            </Link>
            {user.role === "admin" && (
              <Link to="/admin" className="nav-link">
                Admin Dashboard
              </Link>
            )}
            <button className="nav-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-btn">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
