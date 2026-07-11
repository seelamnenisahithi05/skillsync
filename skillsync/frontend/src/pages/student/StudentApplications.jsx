import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import MatchRing from "../../components/MatchRing";

const STATUS_BADGE = {
  applied: "badge-neutral",
  shortlisted: "badge-teal",
  selected: "badge-teal",
  rejected: "badge-red",
  withdrawn: "badge-amber",
};

export default function StudentApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.get("/students/applications").then((res) => { setApplications(res.data.applications); setLoading(false); });
  useEffect(() => { load(); }, []);

  const withdraw = async (id) => {
    await api.put(`/applications/${id}/withdraw`);
    load();
  };

  if (loading) return <div className="container page">Loading...</div>;

  return (
    <div className="container page">
      <h2 className="section-title">Your applications</h2>
      {applications.length === 0 ? (
        <div className="empty-state">You haven't applied to anything yet. <Link to="/internships" style={{ color: "var(--teal-600)" }}>Browse internships</Link>.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {applications.map((a) => (
            <div key={a._id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 700 }}>{a.internship?.title}</div>
                <div className="muted" style={{ fontSize: "0.85rem", margin: "4px 0" }}>
                  {a.internship?.recruiter?.name} &middot; Applied {new Date(a.createdAt).toLocaleDateString()}
                </div>
                <span className={`badge ${STATUS_BADGE[a.status] || "badge-neutral"}`}>{a.status}</span>
                {a.status === "applied" && (
                  <button className="btn btn-danger" style={{ marginLeft: 10, padding: "4px 10px" }} onClick={() => withdraw(a._id)}>Withdraw</button>
                )}
              </div>
              <MatchRing score={a.matchScore} size={56} strokeWidth={5} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
