import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", companyName: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      if (user.role === "student") navigate("/student/profile");
      else navigate("/recruiter/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page" style={{ maxWidth: 460 }}>
      <h2 className="section-title">Create your account</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="card">
        <div className="field">
          <label>I am a...</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="student">Student looking for internships</option>
            <option value="recruiter">Recruiter hiring interns</option>
          </select>
        </div>
        <div className="field">
          <label>Full name</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {form.role === "recruiter" && (
          <div className="field">
            <label>Company name</label>
            <input required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          </div>
        )}
        {form.role === "recruiter" && (
          <div className="alert" style={{ background: "var(--amber-100)", color: "#9a6b0c" }}>
            Recruiter accounts require admin verification before you can post internships.
          </div>
        )}
        <button className="btn btn-accent" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 16, fontSize: "0.9rem" }}>
        Already have an account? <Link to="/login" style={{ color: "var(--teal-600)", fontWeight: 600 }}>Log in</Link>
      </p>
    </div>
  );
}
