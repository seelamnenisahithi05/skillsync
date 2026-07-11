import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.get("/recruiters/internships").then((res) => { setInternships(res.data.internships); setLoading(false); });
  useEffect(() => { load(); }, []);

  const toggleStatus = async (internship) => {
    await api.put(`/internships/${internship._id}`, { status: internship.status === "open" ? "closed" : "open" });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this internship posting and all its applications?")) return;
    await api.delete(`/internships/${id}`);
    load();
  };

  return (
    <div className="container page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 className="section-title" style={{ marginBottom: 0 }}>Your postings</h2>
        <Link to="/recruiter/internships/new" className="btn btn-accent">+ Post internship</Link>
      </div>

      {!user?.isVerified && (
        <div className="alert" style={{ background: "var(--amber-100)", color: "#9a6b0c" }}>
          Your recruiter account is pending admin verification. You'll be able to post internships once approved.
        </div>
      )}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : internships.length === 0 ? (
        <div className="empty-state">You haven't posted any internships yet.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {internships.map((i) => (
            <div key={i._id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 700 }}>{i.title}</div>
                <div className="muted" style={{ fontSize: "0.85rem", margin: "4px 0" }}>
                  {i.location} &middot; {i.mode} &middot; {i.applicantCount} applicant{i.applicantCount === 1 ? "" : "s"}
                </div>
                <span className={`badge ${i.status === "open" ? "badge-teal" : "badge-neutral"}`}>{i.status}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link to={`/recruiter/internships/${i._id}/applicants`} className="btn btn-primary">View applicants</Link>
                <button className="btn btn-ghost" onClick={() => toggleStatus(i)}>{i.status === "open" ? "Close" : "Reopen"}</button>
                <button className="btn btn-danger" onClick={() => remove(i._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
