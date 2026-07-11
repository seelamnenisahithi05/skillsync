import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function PostInternship() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", location: "Remote", mode: "remote",
    duration: "3 months", stipend: "", openings: 1,
  });
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState({ name: "", weight: 2, mandatory: false });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    setSkills([...skills, { name: newSkill.name.trim().toLowerCase(), weight: Number(newSkill.weight), mandatory: newSkill.mandatory }]);
    setNewSkill({ name: "", weight: 2, mandatory: false });
  };

  const removeSkill = (name) => setSkills(skills.filter((s) => s.name !== name));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (skills.length === 0) { setError("Add at least one required skill"); return; }
    setSaving(true);
    try {
      await api.post("/internships", { ...form, stipend: Number(form.stipend) || 0, requiredSkills: skills });
      navigate("/recruiter/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post internship");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <h2 className="section-title">Post a new internship</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="card">
        <div className="field">
          <label>Title</label>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="field">
            <label>Mode</label>
            <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              <option value="remote">Remote</option>
              <option value="onsite">Onsite</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div className="field">
            <label>Duration</label>
            <input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
          </div>
          <div className="field">
            <label>Monthly stipend (₹)</label>
            <input type="number" value={form.stipend} onChange={(e) => setForm({ ...form, stipend: e.target.value })} />
          </div>
          <div className="field">
            <label>Openings</label>
            <input type="number" min={1} value={form.openings} onChange={(e) => setForm({ ...form, openings: e.target.value })} />
          </div>
        </div>

        <div className="field">
          <label>Required skills</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            {skills.map((s) => (
              <span key={s.name} className={`badge ${s.mandatory ? "badge-red" : "badge-neutral"}`} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {s.name} (w{s.weight}) {s.mandatory ? "required" : ""}
                <button type="button" onClick={() => removeSkill(s.name)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer" }}>&times;</button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input placeholder="e.g. Python" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} style={{ flex: "1 1 160px", border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
            <select value={newSkill.weight} onChange={(e) => setNewSkill({ ...newSkill, weight: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: 8 }}>
              <option value={1}>Low priority</option>
              <option value={2}>Medium priority</option>
              <option value={3}>High priority</option>
            </select>
            <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: "0.85rem" }}>
              <input type="checkbox" checked={newSkill.mandatory} onChange={(e) => setNewSkill({ ...newSkill, mandatory: e.target.checked })} />
              Mandatory (must-have)
            </label>
            <button type="button" className="btn btn-primary" onClick={addSkill}>Add</button>
          </div>
        </div>

        <button className="btn btn-accent" disabled={saving} style={{ marginTop: 12 }}>
          {saving ? "Posting..." : "Post internship"}
        </button>
      </form>
    </div>
  );
}
