// src/pages/AdminDashboard.js
import React, { useContext, useEffect } from "react";
import { AuthContext } from "../context/authcontext";
import { useNavigate } from "react-router-dom";
import TicketHistoryPage from "./TicketHistoryPage";

const Card = ({ children, onClick }) => (
  <div
    onClick={onClick}
    className="bg-white shadow-lg rounded-xl p-6 mb-6 hover:shadow-xl transition-shadow cursor-pointer"
  >
    {children}
  </div>
);

export default function AdminDashboard() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user && user.role !== "admin") {
      alert("You are not authorized to access this page");
      navigate("/");
    }
  }, [authLoading, user, navigate]);

  if (authLoading || !user) return <p className="text-center mt-10">Loading dashboard...</p>;
  if (user.role !== "admin") return null;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Users Card (always first) */}
        <Card onClick={() => navigate("/admin/users")}>
          <h2 className="text-xl font-semibold mb-2">Users</h2>
          <p className="text-gray-600">Manage all registered users</p>
          <button
            onClick={() => navigate("/admin/users")}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go to Users
          </button>
        </Card>

        {/* Tickets Card */}
        <Card>
          <h2 className="text-xl font-semibold mb-4">Tickets</h2>
          <TicketHistoryPage showFullPage={false} />
        </Card>
      </div>
    </div>
  );
}
