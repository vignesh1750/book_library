import React, { useState } from "react";
import "./Login.css"; 

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); 
  const [error, setError] = useState(""); 

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      
      await onLogin(email, password, role);
      
      setError("");
    } catch (err) {
      
      setError(err.message || "Login failed. Please try again.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <img src="/images/login.jpeg" alt="Library" className="library-image" />
        <h2>{role === "admin" ? "Admin Login" : "User Login"}</h2>
        {error && <div className="error-message">{error}</div>}{" "}
        {/* Display error messages */}
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {role === "user" && (
            <div className="signup-link">
              <span>Not registered? </span>
              <a href="/signup">Sign up here</a>
            </div>
          )}
          <button type="submit" className="login-button">
            {role === "admin" ? "Admin Login" : "Login"}
          </button>
          {role === "user" && (
            <button
              type="button"
              onClick={() => setRole("admin")}
              className="admin-button"
            >
              Admin Login
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
