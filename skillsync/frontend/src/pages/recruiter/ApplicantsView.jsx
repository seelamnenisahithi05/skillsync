import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/axios";
import MatchRing from "../../components/MatchRing";

const STATUSES = ["applied", "shortlisted", "selected", "rejected"];

export default function ApplicantsView() {
  const { internshipId } = useParams();
  const [applications, setApplications] = useState([]);
  const [internshipTitle, setInternshipTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get(`/applications/internship/${internshipId}`).then((res) => {
      setApplications(res.data.applications);
      setLoading(false);
    });

  useEffect(() => {
    load();
    api.get(`/internships/${internshipId}`).then((res) => setInternshipTitle(res.data.internship.title));
  }, [internshipId]);

  const updateStatus = async (id, status) => {
    await api.put(`/applications/${id}/status`, { status });
    load();
  };

  if (loading) return <div className="container page">Loading...</div>;

  return (
    <div className="container page">
      <h2 className="section-title">Applicants for {internshipTitle}</h2>
      {applications.length === 0 ? (
        <div className="empty-state">No applications yet.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {applications.map((a) => (
            <div key={a._id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <MatchRing score={a.matchScore} size={56} strokeWidth={5} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{a.student?.name}</div>
                    <div className="muted" style={{ fontSize: "0.85rem" }}>{a.student?.email}</div>
                  </div>
                </div>
                <select value={a.status} onChange={(e) => updateStatus(a._id, e.target.value)} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: 8 }}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
                {a.matchedSkills.map((s) => <span key={s} className="badge badge-teal">{s}</span>)}
                {a.missingSkills.map((s) => <span key={s} className="badge badge-amber">missing: {s}</span>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
