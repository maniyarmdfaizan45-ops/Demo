import { useState } from "react";
const API = "http://localhost:5000";

const STEPS = [
  { key: "submitted",   label: "Complaint Submitted",     icon: "✎", desc: "Your grievance has been registered in the system." },
  { key: "ai",          label: "AI Classification Done",   icon: "🤖", desc: "AI has classified category and assigned priority." },
  { key: "assigned",    label: "Assigned to Department",   icon: "📨", desc: "Complaint forwarded to the concerned department." },
  { key: "inprogress",  label: "Work In Progress",         icon: "🔧", desc: "Department is actively working on resolution." },
  { key: "resolved",    label: "Resolved & Closed",        icon: "✔", desc: "Issue has been resolved. Complaint closed." },
];

function getStepIndex(status) {
  if (!status) return -1;
  const s = status.toLowerCase();
  if (s === "resolved") return 4;
  if (s === "in progress") return 3;
  if (s === "open") return 2;
  return 1;
}

const CAT_META = {
  Water:       { icon: "💧", color: "#1d4ed8", bg: "#dbeafe" },
  Electricity: { icon: "⚡", color: "#92400e", bg: "#fef3c7" },
  Road:        { icon: "🛣️", color: "#5b21b6", bg: "#ede9fe" },
  Garbage:     { icon: "🗑️", color: "#14532d", bg: "#dcfce7" },
  Others:      { icon: "📋", color: "#374151", bg: "#f1f5f9" },
};
const PRI_META = {
  High:   { color: "#991b1b", bg: "#fee2e2" },
  Medium: { color: "#92400e", bg: "#fef3c7" },
  Low:    { color: "#14532d", bg: "#dcfce7" },
};

