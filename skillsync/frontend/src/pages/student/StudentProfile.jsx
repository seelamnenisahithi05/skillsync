import React, { useEffect, useState } from "react";
import api from "../../api/axios";

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [newSkill, setNewSkill] = useState({ name: "", level: 2 });
  const [newProject, setNewProject] = useState({ title: "", description: "", techStack: "" });
  const [newEdu, setNewEdu] = useState({ institution: "", degree: "", fieldOfStudy: "", startYear: "", endYear: "" });
  const [resumeFile, setResumeFile] = useState(null);
  const [suggestedSkills, setSuggestedSkills] = useState([]);
  const [uploading, setUploading] = useState(false);

  const load = () => api.get("/students/profile").then((res) => setProfile(res.data.profile));
  useEffect(() => { load(); }, []);

  const save = async (patch) => {
    setSaving(true);
    setMessage("");
    try {
      const { data } = await api.put("/students/profile", patch);
      setProfile(data.profile);
      setMessage("Saved");
      setTimeout(() => setMessage(""), 1500);
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    const skills = [...profile.skills, { name: newSkill.name.trim().toLowerCase(), level: Number(newSkill.level), source: "manual" }];
    save({ skills });
    setNewSkill({ name: "", level: 2 });
  };

  const removeSkill = (name) => {
    save({ skills: profile.skills.filter((s) => s.name !== name) });
  };

  const addProject = () => {
    if (!newProject.title.trim()) return;
    const projects = [
      ...profile.projects,
      { ...newProject, techStack: newProject.techStack.split(",").map((t) => t.trim()).filter(Boolean) },
    ];
    save({ projects });
    setNewProject({ title: "", description: "", techStack: "" });
  };

  const removeProject = (idx) => {
    const projects = profile.projects.filter((_, i) => i !== idx);
    save({ projects });
  };

  const addEducation = () => {
    if (!newEdu.institution.trim()) return;
    const education = [...profile.education, {
      ...newEdu,
      startYear: Number(newEdu.startYear) || undefined,
      endYear: Number(newEdu.endYear) || undefined,
    }];
    save({ education });
    setNewEdu({ institution: "", degree: "", fieldOfStudy: "", startYear: "", endYear: "" });
  };

  const removeEducation = (idx) => {
    save({ education: profile.education.filter((_, i) => i !== idx) });
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("resume", resumeFile);
    try {
      const { data } = await api.post("/students/resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuggestedSkills(data.suggestedSkills || []);
      load();
    } finally {
      setUploading(false);
    }
  };

  const addSuggestedSkill = (name) => {
    if (profile.skills.some((s) => s.name === name)) return;
    save({ skills: [...profile.skills, { name, level: 2, source: "resume" }] });
    setSuggestedSkills((prev) => prev.filter((s) => s !== name));
  };

  if (!profile) return <div className="container page">Loading...</div>;

  return (
    <div className="container page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 className="section-title" style={{ marginBottom: 0 }}>Your profile</h2>
        <span className="badge badge-teal">{profile.profileCompleteness}% complete</span>
      </div>
      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid-2">
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: "1rem", marginBottom: 12 }}>About you</h3>
            <div className="field">
              <label>Bio</label>
              <textarea rows={3} defaultValue={profile.bio} onBlur={(e) => save({ bio: e.target.value })} />
            </div>
            <div className="field">
              <label>Career goal</label>
              <input defaultValue={profile.careerGoal} onBlur={(e) => save({ careerGoal: e.target.value })} />
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: "1rem", marginBottom: 12 }}>Resume</h3>
            {profile.resumeUrl && (
              <p style={{ fontSize: "0.88rem", marginBottom: 10 }}>
                Current: <a href={profile.resumeUrl} target="_blank" rel="noreferrer" style={{ color: "var(--teal-600)" }}>{profile.resumeFileName}</a>
              </p>
            )}
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files[0])} />
            <div style={{ marginTop: 10 }}>
              <button className="btn btn-primary" onClick={handleResumeUpload} disabled={!resumeFile || uploading}>
                {uploading ? "Uploading..." : "Upload resume"}
              </button>
            </div>
            {suggestedSkills.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div className="muted" style={{ fontSize: "0.85rem", marginBottom: 6 }}>Detected in your resume - tap to add:</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {suggestedSkills.map((s) => (
                    <button key={s} className="badge badge-amber" style={{ border: "none" }} onClick={() => addSuggestedSkill(s)}>
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: "1rem", marginBottom: 12 }}>Education</h3>
            {profile.education.map((edu, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <div style={{ fontSize: "0.88rem" }}>
                  <strong>{edu.degree}</strong> in {edu.fieldOfStudy}, {edu.institution} ({edu.startYear}-{edu.endYear})
                </div>
                <button className="btn btn-danger" style={{ padding: "4px 10px" }} onClick={() => removeEducation(idx)}>Remove</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
              <input placeholder="Institution" value={newEdu.institution} onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })} style={{ flex: "1 1 160px", border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
              <input placeholder="Degree" value={newEdu.degree} onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })} style={{ flex: "1 1 120px", border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
              <input placeholder="Field of study" value={newEdu.fieldOfStudy} onChange={(e) => setNewEdu({ ...newEdu, fieldOfStudy: e.target.value })} style={{ flex: "1 1 140px", border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
              <input placeholder="Start year" type="number" value={newEdu.startYear} onChange={(e) => setNewEdu({ ...newEdu, startYear: e.target.value })} style={{ width: 100, border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
              <input placeholder="End year" type="number" value={newEdu.endYear} onChange={(e) => setNewEdu({ ...newEdu, endYear: e.target.value })} style={{ width: 100, border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
              <button className="btn btn-primary" onClick={addEducation}>Add</button>
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: "1rem", marginBottom: 12 }}>Skills</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              {profile.skills.map((s) => (
                <span key={s.name} className="badge badge-teal" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {s.name} (L{s.level})
                  <button onClick={() => removeSkill(s.name)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}>&times;</button>
                </span>
              ))}
              {profile.skills.length === 0 && <span className="muted" style={{ fontSize: "0.85rem" }}>No skills added yet</span>}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input placeholder="e.g. React" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} style={{ flex: 1, border: "1px solid var(--line)", borderRadius: 6, padding: 8 }} />
              <select value={newSkill.level} onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: 8 }}>
                <option value={1}>Beginner</option>
                <option value={2}>Intermediate</option>
                <option value={3}>Advanced</option>
              </select>
              <button className="btn btn-primary" onClick={addSkill}>Add</button>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: "1rem", marginBottom: 12 }}>Projects</h3>
            {profile.projects.map((p, idx) => (
              <div key={idx} style={{ padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong style={{ fontSize: "0.9rem" }}>{p.title}</strong>
                  <button className="btn btn-danger" style={{ padding: "2px 8px" }} onClick={() => removeProject(idx)}>Remove</button>
                </div>
                <p className="muted" style={{ fontSize: "0.85rem", margin: "4px 0" }}>{p.description}</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {p.techStack?.map((t) => <span key={t} className="badge badge-neutral">{t}</span>)}
                </div>
              </div>
            ))}
            <div style={{ marginTop: 12 }}>
              <input placeholder="Project title" value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })} style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: 8, marginBottom: 8 }} />
              <textarea placeholder="Short description" rows={2} value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: 8, marginBottom: 8 }} />
              <input placeholder="Tech stack (comma separated)" value={newProject.techStack} onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })} style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 6, padding: 8, marginBottom: 8 }} />
              <button className="btn btn-primary" onClick={addProject}>Add project</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
