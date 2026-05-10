import { useState, useRef } from "react";
const API = "http://localhost:5000";

const CAT_META = {
  Water:       { icon: "💧", color: "#1d4ed8", bg: "#dbeafe" },
  Electricity: { icon: "⚡", color: "#92400e", bg: "#fef3c7" },
  Road:        { icon: "🛣️", color: "#5b21b6", bg: "#ede9fe" },
  Garbage:     { icon: "🗑️", color: "#14532d", bg: "#dcfce7" },
  Others:      { icon: "📋", color: "#374151", bg: "#f1f5f9" },
};
const PRI_META = {
  High:   { icon: "🔴", color: "#991b1b", bg: "#fee2e2", label: "Urgent — Action required immediately" },
  Medium: { icon: "🟡", color: "#92400e", bg: "#fef3c7", label: "Moderate — Will be addressed soon" },
  Low:    { icon: "🟢", color: "#14532d", bg: "#dcfce7", label: "Routine — Scheduled for review" },
};

export default function SubmitPage({ onNavigate }) {
  const [form, setForm] = useState({ name: "", phone: "", location: "", complaint: "" });
  const [prediction, setPrediction] = useState(null);
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const debounce = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (name === "complaint") {
      clearTimeout(debounce.current);
      if (value.length > 15) {
        debounce.current = setTimeout(() => livePredict(value), 700);
      } else {
        setPrediction(null);
      }
    }
  };

  const livePredict = async (text) => {
    try {
      const r = await fetch(`${API}/predict`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint: text })
      });
      const d = await r.json();
      if (d.category) setPrediction(d);
    } catch (_) {}
  };

  const handleSubmit = async () => {
    if (!form.complaint.trim() || form.complaint.length < 10) {
      setAlert({ type: "error", msg: "Please provide a detailed complaint (minimum 10 characters)." });
      return;
    }
    setLoading(true); setAlert(null);
    try {
      const r = await fetch(`${API}/submit-complaint`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const d = await r.json();
      if (d.success) { setSuccess(d.data); }
      else setAlert({ type: "error", msg: d.error || "Submission failed. Is the backend running?" });
    } catch (_) {
      setAlert({ type: "error", msg: "Cannot connect to backend server (http://localhost:5000). Please start Flask first." });
    } finally { setLoading(false); }
  };

  if (success) {
    const cm = CAT_META[success.category] || CAT_META.Others;
    const pm = PRI_META[success.priority] || PRI_META.Low;
    return (
      <div>
        <div className="page-hero" style={{ padding: "32px 0" }}>
          <div className="page-hero-inner">
            <div className="hero-accent-line" />
            <h1 style={{ fontSize: "1.6rem" }}>Complaint Registered Successfully</h1>
          </div>
        </div>
        <div className="container" style={{ maxWidth: 720 }}>
          <div className="alert alert-success" style={{ fontSize: "0.9rem" }}>
            ✅ Your complaint has been registered and AI-classified. Please save your Complaint ID for tracking.
          </div>
          <div className="card fade-up">
            <div className="card-header">
              <div className="card-title">📄 Complaint Receipt</div>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "0.8rem", color: "#1a4fba" }}>#{success.id}</span>
            </div>
            <div className="card-body">
              <div style={{ background: "#f7f9fc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "14px", marginBottom: 16, fontStyle: "italic", color: "#334155" }}>
                "{success.complaint}"
              </div>
              <div className="grid-2" style={{ marginBottom: 16 }}>
                <div style={{ background: cm.bg, borderRadius: 8, padding: "14px 16px" }}>
                  <div style={{ fontSize: "0.7rem", fontWeight: 700, color: cm.color, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>AI Predicted Category</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "1.5rem" }}>{cm.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: cm.color, fontSize: "1rem" }}>{success.category}</div>
                      <div style={{ fontSize: "0.72rem", color: cm.color, opacity: .7 }}>{success.confidence}% confidence</div>
                    </div>
                  </div>
                </div>
                <div style={{ background: pm.bg, borderRadius: 8, padding: "14px 16px" }}>
                  <div style={{ fontSize: "0.7rem", fontWeight: 700, color: pm.color, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>AI Priority Level</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "1.5rem" }}>{pm.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: pm.color, fontSize: "1rem" }}>{success.priority}</div>
                      <div style={{ fontSize: "0.72rem", color: pm.color, opacity: .7 }}>{pm.label}</div>
                    </div>
                  </div>
                </div>
              </div>
              <table style={{ width: "100%", fontSize: "0.845rem" }}>
                <tbody>
                  {[
                    ["Complainant", success.name || "Anonymous"],
                    ["Location", success.location || "Not provided"],
                    ["Status", success.status],
                    ["Date & Time", new Date(success.timestamp).toLocaleString("en-IN")],
                  ].map(([k, v]) => (
                    <tr key={k} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "9px 0", color: "#64748b", width: 140, fontWeight: 600, fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.3px" }}>{k}</td>
                      <td style={{ padding: "9px 0", color: "#0f172a" }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 20, padding: "12px 14px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 6, fontSize: "0.8rem", color: "#1e40af" }}>
                💡 <b>Save this ID:</b> <span style={{ fontFamily: "'DM Mono', monospace" }}>#{success.id}</span> — Use it to track your complaint status on the <b>Track Status</b> page.
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <button className="btn btn-primary" onClick={() => { setSuccess(null); setForm({ name: "", phone: "", location: "", complaint: "" }); setPrediction(null); }}>
              ✎ File Another Complaint
            </button>
            <button className="btn btn-outline" onClick={() => onNavigate("tracker")}>◎ Track This Complaint</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-hero" style={{ padding: "32px 0" }}>
        <div className="page-hero-inner">
          <div className="hero-accent-line" />
          <h1 style={{ fontSize: "1.6rem" }}>File a Public Grievance</h1>
          <p>Submit your complaint below. Our AI will automatically classify and prioritize it.</p>
        </div>
      </div>

      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
          {/* Form */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">📋 Complaint Details</div>
              <span style={{ fontSize: "0.75rem", color: "#64748b" }}>Fields marked * are required</span>
            </div>
            <div className="card-body">
              {alert && (
                <div className={`alert alert-${alert.type}`}>
                  {alert.type === "error" ? "⚠" : "✅"} {alert.msg}
                </div>
              )}
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="Enter your name" />
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input className="form-control" name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit mobile number" maxLength={10} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Area / Ward / Location</label>
                <input className="form-control" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Ward 12, MG Road, Bengaluru – 560001" />
              </div>
              <div className="form-group">
                <label className="form-label">Complaint Description <span>*</span></label>
                <textarea className="form-control" name="complaint" value={form.complaint} onChange={handleChange}
                  placeholder="Please describe your grievance in detail. Include what the problem is, since when it exists, and how it is affecting you and others..."
                  style={{ minHeight: 150 }} />
                <div className="form-hint">{form.complaint.length} characters · AI prediction activates after 15 characters</div>
              </div>

              <div style={{ background: "#f7f9fc", border: "1px solid #e2e8f0", borderRadius: 6, padding: "12px 14px", marginBottom: 18, fontSize: "0.8rem", color: "#475569" }}>
                <b>Declaration:</b> I hereby declare that the information provided above is true to the best of my knowledge. I understand that filing a false complaint is an offence.
              </div>

              <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px" }} onClick={handleSubmit} disabled={loading}>
                {loading ? <><span className="spinner" /> &nbsp;Submitting &amp; Classifying...</> : "✎ Submit Complaint"}
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Live AI Result */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">🤖 AI Preview</div>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>Live</span>
              </div>
              <div className="card-body">
                {prediction ? (
                  <div className="fade-up">
                    <div className="ai-chip">
                      <span className="ai-chip-icon">{(CAT_META[prediction.category] || CAT_META.Others).icon}</span>
                      <div style={{ flex: 1 }}>
                        <div className="ai-chip-label">Predicted Category</div>
                        <div className="ai-chip-value">{prediction.category}</div>
                        <div className="conf-bar"><div className="conf-fill" style={{ width: `${prediction.confidence}%` }} /></div>
                        <div style={{ fontSize: "0.7rem", color: "#64748b", marginTop: 3 }}>{prediction.confidence}% confidence</div>
                      </div>
                    </div>
                    <div className="ai-chip">
                      <span className="ai-chip-icon">{(PRI_META[prediction.priority] || PRI_META.Low).icon}</span>
                      <div>
                        <div className="ai-chip-label">Priority Level</div>
                        <div className="ai-chip-value" style={{ color: (PRI_META[prediction.priority] || PRI_META.Low).color }}>
                          {prediction.priority}
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "#64748b" }}>Via sentiment analysis</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "28px 16px", color: "#94a3b8" }}>
                    <div style={{ fontSize: "2rem", marginBottom: 8 }}>✍️</div>
                    <div style={{ fontSize: "0.82rem" }}>Start typing your complaint to see live AI classification</div>
                  </div>
                )}
              </div>
            </div>

            {/* Tips */}
            <div className="card">
              <div className="card-header"><div className="card-title">📌 Filing Tips</div></div>
              <div className="card-body" style={{ fontSize: "0.8rem", color: "#475569", lineHeight: 2 }}>
                <div>✓ Be specific about the problem location</div>
                <div>✓ Mention since when the issue exists</div>
                <div>✓ Describe the impact on residents</div>
                <div>✓ Use urgent keywords for faster action</div>
                <div>✓ Save your Complaint ID after submission</div>
              </div>
            </div>

            {/* Helpline */}
            <div className="card" style={{ background: "#0a2558", border: "none" }}>
              <div className="card-body" style={{ color: "white", textAlign: "center" }}>
                <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,.5)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Helpline</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 700, fontFamily: "'DM Mono', monospace", color: "#f0a500" }}>1800-XXX-XXXX</div>
                <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,.5)", marginTop: 4 }}>Mon–Sat · 9AM to 6PM · Toll Free</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
