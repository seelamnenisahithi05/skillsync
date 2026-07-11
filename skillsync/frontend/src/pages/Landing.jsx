import React from "react";
import { Link } from "react-router-dom";
import MatchRing from "../components/MatchRing";

export default function Landing() {
  return (
    <div>
      <section style={{ background: "var(--ink-900)", color: "var(--text-on-dark)", padding: "80px 0" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", gap: 48, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 420px" }}>
            <span className="badge badge-teal" style={{ marginBottom: 16 }}>Skill-based matching</span>
            <h1 style={{ fontSize: "2.6rem", lineHeight: 1.15, marginBottom: 20 }}>
              Stop applying blind. Know your match before you apply.
            </h1>
            <p style={{ color: "var(--text-on-dark-muted)", fontSize: "1.05rem", marginBottom: 28, maxWidth: 480 }}>
              SkillSync scores your skills against every internship's real requirements, shows exactly
              what's missing, and builds a roadmap to close the gap - so students apply smarter and
              recruiters review candidates who actually fit.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              <Link to="/register" className="btn btn-accent">Create your profile</Link>
              <Link to="/internships" className="btn btn-ghost" style={{ color: "var(--text-on-dark)", borderColor: "#33415a" }}>
                Browse internships
              </Link>
            </div>
          </div>
          <div style={{ flex: "0 0 auto" }} className="card" >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <MatchRing score={87} size={88} />
              <div>
                <div style={{ fontWeight: 700 }}>Full-Stack Developer Intern</div>
                <div className="muted" style={{ fontSize: "0.85rem" }}>NimbusTech Solutions</div>
                <div style={{ marginTop: 6 }}>
                  <span className="badge badge-teal">Strong match</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container page">
        <h2 className="section-title">How it works</h2>
        <div className="grid-3">
          <div className="card">
            <h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>1. Build your profile</h3>
            <p className="muted" style={{ fontSize: "0.9rem" }}>
              Add your skills, projects, and resume. SkillSync scans your resume to suggest skills you may have missed.
            </p>
          </div>
          <div className="card">
            <h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>2. See your match score</h3>
            <p className="muted" style={{ fontSize: "0.9rem" }}>
              Every internship shows a transparent, explainable compatibility score - not a black box.
            </p>
          </div>
          <div className="card">
            <h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>3. Close the gap</h3>
            <p className="muted" style={{ fontSize: "0.9rem" }}>
              Get a personalized learning roadmap for exactly the skills you're missing, with curated resources.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
