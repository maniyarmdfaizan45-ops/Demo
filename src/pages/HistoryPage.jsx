import { useState, useEffect } from "react";
const API = "http://localhost:5000";

const CAT_META = {
  Water:       { icon: "💧", bg: "#dbeafe", color: "#1d4ed8" },
  Electricity: { icon: "⚡", bg: "#fef3c7", color: "#92400e" },
  Road:        { icon: "🛣️", bg: "#ede9fe", color: "#5b21b6" },
  Garbage:     { icon: "🗑️", bg: "#dcfce7", color: "#14532d" },
  Others:      { icon: "📋", bg: "#f1f5f9", color: "#374151" },
};

export default function HistoryPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API}/get-complaints`);
      const d = await r.json();
      if (d.success) setComplaints(d.complaints);
      setError(null);
    } catch (_) {
      setError("Cannot connect to backend. Please ensure Flask server is running.");
    } finally { setLoading(false); }
  };

  const filtered = complaints.filter(c =>
    (!filter || c.category === filter) &&
    (!search || c.complaint?.toLowerCase().includes(search.toLowerCase()) ||
      c.location?.toLowerCase().includes(search.toLowerCase()) ||
      c.name?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="page-hero" style={{ padding: "32px 0" }}>
        <div className="page-hero-inner">
          <div className="hero-accent-line" />
          <h1 style={{ fontSize: "1.6rem" }}>Complaint History</h1>
          <p>View all submitted grievances with AI-classified categories and priority levels</p>
        </div>
      </div>

      <div className="container">
        {error && <div className="alert alert-error">⚠ {error}</div>}

        {/* Filters */}
        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
          <input
            className="form-control"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="🔍 Search by complaint text, location, or name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select className="form-control" style={{ width: "auto" }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All Categories</option>
            {Object.keys(CAT_META).map(c => <option key={c}>{c}</option>)}
          </select>
          <button className="btn btn-outline" onClick={fetchData}>🔄 Refresh</button>
        </div>

        {/* Count */}
        <div style={{ fontSize: "0.825rem", color: "#64748b", marginBottom: 16 }}>
          Showing <b>{filtered.length}</b> of <b>{complaints.length}</b> complaints
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 64, color: "#94a3b8" }}>
            <div className="spinner" style={{ borderTopColor: "#1a4fba", borderColor: "#bfdbfe", width: 28, height: 28, margin: "0 auto 12px" }} />
            Loading complaints...
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "56px" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>📭</div>
            <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "1.1rem", color: "#0a2558" }}>No complaints found</div>
            <div style={{ fontSize: "0.85rem", color: "#64748b", marginTop: 6 }}>Try clearing your search filters</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map(c => {
              const cm = CAT_META[c.category] || CAT_META.Others;
              return (
                <div key={c.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
                  <div style={{ display: "flex" }}>
                    {/* Color strip */}
                    <div style={{ width: 5, background: cm.color, flexShrink: 0 }} />
                    <div style={{ flex: 1, padding: "16px 18px", display: "flex", gap: 16, alignItems: "flex-start" }}>
                      {/* Cat Icon */}
                      <div style={{ width: 38, height: 38, background: cm.bg, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem", flexShrink: 0 }}>
                        {cm.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.9rem", color: "#1e293b", lineHeight: 1.5, marginBottom: 8 }}>
                          {c.complaint}
                        </div>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <span className={`badge badge-${(c.category || "others").toLowerCase()}`}>{c.category}</span>
                          <span className={`badge badge-${(c.priority || "low").toLowerCase()}`}>{c.priority} Priority</span>
                          {c.location && (
                            <span style={{ fontSize: "0.72rem", color: "#64748b", display: "flex", alignItems: "center", gap: 3 }}>
                              📍 {c.location}
                            </span>
                          )}
                          <span style={{ fontSize: "0.72rem", color: "#94a3b8" }}>
                            {c.confidence > 0 ? `🤖 ${c.confidence}% confidence` : ""}
                          </span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{ marginBottom: 6 }}>
                          <span className="badge" style={{
                            background: c.status === "Resolved" ? "#dcfce7" : c.status === "In Progress" ? "#fef3c7" : "#dbeafe",
                            color: c.status === "Resolved" ? "#14532d" : c.status === "In Progress" ? "#92400e" : "#1e40af",
                          }}>{c.status}</span>
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>
                          {new Date(c.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </div>
                        {c.name && <div style={{ fontSize: "0.72rem", color: "#94a3b8", marginTop: 2 }}>{c.name}</div>}
                        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.65rem", color: "#cbd5e1", marginTop: 4 }}>
                          #{c.id?.substring(0, 10)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
