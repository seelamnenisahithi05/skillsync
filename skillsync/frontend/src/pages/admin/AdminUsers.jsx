import React, { useEffect, useState } from "react";
import api from "../../api/axios";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get("/admin/users", { params: roleFilter ? { role: roleFilter } : {} }).then((res) => {
      setUsers(res.data.users);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, [roleFilter]);

  const verify = async (id) => { await api.put(`/admin/users/${id}/verify`); load(); };
  const toggleActive = async (id) => { await api.put(`/admin/users/${id}/deactivate`); load(); };

  return (
    <div className="container page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 className="section-title" style={{ marginBottom: 0 }}>Manage users</h2>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: 8 }}>
          <option value="">All roles</option>
          <option value="student">Students</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
            <thead>
              <tr style={{ textAlign: "left", background: "var(--surface)" }}>
                <th style={{ padding: 12 }}>Name</th>
                <th style={{ padding: 12 }}>Email</th>
                <th style={{ padding: 12 }}>Role</th>
                <th style={{ padding: 12 }}>Status</th>
                <th style={{ padding: 12 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderTop: "1px solid var(--line)" }}>
                  <td style={{ padding: 12 }}>{u.name}</td>
                  <td style={{ padding: 12 }}>{u.email}</td>
                  <td style={{ padding: 12 }}><span className="badge badge-neutral">{u.role}</span></td>
                  <td style={{ padding: 12 }}>
                    {u.role === "recruiter" && !u.isVerified && <span className="badge badge-amber">Unverified</span>}
                    {!u.isActive && <span className="badge badge-red">Deactivated</span>}
                    {(u.role !== "recruiter" || u.isVerified) && u.isActive && <span className="badge badge-teal">Active</span>}
                  </td>
                  <td style={{ padding: 12, display: "flex", gap: 8 }}>
                    {u.role === "recruiter" && !u.isVerified && (
                      <button className="btn btn-accent" style={{ padding: "4px 10px" }} onClick={() => verify(u._id)}>Verify</button>
                    )}
                    {u.role !== "admin" && (
                      <button className="btn btn-ghost" style={{ padding: "4px 10px" }} onClick={() => toggleActive(u._id)}>
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
