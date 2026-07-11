import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import MatchRing from "../../components/MatchRing";
import { useAuth } from "../../context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/students/recommendations"), api.get("/students/profile")]).then(
      ([recRes, profRes]) => {
        setRecommendations(recRes.data.recommendations);
        setProfile(profRes.data.profile);
        setLoading(false);
      }
    );
  }, []);

  return (
    <div className="container page">
      <h2 className="section-title">Welcome back, {user?.name?.split(" ")[0]}</h2>

      {profile && profile.profileCompleteness < 100 && (
        <div className="card" style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 700 }}>Your profile is {profile.profileCompleteness}% complete</div>
            <div className="muted" style={{ fontSize: "0.85rem" }}>Complete your profile to get more accurate match scores.</div>
          </div>
          <Link to="/student/profile" className="btn btn-accent">Complete profile</Link>
        </div>
      )}

      <h3 style={{ marginBottom: 16 }}>Your top matches</h3>
      {loading ? (
        <p className="muted">Loading recommendations...</p>
      ) : recommendations.length === 0 ? (
        <div className="empty-state">No internships posted yet. Check back soon.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {recommendations.slice(0, 8).map((r) => (
            <Link key={r.internship._id} to={`/internships/${r.internship._id}`} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 700 }}>{r.internship.title}</div>
                <div className="muted" style={{ fontSize: "0.85rem", margin: "4px 0" }}>
                  {r.internship.recruiter?.name} &middot; {r.internship.location}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                  {r.matchedSkills.slice(0, 4).map((s) => <span key={s} className="badge badge-teal">{s}</span>)}
                  {r.missingSkills.slice(0, 3).map((s) => <span key={s} className="badge badge-amber">missing: {s}</span>)}
                  {r.alreadyApplied && <span className="badge badge-neutral">Applied</span>}
                </div>
              </div>
              <MatchRing score={r.score} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
