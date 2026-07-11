import React, { useEffect, useState } from "react";
import api from "../../api/axios";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => { api.get("/admin/stats").then((res) => setStats(res.data)); }, []);

  if (!stats) return <div className="container page">Loading...</div>;

  const cards = [
    { label: "Students", value: stats.totalStudents },
    { label: "Recruiters", value: stats.totalRecruiters },
    { label: "Pending recruiter verification", value: stats.pendingRecruiters },
    { label: "Total internships", value: stats.totalInternships },
    { label: "Open internships", value: stats.openInternships },
    { label: "Total applications", value: stats.totalApplications },
    { label: "Students selected", value: stats.selected },
    { label: "Average match score", value: `${stats.avgMatchScore}%` },
  ];

  return (
    <div className="container page">
      <h2 className="section-title">Platform overview</h2>
      <div className="grid-3">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <div className="mono" style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--teal-600)" }}>{c.value}</div>
            <div className="muted" style={{ fontSize: "0.85rem", marginTop: 6 }}>{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
