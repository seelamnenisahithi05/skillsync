import React, { useEffect, useState } from "react";
import api from "../../api/axios";

export default function RecruiterProfile() {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => { api.get("/recruiters/profile").then((res) => setProfile(res.data.profile)); }, []);

  const save = async (e) => {
    e.preventDefault();
    const { data } = await api.put("/recruiters/profile", profile);
    setProfile(data.profile);
    setMessage("Saved");
    setTimeout(() => setMessage(""), 1500);
  };

  if (!profile) return <div className="container page">Loading...</div>;

  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <h2 className="section-title">Company profile</h2>
      {message && <div className="alert alert-success">{message}</div>}
      {!profile.user?.isVerified && (
        <div className="alert" style={{ background: "var(--amber-100)", color: "#9a6b0c" }}>
          Pending admin verification. Once approved, you can post internships.
        </div>
      )}
      <form onSubmit={save} className="card">
        <div className="field">
          <label>Company name</label>
          <input required value={profile.companyName} onChange={(e) => setProfile({ ...profile, companyName: e.target.value })} />
        </div>
        <div className="field">
          <label>Website</label>
          <input value={profile.companyWebsite} onChange={(e) => setProfile({ ...profile, companyWebsite: e.target.value })} />
        </div>
        <div className="field">
          <label>Industry</label>
          <input value={profile.industry} onChange={(e) => setProfile({ ...profile, industry: e.target.value })} />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea rows={4} value={profile.companyDescription} onChange={(e) => setProfile({ ...profile, companyDescription: e.target.value })} />
        </div>
        <button className="btn btn-accent">Save changes</button>
      </form>
    </div>
  );
}
