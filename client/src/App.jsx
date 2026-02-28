import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const USERS = [
  { id: 1, name: "Dr. Ahsan Raza", email: "doctor@clinic.com", password: "doctor123", role: "doctor", avatar: "AR", specialty: "General Physician" },
  { id: 2, name: "Fatima Zahra", email: "admin@clinic.com", password: "admin123", role: "admin", avatar: "FZ" },
  { id: 3, name: "Usman Ali", email: "receptionist@clinic.com", password: "rec123", role: "receptionist", avatar: "UA" },
  { id: 4, name: "Sara Khan", email: "patient@clinic.com", password: "patient123", role: "patient", avatar: "SK", age: 28, blood: "B+" },
];

const INIT_PATIENTS = [
  { id: 1, name: "Sara Khan", age: 28, gender: "Female", phone: "0300-1234567", blood: "B+", address: "Karachi", email: "patient@clinic.com" },
  { id: 2, name: "Ahmed Malik", age: 45, gender: "Male", phone: "0312-9876543", blood: "O+", address: "Lahore", email: "ahmed@mail.com" },
  { id: 3, name: "Zara Hussain", age: 32, gender: "Female", phone: "0333-5556666", blood: "A-", address: "Islamabad", email: "zara@mail.com" },
];

const INIT_APPOINTMENTS = [
  { id: 1, patientId: 1, patientName: "Sara Khan", doctorId: 1, doctorName: "Dr. Ahsan Raza", date: "2026-03-02", time: "10:00", status: "scheduled", reason: "Fever & Cough" },
  { id: 2, patientId: 2, patientName: "Ahmed Malik", doctorId: 1, doctorName: "Dr. Ahsan Raza", date: "2026-03-02", time: "11:00", status: "completed", reason: "Blood Pressure Check" },
  { id: 3, patientId: 3, patientName: "Zara Hussain", doctorId: 1, doctorName: "Dr. Ahsan Raza", date: "2026-03-03", time: "09:30", status: "scheduled", reason: "Routine Checkup" },
];

const INIT_PRESCRIPTIONS = [
  {
    id: 1, patientId: 1, patientName: "Sara Khan", doctorId: 1, doctorName: "Dr. Ahsan Raza",
    date: "2026-02-25", diagnosis: "Viral Fever with Upper Respiratory Infection",
    medicines: [
      { name: "Paracetamol 500mg", dosage: "1 tablet 3x daily", duration: "5 days" },
      { name: "Amoxicillin 250mg", dosage: "1 capsule 2x daily", duration: "7 days" },
      { name: "ORS Sachet", dosage: "1 sachet after each loose motion", duration: "As needed" },
    ],
    notes: "Rest, drink plenty of water. Avoid cold beverages.",
    aiExplanation: "You have a viral fever with throat infection. The medicines will reduce fever and fight bacteria. Make sure to complete the full course of antibiotics.",
    aiEnabled: true,
  },
];

const PLANS = [
  { id: 1, name: "Starter", price: 2999, currency: "PKR", period: "month", features: ["1 Doctor", "Up to 100 patients", "Basic analytics", "Email support"] },
  { id: 2, name: "Professional", price: 7999, currency: "PKR", period: "month", features: ["5 Doctors", "Unlimited patients", "Advanced analytics", "AI diagnosis assist", "Priority support"], popular: true },
  { id: 3, name: "Enterprise", price: 19999, currency: "PKR", period: "month", features: ["Unlimited Doctors", "Unlimited patients", "Full AI suite", "Custom branding", "Dedicated support", "API access"] },
];

// ─── THEME ────────────────────────────────────────────────────────────────────
const T = {
  bg: "#060a12", surface: "#0d1420", card: "#111c2e", border: "#1a2840",
  accent: "#0ea5e9", accent2: "#6366f1", green: "#10b981", amber: "#f59e0b",
  red: "#ef4444", pink: "#ec4899", text: "#e2e8f0", muted: "#4b6080", subtle: "#1e3050",
};

const ROLE_COLORS = { admin: "#6366f1", doctor: "#0ea5e9", receptionist: "#10b981", patient: "#ec4899" };
const ROLE_ICONS = { admin: "⬡", doctor: "⚕", receptionist: "◈", patient: "◉" };

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const Avatar = ({ initials, color = T.accent, size = 36 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%", display: "flex", alignItems: "center",
    justifyContent: "center", fontWeight: 800, fontSize: size * 0.33,
    background: `linear-gradient(135deg,${color}40,${color}20)`,
    border: `1.5px solid ${color}60`, color, flexShrink: 0,
    fontFamily: "'Syne', sans-serif",
  }}>{initials}</div>
);

const Badge = ({ children, color = T.accent }) => (
  <span style={{
    fontSize: "0.6rem", padding: "0.15rem 0.45rem", borderRadius: 3, fontWeight: 700,
    background: color + "20", color, border: `1px solid ${color}40`,
    textTransform: "uppercase", letterSpacing: "0.08em",
  }}>{children}</span>
);

const Btn = ({ children, onClick, variant = "primary", small = false, style: s = {} }) => {
  const base = {
    padding: small ? "0.35rem 0.8rem" : "0.55rem 1.2rem",
    borderRadius: 6, border: "none", cursor: "pointer", fontWeight: 700,
    fontSize: small ? "0.72rem" : "0.8rem", transition: "all 0.2s",
    fontFamily: "inherit", letterSpacing: "0.03em", ...s,
  };
  const variants = {
    primary: { background: `linear-gradient(135deg,${T.accent2},${T.accent})`, color: "#fff" },
    ghost: { background: "transparent", color: T.muted, border: `1px solid ${T.border}` },
    danger: { background: T.red + "20", color: T.red, border: `1px solid ${T.red}40` },
    success: { background: T.green + "20", color: T.green, border: `1px solid ${T.green}40` },
    amber: { background: T.amber + "20", color: T.amber, border: `1px solid ${T.amber}40` },
  };
  return <button style={{ ...base, ...variants[variant] }} onClick={onClick}>{children}</button>;
};

const Input = ({ label, value, onChange, type = "text", placeholder = "" }) => (
  <div style={{ marginBottom: "1rem" }}>
    {label && <label style={{ display: "block", fontSize: "0.72rem", color: T.muted, marginBottom: 5, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</label>}
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{
        width: "100%", padding: "0.6rem 0.9rem", background: T.bg, border: `1px solid ${T.border}`,
        borderRadius: 6, color: T.text, fontSize: "0.85rem", outline: "none", fontFamily: "inherit",
        boxSizing: "border-box", transition: "border-color 0.2s",
      }}
      onFocus={e => e.target.style.borderColor = T.accent}
      onBlur={e => e.target.style.borderColor = T.border}
    />
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: "1rem" }}>
    {label && <label style={{ display: "block", fontSize: "0.72rem", color: T.muted, marginBottom: 5, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</label>}
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", padding: "0.6rem 0.9rem", background: T.bg, border: `1px solid ${T.border}`,
        borderRadius: 6, color: T.text, fontSize: "0.85rem", outline: "none", fontFamily: "inherit",
        boxSizing: "border-box",
      }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const Card = ({ children, style: s = {} }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "1.25rem", ...s }}>
    {children}
  </div>
);

