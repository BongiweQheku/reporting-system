// src/components/Login.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Call your Node.js backend login API
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email: email.trim(),
        password: password,
      });

      const user = res.data.user;
      const token = res.data.token;

      // Save user info and token in localStorage
      localStorage.setItem(
        "user",
        JSON.stringify({ ...user, token })
      );

      // Redirect based on role
      if (user.user_type === "student") navigate("/student");
      else if (user.user_type === "lecturer") navigate("/lecturer");
      else if (user.user_type === "principal_lecturer") navigate("/prl");
      else if (user.user_type === "program_leader") navigate("/pl");
      else navigate("/");

    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.error || "Login failed. Check credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Login</h2>
      <form
        onSubmit={handleLogin}
        className="col-md-6 offset-md-3 border p-4 rounded shadow"
      >
        <div className="mb-3">
          <label className="form-label">Email:</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Password:</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
        <div className="text-center mt-3">
          <small>Use the sample users from your database, e.g., password123</small>
        </div>
      </form>
    </div>
  );
};

export default Login;
