// src/component/AuthRedirectRoute.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

// Only used for login/register pages
const AuthRedirectRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  // ✅ If logged in → always send to transaction form
  if (user) {
    return <Navigate to="/transaction-form" replace />;
  }

  // 🚫 Not logged in → show login/register
  return children;
};

export default AuthRedirectRoute;