const StatCard = ({ icon, label, value, color = T.accent, sub }) => (
  <div style={{
    background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "1.25rem",
    borderTop: `3px solid ${color}`,
  }}>
    <div style={{ fontSize: "1.4rem", marginBottom: 8 }}>{icon}</div>
    <div style={{ fontSize: "1.8rem", fontWeight: 800, color, fontFamily: "'Syne',sans-serif", lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: "0.72rem", color: T.muted, marginTop: 4 }}>{label}</div>
    {sub && <div style={{ fontSize: "0.68rem", color, marginTop: 4 }}>{sub}</div>}
  </div>
);

const SectionTitle = ({ children, action }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
    <h2 style={{ fontSize: "1.1rem", fontWeight: 800, fontFamily: "'Syne',sans-serif", color: T.text, margin: 0 }}>{children}</h2>
    {action}
  </div>
);

const Modal = ({ title, children, onClose }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
    onClick={onClose}>
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "1.75rem", maxWidth: 520, width: "100%", maxHeight: "90vh", overflowY: "auto" }}
      onClick={e => e.stopPropagation()}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <h3 style={{ margin: 0, fontFamily: "'Syne',sans-serif", fontSize: "1.05rem", fontWeight: 800 }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", fontSize: "1.2rem" }}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

// ─── MINI CHART ───────────────────────────────────────────────────────────────
const BarChart = ({ data, color = T.accent }) => {
  const max = Math.max(...data.map(d => d.v));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{
            width: "100%", background: `linear-gradient(180deg,${color},${color}60)`,
            borderRadius: "3px 3px 0 0", height: `${(d.v / max) * 70}px`,
            minHeight: 4, transition: "height 0.5s",
          }} />
          <span style={{ fontSize: "0.58rem", color: T.muted }}>{d.l}</span>
        </div>
      ))}
    </div>
  );
};

