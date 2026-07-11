import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === "student") navigate("/student/dashboard");
      else if (user.role === "recruiter") navigate("/recruiter/dashboard");
      else navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page" style={{ maxWidth: 420 }}>
      <h2 className="section-title">Log in</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="card">
        <div className="field">
          <label>Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn btn-accent" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 16, fontSize: "0.9rem" }}>
        Don't have an account? <Link to="/register" style={{ color: "var(--teal-600)", fontWeight: 600 }}>Register</Link>
      </p>
      <p className="muted" style={{ marginTop: 8, fontSize: "0.8rem" }}>
        Demo: student@skillsync-demo.com / Student@123 &middot; recruiter@skillsync-demo.com / Recruit@123 &middot; admin@skillsync-demo.com / Admin@123
      </p>
    </div>
  );
}
