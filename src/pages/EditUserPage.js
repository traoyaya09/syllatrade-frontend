// src/pages/EditUserPage.js
import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";
import { getUsers, updateUserById, registerUser } from "../services/api";
import { toast } from "react-hot-toast";

export default function EditUserPage() {
  const { token } = useContext(AuthContext);
  const { id } = useParams(); // undefined for create
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "user",
  });
  const [loading, setLoading] = useState(Boolean(id));

  // Fetch user if editing
  useEffect(() => {
    if (!token || !id) return;

    const fetchUser = async () => {
      try {
        const res = await getUsers(token, { id }); // fetch single user
        setUser(res.user || res);
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch user");
        navigate("/admin/users");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token, id, navigate]);

  const handleSave = async () => {
    try {
      if (id) {
        await updateUserById(id, user, token);
        toast.success("User updated!");
      } else {
        await registerUser(user, token);
        toast.success("User created!");
      }
      navigate("/admin/users");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to save user");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading user...</p>;

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">{id ? "Edit User" : "Create New User"}</h1>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Name"
          className="border p-2 rounded w-full"
          value={user.name}
          onChange={(e) => setUser({ ...user, name: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded w-full"
          value={user.email}
          onChange={(e) => setUser({ ...user, email: e.target.value })}
        />
        <input
          type="text"
          placeholder="Phone Number"
          className="border p-2 rounded w-full"
          value={user.phoneNumber}
          onChange={(e) => setUser({ ...user, phoneNumber: e.target.value })}
        />
        {/* Password only for create */}
        {!id && (
          <input
            type="password"
            placeholder="Password"
            className="border p-2 rounded w-full"
            value={user.password}
            onChange={(e) => setUser({ ...user, password: e.target.value })}
          />
        )}
        <select
          className="border p-2 rounded w-full"
          value={user.role}
          onChange={(e) => setUser({ ...user, role: e.target.value })}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <div className="flex gap-2">
          <button
            onClick={() => navigate("/admin/users")}
            className="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {id ? "Save" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
