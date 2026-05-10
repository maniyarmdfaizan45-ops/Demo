import { useState } from "react";
import HomePage from "./pages/HomePage";
import SubmitPage from "./pages/SubmitPage";
import AdminPage from "./pages/AdminPage";
import HistoryPage from "./pages/HistoryPage";
import TrackerPage from "./pages/TrackerPage";
import "./index.css";

export default function App() {
  const [page, setPage] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Home", icon: "⌂" },
    { id: "submit", label: "File Complaint", icon: "✎" },
    { id: "tracker", label: "Track Status", icon: "◎" },
    { id: "history", label: "Complaints", icon: "≡" },
    { id: "admin", label: "Dashboard", icon: "▦" },
  ];

  return (
    <div className="app-shell">
      {/* Top Government Header Bar */}
      <div className="gov-topbar">
        <div className="gov-topbar-inner">
          <div className="gov-emblem">
            <div className="emblem-circle">
              <span>🏛</span>
            </div>
          </div>
          <div className="gov-title-block">
            <div className="gov-title">Government of India</div>
            <div className="gov-subtitle">Ministry of Urban Development &amp; Public Grievances</div>
          </div>
          <div className="gov-right">
            <div className="gov-tagline">AI-Powered Grievance Portal</div>
            <div className="gov-badge">OFFICIAL</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="main-nav">
        <div className="nav-inner">
          <div className="nav-brand" onClick={() => setPage("home")}>
            <span className="nav-brand-text">GrievanceAI Portal</span>
          </div>
          <div className={`nav-links ${mobileOpen ? "open" : ""}`}>
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => { setPage(item.id); setMobileOpen(false); }}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
          <button className="hamburger" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Breadcrumb */}
      <div className="breadcrumb-bar">
        <div className="breadcrumb-inner">
          <span onClick={() => setPage("home")} style={{ cursor: "pointer" }}>Home</span>
          {page !== "home" && (
            <>
              <span className="bc-sep">›</span>
              <span className="bc-current">
                {navItems.find(n => n.id === page)?.label}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Page Content */}
      <main className="page-main">
        {page === "home"    && <HomePage    onNavigate={setPage} />}
        {page === "submit"  && <SubmitPage  onNavigate={setPage} />}
        {page === "tracker" && <TrackerPage />}
        {page === "history" && <HistoryPage />}
        {page === "admin"   && <AdminPage />}
      </main>

      {/* Footer */}
      <footer className="gov-footer">
        <div className="footer-inner">
          <div className="footer-col">
            <div className="footer-logo">🏛 GrievanceAI Portal</div>
            <p>An AI-powered platform for efficient public grievance redressal using NLP and Machine Learning.</p>
          </div>
          <div className="footer-col">
            <div className="footer-heading">Quick Links</div>
            {navItems.map(n => (
              <div key={n.id} className="footer-link" onClick={() => setPage(n.id)}>{n.label}</div>
            ))}
          </div>
          <div className="footer-col">
            <div className="footer-heading">Technology Stack</div>
            <div className="footer-tech">React.js &amp; Vite</div>
            <div className="footer-tech">Python Flask</div>
            <div className="footer-tech">TF-IDF + Naive Bayes</div>
            <div className="footer-tech">TextBlob Sentiment</div>
            <div className="footer-tech">MongoDB / JSON DB</div>
          </div>
          <div className="footer-col">
            <div className="footer-heading">Contact</div>
            <div className="footer-tech">📞 1800-XXX-XXXX (Toll Free)</div>
            <div className="footer-tech">✉ grievance@gov.in</div>
            <div className="footer-tech">🕐 Mon–Sat, 9AM–6PM</div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2024 AI-Based Smart Public Grievance Management System. All Rights Reserved.</span>
          <span>Designed for Final Year Engineering Project Submission</span>
        </div>
      </footer>
    </div>
  );
}
