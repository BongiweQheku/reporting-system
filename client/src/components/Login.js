// src/components/Login.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import users from "./Database";
import "bootstrap/dist/css/bootstrap.min.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const user = users.find(
      (u) => u.email === email.trim() && u.password === password
    );

    if (!user) {
      alert("Invalid email or password!");
      return;
    }

    localStorage.setItem(
      "user",
      JSON.stringify({ user_id: user.user_id, name: user.name, email: user.email, role: user.role })
    );

    // Redirect based on role including LectureReport
    if (user.role === "student") navigate("/student");
    else if (user.role === "lecturer") navigate("/lecturer");
    else if (user.role === "prl") navigate("/prl");
    else if (user.role === "pl") navigate("/pl");
    else if (user.role === "lecturereport") navigate("/lecture-report");
    else navigate("/");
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

        <button type="submit" className="btn btn-primary w-100">
          Login
        </button>
        <div className="text-center mt-3">
          <small>Use mock credentials from Database.js,</small>
        </div>
      </form>
    </div>
  );
};

export default Login;
