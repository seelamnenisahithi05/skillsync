import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import MatchRing from "../components/MatchRing";

export default function InternshipDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [internship, setInternship] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [applyState, setApplyState] = useState({ loading: false, error: "", success: false });

  useEffect(() => {
    api.get(`/internships/${id}`).then((res) => setInternship(res.data.internship));
    if (user?.role === "student") {
      api.get(`/students/roadmap/${id}`).then((res) => setRoadmap(res.data)).catch(() => {});
    }
  }, [id, user]);

  const handleApply = async () => {
    setApplyState({ loading: true, error: "", success: false });
    try {
      await api.post(`/applications/${id}`);
      setApplyState({ loading: false, error: "", success: true });
    } catch (err) {
      setApplyState({ loading: false, error: err.response?.data?.message || "Failed to apply", success: false });
    }
  };

  if (!internship) return <div className="container page">Loading...</div>;

  return (
    <div className="container page">
      <div className="grid-2">
        <div>
          <h2 style={{ fontSize: "1.6rem", marginBottom: 6 }}>{internship.title}</h2>
          <div className="muted" style={{ marginBottom: 20 }}>
            {internship.recruiter?.name} &middot; {internship.location} &middot; {internship.mode} &middot; {internship.duration}
            {internship.stipend ? ` \u00b7 \u20b9${internship.stipend}/mo` : ""}
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: "1rem", marginBottom: 10 }}>Description</h3>
            <p style={{ fontSize: "0.92rem", lineHeight: 1.6 }}>{internship.description}</p>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: "1rem", marginBottom: 10 }}>Required skills</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {internship.requiredSkills.map((s) => (
                <span key={s.name} className={`badge ${s.mandatory ? "badge-red" : "badge-neutral"}`}>
                  {s.name} {s.mandatory ? "(required)" : ""}
                </span>
              ))}
            </div>
          </div>

          {!user && (
            <div className="alert" style={{ background: "var(--amber-100)", color: "#9a6b0c" }}>
              <Link to="/login" style={{ fontWeight: 700 }}>Log in</Link> as a student to see your match score and apply.
            </div>
          )}

          {user?.role === "student" && (
            <div className="card">
              {applyState.success ? (
                <div className="alert alert-success">Application submitted successfully!</div>
              ) : (
                <>
                  {applyState.error && <div className="alert alert-error">{applyState.error}</div>}
                  <button className="btn btn-accent" onClick={handleApply} disabled={applyState.loading}>
                    {applyState.loading ? "Submitting..." : "Apply to this internship"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div>
          {user?.role === "student" && roadmap && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                <MatchRing score={roadmap.score} />
                <div>
                  <div style={{ fontWeight: 700 }}>Your match score</div>
                  <div className="muted" style={{ fontSize: "0.85rem" }}>Based on your current profile skills</div>
                </div>
              </div>

              {roadmap.missingSkills.length > 0 ? (
                <>
                  <h4 style={{ fontSize: "0.9rem", marginBottom: 8 }}>Skills you're missing</h4>
                  {roadmap.roadmap.map((r) => (
                    <div key={r.skill} style={{ marginBottom: 14 }}>
                      <span className="badge badge-amber" style={{ marginBottom: 6, display: "inline-block" }}>{r.skill}</span>
                      <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: "0.85rem" }}>
                        {r.resources.map((res) => (
                          <li key={res.url}>
                            <a href={res.url} target="_blank" rel="noreferrer" style={{ color: "var(--teal-600)" }}>{res.title}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </>
              ) : (
                <p className="muted" style={{ fontSize: "0.88rem" }}>You already have every required skill for this internship. Go for it!</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
