import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import MatchRing from "../components/MatchRing";

export default function BrowseInternships() {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [scoreMap, setScoreMap] = useState({}); // internshipId -> score (students only)
  const [filters, setFilters] = useState({ q: "", location: "", mode: "" });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (filters.q) params.q = filters.q;
    if (filters.location) params.location = filters.location;
    if (filters.mode) params.mode = filters.mode;

    const { data } = await api.get("/internships", { params });
    setInternships(data.internships);

    if (user?.role === "student") {
      const rec = await api.get("/students/recommendations");
      const map = {};
      rec.data.recommendations.forEach((r) => (map[r.internship._id] = r.score));
      setScoreMap(map);
    }
    setLoading(false);
  }, [filters, user]);

  useEffect(() => { load(); }, [load]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    load();
  };

  return (
    <div className="container page">
      <h2 className="section-title">Browse internships</h2>

      <form onSubmit={handleFilterSubmit} className="card" style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <input placeholder="Search title or description" style={{ flex: "1 1 220px", border: "1px solid var(--line)", borderRadius: 6, padding: "10px 12px" }}
          value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
        <input placeholder="Location" style={{ flex: "0 1 160px", border: "1px solid var(--line)", borderRadius: 6, padding: "10px 12px" }}
          value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
        <select value={filters.mode} onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
          style={{ border: "1px solid var(--line)", borderRadius: 6, padding: "10px 12px" }}>
          <option value="">Any mode</option>
          <option value="remote">Remote</option>
          <option value="onsite">Onsite</option>
          <option value="hybrid">Hybrid</option>
        </select>
        <button className="btn btn-primary">Search</button>
      </form>

      {loading ? (
        <p className="muted">Loading internships...</p>
      ) : internships.length === 0 ? (
        <div className="empty-state">No internships match your filters yet. Try broadening your search.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {internships.map((i) => (
            <Link key={i._id} to={`/internships/${i._id}`} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>{i.title}</div>
                <div className="muted" style={{ fontSize: "0.88rem", margin: "4px 0" }}>
                  {i.recruiter?.name} &middot; {i.location} &middot; {i.mode} &middot; {i.duration}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                  {i.requiredSkills.slice(0, 5).map((s) => (
                    <span key={s.name} className="badge badge-neutral">{s.name}</span>
                  ))}
                </div>
              </div>
              {user?.role === "student" && scoreMap[i._id] !== undefined && (
                <MatchRing score={scoreMap[i._id]} size={56} strokeWidth={5} />
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
