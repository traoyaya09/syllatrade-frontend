import { useState, useContext } from "react";
import { loginUser } from "../services/authApi";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";
import { toast } from "react-toastify";
import "../style/login.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext); // use AuthContext

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      // Call login API
      const res = await loginUser(form);

      // Ensure the response has token and _id
      if (!res?.token || !res?._id) {
        throw new Error("Invalid login response format");
      }

      // Build user object
      const user = {
        _id: res._id,
        name: res.name,
        email: res.email,
        phoneNumber: res.phoneNumber,
        avatar: res.avatar,
        role: res.role,
      };

      // Save user and token via AuthContext
      login(user, res.token);

      toast.success("Login successful!");
      navigate("/"); // redirect to homepage
    } catch (err) {
      console.error("Login error:", err);
      setErrors({
        api:
          err.message ||
          err.response?.data?.message ||
          "Login failed, try again",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <h2>Welcome Back</h2>

      {errors.api && <p className="error-message">{errors.api}</p>}

      <form onSubmit={handleSubmit} className="login-form">
        <div>
          <label>Email or Phone</label>
          <input
            type="text"
            name="identifier"
            value={form.identifier}
            onChange={handleChange}
            placeholder="Enter email or phone"
            required
          />
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter password"
            required
          />
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      {/*<p className="signup-text">
        Don't have an account?{" "}
        <span onClick={() => navigate("/register")}>Sign up</span>
      </p>*/}
    </div>
  );
}