// ─── AI DIAGNOSE ──────────────────────────────────────────────────────────────
const AI_RESPONSES = [
  "Based on the symptoms described, this appears consistent with a viral upper respiratory infection. Recommended: rest, hydration, antipyretics for fever management. Monitor for bacterial superinfection.",
  "Symptom pattern suggests possible hypertension-related headache. Consider BP monitoring, lifestyle modifications. Rule out secondary causes if persistent.",
  "Presentation is consistent with Type 2 Diabetes Mellitus. Recommend HbA1c, fasting glucose, lipid panel. Consider metformin as first-line therapy after lifestyle intervention.",
  "Symptoms suggest Acute Gastroenteritis, likely viral etiology. Recommend oral rehydration, bland diet. Antibiotics not indicated unless bacterial cause confirmed.",
  "Clinical picture consistent with mild Anxiety Disorder. Consider CBT referral, lifestyle modifications. Pharmacotherapy if symptoms persist >4 weeks.",
];

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("doctor@clinic.com");
  const [password, setPassword] = useState("doctor123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const DEMOS = [
    { label: "Admin", email: "admin@clinic.com", pass: "admin123", color: ROLE_COLORS.admin },
    { label: "Doctor", email: "doctor@clinic.com", pass: "doctor123", color: ROLE_COLORS.doctor },
    { label: "Receptionist", email: "receptionist@clinic.com", pass: "rec123", color: ROLE_COLORS.receptionist },
    { label: "Patient", email: "patient@clinic.com", pass: "patient123", color: ROLE_COLORS.patient },
  ];

  const handleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      const user = USERS.find(u => u.email === email && u.password === password);
      if (user) { setError(""); onLogin(user); }
      else { setError("Invalid credentials. Try a demo account below."); }
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", fontFamily: "'DM Mono','Fira Code',monospace" }}>
      <div style={{ position: "fixed", inset: 0, background: "radial-gradient(ellipse 70% 50% at 30% 20%,rgba(99,102,241,0.1),transparent), radial-gradient(ellipse 50% 40% at 80% 80%,rgba(14,165,233,0.08),transparent)", pointerEvents: "none" }} />
      <div style={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 60, height: 60, background: `linear-gradient(135deg,${T.accent2},${T.accent})`, borderRadius: 16, fontSize: "1.6rem", marginBottom: "1rem", boxShadow: `0 0 30px ${T.accent}40` }}>⚕</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: "1.9rem", fontWeight: 900, background: `linear-gradient(135deg,#fff,${T.accent})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", margin: 0 }}>MedCore SaaS</h1>
          <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 6 }}>AI-Powered Clinic Management Platform</p>
        </div>

        <Card>
          <h3 style={{ margin: "0 0 1.25rem", fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: "1rem" }}>Sign In</h3>
          <Input label="Email" value={email} onChange={setEmail} type="email" placeholder="your@email.com" />
          <Input label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••" />
          {error && <div style={{ color: T.red, fontSize: "0.75rem", marginBottom: "1rem", background: T.red + "15", padding: "0.5rem 0.75rem", borderRadius: 5 }}>{error}</div>}
          <Btn onClick={handleLogin} style={{ width: "100%" }}>
            {loading ? "Authenticating..." : "Sign In →"}
          </Btn>
        </Card>

        {/* Demo Logins */}
        <div style={{ marginTop: "1.25rem" }}>
          <p style={{ textAlign: "center", color: T.muted, fontSize: "0.7rem", marginBottom: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>Quick Demo Access</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {DEMOS.map(d => (
              <button key={d.label} onClick={() => { setEmail(d.email); setPassword(d.pass); }}
                style={{ padding: "0.6rem", background: d.color + "10", border: `1px solid ${d.color}30`, borderRadius: 8, color: d.color, cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, fontFamily: "inherit", transition: "all 0.2s" }}>
                {ROLE_ICONS[d.label.toLowerCase()]} {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ user, activeTab, setActiveTab, onLogout, collapsed, setCollapsed }) {
  const NAV = {
    admin: [
      { id: "dashboard", icon: "▦", label: "Dashboard" },
      { id: "doctors", icon: "⚕", label: "Doctors" },
      { id: "receptionists", icon: "◈", label: "Receptionists" },
      { id: "patients", icon: "◉", label: "Patients" },
      { id: "analytics", icon: "▲", label: "Analytics" },
      { id: "plans", icon: "◆", label: "Subscriptions" },
    ],
    doctor: [
      { id: "dashboard", icon: "▦", label: "Dashboard" },
      { id: "appointments", icon: "◷", label: "Appointments" },
      { id: "patients", icon: "◉", label: "My Patients" },
      { id: "prescriptions", icon: "☰", label: "Prescriptions" },
      { id: "ai_assist", icon: "✦", label: "AI Assist" },
      { id: "analytics", icon: "▲", label: "My Stats" },
    ],
    receptionist: [
      { id: "dashboard", icon: "▦", label: "Dashboard" },
      { id: "patients", icon: "◉", label: "Patients" },
      { id: "appointments", icon: "◷", label: "Appointments" },
      { id: "schedule", icon: "⊞", label: "Daily Schedule" },
    ],
    patient: [
      { id: "dashboard", icon: "▦", label: "My Health" },
      { id: "appointments", icon: "◷", label: "Appointments" },
      { id: "prescriptions", icon: "☰", label: "Prescriptions" },
      { id: "profile", icon: "◉", label: "My Profile" },
    ],
  };

  const nav = NAV[user.role] || [];
  const roleColor = ROLE_COLORS[user.role];

  return (
    <aside style={{
      width: collapsed ? 60 : 220, minHeight: "100vh", background: T.surface,
      borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column",
      transition: "width 0.3s", flexShrink: 0, position: "relative",
    }}>
      {/* Logo */}
      <div style={{ padding: collapsed ? "1.25rem 0" : "1.25rem 1rem", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "space-between" }}>
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 32, height: 32, background: `linear-gradient(135deg,${T.accent2},${T.accent})`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>⚕</div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "0.95rem", color: T.text }}>MedCore</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)}
          style={{ background: "none", border: `1px solid ${T.border}`, borderRadius: 6, color: T.muted, cursor: "pointer", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem" }}>
          {collapsed ? "▶" : "◀"}
        </button>
      </div>

      {/* User */}
      {!collapsed && (
        <div style={{ padding: "1rem", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar initials={user.avatar} color={roleColor} size={36} />
            <div>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: T.text, lineHeight: 1.2 }}>{user.name}</div>
              <Badge color={roleColor}>{user.role}</Badge>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.75rem 0" }}>
        {nav.map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id)}
            style={{
              width: "100%", padding: collapsed ? "0.75rem" : "0.65rem 1rem", border: "none",
              background: activeTab === item.id ? roleColor + "18" : "transparent",
              color: activeTab === item.id ? roleColor : T.muted,
              display: "flex", alignItems: "center", gap: 10, cursor: "pointer",
              fontFamily: "inherit", fontSize: "0.82rem", fontWeight: activeTab === item.id ? 700 : 500,
              borderLeft: activeTab === item.id ? `3px solid ${roleColor}` : "3px solid transparent",
              transition: "all 0.2s", justifyContent: collapsed ? "center" : "flex-start",
            }}>
            <span style={{ fontSize: "0.9rem", flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: "0.75rem", borderTop: `1px solid ${T.border}` }}>
        <button onClick={onLogout}
          style={{ width: "100%", padding: "0.6rem", background: T.red + "10", border: `1px solid ${T.red}25`, borderRadius: 7, color: T.red, cursor: "pointer", fontFamily: "inherit", fontSize: "0.75rem", fontWeight: 700 }}>
          {collapsed ? "⏻" : "⏻ Sign Out"}
        </button>
      </div>
    </aside>
  );
}

// ─── ADMIN DASHBOARD ─────────────────────────────────────────────────────────
function AdminDashboard({ patients, appointments }) {
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.6rem", margin: 0, background: `linear-gradient(135deg,#fff,${ROLE_COLORS.admin})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Admin Dashboard</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>System overview & operations</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "1rem", marginBottom: "1.75rem" }}>
        <StatCard icon="👨‍⚕️" label="Active Doctors" value="3" color={T.accent} sub="+1 this month" />
        <StatCard icon="🗂️" label="Receptionists" value="2" color={T.accent2} />
        <StatCard icon="👥" label="Total Patients" value={patients.length} color={T.green} sub="+5 this week" />
        <StatCard icon="📅" label="Appointments Today" value={appointments.filter(a => a.date === "2026-03-02").length} color={T.amber} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <Card>
          <SectionTitle>Weekly Appointments</SectionTitle>
          <BarChart data={[{l:"Mon",v:8},{l:"Tue",v:12},{l:"Wed",v:6},{l:"Thu",v:15},{l:"Fri",v:10},{l:"Sat",v:4},{l:"Sun",v:2}]} color={T.accent} />
        </Card>
        <Card>
          <SectionTitle>Revenue This Month</SectionTitle>
          <BarChart data={[{l:"W1",v:45000},{l:"W2",v:62000},{l:"W3",v:38000},{l:"W4",v:71000}]} color={T.green} />
          <div style={{ marginTop: 12, fontSize: "0.75rem", color: T.muted }}>Total: <span style={{ color: T.green, fontWeight: 700 }}>PKR 2,16,000</span></div>
        </Card>
      </div>
      <Card style={{ marginTop: "1rem" }}>
        <SectionTitle>Recent System Activity</SectionTitle>
        {[
          { msg: "New patient registered: Sara Khan", time: "2 min ago", color: T.green },
          { msg: "Dr. Ahsan completed appointment #APT-002", time: "15 min ago", color: T.accent },
          { msg: "Prescription PDF downloaded by patient", time: "1 hr ago", color: T.accent2 },
          { msg: "AI assist used — 3 queries today", time: "2 hr ago", color: T.amber },
        ].map((a, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0", borderBottom: i < 3 ? `1px solid ${T.border}` : "none" }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: a.color, flexShrink: 0 }} />
              <span style={{ fontSize: "0.8rem" }}>{a.msg}</span>
            </div>
            <span style={{ fontSize: "0.7rem", color: T.muted, whiteSpace: "nowrap", marginLeft: 12 }}>{a.time}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── MANAGE USERS (Doctors / Receptionists) ───────────────────────────────────
function ManageUsers({ type }) {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [specialty, setSpecialty] = useState("General Physician");
  const [list, setList] = useState(type === "doctors"
    ? [{ id: 1, name: "Dr. Ahsan Raza", email: "doctor@clinic.com", specialty: "General Physician", status: "active", patients: 45 },
    { id: 2, name: "Dr. Nadia Imam", email: "nadia@clinic.com", specialty: "Cardiologist", status: "active", patients: 32 }]
    : [{ id: 1, name: "Usman Ali", email: "receptionist@clinic.com", status: "active", joined: "Jan 2026" }]
  );

  const add = () => {
    if (!name || !email) return;
    setList([...list, { id: Date.now(), name, email, specialty, status: "active", patients: 0, joined: "Mar 2026" }]);
    setName(""); setEmail(""); setShowModal(false);
  };

  const color = type === "doctors" ? T.accent : T.green;
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>{type === "doctors" ? "Manage Doctors" : "Manage Receptionists"}</h1>
      </div>
      <Card>
        <SectionTitle action={<Btn small onClick={() => setShowModal(true)}>+ Add {type === "doctors" ? "Doctor" : "Receptionist"}</Btn>}>
          {type === "doctors" ? "Doctors" : "Receptionists"} ({list.length})
        </SectionTitle>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                {["Name", "Email", type === "doctors" ? "Specialty" : "Joined", type === "doctors" ? "Patients" : "", "Status", "Action"].map(h => (
                  <th key={h} style={{ padding: "0.6rem 0.75rem", textAlign: "left", fontSize: "0.68rem", color: T.muted, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map(u => (
                <tr key={u.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: "0.75rem", fontSize: "0.85rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar initials={u.name.split(" ").map(n => n[0]).join("").slice(0, 2)} color={color} size={30} />
                      {u.name}
                    </div>
                  </td>
                  <td style={{ padding: "0.75rem", fontSize: "0.8rem", color: T.muted }}>{u.email}</td>
                  <td style={{ padding: "0.75rem", fontSize: "0.8rem" }}>{type === "doctors" ? u.specialty : u.joined}</td>
                  {type === "doctors" && <td style={{ padding: "0.75rem", fontSize: "0.8rem", color: T.accent }}>{u.patients}</td>}
                  <td style={{ padding: "0.75rem" }}><Badge color={u.status === "active" ? T.green : T.red}>{u.status}</Badge></td>
                  <td style={{ padding: "0.75rem" }}>
                    <Btn small variant="danger" onClick={() => setList(list.filter(x => x.id !== u.id))}>Remove</Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {showModal && (
        <Modal title={`Add ${type === "doctors" ? "Doctor" : "Receptionist"}`} onClose={() => setShowModal(false)}>
          <Input label="Full Name" value={name} onChange={setName} placeholder="Dr. ..." />
          <Input label="Email" value={email} onChange={setEmail} type="email" />
          {type === "doctors" && <Input label="Specialty" value={specialty} onChange={setSpecialty} />}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={add}>Add</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── SUBSCRIPTION PLANS ───────────────────────────────────────────────────────
function SubscriptionPlans() {
  const [current, setCurrent] = useState(2);
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>Subscription Plans</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>Manage clinic subscriptions (simulation)</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1.25rem" }}>
        {PLANS.map(plan => (
          <div key={plan.id} style={{
            border: `1px solid ${current === plan.id ? T.accent : T.border}`,
            borderRadius: 14, padding: "1.5rem", background: T.card, position: "relative",
            boxShadow: current === plan.id ? `0 0 20px ${T.accent}20` : "none",
            transition: "all 0.3s",
          }}>
            {plan.popular && <div style={{ position: "absolute", top: -1, right: 20, background: `linear-gradient(135deg,${T.accent2},${T.accent})`, color: "#fff", fontSize: "0.6rem", padding: "0.2rem 0.6rem", borderRadius: "0 0 6px 6px", fontWeight: 700, letterSpacing: "0.08em" }}>POPULAR</div>}
            {current === plan.id && <div style={{ position: "absolute", top: -1, left: 20, background: T.green + "30", border: `1px solid ${T.green}50`, color: T.green, fontSize: "0.6rem", padding: "0.2rem 0.6rem", borderRadius: "0 0 6px 6px", fontWeight: 700 }}>ACTIVE</div>}
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.1rem", marginBottom: 8 }}>{plan.name}</div>
            <div style={{ marginBottom: "1.25rem" }}>
              <span style={{ fontSize: "1.8rem", fontWeight: 800, color: T.accent, fontFamily: "'Syne',sans-serif" }}>PKR {plan.price.toLocaleString()}</span>
              <span style={{ fontSize: "0.75rem", color: T.muted }}>/{plan.period}</span>
            </div>
            <ul style={{ listStyle: "none", padding: 0, marginBottom: "1.25rem" }}>
              {plan.features.map(f => (
                <li key={f} style={{ fontSize: "0.78rem", color: T.muted, padding: "0.3rem 0", borderBottom: `1px solid ${T.border}` }}>
                  <span style={{ color: T.green, marginRight: 8 }}>✓</span>{f}
                </li>
              ))}
            </ul>
            <Btn onClick={() => setCurrent(plan.id)} style={{ width: "100%" }} variant={current === plan.id ? "success" : "primary"}>
              {current === plan.id ? "✓ Current Plan" : "Switch Plan"}
            </Btn>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── PATIENTS LIST ────────────────────────────────────────────────────────────
function PatientsList({ patients, setPatients, showAdd = true }) {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", gender: "Male", phone: "", blood: "O+", address: "", email: "" });

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search));

  const add = () => {
    if (!form.name || !form.phone) return;
    setPatients([...patients, { ...form, id: Date.now(), age: parseInt(form.age) || 0 }]);
    setForm({ name: "", age: "", gender: "Male", phone: "", blood: "O+", address: "", email: "" });
    setShowModal(false);
  };

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>Patients</h1>
      </div>
      <Card>
        <div style={{ display: "flex", gap: 10, marginBottom: "1.25rem", flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search by name or phone..."
            style={{ flex: 1, minWidth: 200, padding: "0.55rem 0.9rem", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 7, color: T.text, fontSize: "0.82rem", outline: "none", fontFamily: "inherit" }} />
          {showAdd && <Btn onClick={() => setShowModal(true)}>+ Register Patient</Btn>}
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                {["Patient", "Age", "Gender", "Phone", "Blood", "Address"].map(h => (
                  <th key={h} style={{ padding: "0.6rem 0.75rem", textAlign: "left", fontSize: "0.68rem", color: T.muted, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                  <td style={{ padding: "0.75rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar initials={p.name.split(" ").map(n => n[0]).join("").slice(0, 2)} color={T.pink} size={30} />
                      <div>
                        <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: "0.7rem", color: T.muted }}>{p.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "0.75rem", fontSize: "0.82rem" }}>{p.age}y</td>
                  <td style={{ padding: "0.75rem" }}><Badge color={p.gender === "Female" ? T.pink : T.accent}>{p.gender}</Badge></td>
                  <td style={{ padding: "0.75rem", fontSize: "0.82rem", color: T.muted }}>{p.phone}</td>
                  <td style={{ padding: "0.75rem" }}><Badge color={T.red}>{p.blood}</Badge></td>
                  <td style={{ padding: "0.75rem", fontSize: "0.8rem", color: T.muted }}>{p.address}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: T.muted, fontSize: "0.82rem" }}>No patients found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <Modal title="Register New Patient" onClose={() => setShowModal(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
            <div style={{ gridColumn: "1/-1" }}><Input label="Full Name *" value={form.name} onChange={v => setForm({ ...form, name: v })} /></div>
            <Input label="Age" value={form.age} onChange={v => setForm({ ...form, age: v })} type="number" />
            <Select label="Gender" value={form.gender} onChange={v => setForm({ ...form, gender: v })} options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
            <Input label="Phone *" value={form.phone} onChange={v => setForm({ ...form, phone: v })} />
            <Select label="Blood Group" value={form.blood} onChange={v => setForm({ ...form, blood: v })} options={["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(b => ({ value: b, label: b }))} />
            <div style={{ gridColumn: "1/-1" }}><Input label="Address" value={form.address} onChange={v => setForm({ ...form, address: v })} /></div>
            <div style={{ gridColumn: "1/-1" }}><Input label="Email" value={form.email} onChange={v => setForm({ ...form, email: v })} type="email" /></div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={add}>Register Patient</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── APPOINTMENTS ─────────────────────────────────────────────────────────────
function Appointments({ appointments, setAppointments, patients, role }) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientName: "", date: "2026-03-05", time: "10:00", reason: "" });
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? appointments : appointments.filter(a => a.status === filter);
  const statusColor = { scheduled: T.amber, completed: T.green, cancelled: T.red };

  const book = () => {
    if (!form.patientName || !form.date) return;
    setAppointments([...appointments, {
      id: Date.now(), patientId: Date.now(), patientName: form.patientName,
      doctorId: 1, doctorName: "Dr. Ahsan Raza",
      date: form.date, time: form.time, status: "scheduled", reason: form.reason,
    }]);
    setForm({ patientName: "", date: "2026-03-05", time: "10:00", reason: "" });
    setShowModal(false);
  };

  const updateStatus = (id, status) => setAppointments(appointments.map(a => a.id === id ? { ...a, status } : a));

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>Appointments</h1>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: "1.25rem", flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {["all", "scheduled", "completed", "cancelled"].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{ padding: "0.35rem 0.75rem", borderRadius: 5, border: `1px solid ${filter === s ? T.accent : T.border}`, background: filter === s ? T.accent + "15" : "transparent", color: filter === s ? T.accent : T.muted, cursor: "pointer", fontSize: "0.72rem", fontWeight: 700, fontFamily: "inherit", textTransform: "capitalize" }}>{s}</button>
          ))}
        </div>
        {(role === "receptionist" || role === "admin") && (
          <Btn small onClick={() => setShowModal(true)} style={{ marginLeft: "auto" }}>+ Book Appointment</Btn>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {filtered.map(a => (
          <Card key={a.id} style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <div style={{ width: 46, height: 46, borderRadius: 10, background: statusColor[a.status] + "18", border: `1px solid ${statusColor[a.status]}40`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: "0.65rem", fontWeight: 800, color: statusColor[a.status] }}>{new Date(a.date).toLocaleString("default", { month: "short" }).toUpperCase()}</span>
              <span style={{ fontSize: "1.1rem", fontWeight: 900, color: statusColor[a.status], lineHeight: 1 }}>{new Date(a.date).getDate()}</span>
            </div>
            <div style={{ flex: 1, minWidth: 150 }}>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{a.patientName}</div>
              <div style={{ fontSize: "0.75rem", color: T.muted }}>{a.time} · {a.doctorName}</div>
              <div style={{ fontSize: "0.75rem", color: T.muted, marginTop: 2 }}>{a.reason}</div>
            </div>
            <Badge color={statusColor[a.status]}>{a.status}</Badge>
            {role === "doctor" && a.status === "scheduled" && (
              <div style={{ display: "flex", gap: 6 }}>
                <Btn small variant="success" onClick={() => updateStatus(a.id, "completed")}>✓ Complete</Btn>
                <Btn small variant="danger" onClick={() => updateStatus(a.id, "cancelled")}>✕ Cancel</Btn>
              </div>
            )}
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card style={{ textAlign: "center", padding: "2.5rem", color: T.muted, fontSize: "0.85rem" }}>
            No appointments found
          </Card>
        )}
      </div>

      {showModal && (
        <Modal title="Book Appointment" onClose={() => setShowModal(false)}>
          <Select label="Patient" value={form.patientName} onChange={v => setForm({ ...form, patientName: v })}
            options={[{ value: "", label: "Select patient..." }, ...patients.map(p => ({ value: p.name, label: p.name }))]} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
            <Input label="Date" value={form.date} onChange={v => setForm({ ...form, date: v })} type="date" />
            <Input label="Time" value={form.time} onChange={v => setForm({ ...form, time: v })} type="time" />
          </div>
          <Input label="Reason" value={form.reason} onChange={v => setForm({ ...form, reason: v })} placeholder="Chief complaint..." />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={book}>Book Appointment</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── PRESCRIPTIONS ────────────────────────────────────────────────────────────
function Prescriptions({ prescriptions, setPrescriptions, patients, role }) {
  const [showModal, setShowModal] = useState(false);
  const [viewPx, setViewPx] = useState(null);
  const [form, setForm] = useState({ patientName: "", diagnosis: "", notes: "", medicines: [{ name: "", dosage: "", duration: "" }] });

  const addMed = () => setForm({ ...form, medicines: [...form.medicines, { name: "", dosage: "", duration: "" }] });
  const updateMed = (i, field, val) => {
    const meds = [...form.medicines];
    meds[i] = { ...meds[i], [field]: val };
    setForm({ ...form, medicines: meds });
  };

  const save = () => {
    if (!form.patientName || !form.diagnosis) return;
    setPrescriptions([...prescriptions, {
      id: Date.now(), patientId: Date.now(), patientName: form.patientName,
      doctorId: 1, doctorName: "Dr. Ahsan Raza",
      date: new Date().toISOString().split("T")[0],
      diagnosis: form.diagnosis, medicines: form.medicines, notes: form.notes,
      aiEnabled: true,
      aiExplanation: `You have been diagnosed with ${form.diagnosis}. Please follow the prescribed medication course carefully and consult if symptoms worsen.`,
    }]);
    setForm({ patientName: "", diagnosis: "", notes: "", medicines: [{ name: "", dosage: "", duration: "" }] });
    setShowModal(false);
  };

  const printPrescription = (px) => {
    const content = `
MEDCORE CLINIC
─────────────────────────────────────
PRESCRIPTION
─────────────────────────────────────
Patient: ${px.patientName}
Doctor: ${px.doctorName}
Date: ${px.date}

DIAGNOSIS:
${px.diagnosis}

MEDICINES:
${px.medicines.map((m, i) => `${i + 1}. ${m.name}\n   Dosage: ${m.dosage}\n   Duration: ${m.duration}`).join("\n\n")}

NOTES:
${px.notes}
─────────────────────────────────────
MedCore SaaS — AI Clinic Management
    `;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `prescription_${px.patientName.replace(" ", "_")}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>Prescriptions</h1>
      </div>
      {role === "doctor" && (
        <div style={{ marginBottom: "1.25rem" }}>
          <Btn onClick={() => setShowModal(true)}>+ Write Prescription</Btn>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {prescriptions.filter(px => role !== "patient" || px.patientName === "Sara Khan").map(px => (
          <Card key={px.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", marginBottom: 4 }}>{px.patientName}</div>
                <div style={{ fontSize: "0.78rem", color: T.muted, marginBottom: 6 }}>{px.doctorName} · {px.date}</div>
                <Badge color={T.accent2}>{px.diagnosis.slice(0, 40)}{px.diagnosis.length > 40 ? "..." : ""}</Badge>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <Btn small variant="ghost" onClick={() => setViewPx(px)}>View</Btn>
                <Btn small variant="success" onClick={() => printPrescription(px)}>⬇ Download</Btn>
              </div>
            </div>
            <div style={{ marginTop: "0.75rem", display: "flex", gap: 6, flexWrap: "wrap" }}>
              {px.medicines.map((m, i) => (
                <span key={i} style={{ fontSize: "0.7rem", padding: "0.2rem 0.5rem", background: T.accent + "12", color: T.accent, borderRadius: 4, border: `1px solid ${T.accent}30` }}>{m.name}</span>
              ))}
            </div>
          </Card>
        ))}
        {prescriptions.length === 0 && (
          <Card style={{ textAlign: "center", padding: "2.5rem", color: T.muted, fontSize: "0.85rem" }}>No prescriptions yet</Card>
        )}
      </div>

      {/* View Modal */}
      {viewPx && (
        <Modal title="Prescription Details" onClose={() => setViewPx(null)}>
          <div style={{ background: T.bg, borderRadius: 8, padding: "1.25rem", marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>{viewPx.patientName}</div>
                <div style={{ fontSize: "0.75rem", color: T.muted }}>{viewPx.doctorName} · {viewPx.date}</div>
              </div>
              <div style={{ width: 40, height: 40, background: `linear-gradient(135deg,${T.accent2},${T.accent})`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>⚕</div>
            </div>
            <div style={{ fontSize: "0.8rem", color: T.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: "0.65rem" }}>Diagnosis</div>
            <div style={{ fontSize: "0.85rem", marginBottom: "1rem", color: T.accent2, fontWeight: 600 }}>{viewPx.diagnosis}</div>
            <div style={{ fontSize: "0.65rem", color: T.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Medicines</div>
            {viewPx.medicines.map((m, i) => (
              <div key={i} style={{ padding: "0.5rem 0", borderBottom: `1px solid ${T.border}` }}>
                <div style={{ fontWeight: 700, fontSize: "0.85rem" }}>{m.name}</div>
                <div style={{ fontSize: "0.75rem", color: T.muted }}>{m.dosage} · {m.duration}</div>
              </div>
            ))}
            {viewPx.notes && <div style={{ marginTop: "0.75rem", fontSize: "0.78rem", color: T.muted }}><strong>Notes:</strong> {viewPx.notes}</div>}
          </div>
          {viewPx.aiEnabled && viewPx.aiExplanation && (
            <div style={{ background: T.accent2 + "12", border: `1px solid ${T.accent2}30`, borderRadius: 8, padding: "0.9rem", marginBottom: "1rem" }}>
              <div style={{ fontSize: "0.7rem", color: T.accent2, fontWeight: 800, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                <span>✦</span> AI EXPLANATION
              </div>
              <p style={{ fontSize: "0.8rem", color: "#c4b5fd", lineHeight: 1.65, margin: 0 }}>{viewPx.aiExplanation}</p>
            </div>
          )}
          <Btn onClick={() => printPrescription(viewPx)} style={{ width: "100%" }} variant="success">⬇ Download Prescription</Btn>
        </Modal>
      )}

      {/* Write Prescription Modal */}
      {showModal && (
        <Modal title="Write Prescription" onClose={() => setShowModal(false)}>
          <Select label="Patient *" value={form.patientName} onChange={v => setForm({ ...form, patientName: v })}
            options={[{ value: "", label: "Select patient..." }, ...patients.map(p => ({ value: p.name, label: p.name }))]} />
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.72rem", color: T.muted, marginBottom: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Diagnosis *</label>
            <textarea value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })}
              placeholder="Enter diagnosis..."
              style={{ width: "100%", padding: "0.6rem 0.9rem", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, fontSize: "0.85rem", fontFamily: "inherit", outline: "none", boxSizing: "border-box", minHeight: 70, resize: "vertical" }} />
          </div>
          <div style={{ fontSize: "0.72rem", color: T.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Medicines</div>
          {form.medicines.map((m, i) => (
            <div key={i} style={{ background: T.bg, borderRadius: 8, padding: "0.75rem", marginBottom: 8, border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: "0.7rem", color: T.accent, marginBottom: 6, fontWeight: 700 }}>Medicine {i + 1}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0 8px" }}>
                <div style={{ gridColumn: "1/-1" }}><Input label="Name" value={m.name} onChange={v => updateMed(i, "name", v)} placeholder="e.g. Paracetamol 500mg" /></div>
                <Input label="Dosage" value={m.dosage} onChange={v => updateMed(i, "dosage", v)} placeholder="1 tab 3x daily" />
                <Input label="Duration" value={m.duration} onChange={v => updateMed(i, "duration", v)} placeholder="5 days" />
              </div>
            </div>
          ))}
          <Btn small variant="ghost" onClick={addMed} style={{ marginBottom: "1rem" }}>+ Add Medicine</Btn>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.72rem", color: T.muted, marginBottom: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="Additional instructions..."
              style={{ width: "100%", padding: "0.6rem 0.9rem", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 6, color: T.text, fontSize: "0.85rem", fontFamily: "inherit", outline: "none", boxSizing: "border-box", minHeight: 60, resize: "vertical" }} />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={save}>Save Prescription</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── AI ASSIST ────────────────────────────────────────────────────────────────
function AIAssist() {
  const [symptoms, setSymptoms] = useState("");
  const [history, setHistory] = useState([
    { role: "ai", text: "Hello Dr. Ahsan! I'm your AI diagnostic assistant. Describe patient symptoms and I'll provide clinical suggestions." }
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [history]);

  const ask = () => {
    if (!symptoms.trim()) return;
    const q = symptoms;
    setSymptoms("");
    setHistory(h => [...h, { role: "user", text: q }]);
    setLoading(true);
    setTimeout(() => {
      const resp = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
      setHistory(h => [...h, { role: "ai", text: resp }]);
      setLoading(false);
    }, 1400);
  };

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, background: `linear-gradient(135deg,#fff,${T.accent2})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>AI Diagnostic Assistant</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>Powered by Gemini AI · For clinical guidance only</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: "1rem" }}>
        <Card style={{ display: "flex", flexDirection: "column", height: 500 }}>
          <div style={{ flex: 1, overflowY: "auto", paddingRight: 4, marginBottom: "1rem" }}>
            {history.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", marginBottom: "0.75rem" }}>
                {msg.role === "ai" && (
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg,${T.accent2},${T.accent})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", flexShrink: 0, marginRight: 8, marginTop: 4 }}>✦</div>
                )}
                <div style={{
                  maxWidth: "75%", padding: "0.65rem 0.9rem", borderRadius: msg.role === "user" ? "12px 12px 4px 12px" : "4px 12px 12px 12px",
                  background: msg.role === "user" ? `linear-gradient(135deg,${T.accent2},${T.accent})` : T.surface,
                  border: msg.role === "ai" ? `1px solid ${T.border}` : "none",
                  fontSize: "0.82rem", lineHeight: 1.65, color: msg.role === "user" ? "#fff" : T.text,
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg,${T.accent2},${T.accent})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem" }}>✦</div>
                <div style={{ padding: "0.65rem 0.9rem", background: T.surface, borderRadius: "4px 12px 12px 12px", border: `1px solid ${T.border}` }}>
                  <span style={{ color: T.muted, fontSize: "0.8rem" }}>Analyzing symptoms</span>
                  <span style={{ color: T.accent2 }}> ···</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={symptoms} onChange={e => setSymptoms(e.target.value)}
              onKeyDown={e => e.key === "Enter" && ask()}
              placeholder="Describe patient symptoms..."
              style={{ flex: 1, padding: "0.6rem 0.9rem", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 7, color: T.text, fontSize: "0.82rem", outline: "none", fontFamily: "inherit" }} />
            <Btn onClick={ask} style={{ flexShrink: 0 }}>Ask AI</Btn>
          </div>
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <Card>
            <div style={{ fontSize: "0.7rem", color: T.amber, fontWeight: 800, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>⚠ Disclaimer</div>
            <p style={{ fontSize: "0.75rem", color: T.muted, lineHeight: 1.65, margin: 0 }}>AI suggestions are for clinical guidance only. Always apply professional medical judgment. Not a substitute for diagnosis.</p>
          </Card>
          <Card>
            <div style={{ fontSize: "0.7rem", color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Quick Prompts</div>
            {["Patient has fever 38.5°C + sore throat + fatigue", "Elderly patient with chest pain + shortness of breath", "Child with stomach pain + vomiting for 2 days"].map((p, i) => (
              <button key={i} onClick={() => setSymptoms(p)}
                style={{ display: "block", width: "100%", textAlign: "left", background: T.accent + "08", border: `1px solid ${T.accent}20`, borderRadius: 6, padding: "0.5rem 0.65rem", color: T.muted, fontSize: "0.72rem", cursor: "pointer", fontFamily: "inherit", marginBottom: 6, lineHeight: 1.4 }}>
                {p}
              </button>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── ANALYTICS ────────────────────────────────────────────────────────────────
function Analytics({ role }) {
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>
          {role === "admin" ? "System Analytics" : "My Performance Stats"}
        </h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <StatCard icon="👥" label="Total Patients" value="47" color={T.accent} sub="+12% this month" />
        <StatCard icon="📅" label="Appointments" value="128" color={T.accent2} sub="This month" />
        <StatCard icon="✅" label="Completed" value="119" color={T.green} sub="92.9% rate" />
        <StatCard icon="📋" label="Prescriptions" value="95" color={T.amber} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <Card>
          <SectionTitle>Monthly Appointments</SectionTitle>
          <BarChart data={[{l:"Oct",v:22},{l:"Nov",v:31},{l:"Dec",v:18},{l:"Jan",v:35},{l:"Feb",v:28},{l:"Mar",v:14}]} color={T.accent2} />
        </Card>
        <Card>
          <SectionTitle>Patient Recovery Rate</SectionTitle>
          <BarChart data={[{l:"Oct",v:88},{l:"Nov",v:91},{l:"Dec",v:85},{l:"Jan",v:94},{l:"Feb",v:90},{l:"Mar",v:95}]} color={T.green} />
          <div style={{ fontSize: "0.72rem", color: T.muted, marginTop: 8 }}>Avg: <span style={{ color: T.green, fontWeight: 700 }}>90.5%</span></div>
        </Card>
        <Card style={{ gridColumn: "1/-1" }}>
          <SectionTitle>Diagnosis Breakdown</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: "0.75rem" }}>
            {[
              { label: "Viral Infections", count: 28, color: T.accent },
              { label: "Hypertension", count: 18, color: T.pink },
              { label: "Diabetes", count: 15, color: T.amber },
              { label: "Respiratory", count: 22, color: T.green },
              { label: "Gastro", count: 12, color: T.accent2 },
              { label: "Other", count: 33, color: T.muted },
            ].map(d => (
              <div key={d.label} style={{ background: T.bg, borderRadius: 8, padding: "0.75rem", border: `1px solid ${d.color}30` }}>
                <div style={{ fontSize: "1.5rem", fontWeight: 900, color: d.color, fontFamily: "'Syne',sans-serif" }}>{d.count}</div>
                <div style={{ fontSize: "0.7rem", color: T.muted, marginTop: 2 }}>{d.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── PATIENT PROFILE ──────────────────────────────────────────────────────────
function PatientProfile({ user }) {
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>My Profile</h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1rem" }}>
        <Card style={{ textAlign: "center" }}>
          <Avatar initials={user.avatar} color={T.pink} size={72} />
          <div style={{ marginTop: "1rem", fontWeight: 800, fontSize: "1.1rem", fontFamily: "'Syne',sans-serif" }}>{user.name}</div>
          <Badge color={T.pink} style={{ marginTop: 6 }}>Patient</Badge>
          <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {[["Age", "28 years"], ["Blood Group", "B+"], ["Gender", "Female"], ["Phone", "0300-1234567"], ["Address", "Karachi, Pakistan"]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", padding: "0.4rem 0", borderBottom: `1px solid ${T.border}` }}>
                <span style={{ color: T.muted }}>{k}</span>
                <span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <StatCard icon="📅" label="Total Appointments" value="5" color={T.accent} />
            <StatCard icon="📋" label="Prescriptions" value="3" color={T.accent2} />
          </div>
          <Card>
            <SectionTitle>Health Notes</SectionTitle>
            {[{ label: "No known drug allergies", color: T.green }, { label: "Previous: Typhoid (2024)", color: T.amber }, { label: "Vaccination: Up to date", color: T.green }].map((n, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "0.4rem 0", borderBottom: i < 2 ? `1px solid ${T.border}` : "none" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: n.color, flexShrink: 0 }} />
                <span style={{ fontSize: "0.82rem" }}>{n.label}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── SCHEDULE ─────────────────────────────────────────────────────────────────
function DailySchedule({ appointments }) {
  const today = appointments.filter(a => a.date === "2026-03-02");
  const times = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00"];
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.5rem", margin: 0, color: T.text }}>Daily Schedule</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>Sunday, March 2, 2026</p>
      </div>
      <Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {times.map(t => {
            const apt = today.find(a => a.time === t);
            return (
              <div key={t} style={{ display: "flex", gap: "1rem", alignItems: "center", padding: "0.65rem 0", borderBottom: `1px solid ${T.border}` }}>
                <span style={{ width: 50, fontSize: "0.75rem", color: T.muted, fontWeight: 700, flexShrink: 0 }}>{t}</span>
                {apt ? (
                  <div style={{ flex: 1, background: T.amber + "12", border: `1px solid ${T.amber}30`, borderRadius: 7, padding: "0.5rem 0.75rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>{apt.patientName}</span>
                      <span style={{ fontSize: "0.75rem", color: T.muted, marginLeft: 10 }}>{apt.reason}</span>
                    </div>
                    <Badge color={apt.status === "completed" ? T.green : T.amber}>{apt.status}</Badge>
                  </div>
                ) : (
                  <div style={{ flex: 1, height: 34, borderRadius: 7, border: `1px dashed ${T.border}`, display: "flex", alignItems: "center", paddingLeft: "0.75rem" }}>
                    <span style={{ fontSize: "0.72rem", color: T.subtle }}>— Available —</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ─── DOCTOR DASHBOARD ─────────────────────────────────────────────────────────
function DoctorDashboard({ appointments, prescriptions }) {
  const today = appointments.filter(a => a.date === "2026-03-02");
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.6rem", margin: 0, background: `linear-gradient(135deg,#fff,${ROLE_COLORS.doctor})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Good morning, Doctor 👋</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>Sunday, March 2, 2026</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <StatCard icon="📅" label="Today's Appointments" value={today.length} color={T.accent} />
        <StatCard icon="✅" label="Completed Today" value={today.filter(a => a.status === "completed").length} color={T.green} />
        <StatCard icon="👥" label="Total Patients" value="47" color={T.accent2} />
        <StatCard icon="📋" label="Prescriptions" value={prescriptions.length} color={T.amber} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
        <Card>
          <SectionTitle>Today's Schedule</SectionTitle>
          {today.length === 0 ? <p style={{ color: T.muted, fontSize: "0.82rem" }}>No appointments today</p> :
            today.map(a => (
              <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0", borderBottom: `1px solid ${T.border}` }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{a.patientName}</div>
                  <div style={{ fontSize: "0.72rem", color: T.muted }}>{a.time} · {a.reason}</div>
                </div>
                <Badge color={a.status === "completed" ? T.green : T.amber}>{a.status}</Badge>
              </div>
            ))}
        </Card>
        <Card>
          <SectionTitle>Weekly Activity</SectionTitle>
          <BarChart data={[{l:"Mon",v:6},{l:"Tue",v:9},{l:"Wed",v:4},{l:"Thu",v:11},{l:"Fri",v:8},{l:"Sat",v:3},{l:"Sun",v:2}]} color={T.accent} />
        </Card>
      </div>
    </div>
  );
}

// ─── PATIENT DASHBOARD ────────────────────────────────────────────────────────
function PatientDashboard({ appointments, prescriptions }) {
  const myApts = appointments.filter(a => a.patientName === "Sara Khan");
  const myPx = prescriptions.filter(p => p.patientName === "Sara Khan");
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.6rem", margin: 0, background: `linear-gradient(135deg,#fff,${ROLE_COLORS.patient})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>My Health 💊</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>Welcome back, Sara!</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <StatCard icon="📅" label="Appointments" value={myApts.length} color={T.pink} />
        <StatCard icon="📋" label="Prescriptions" value={myPx.length} color={T.accent2} />
        <StatCard icon="🩺" label="Last Visit" value="Feb 25" color={T.green} />
      </div>
      {myPx.length > 0 && (
        <Card style={{ marginBottom: "1rem", background: `linear-gradient(135deg,${T.accent2}10,${T.accent}08)`, border: `1px solid ${T.accent2}30` }}>
          <div style={{ fontSize: "0.7rem", color: T.accent2, fontWeight: 800, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>✦ LATEST AI HEALTH EXPLANATION</div>
          <p style={{ fontSize: "0.82rem", color: "#c4b5fd", lineHeight: 1.7, margin: 0 }}>{myPx[0].aiExplanation}</p>
        </Card>
      )}
      <Card>
        <SectionTitle>Recent Appointments</SectionTitle>
        {myApts.map(a => (
          <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0", borderBottom: `1px solid ${T.border}` }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{a.doctorName}</div>
              <div style={{ fontSize: "0.72rem", color: T.muted }}>{a.date} · {a.time} · {a.reason}</div>
            </div>
            <Badge color={a.status === "completed" ? T.green : T.amber}>{a.status}</Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── RECEPTIONIST DASHBOARD ───────────────────────────────────────────────────
function ReceptionistDashboard({ patients, appointments }) {
  const today = appointments.filter(a => a.date === "2026-03-02");
  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 900, fontSize: "1.6rem", margin: 0, background: `linear-gradient(135deg,#fff,${ROLE_COLORS.receptionist})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Reception Desk 🗂️</h1>
        <p style={{ color: T.muted, fontSize: "0.8rem", marginTop: 4 }}>Sunday, March 2, 2026</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <StatCard icon="👥" label="Total Patients" value={patients.length} color={T.green} />
        <StatCard icon="📅" label="Today's Appointments" value={today.length} color={T.accent} />
        <StatCard icon="⏳" label="Pending" value={today.filter(a => a.status === "scheduled").length} color={T.amber} />
      </div>
      <Card>
        <SectionTitle>Today's Queue</SectionTitle>
        {today.length === 0 ? <p style={{ color: T.muted, fontSize: "0.82rem" }}>No appointments today</p> :
          today.map((a, i) => (
            <div key={a.id} style={{ display: "flex", gap: "1rem", alignItems: "center", padding: "0.65rem 0", borderBottom: i < today.length - 1 ? `1px solid ${T.border}` : "none" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: T.accent + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 800, color: T.accent, flexShrink: 0 }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{a.patientName}</div>
                <div style={{ fontSize: "0.72rem", color: T.muted }}>{a.time} · {a.reason}</div>
              </div>
              <Badge color={a.status === "completed" ? T.green : T.amber}>{a.status}</Badge>
            </div>
          ))}
      </Card>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [patients, setPatients] = useState(INIT_PATIENTS);
  const [appointments, setAppointments] = useState(INIT_APPOINTMENTS);
  const [prescriptions, setPrescriptions] = useState(INIT_PRESCRIPTIONS);

  const handleLogin = (u) => { setUser(u); setActiveTab("dashboard"); };
  const handleLogout = () => { setUser(null); setActiveTab("dashboard"); };

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const renderContent = () => {
    const { role } = user;
    if (activeTab === "dashboard") {
      if (role === "admin") return <AdminDashboard patients={patients} appointments={appointments} />;
      if (role === "doctor") return <DoctorDashboard appointments={appointments} prescriptions={prescriptions} />;
      if (role === "receptionist") return <ReceptionistDashboard patients={patients} appointments={appointments} />;
      if (role === "patient") return <PatientDashboard appointments={appointments} prescriptions={prescriptions} />;
    }
    if (activeTab === "doctors") return <ManageUsers type="doctors" />;
    if (activeTab === "receptionists") return <ManageUsers type="receptionists" />;
    if (activeTab === "patients") return <PatientsList patients={patients} setPatients={setPatients} showAdd={role !== "patient"} />;
    if (activeTab === "appointments") return <Appointments appointments={appointments} setAppointments={setAppointments} patients={patients} role={role} />;
    if (activeTab === "prescriptions") return <Prescriptions prescriptions={prescriptions} setPrescriptions={setPrescriptions} patients={patients} role={role} />;
    if (activeTab === "ai_assist") return <AIAssist />;
    if (activeTab === "analytics") return <Analytics role={role} />;
    if (activeTab === "plans") return <SubscriptionPlans />;
    if (activeTab === "profile") return <PatientProfile user={user} />;
    if (activeTab === "schedule") return <DailySchedule appointments={appointments} />;
    return <div style={{ color: T.muted, padding: "2rem" }}>Page not found</div>;
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg, fontFamily: "'DM Mono','Fira Code',monospace", color: T.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1f2d45; border-radius: 2px; }
        textarea { font-family: inherit; }
      `}</style>

      <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} collapsed={collapsed} setCollapsed={setCollapsed} />

      <main style={{ flex: 1, padding: "2rem", overflowY: "auto", minWidth: 0 }}>
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 60% 40% at 70% 20%,rgba(99,102,241,0.05),transparent)", zIndex: 0 }} />
        <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative", zIndex: 1 }}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}