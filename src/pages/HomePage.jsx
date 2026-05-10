export default function HomePage({ onNavigate }) {
  const categories = [
    { icon: "💧", name: "Water Supply", desc: "Tap water, pipeline leaks, contamination, shortage", color: "#1d4ed8", bg: "#dbeafe" },
    { icon: "⚡", name: "Electricity", desc: "Power cuts, street lights, transformer issues", color: "#92400e", bg: "#fef3c7" },
    { icon: "🛣️", name: "Roads & Transport", desc: "Potholes, signals, footpath, drainage", color: "#5b21b6", bg: "#ede9fe" },
    { icon: "🗑️", name: "Garbage & Sanitation", desc: "Waste collection, open dumping, hygiene", color: "#14532d", bg: "#dcfce7" },
    { icon: "📋", name: "Others", desc: "Stray animals, encroachment, noise, parks", color: "#374151", bg: "#f1f5f9" },
  ];

  const stats = [
    { num: "1,24,832", label: "Total Complaints Filed" },
    { num: "89,240", label: "Complaints Resolved" },
    { num: "72%", label: "Resolution Rate" },
    { num: "4.2 Days", label: "Average Resolution Time" },
  ];

  const steps = [
    { icon: "✎", title: "Submit Complaint", desc: "Describe your grievance in simple language — English or regional." },
    { icon: "🤖", title: "AI Classification", desc: "Our NLP model instantly classifies category and assigns priority." },
    { icon: "📨", title: "Department Routing", desc: "Complaint routed to concerned department automatically." },
    { icon: "✔", title: "Resolution & Closure", desc: "Track progress in real time until resolved." },
  ];

  return (
    <div>
      {/* Notice Strip */}
      <div className="notice-strip">
        <span className="notice-label">NOTICE</span>
        <span>This portal uses Artificial Intelligence (TF-IDF + Naive Bayes) for automatic complaint classification. All complaints are stored securely and reviewed by concerned authorities.</span>
      </div>

      {/* Hero */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div style={{ display: "flex", gap: 40, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: 1 }}>
              <div className="hero-accent-line" />
              <h1>Smart Public Grievance<br />Management Portal</h1>
              <p style={{ marginBottom: 28 }}>
                An AI-powered platform to register, classify, and resolve public grievances efficiently. Powered by Natural Language Processing and Machine Learning.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="btn btn-accent" onClick={() => onNavigate("submit")}>
                  ✎ &nbsp;File a Complaint
                </button>
                <button className="btn btn-outline" style={{ color: "white", borderColor: "rgba(255,255,255,.4)" }} onClick={() => onNavigate("tracker")}>
                  ◎ &nbsp;Track Complaint
                </button>
              </div>
            </div>
            {/* Quick stats on hero */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, minWidth: 280 }}>
              {stats.map(s => (
                <div key={s.label} style={{
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.15)",
                  borderRadius: 8, padding: "14px 16px", backdropFilter: "blur(4px)"
                }}>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "1.3rem", fontWeight: 500, color: "white" }}>{s.num}</div>
                  <div style={{ fontSize: "0.72rem", color: "rgba(255,255,255,.6)", marginTop: 3 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Categories */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-title">Complaint Categories</div>
          <div className="section-sub">Select the relevant category when submitting your grievance — or let AI detect it automatically</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            {categories.map(cat => (
              <div key={cat.name} className="card" style={{ padding: "18px", cursor: "pointer", transition: "all .18s" }}
                onClick={() => onNavigate("submit")}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(10,37,88,.12)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = ""}>
                <div style={{ width: 44, height: 44, borderRadius: 8, background: cat.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", marginBottom: 10 }}>
                  {cat.icon}
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "#0a2558", marginBottom: 4 }}>{cat.name}</div>
                <div style={{ fontSize: "0.775rem", color: "#64748b" }}>{cat.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div style={{ marginBottom: 40 }}>
          <div className="section-title">How It Works</div>
          <div className="section-sub">A simple 4-step AI-powered grievance redressal process</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 0, position: "relative" }}>
            {steps.map((step, i) => (
              <div key={step.title} style={{ display: "flex", gap: 0, alignItems: "stretch" }}>
                <div className="card" style={{ flex: 1, padding: "22px", borderTop: "3px solid #1a4fba" }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%",
                    background: "#0a2558", color: "white",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "1rem", marginBottom: 12, fontWeight: 700,
                  }}>{i + 1}</div>
                  <div style={{ fontWeight: 600, marginBottom: 6, color: "#0a2558" }}>{step.title}</div>
                  <div style={{ fontSize: "0.82rem", color: "#64748b", lineHeight: 1.6 }}>{step.desc}</div>
                </div>
                {i < steps.length - 1 && (
                  <div style={{ display: "flex", alignItems: "center", padding: "0 4px", color: "#94a3b8", fontSize: "1.2rem" }}>›</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* AI Tech Info */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🤖 AI Technology Used</div>
            <span className="badge badge-blue">Final Year Project</span>
          </div>
          <div className="card-body">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
              {[
                { title: "TF-IDF Vectorization", desc: "Converts complaint text into numerical vectors, weighing rare meaningful words higher than common ones for better classification.", icon: "📊" },
                { title: "Naive Bayes Classifier", desc: "Probabilistic ML algorithm that predicts complaint category (Water, Electricity, Road, Garbage, Others) with confidence score.", icon: "🧠" },
                { title: "Sentiment Analysis", desc: "TextBlob library analyzes polarity of complaint text to determine priority level — High, Medium, or Low — automatically.", icon: "💬" },
                { title: "REST API Integration", desc: "Flask backend exposes /predict, /submit-complaint, /get-complaints and /dashboard-stats endpoints consumed by this React frontend.", icon: "🔌" },
              ].map(item => (
                <div key={item.title} style={{ display: "flex", gap: 12, padding: "14px", background: "#f7f9fc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                  <div style={{ fontSize: "1.6rem", flexShrink: 0 }}>{item.icon}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "#0a2558", marginBottom: 4 }}>{item.title}</div>
                    <div style={{ fontSize: "0.8rem", color: "#64748b", lineHeight: 1.6 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
