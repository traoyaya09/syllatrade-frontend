// src/component/ProtectedRoute.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

/**
 * @param {ReactNode} children - Component to render if authenticated
 * @param {string} role - Optional role restriction ('admin', 'user', etc.)
 */
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p className="text-center mt-10">Loading...</p>; // Show while checking auth

  // Redirect if not logged in
  if (!user) return <Navigate to="/login" replace />;

  // Redirect if role does not match
  if (role && user.role !== role) return <Navigate to="/" replace />;

  return children;
};

export default ProtectedRoute;
