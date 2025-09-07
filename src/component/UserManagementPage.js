// src/pages/UserManagementPage.js
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";
import { getUsers as apiGetUsers, disableUser as apiDisableUser } from "../services/api";
import { toast } from "react-hot-toast";

const Card = ({ children }) => (
  <div className="bg-white shadow-lg rounded-xl p-6 mb-6">{children}</div>
);

export default function UserManagementPage() {
  const { token } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchUser, setSearchUser] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  const navigate = useNavigate();

  // Fetch users with server-side pagination
  const fetchUsers = async (page = 1, search = "") => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await apiGetUsers(token, { page, limit: itemsPerPage, search });
      setUsers(res.users || []);
      setCurrentPage(res.page || 1);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage, searchUser);
  }, [token, currentPage, searchUser]);

  // Handle user actions (disable/delete)
  const handleUserAction = async (id, action) => {
    if (!token) return;
    try {
      if (action === "disable") {
        await apiDisableUser(id, token);
        toast.success("User disabled!");
      } else if (action === "delete") {
        await apiDisableUser(id, token);
        toast.success("User deleted!");
      }
      fetchUsers(currentPage, searchUser);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "User action failed");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading users...</p>;

  return (
    <Card>
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-2">
        <input
          type="text"
          placeholder="Search users..."
          value={searchUser}
          onChange={(e) => setSearchUser(e.target.value)}
          className="border p-2 rounded w-full md:w-1/3"
        />
        <button
          onClick={() => navigate("/admin/users/create")}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Create New User
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border rounded-lg overflow-hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3 text-left border">Name</th>
              <th className="p-3 text-left border">Email</th>
              <th className="p-3 text-left border">Status</th>
              <th className="p-3 text-left border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, idx) => (
              <tr
                key={u._id}
                className={`${idx % 2 === 0 ? "bg-white" : "bg-gray-50"} hover:bg-gray-100`}
              >
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.isActive ? "Active" : "Disabled"}</td>
                <td className="p-2 flex gap-2 flex-wrap">
                  <button
                    onClick={() => navigate(`/admin/users/${u._id}/edit`)}
                    className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleUserAction(u._id, "disable")}
                    className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 text-sm"
                  >
                    Disable
                  </button>
                  <button
                    onClick={() => handleUserAction(u._id, "delete")}
                    className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-4 gap-2 flex-wrap items-center">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 border rounded text-sm ${
                currentPage === page ? "bg-blue-600 text-white" : "bg-white border-gray-300 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}
