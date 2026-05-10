import { useState, useEffect } from "react";
const API = "http://localhost:5000";

const CAT_COLORS  = { Water:"#2563eb", Electricity:"#d97706", Road:"#7c3aed", Garbage:"#16a34a", Others:"#6b7280" };
const PRI_COLORS  = { High:"#dc2626", Medium:"#d97706", Low:"#16a34a" };
const STAT_COLORS = { Open:"#2563eb", "In Progress":"#d97706", Resolved:"#16a34a" };

function HBar({ label, value, max, color }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.825rem", marginBottom: 5 }}>
        <span style={{ fontWeight: 500, color: "#334155" }}>{label}</span>
        <span style={{ fontFamily: "'DM Mono', monospace", fontWeight: 700, color }}>{value}</span>
      </div>
      <div style={{ height: 8, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${max ? (value / max) * 100 : 0}%`, background: color, borderRadius: 4, transition: "width .7s ease" }} />
      </div>
    </div>
  );
}

function DonutChart({ data, colors, size = 140 }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  if (!total) return <div style={{ textAlign: "center", color: "#94a3b8", padding: 24 }}>No data</div>;
  const cx = size / 2, cy = size / 2, r = size * 0.38, inner = size * 0.24;
  let cum = 0;
  const segs = Object.entries(data).map(([key, val]) => {
    const pct = val / total;
    const a1 = cum * 2 * Math.PI - Math.PI / 2;
    const a2 = (cum + pct) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const path = `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${pct > 0.5 ? 1 : 0} 1 ${x2} ${y2}Z`;
    cum += pct;
    return { key, val, pct, path };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {segs.map(s => <path key={s.key} d={s.path} fill={colors[s.key] || "#94a3b8"} stroke="white" strokeWidth={2} />)}
        <circle cx={cx} cy={cy} r={inner} fill="white" />
        <text x={cx} y={cy - 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0a2558">{total}</text>
        <text x={cx} y={cy + 11} textAnchor="middle" fontSize="8" fill="#94a3b8">TOTAL</text>
      </svg>
      <div style={{ flex: 1 }}>
        {segs.map(s => (
          <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7, fontSize: "0.8rem" }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: colors[s.key] || "#94a3b8", flexShrink: 0 }} />
            <span style={{ flex: 1, color: "#475569" }}>{s.key}</span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontWeight: 700, color: "#0a2558" }}>{s.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({ category: "", priority: "", status: "" });
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sr, cr] = await Promise.all([
        fetch(`${API}/dashboard-stats`),
        fetch(`${API}/get-complaints`),
      ]);
      const sd = await sr.json(), cd = await cr.json();
      if (sd.success) setStats(sd);
      if (cd.success) setComplaints(cd.complaints);
      setError(null);
    } catch (_) {
      setError("Cannot connect to backend. Make sure Flask is running on port 5000.");
    } finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    await fetch(`${API}/update-status`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    fetchAll();
  };

  const filtered = complaints.filter(c =>
    (!filter.category || c.category === filter.category) &&
    (!filter.priority || c.priority === filter.priority) &&
    (!filter.status || c.status === filter.status)
  );
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 400, flexDirection: "column", gap: 12, color: "#64748b" }}>
      <div className="spinner" style={{ borderTopColor: "#1a4fba", borderColor: "#bfdbfe", width: 28, height: 28 }} />
      Loading dashboard data...
    </div>
  );

  if (error) return (
    <div className="container">
      <div className="alert alert-error">{error}</div>
      <div className="card" style={{ maxWidth: 500 }}>
        <div className="card-header"><div className="card-title">Setup Instructions</div></div>
        <div className="card-body" style={{ fontSize: "0.875rem", color: "#475569", lineHeight: 2.2 }}>
          <div>1. <code style={{ background: "#f1f5f9", padding: "1px 6px", borderRadius: 4 }}>cd model && python train_model.py</code></div>
          <div>2. <code style={{ background: "#f1f5f9", padding: "1px 6px", borderRadius: 4 }}>cd backend && python app.py</code></div>
          <div>3. Refresh this page</div>
        </div>
        <div style={{ padding: "0 20px 20px" }}>
          <button className="btn btn-primary" onClick={fetchAll}>🔄 Retry Connection</button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-hero" style={{ padding: "32px 0" }}>
        <div className="page-hero-inner" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div className="hero-accent-line" />
            <h1 style={{ fontSize: "1.6rem" }}>Admin Analytics Dashboard</h1>
            <p>Real-time complaint statistics and management console</p>
          </div>
          <button className="btn btn-outline" style={{ color: "white", borderColor: "rgba(255,255,255,.4)" }} onClick={fetchAll}>
            🔄 Refresh Data
          </button>
        </div>
      </div>

      <div className="container">
        {/* Stats Row */}
        {stats && (
          <div className="stats-row">
            {[
              { num: stats.total_complaints, lbl: "Total Complaints", color: "#1a4fba" },
              { num: stats.priority_counts?.High || 0, lbl: "High Priority", color: "#dc2626" },
              { num: stats.priority_counts?.Medium || 0, lbl: "Medium Priority", color: "#d97706" },
              { num: stats.status_counts?.Open || 0, lbl: "Open / Pending", color: "#2563eb" },
              { num: stats.status_counts?.Resolved || 0, lbl: "Resolved", color: "#16a34a" },
            ].map(s => (
              <div key={s.lbl} className="stat-card" style={{ borderTopColor: s.color }}>
                <div className="stat-num" style={{ color: s.color }}>{s.num}</div>
                <div className="stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        )}

        {/* Charts */}
        {stats && (
          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <div className="card-header"><div className="card-title">📊 Category Distribution</div></div>
              <div className="card-body">
                {Object.entries(stats.category_counts || {}).map(([k, v]) => (
                  <HBar key={k} label={k} value={v} max={Math.max(...Object.values(stats.category_counts))} color={CAT_COLORS[k] || "#94a3b8"} />
                ))}
              </div>
            </div>
            <div className="grid-2" style={{ gridTemplateColumns: "1fr", gap: 16 }}>
              <div className="card">
                <div className="card-header"><div className="card-title">🎯 Priority Breakdown</div></div>
                <div className="card-body">
                  <DonutChart data={stats.priority_counts || {}} colors={PRI_COLORS} />
                </div>
              </div>
              <div className="card">
                <div className="card-header"><div className="card-title">📋 Status Overview</div></div>
                <div className="card-body">
                  <DonutChart data={stats.status_counts || {}} colors={STAT_COLORS} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Complaints Table */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">📋 All Complaints ({filtered.length})</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[
                { key: "category", opts: ["Water", "Electricity", "Road", "Garbage", "Others"] },
                { key: "priority", opts: ["High", "Medium", "Low"] },
                { key: "status",   opts: ["Open", "In Progress", "Resolved"] },
              ].map(f => (
                <select key={f.key} style={{ padding: "5px 10px", borderRadius: 4, border: "1px solid #d0daea", fontSize: "0.8rem", color: "#334155" }}
                  value={filter[f.key]} onChange={e => { setFilter({ ...filter, [f.key]: e.target.value }); setPage(1); }}>
                  <option value="">All {f.key.charAt(0).toUpperCase() + f.key.slice(1)}s</option>
                  {f.opts.map(o => <option key={o}>{o}</option>)}
                </select>
              ))}
            </div>
          </div>

          {paginated.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px", color: "#94a3b8" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>📭</div>
              <div>No complaints found matching the selected filters</div>
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#ID</th>
                      <th>Complaint</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Location</th>
                      <th>Status</th>
                      <th>Filed On</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.72rem", color: "#94a3b8", whiteSpace: "nowrap" }}>
                          #{c.id?.substring(0, 10)}
                        </td>
                        <td style={{ maxWidth: 200 }}>
                          <div style={{ fontSize: "0.835rem", color: "#1e293b", lineHeight: 1.4 }}>
                            {c.complaint?.length > 65 ? c.complaint.substring(0, 65) + "…" : c.complaint}
                          </div>
                          {c.name && <div style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: 2 }}>by {c.name}</div>}
                        </td>
                        <td>
                          <span className={`badge badge-${(c.category || "others").toLowerCase()}`}>
                            {c.category}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${(c.priority || "low").toLowerCase()}`}>
                            {c.priority}
                          </span>
                        </td>
                        <td style={{ fontSize: "0.8rem", color: "#64748b", maxWidth: 120, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {c.location || "—"}
                        </td>
                        <td>
                          <span className="badge" style={{
                            background: c.status === "Resolved" ? "#dcfce7" : c.status === "In Progress" ? "#fef3c7" : "#dbeafe",
                            color: c.status === "Resolved" ? "#14532d" : c.status === "In Progress" ? "#92400e" : "#1e40af",
                          }}>{c.status}</span>
                        </td>
                        <td style={{ fontSize: "0.775rem", color: "#64748b", whiteSpace: "nowrap" }}>
                          {new Date(c.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td>
                          <select
                            style={{ fontSize: "0.775rem", padding: "4px 8px", borderRadius: 4, border: "1px solid #d0daea", color: "#334155" }}
                            value={c.status}
                            onChange={e => updateStatus(c.id, e.target.value)}>
                            <option>Open</option>
                            <option>In Progress</option>
                            <option>Resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ display: "flex", justifyContent: "center", gap: 6, padding: "16px", borderTop: "1px solid #f1f5f9" }}>
                  <button className="btn btn-sm btn-outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹ Prev</button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <button key={i} className={`btn btn-sm ${page === i + 1 ? "btn-primary" : "btn-outline"}`} onClick={() => setPage(i + 1)}>
                      {i + 1}
                    </button>
                  ))}
                  <button className="btn btn-sm btn-outline" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next ›</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
