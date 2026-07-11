import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const roleHome = user?.role === "student" ? "/student/dashboard" : user?.role === "recruiter" ? "/recruiter/dashboard" : user?.role === "admin" ? "/admin/dashboard" : "/";

  return (
    <header style={{ background: "var(--ink-900)", color: "var(--text-on-dark)" }}>
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <Link to={user ? roleHome : "/"} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--teal-500)", display: "inline-block" }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.1rem" }}>SkillSync</span>
        </Link>

        <nav style={{ display: "flex", alignItems: "center", gap: 20, fontSize: "0.9rem" }}>
          {!user && (
            <>
              <Link to="/internships" style={{ color: "var(--text-on-dark-muted)" }}>Browse Internships</Link>
              <Link to="/login" style={{ color: "var(--text-on-dark-muted)" }}>Log in</Link>
              <Link to="/register" className="btn btn-accent">Get started</Link>
            </>
          )}
          {user?.role === "student" && (
            <>
              <Link to="/student/dashboard" style={{ color: "var(--text-on-dark-muted)" }}>Dashboard</Link>
              <Link to="/internships" style={{ color: "var(--text-on-dark-muted)" }}>Browse</Link>
              <Link to="/student/applications" style={{ color: "var(--text-on-dark-muted)" }}>Applications</Link>
              <Link to="/student/profile" style={{ color: "var(--text-on-dark-muted)" }}>Profile</Link>
              <button className="btn btn-ghost" style={{ color: "var(--text-on-dark)", borderColor: "#33415a" }} onClick={handleLogout}>Log out</button>
            </>
          )}
          {user?.role === "recruiter" && (
            <>
              <Link to="/recruiter/dashboard" style={{ color: "var(--text-on-dark-muted)" }}>Dashboard</Link>
              <Link to="/recruiter/internships/new" style={{ color: "var(--text-on-dark-muted)" }}>Post Internship</Link>
              <Link to="/recruiter/profile" style={{ color: "var(--text-on-dark-muted)" }}>Company</Link>
              <button className="btn btn-ghost" style={{ color: "var(--text-on-dark)", borderColor: "#33415a" }} onClick={handleLogout}>Log out</button>
            </>
          )}
          {user?.role === "admin" && (
            <>
              <Link to="/admin/dashboard" style={{ color: "var(--text-on-dark-muted)" }}>Dashboard</Link>
              <Link to="/admin/users" style={{ color: "var(--text-on-dark-muted)" }}>Users</Link>
              <button className="btn btn-ghost" style={{ color: "var(--text-on-dark)", borderColor: "#33415a" }} onClick={handleLogout}>Log out</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
