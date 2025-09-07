// src/component/AuthRedirectRoute.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

/**
 * Redirects logged-in users away from auth pages.
 * If not logged in, renders the children (Login/Register)
 */
const AuthRedirectRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  if (user) {
    // Redirect based on role
    if (user.role === "admin") return <Navigate to="/transaction-form" replace />;
    return <Navigate to="/transaction-form" replace />;
  }

  return children;
};

export default AuthRedirectRoute;