export default function TrackerPage() {
  const [searchId, setSearchId] = useState("");
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [allComplaints, setAllComplaints] = useState([]);

  const handleSearch = async () => {
    if (!searchId.trim()) { setError("Please enter a Complaint ID."); return; }
    setLoading(true); setError(null); setResult(null);
    try {
      const r = await fetch(`${API}/get-complaints`);
      const d = await r.json();
      const complaints = d.complaints || [];
      setAllComplaints(complaints);
      const found = complaints.find(c =>
        c.id === searchId.trim() ||
        c.id?.startsWith(searchId.trim()) ||
        c.id?.includes(searchId.trim())
      );
      if (found) setResult(found);
      else setError(`No complaint found with ID "${searchId}". Please check the ID and try again.`);
    } catch (_) {
      setError("Cannot connect to backend. Please make sure Flask server is running on port 5000.");
    } finally { setLoading(false); }
  };

  const stepIdx = result ? getStepIndex(result.status) : -1;

  return (
    <div>
      <div className="page-hero" style={{ padding: "32px 0" }}>
        <div className="page-hero-inner">
          <div className="hero-accent-line" />
          <h1 style={{ fontSize: "1.6rem" }}>Real-Time Complaint Status Tracker</h1>
          <p>Enter your Complaint ID to view current status, AI classification, and resolution timeline.</p>
        </div>
      </div>

      <div className="container">
        {/* Search Box */}
        <div className="card" style={{ marginBottom: 24, maxWidth: 700 }}>
          <div className="card-header"><div className="card-title">◎ Search by Complaint ID</div></div>
          <div className="card-body">
            <div style={{ display: "flex", gap: 10 }}>
              <input
                className="form-control"
                placeholder="Enter your Complaint ID (e.g. 20240115120530001)"
                value={searchId}
                onChange={e => setSearchId(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.9rem" }}
              />
              <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
                {loading ? <span className="spinner" /> : "Search"}
              </button>
            </div>
            <div className="form-hint" style={{ marginTop: 8 }}>
              💡 Your Complaint ID was shown on the submission receipt. It starts with the date (e.g. 2024...)
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        {result && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
            {/* Left — Timeline */}
            <div>
              <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <div className="card-title">📊 Status Timeline</div>
                  <span className="badge" style={{
                    background: result.status === "Resolved" ? "#dcfce7" : result.status === "In Progress" ? "#fef3c7" : "#dbeafe",
                    color: result.status === "Resolved" ? "#14532d" : result.status === "In Progress" ? "#92400e" : "#1d4ed8",
                  }}>
                    {result.status}
                  </span>
                </div>
                <div className="card-body">
                  <div className="tracker-timeline">
                    {STEPS.map((step, i) => {
                      const isDone   = i < stepIdx;
                      const isActive = i === stepIdx;
                      return (
                        <div key={step.key} className="tracker-step">
                          <div className={`tracker-dot ${isDone ? "done" : isActive ? "active" : "pending"}`}>
                            {isDone ? "✓" : step.icon}
                          </div>
                          <div className="tracker-content">
                            <div className="tracker-label" style={{ color: (isDone || isActive) ? "#0a2558" : "#94a3b8" }}>
                              {step.label}
                            </div>
                            <div className="tracker-meta">{step.desc}</div>
                            {isActive && (
                              <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 6, background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 4, padding: "4px 10px", fontSize: "0.72rem", color: "#1e40af" }}>
                                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3b82f6", animation: "spin .8s linear infinite", display: "inline-block" }} />
                                Current Stage
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Complaint Text */}
              <div className="card">
                <div className="card-header"><div className="card-title">📄 Complaint Details</div></div>
                <div className="card-body">
                  <div style={{ background: "#f7f9fc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "12px", marginBottom: 14, fontStyle: "italic", color: "#334155", lineHeight: 1.7 }}>
                    "{result.complaint}"
                  </div>
                  <table style={{ width: "100%", fontSize: "0.845rem" }}>
                    <tbody>
                      {[
                        ["Complaint ID", result.id],
                        ["Submitted by", result.name || "Anonymous"],
                        ["Location", result.location || "Not provided"],
                        ["Filed On", new Date(result.timestamp).toLocaleString("en-IN")],
                      ].map(([k, v]) => (
                        <tr key={k} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "9px 0", color: "#64748b", width: 140, fontWeight: 600, fontSize: "0.775rem", textTransform: "uppercase", letterSpacing: "0.3px" }}>{k}</td>
                          <td style={{ padding: "9px 0", color: "#0f172a", fontFamily: k === "Complaint ID" ? "'DM Mono', monospace" : "inherit", fontSize: k === "Complaint ID" ? "0.8rem" : "inherit" }}>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right — AI Info */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div className="card-header"><div className="card-title">🤖 AI Analysis</div></div>
                <div className="card-body">
                  {/* Category */}
                  <div style={{ background: (CAT_META[result.category] || CAT_META.Others).bg, borderRadius: 8, padding: "14px", marginBottom: 10 }}>
                    <div style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.4px", color: (CAT_META[result.category] || CAT_META.Others).color, marginBottom: 6 }}>Category</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: "1.5rem" }}>{(CAT_META[result.category] || CAT_META.Others).icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, color: (CAT_META[result.category] || CAT_META.Others).color }}>{result.category}</div>
                        <div style={{ fontSize: "0.7rem", color: (CAT_META[result.category] || CAT_META.Others).color, opacity: .7 }}>{result.confidence}% confidence</div>
                      </div>
                    </div>
                    <div className="conf-bar" style={{ marginTop: 8 }}>
                      <div className="conf-fill" style={{ width: `${result.confidence}%`, background: (CAT_META[result.category] || CAT_META.Others).color }} />
                    </div>
                  </div>
                  {/* Priority */}
                  <div style={{ background: (PRI_META[result.priority] || PRI_META.Low).bg, borderRadius: 8, padding: "14px" }}>
                    <div style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.4px", color: (PRI_META[result.priority] || PRI_META.Low).color, marginBottom: 6 }}>Priority</div>
                    <div style={{ fontWeight: 700, fontSize: "1rem", color: (PRI_META[result.priority] || PRI_META.Low).color }}>
                      {result.priority === "High" ? "🔴" : result.priority === "Medium" ? "🟡" : "🟢"} {result.priority} Priority
                    </div>
                    <div style={{ fontSize: "0.72rem", color: (PRI_META[result.priority] || PRI_META.Low).color, opacity: .7, marginTop: 4 }}>Determined via sentiment analysis</div>
                  </div>
                </div>
              </div>

              {/* Expected timeline */}
              <div className="card">
                <div className="card-header"><div className="card-title">📅 Expected Resolution</div></div>
                <div className="card-body" style={{ fontSize: "0.82rem", color: "#475569" }}>
                  {result.status === "Resolved" ? (
                    <div className="alert alert-success" style={{ margin: 0 }}>✅ This complaint has been resolved and closed.</div>
                  ) : (
                    <>
                      <div style={{ marginBottom: 10 }}>
                        <span style={{ fontWeight: 600, color: "#0a2558" }}>Expected within: </span>
                        {result.priority === "High" ? "24–48 hours" : result.priority === "Medium" ? "3–5 days" : "7–10 days"}
                      </div>
                      <div style={{ color: "#64748b", lineHeight: 1.7 }}>
                        {result.priority === "High"
                          ? "This is a high-priority complaint. The concerned department has been alerted for urgent action."
                          : result.priority === "Medium"
                          ? "Your complaint is being reviewed and will be addressed within the standard timeline."
                          : "Your complaint is queued for routine review by the concerned department."}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <button className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }} onClick={() => { setResult(null); setSearchId(""); }}>
                ← Search Another Complaint
              </button>
            </div>
          </div>
        )}

        {/* Empty state instructions */}
        {!result && !error && (
          <div className="card" style={{ maxWidth: 600, textAlign: "center" }}>
            <div className="card-body" style={{ padding: "48px 32px" }}>
              <div style={{ fontSize: "3rem", marginBottom: 16 }}>◎</div>
              <div style={{ fontFamily: "'EB Garamond', serif", fontSize: "1.2rem", color: "#0a2558", marginBottom: 8 }}>Enter your Complaint ID above</div>
              <div style={{ fontSize: "0.85rem", color: "#64748b", lineHeight: 1.7 }}>
                Your Complaint ID was provided on the submission receipt page. It is a numeric code starting with the date (e.g. <span style={{ fontFamily: "'DM Mono', monospace" }}>20240115120530001</span>).
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
