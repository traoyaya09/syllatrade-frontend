// src/component/ProtectedRoute.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  // ✅ If no user → send them to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Optional: if you want admin-only pages protected
  if (role && user.role !== role) {
    return <Navigate to="/transaction-form" replace />;
  }

  return children;
};

export default ProtectedRoute;
