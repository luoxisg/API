import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import {
  Key, Copy, Trash2, Plus, Eye, EyeOff, ChevronRight,
  Activity, DollarSign, Zap, Shield, Globe, Code2,
  LayoutDashboard, CreditCard, BookOpen, Settings,
  LogOut, Check, X, Menu, ArrowRight, Star,
  Terminal, Server, Cpu, TrendingUp, Clock, AlertCircle,
  ChevronDown, ExternalLink, RefreshCw, User
} from "lucide-react";

// ─── THEME ───────────────────────────────────────────────────────────────────
const C = {
  bg: "#080B14",
  surface: "#0D1220",
  surfaceHigh: "#111827",
  border: "#1E2A3D",
  borderLight: "#243044",
  accent: "#3B82F6",
  accentGlow: "#3B82F620",
  accentDim: "#1D4ED8",
  green: "#10B981",
  red: "#EF4444",
  yellow: "#F59E0B",
  purple: "#8B5CF6",
  text: "#F1F5F9",
  textMuted: "#64748B",
  textDim: "#94A3B8",
};

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const usageData = [
  { day: "Mar 1", tokens: 142000, cost: 0.28 },
  { day: "Mar 5", tokens: 289000, cost: 0.58 },
  { day: "Mar 10", tokens: 198000, cost: 0.40 },
  { day: "Mar 15", tokens: 412000, cost: 0.82 },
  { day: "Mar 18", tokens: 356000, cost: 0.71 },
  { day: "Mar 21", tokens: 521000, cost: 1.04 },
  { day: "Mar 25", tokens: 478000, cost: 0.96 },
];

const recentRequests = [
  { id: 1, ts: "2025-03-25 14:32:01", model: "claude-3-5-sonnet", tokens: 4821, cost: "$0.0096", status: "success" },
  { id: 2, ts: "2025-03-25 14:28:44", model: "gpt-4o", tokens: 2103, cost: "$0.0063", status: "success" },
  { id: 3, ts: "2025-03-25 14:21:19", model: "gemini-1.5-pro", tokens: 8942, cost: "$0.0134", status: "success" },
  { id: 4, ts: "2025-03-25 14:15:02", model: "claude-3-5-sonnet", tokens: 1204, cost: "$0.0024", status: "error" },
  { id: 5, ts: "2025-03-25 13:58:33", model: "gpt-4o-mini", tokens: 6731, cost: "$0.0027", status: "success" },
  { id: 6, ts: "2025-03-25 13:44:11", model: "llama-3.3-70b", tokens: 3892, cost: "$0.0019", status: "success" },
];

const billingHistory = [
  { id: "INV-0012", date: "Mar 1, 2025", amount: "$20.00", status: "paid", method: "Visa •••• 4242" },
  { id: "INV-0011", date: "Feb 1, 2025", amount: "$20.00", status: "paid", method: "Visa •••• 4242" },
  { id: "INV-0010", date: "Jan 1, 2025", amount: "$10.00", status: "paid", method: "Visa •••• 4242" },
];

const MODELS = ["claude-3-5-sonnet", "gpt-4o", "gpt-4o-mini", "gemini-1.5-pro", "llama-3.3-70b", "deepseek-v3"];

function genKey() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let k = "dct_sk_";
  for (let i = 0; i < 48; i++) k += chars[Math.floor(Math.random() * chars.length)];
  return k;
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function Badge({ color = "green", children }) {
  const colors = {
    green: { bg: "#10B98115", text: "#10B981", border: "#10B98130" },
    red: { bg: "#EF444415", text: "#EF4444", border: "#EF444430" },
    blue: { bg: "#3B82F615", text: "#3B82F6", border: "#3B82F630" },
    yellow: { bg: "#F59E0B15", text: "#F59E0B", border: "#F59E0B30" },
    purple: { bg: "#8B5CF615", text: "#8B5CF6", border: "#8B5CF630" },
  };
  const s = colors[color];
  return (
    <span style={{
      background: s.bg, color: s.text, border: `1px solid ${s.border}`,
      padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600,
      letterSpacing: "0.03em", textTransform: "uppercase"
    }}>{children}</span>
  );
}

function Card({ children, style = {}, glow = false }) {
  return (
    <div style={{
      background: C.surface,
      border: `1px solid ${glow ? C.accent + "40" : C.border}`,
      borderRadius: 12,
      padding: "20px 24px",
      boxShadow: glow ? `0 0 30px ${C.accent}15` : "none",
      ...style
    }}>{children}</div>
  );
}

function Button({ children, variant = "primary", size = "md", onClick, style = {}, disabled = false }) {
  const base = {
    border: "none", cursor: disabled ? "not-allowed" : "pointer", borderRadius: 8,
    fontFamily: "inherit", fontWeight: 600, display: "inline-flex",
    alignItems: "center", gap: 6, transition: "all 0.15s", opacity: disabled ? 0.5 : 1,
    letterSpacing: "0.01em",
  };
  const sizes = { sm: { padding: "6px 12px", fontSize: 12 }, md: { padding: "10px 18px", fontSize: 14 }, lg: { padding: "14px 28px", fontSize: 16 } };
  const variants = {
    primary: { background: C.accent, color: "#fff", boxShadow: `0 0 20px ${C.accent}40` },
    secondary: { background: C.surfaceHigh, color: C.textDim, border: `1px solid ${C.border}` },
    danger: { background: "#EF444420", color: "#EF4444", border: "1px solid #EF444430" },
    ghost: { background: "transparent", color: C.textDim, border: `1px solid ${C.border}` },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

function Input({ value, onChange, placeholder, type = "text", style = {} }) {
  return (
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder}
      style={{
        background: C.surfaceHigh, border: `1px solid ${C.border}`, borderRadius: 8,
        padding: "10px 14px", color: C.text, fontFamily: "inherit", fontSize: 14,
        outline: "none", width: "100%", boxSizing: "border-box",
        transition: "border-color 0.15s", ...style
      }}
      onFocus={e => e.target.style.borderColor = C.accent}
      onBlur={e => e.target.style.borderColor = C.border}
    />
  );
}

function MetricCard({ icon: Icon, label, value, sub, color = C.accent, delta }) {
  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ color: C.textMuted, fontSize: 12, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
          <div style={{ color: C.text, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>{value}</div>
          {sub && <div style={{ color: C.textMuted, fontSize: 12, marginTop: 4 }}>{sub}</div>}
        </div>
        <div style={{ background: color + "15", border: `1px solid ${color}25`, borderRadius: 10, padding: 10 }}>
          <Icon size={20} color={color} />
        </div>
      </div>
      {delta && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}`, fontSize: 12, color: delta > 0 ? C.green : C.red }}>
          {delta > 0 ? "▲" : "▼"} {Math.abs(delta)}% vs last month
        </div>
      )}
    </Card>
  );
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
function LandingPage({ onNavigate }) {
  const [copied, setCopied] = useState(false);
  const codeExample = `import openai

client = openai.OpenAI(
    base_url="https://api.dcdeeptech.com/v1",
    api_key="dct_sk_your_api_key_here"
)

response = client.chat.completions.create(
    model="claude-3-5-sonnet",
    messages=[
        {"role": "user", "content": "Hello, world!"}
    ]
)

print(response.choices[0].message.content)`;

  const copy = () => {
    navigator.clipboard?.writeText(codeExample);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      {/* Nav */}
      <nav style={{ borderBottom: `1px solid ${C.border}`, padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, background: C.bg + "ee", backdropFilter: "blur(12px)", zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Zap size={14} color="#fff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em" }}>DCDeepTech</span>
          <span style={{ background: C.accentGlow, color: C.accent, fontSize: 10, padding: "2px 6px", borderRadius: 4, fontWeight: 600, border: `1px solid ${C.accent}30` }}>API</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="ghost" size="sm" onClick={() => onNavigate("login")}>Sign in</Button>
          <Button size="sm" onClick={() => onNavigate("signup")}>Get started <ArrowRight size={12} /></Button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "120px 40px 80px", maxWidth: 800, margin: "0 auto", position: "relative" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 600, height: 400, background: `radial-gradient(ellipse, ${C.accent}12 0%, transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: C.accentGlow, border: `1px solid ${C.accent}30`, borderRadius: 20, padding: "6px 14px", fontSize: 12, color: C.accent, fontWeight: 500, marginBottom: 28 }}>
          <Globe size={12} /> Singapore-based AI Gateway · Now in Beta
        </div>
        <h1 style={{ fontSize: "clamp(36px, 5vw, 64px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1, margin: "0 0 24px", background: `linear-gradient(135deg, ${C.text} 40%, ${C.textDim})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Open AI Infrastructure,<br />Delivered as API
        </h1>
        <p style={{ color: C.textDim, fontSize: 18, lineHeight: 1.7, marginBottom: 40, maxWidth: 560, margin: "0 auto 40px" }}>
          Access multi-model AI inference through a Singapore-based gateway. OpenAI-compatible. Pay as you go.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Button size="lg" onClick={() => onNavigate("signup")}>
            <Key size={16} /> Get API Key
          </Button>
          <Button variant="ghost" size="lg">
            <BookOpen size={16} /> View Docs
          </Button>
        </div>
        <div style={{ marginTop: 48, display: "flex", justifyContent: "center", gap: 40, color: C.textMuted, fontSize: 13 }}>
          {["No credit card required", "1M free tokens", "OpenAI compatible"].map(t => (
            <span key={t} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Check size={13} color={C.green} /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "0 40px 100px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          {[
            { icon: Code2, color: C.accent, title: "OpenAI Compatible", desc: "Drop-in replacement for OpenAI's API. Change one line of code, access 20+ models from Anthropic, Google, Meta, and more." },
            { icon: Cpu, color: C.purple, title: "Multi-Model Routing", desc: "Route requests to the best model automatically. Fallback on failure. Load balance across providers for maximum uptime." },
            { icon: Globe, color: C.green, title: "Singapore Gateway", desc: "Low-latency access optimized for Southeast Asia and APAC. PDPA compliant. Data residency options available." },
          ].map(({ icon: Icon, color, title, desc }) => (
            <Card key={title} style={{ position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, background: `radial-gradient(circle, ${color}10, transparent 70%)` }} />
              <div style={{ background: color + "15", border: `1px solid ${color}25`, borderRadius: 10, padding: 10, display: "inline-flex", marginBottom: 16 }}>
                <Icon size={20} color={color} />
              </div>
              <h3 style={{ margin: "0 0 10px", fontSize: 17, fontWeight: 700 }}>{title}</h3>
              <p style={{ margin: 0, color: C.textDim, lineHeight: 1.7, fontSize: 14 }}>{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Code Example */}
      <section style={{ padding: "0 40px 100px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", margin: "0 0 12px" }}>Start in 60 seconds</h2>
          <p style={{ color: C.textDim, fontSize: 15 }}>Works with any OpenAI SDK. Zero migration effort.</p>
        </div>
        <div style={{ background: "#070A0F", border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#EF4444" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#F59E0B" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#10B981" }} />
            </div>
            <span style={{ color: C.textMuted, fontSize: 12 }}>python</span>
            <button onClick={copy} style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
              {copied ? <><Check size={12} color={C.green} /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
          </div>
          <pre style={{ margin: 0, padding: "24px", overflowX: "auto", fontSize: 13.5, lineHeight: 1.8, color: "#E2E8F0", fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}>
            <code dangerouslySetInnerHTML={{ __html: codeExample
              .replace(/import openai/g, '<span style="color:#8B5CF6">import</span> openai')
              .replace(/(client|response) =/g, '<span style="color:#60A5FA">$1</span> =')
              .replace(/"(https:\/\/[^"]+)"/g, '"<span style="color:#10B981">$1</span>"')
              .replace(/(base_url|api_key|model|messages|role|content)/g, '<span style="color:#F59E0B">$1</span>')
              .replace(/(openai\.OpenAI|client\.chat\.completions\.create)/g, '<span style="color:#60A5FA">$1</span>')
            }} />
          </pre>
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding: "0 40px 100px", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", margin: "0 0 12px" }}>Simple, usage-based pricing</h2>
          <p style={{ color: C.textDim, fontSize: 15 }}>Top up when you need it. No subscriptions, no surprises.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {[
            { name: "Starter", price: "$10", desc: "Perfect for prototyping", tokens: "5M tokens", features: ["All models", "Standard rate limits", "Email support", "API key management"], color: C.textDim, popular: false },
            { name: "Growth", price: "$49", desc: "For production apps", tokens: "30M tokens", features: ["All models + priority access", "Higher rate limits", "Priority support", "Usage analytics", "Webhooks"], color: C.accent, popular: true },
            { name: "Enterprise", price: "Custom", desc: "For scale", tokens: "Unlimited", features: ["Dedicated capacity", "Custom rate limits", "SLA guarantee", "Private deployment", "PDPA compliance"], color: C.purple, popular: false },
          ].map(tier => (
            <Card key={tier.name} glow={tier.popular} style={{ position: "relative", border: `1px solid ${tier.popular ? C.accent + "50" : C.border}` }}>
              {tier.popular && (
                <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: C.accent, color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 20, letterSpacing: "0.05em" }}>MOST POPULAR</div>
              )}
              <div style={{ marginBottom: 20 }}>
                <div style={{ color: tier.color, fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>{tier.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-0.02em" }}>{tier.price}</span>
                  {tier.price !== "Custom" && <span style={{ color: C.textMuted, fontSize: 13 }}>top-up</span>}
                </div>
                <div style={{ color: C.textMuted, fontSize: 13, marginTop: 4 }}>{tier.tokens} included</div>
              </div>
              <div style={{ marginBottom: 24, paddingBottom: 20, borderBottom: `1px solid ${C.border}` }}>
                {tier.features.map(f => (
                  <div key={f} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, color: C.textDim, fontSize: 13 }}>
                    <Check size={13} color={tier.color} /> {f}
                  </div>
                ))}
              </div>
              <Button variant={tier.popular ? "primary" : "ghost"} style={{ width: "100%" }} onClick={() => onNavigate("signup")}>
                {tier.price === "Custom" ? "Contact us" : "Get started"} <ChevronRight size={14} />
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "0 40px 120px" }}>
        <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center", background: `linear-gradient(135deg, ${C.accent}15, ${C.purple}10)`, border: `1px solid ${C.accent}25`, borderRadius: 20, padding: "60px 40px" }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 16px", letterSpacing: "-0.02em" }}>Start building in minutes</h2>
          <p style={{ color: C.textDim, marginBottom: 32, fontSize: 16, lineHeight: 1.7 }}>Join developers in Singapore and APAC building with the most capable AI models.</p>
          <Button size="lg" onClick={() => onNavigate("signup")}>
            Create free account <ArrowRight size={16} />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: "32px 40px", display: "flex", justifyContent: "space-between", alignItems: "center", color: C.textMuted, fontSize: 13, flexWrap: "wrap", gap: 12 }}>
        <span>© 2025 DCDeepTech Pte. Ltd. · Singapore</span>
        <div style={{ display: "flex", gap: 24 }}>
          {["Privacy", "Terms", "Status", "Docs"].map(l => <a key={l} href="#" style={{ color: C.textMuted, textDecoration: "none" }}>{l}</a>)}
        </div>
      </footer>
    </div>
  );
}

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
function AuthPage({ mode, onNavigate, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const submit = () => {
    if (!email || !password) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 800);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', system-ui, sans-serif", padding: 20 }}>
      <div style={{ position: "fixed", top: "20%", left: "30%", width: 400, height: 400, background: `radial-gradient(circle, ${C.accent}08, transparent 70%)`, pointerEvents: "none" }} />
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 24, cursor: "pointer" }} onClick={() => onNavigate("landing")}>
            <div style={{ width: 32, height: 32, background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={16} color="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 18, color: C.text }}>DCDeepTech</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.02em", color: C.text }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ color: C.textMuted, margin: 0, fontSize: 14 }}>
            {mode === "login" ? "Sign in to your dashboard" : "Start with 1M free tokens"}
          </p>
        </div>

        <Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "signup" && (
              <div>
                <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>FULL NAME</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="Alex Chen" />
              </div>
            )}
            <div>
              <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>EMAIL</label>
              <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="alex@company.com" type="email" />
            </div>
            <div>
              <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>PASSWORD</label>
              <div style={{ position: "relative" }}>
                <Input value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" type={showPass ? "text" : "password"} />
                <button onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: C.textMuted, cursor: "pointer" }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <Button onClick={submit} style={{ width: "100%", justifyContent: "center", marginTop: 4 }} disabled={loading}>
              {loading ? <RefreshCw size={15} style={{ animation: "spin 1s linear infinite" }} /> : null}
              {loading ? "Loading..." : mode === "login" ? "Sign in" : "Create account"}
            </Button>

            <div style={{ textAlign: "center", color: C.textMuted, fontSize: 13, paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
              {mode === "login" ? (
                <>Don't have an account? <span style={{ color: C.accent, cursor: "pointer" }} onClick={() => onNavigate("signup")}>Sign up</span></>
              ) : (
                <>Already have an account? <span style={{ color: C.accent, cursor: "pointer" }} onClick={() => onNavigate("login")}>Sign in</span></>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── DASHBOARD LAYOUT ─────────────────────────────────────────────────────────
function Dashboard({ onLogout }) {
  const [page, setPage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [apiKeys, setApiKeys] = useState([
    { id: 1, name: "Production", key: genKey(), created: "2025-03-01", lastUsed: "2 hours ago", active: true },
    { id: 2, name: "Development", key: genKey(), created: "2025-03-15", lastUsed: "5 mins ago", active: true },
  ]);

  const nav = [
    { id: "overview", icon: LayoutDashboard, label: "Overview" },
    { id: "keys", icon: Key, label: "API Keys" },
    { id: "usage", icon: Activity, label: "Usage" },
    { id: "billing", icon: CreditCard, label: "Billing" },
    { id: "docs", icon: BookOpen, label: "Docs" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: C.bg, fontFamily: "'DM Sans', system-ui, sans-serif", color: C.text, overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: sidebarOpen ? 220 : 60, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", transition: "width 0.2s", flexShrink: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 10, minHeight: 64 }}>
          <div style={{ width: 28, height: 28, background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Zap size={14} color="#fff" />
          </div>
          {sidebarOpen && <span style={{ fontWeight: 700, fontSize: 15, whiteSpace: "nowrap" }}>DCDeepTech</span>}
        </div>

        <div style={{ flex: 1, padding: "12px 8px" }}>
          {nav.map(({ id, icon: Icon, label }) => (
            <button key={id} onClick={() => setPage(id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 8px",
              borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, textAlign: "left",
              background: page === id ? C.accent + "18" : "transparent",
              color: page === id ? C.accent : C.textMuted,
              fontFamily: "inherit", fontSize: 13.5, fontWeight: page === id ? 600 : 400,
              transition: "all 0.12s", whiteSpace: "nowrap", overflow: "hidden"
            }}>
              <Icon size={16} style={{ flexShrink: 0 }} />
              {sidebarOpen && label}
            </button>
          ))}
        </div>

        <div style={{ padding: "12px 8px", borderTop: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px", marginBottom: 8, overflow: "hidden" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg, ${C.accent}, ${C.purple})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <User size={13} color="#fff" />
            </div>
            {sidebarOpen && (
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>alex@company.com</div>
                <div style={{ fontSize: 11, color: C.textMuted }}>Starter Plan</div>
              </div>
            )}
          </div>
          <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "8px", borderRadius: 8, border: "none", cursor: "pointer", background: "transparent", color: C.textMuted, fontFamily: "inherit", fontSize: 13, transition: "all 0.12s" }}>
            <LogOut size={15} style={{ flexShrink: 0 }} />
            {sidebarOpen && "Sign out"}
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <div style={{ height: 64, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer" }}>
              <Menu size={18} />
            </button>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{nav.find(n => n.id === page)?.label}</div>
              <div style={{ fontSize: 11, color: C.textMuted }}>Dashboard</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ background: C.green + "15", border: `1px solid ${C.green}25`, borderRadius: 20, padding: "4px 12px", fontSize: 12, color: C.green, fontWeight: 500, display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.green }} />
              All systems operational
            </div>
            <div style={{ background: C.accentGlow, border: `1px solid ${C.accent}30`, borderRadius: 8, padding: "6px 12px", fontSize: 13, color: C.accent, fontWeight: 600 }}>
              $12.43 credit
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: "auto", padding: 28 }}>
          {page === "overview" && <Overview />}
          {page === "keys" && <ApiKeys apiKeys={apiKeys} setApiKeys={setApiKeys} />}
          {page === "usage" && <Usage />}
          {page === "billing" && <Billing />}
          {page === "docs" && <Docs />}
          {page === "settings" && <SettingsPage />}
        </div>
      </div>
    </div>
  );
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
function Overview() {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <MetricCard icon={DollarSign} label="Balance" value="$12.43" sub="Top up available" color={C.green} delta={-18} />
        <MetricCard icon={Zap} label="Monthly Tokens" value="2.4M" sub="of 5M included" color={C.accent} delta={34} />
        <MetricCard icon={TrendingUp} label="Monthly Cost" value="$4.81" sub="vs $3.92 last mo." color={C.yellow} delta={23} />
        <MetricCard icon={Key} label="Active API Keys" value="2" sub="Last used 5m ago" color={C.purple} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 24 }}>
        <Card>
          <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Token Usage</div>
              <div style={{ color: C.textMuted, fontSize: 12 }}>Last 30 days</div>
            </div>
            <Badge color="blue">March 2025</Badge>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={usageData}>
              <defs>
                <linearGradient id="tokenGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.accent} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="day" tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: C.surfaceHigh, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text }} />
              <Area type="monotone" dataKey="tokens" stroke={C.accent} fill="url(#tokenGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Model Distribution</div>
            <div style={{ color: C.textMuted, fontSize: 12 }}>By token usage</div>
          </div>
          {[
            { name: "claude-3-5-sonnet", pct: 42, color: C.purple },
            { name: "gpt-4o", pct: 28, color: C.accent },
            { name: "gpt-4o-mini", pct: 18, color: C.green },
            { name: "others", pct: 12, color: C.yellow },
          ].map(m => (
            <div key={m.name} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
                <span style={{ color: C.textDim }}>{m.name}</span>
                <span style={{ color: C.textMuted }}>{m.pct}%</span>
              </div>
              <div style={{ background: C.border, borderRadius: 4, height: 4 }}>
                <div style={{ width: `${m.pct}%`, background: m.color, borderRadius: 4, height: "100%", transition: "width 1s" }} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      <Card>
        <div style={{ marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Recent Requests</div>
          <Badge color="blue">Live</Badge>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ color: C.textMuted, borderBottom: `1px solid ${C.border}` }}>
                {["Timestamp", "Model", "Tokens", "Cost", "Status"].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 500, fontSize: 11, letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentRequests.map(r => (
                <tr key={r.id} style={{ borderBottom: `1px solid ${C.border}20` }}>
                  <td style={{ padding: "10px 12px", color: C.textDim, fontFamily: "monospace", fontSize: 12 }}>{r.ts}</td>
                  <td style={{ padding: "10px 12px", color: C.textDim }}>{r.model}</td>
                  <td style={{ padding: "10px 12px", color: C.text, fontWeight: 500 }}>{r.tokens.toLocaleString()}</td>
                  <td style={{ padding: "10px 12px", color: C.text }}>{r.cost}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <Badge color={r.status === "success" ? "green" : "red"}>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── API KEYS ─────────────────────────────────────────────────────────────────
function ApiKeys({ apiKeys, setApiKeys }) {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [revealed, setRevealed] = useState({});
  const [copied, setCopied] = useState(null);

  const create = () => {
    if (!newName.trim()) return;
    setApiKeys(prev => [...prev, { id: Date.now(), name: newName.trim(), key: genKey(), created: new Date().toISOString().split("T")[0], lastUsed: "Never", active: true }]);
    setNewName(""); setShowCreate(false);
  };

  const del = id => setApiKeys(prev => prev.filter(k => k.id !== id));
  const mask = key => key.slice(0, 12) + "•".repeat(32) + key.slice(-4);
  const copyKey = (id, key) => {
    navigator.clipboard?.writeText(key);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>API Keys</h2>
          <p style={{ margin: "4px 0 0", color: C.textMuted, fontSize: 13 }}>Manage your API keys. Keep them secret.</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}><Plus size={15} /> New Key</Button>
      </div>

      {showCreate && (
        <Card style={{ marginBottom: 20, border: `1px solid ${C.accent}30` }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Create new API key</div>
          <div style={{ display: "flex", gap: 10 }}>
            <Input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Key name (e.g. Production)" />
            <Button onClick={create} style={{ flexShrink: 0 }}>Create</Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)} style={{ flexShrink: 0 }}>Cancel</Button>
          </div>
        </Card>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {apiKeys.map(k => (
          <Card key={k.id}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ background: C.accent + "15", borderRadius: 8, padding: 8 }}>
                  <Key size={16} color={C.accent} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{k.name}</div>
                  <div style={{ color: C.textMuted, fontSize: 11, marginTop: 2 }}>Created {k.created} · Last used {k.lastUsed}</div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <code style={{ background: C.surfaceHigh, border: `1px solid ${C.border}`, borderRadius: 6, padding: "6px 12px", fontSize: 12, color: C.textDim, fontFamily: "monospace", letterSpacing: "0.02em" }}>
                  {revealed[k.id] ? k.key : mask(k.key)}
                </code>
                <button onClick={() => setRevealed(p => ({ ...p, [k.id]: !p[k.id] }))} style={{ background: C.surfaceHigh, border: `1px solid ${C.border}`, borderRadius: 6, padding: "6px 8px", color: C.textMuted, cursor: "pointer" }}>
                  {revealed[k.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button onClick={() => copyKey(k.id, k.key)} style={{ background: copied === k.id ? C.green + "20" : C.surfaceHigh, border: `1px solid ${copied === k.id ? C.green + "30" : C.border}`, borderRadius: 6, padding: "6px 8px", color: copied === k.id ? C.green : C.textMuted, cursor: "pointer" }}>
                  {copied === k.id ? <Check size={14} /> : <Copy size={14} />}
                </button>
                <button onClick={() => del(k.id)} style={{ background: "#EF444415", border: "1px solid #EF444430", borderRadius: 6, padding: "6px 8px", color: "#EF4444", cursor: "pointer" }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card style={{ marginTop: 20, background: C.yellow + "08", border: `1px solid ${C.yellow}20` }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
          <AlertCircle size={16} color={C.yellow} style={{ marginTop: 1, flexShrink: 0 }} />
          <div style={{ fontSize: 13, color: C.textDim, lineHeight: 1.6 }}>
            <strong style={{ color: C.text }}>Keep your API keys secret.</strong> Do not share them in public repositories or client-side code. Rotate keys regularly and delete unused ones.
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── USAGE ────────────────────────────────────────────────────────────────────
function Usage() {
  const requests = [...recentRequests, ...recentRequests.map(r => ({ ...r, id: r.id + 100, ts: "2025-03-24 " + r.ts.split(" ")[1] }))];
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Usage</h2>
        <p style={{ margin: "4px 0 0", color: C.textMuted, fontSize: 13 }}>Token consumption and request history.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <MetricCard icon={Zap} label="Total Tokens" value="2.4M" sub="This month" color={C.accent} />
        <MetricCard icon={Server} label="Total Requests" value="1,847" sub="This month" color={C.green} />
        <MetricCard icon={AlertCircle} label="Error Rate" value="0.3%" sub="Last 7 days" color={C.yellow} />
      </div>

      <Card style={{ marginBottom: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Daily Token Usage</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={usageData}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="day" tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: C.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <Tooltip contentStyle={{ background: C.surfaceHigh, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text }} />
            <Bar dataKey="tokens" fill={C.accent} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Request Log</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ color: C.textMuted, borderBottom: `1px solid ${C.border}` }}>
                {["Timestamp", "Model", "Tokens In", "Tokens Out", "Cost", "Status"].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 500, fontSize: 11, letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id} style={{ borderBottom: `1px solid ${C.border}15` }}>
                  <td style={{ padding: "10px 12px", color: C.textDim, fontFamily: "monospace", fontSize: 12 }}>{r.ts}</td>
                  <td style={{ padding: "10px 12px", color: C.textDim }}>{r.model}</td>
                  <td style={{ padding: "10px 12px", color: C.text }}>{Math.floor(r.tokens * 0.3).toLocaleString()}</td>
                  <td style={{ padding: "10px 12px", color: C.text }}>{Math.floor(r.tokens * 0.7).toLocaleString()}</td>
                  <td style={{ padding: "10px 12px", color: C.text }}>{r.cost}</td>
                  <td style={{ padding: "10px 12px" }}>
                    <Badge color={r.status === "success" ? "green" : "red"}>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── BILLING ──────────────────────────────────────────────────────────────────
function Billing() {
  const [showTopup, setShowTopup] = useState(false);
  const [amount, setAmount] = useState("20");
  const [success, setSuccess] = useState(false);

  const topup = () => {
    setSuccess(true);
    setTimeout(() => { setSuccess(false); setShowTopup(false); }, 2000);
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Billing</h2>
        <p style={{ margin: "4px 0 0", color: C.textMuted, fontSize: 13 }}>Manage your balance and payment history.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <Card glow>
          <div style={{ marginBottom: 20 }}>
            <div style={{ color: C.textMuted, fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>Current Balance</div>
            <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: "-0.03em", color: C.text }}>$12.43</div>
            <div style={{ color: C.textMuted, fontSize: 13, marginTop: 4 }}>≈ 62M tokens remaining</div>
          </div>
          <Button onClick={() => setShowTopup(!showTopup)} style={{ width: "100%", justifyContent: "center" }}>
            <Plus size={15} /> Top up balance
          </Button>
        </Card>

        <Card>
          <div style={{ color: C.textMuted, fontSize: 11, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 16 }}>This Month</div>
          {[
            { label: "Total spent", value: "$4.81" },
            { label: "Total requests", value: "1,847" },
            { label: "Total tokens", value: "2.4M" },
            { label: "Avg cost/request", value: "$0.0026" },
          ].map(item => (
            <div key={item.label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, paddingBottom: 10, borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.textDim, fontSize: 13 }}>{item.label}</span>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{item.value}</span>
            </div>
          ))}
        </Card>
      </div>

      {showTopup && (
        <Card style={{ marginBottom: 24, border: `1px solid ${C.accent}30` }}>
          <div style={{ fontWeight: 600, marginBottom: 12 }}>Top up balance</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {["10", "20", "50", "100"].map(v => (
              <button key={v} onClick={() => setAmount(v)} style={{ padding: "8px 20px", borderRadius: 8, border: `1px solid ${amount === v ? C.accent : C.border}`, background: amount === v ? C.accentGlow : "transparent", color: amount === v ? C.accent : C.textDim, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                ${v}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Input value={`$${amount}`} onChange={e => setAmount(e.target.value.replace("$", ""))} placeholder="Custom amount" />
            <Button onClick={topup} style={{ flexShrink: 0 }}>
              {success ? <><Check size={14} /> Added!</> : "Add funds"}
            </Button>
          </div>
          <div style={{ marginTop: 10, color: C.textMuted, fontSize: 12 }}>Test mode: no real charge. Visa •••• 4242</div>
        </Card>
      )}

      <Card>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Payment History</div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ color: C.textMuted, borderBottom: `1px solid ${C.border}` }}>
              {["Invoice", "Date", "Amount", "Method", "Status"].map(h => (
                <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 500, fontSize: 11, letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {billingHistory.map(b => (
              <tr key={b.id} style={{ borderBottom: `1px solid ${C.border}15` }}>
                <td style={{ padding: "12px", color: C.accent, fontFamily: "monospace", fontSize: 12 }}>{b.id}</td>
                <td style={{ padding: "12px", color: C.textDim }}>{b.date}</td>
                <td style={{ padding: "12px", fontWeight: 600 }}>{b.amount}</td>
                <td style={{ padding: "12px", color: C.textDim }}>{b.method}</td>
                <td style={{ padding: "12px" }}><Badge color="green">{b.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ─── DOCS ─────────────────────────────────────────────────────────────────────
function Docs() {
  const [copied, setCopied] = useState(null);
  const copy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const CodeBlock = ({ id, code, lang = "python" }) => (
    <div style={{ background: "#070A0F", border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden", marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 16px", borderBottom: `1px solid ${C.border}` }}>
        <span style={{ color: C.textMuted, fontSize: 12 }}>{lang}</span>
        <button onClick={() => copy(id, code)} style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
          {copied === id ? <><Check size={11} color={C.green} /> Copied</> : <><Copy size={11} /> Copy</>}
        </button>
      </div>
      <pre style={{ margin: 0, padding: "16px", overflow: "auto", fontSize: 13, lineHeight: 1.7, color: C.textDim, fontFamily: "'JetBrains Mono', monospace" }}>{code}</pre>
    </div>
  );

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>API Reference</h2>
        <p style={{ margin: "4px 0 0", color: C.textMuted, fontSize: 13 }}>Quick start guide for DCDeepTech API.</p>
      </div>

      {[
        { title: "Base URL", content: <div style={{ display: "flex", alignItems: "center", gap: 10 }}><code style={{ background: C.surfaceHigh, border: `1px solid ${C.border}`, padding: "8px 14px", borderRadius: 8, color: C.accent, fontFamily: "monospace", fontSize: 14 }}>https://api.dcdeeptech.com/v1</code><Badge color="green">Active</Badge></div> },
        { title: "Authentication", content: <><p style={{ color: C.textDim, fontSize: 14, lineHeight: 1.7 }}>All API requests must include your API key in the Authorization header:</p><CodeBlock id="auth" lang="http" code={`Authorization: Bearer dct_sk_your_api_key_here`} /></> },
        {
          title: "Chat Completion", content: <>
            <p style={{ color: C.textDim, fontSize: 14, lineHeight: 1.7 }}>OpenAI-compatible chat completion endpoint:</p>
            <CodeBlock id="req" lang="python" code={`import openai\n\nclient = openai.OpenAI(\n    base_url="https://api.dcdeeptech.com/v1",\n    api_key="dct_sk_your_api_key"\n)\n\nresponse = client.chat.completions.create(\n    model="claude-3-5-sonnet",\n    messages=[{"role": "user", "content": "Hello!"}],\n    max_tokens=1024\n)\nprint(response.choices[0].message.content)`} />
            <CodeBlock id="res" lang="json" code={`{\n  "id": "chatcmpl-abc123",\n  "object": "chat.completion",\n  "model": "claude-3-5-sonnet",\n  "choices": [{\n    "message": {"role": "assistant", "content": "Hello! How can I help?"},\n    "finish_reason": "stop"\n  }],\n  "usage": {"prompt_tokens": 12, "completion_tokens": 24, "total_tokens": 36}\n}`} />
          </>
        },
        {
          title: "Available Models", content:
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { model: "claude-3-5-sonnet", provider: "Anthropic", per1m: "$3.00" },
                { model: "gpt-4o", provider: "OpenAI", per1m: "$5.00" },
                { model: "gpt-4o-mini", provider: "OpenAI", per1m: "$0.15" },
                { model: "gemini-1.5-pro", provider: "Google", per1m: "$3.50" },
                { model: "llama-3.3-70b", provider: "Meta", per1m: "$0.40" },
                { model: "deepseek-v3", provider: "DeepSeek", per1m: "$0.27" },
              ].map(m => (
                <div key={m.model} style={{ background: C.surfaceHigh, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "monospace" }}>{m.model}</div>
                    <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>{m.provider}</div>
                  </div>
                  <div style={{ fontSize: 12, color: C.green, fontWeight: 600 }}>{m.per1m}/1M</div>
                </div>
              ))}
            </div>
        },
      ].map(section => (
        <Card key={section.title} style={{ marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>{section.title}</div>
          {section.content}
        </Card>
      ))}
    </div>
  );
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
function SettingsPage() {
  const [email, setEmail] = useState("alex@company.com");
  const [saved, setSaved] = useState(false);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Settings</h2>
        <p style={{ margin: "4px 0 0", color: C.textMuted, fontSize: 13 }}>Manage your account preferences.</p>
      </div>

      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>Profile</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>EMAIL ADDRESS</label>
            <Input value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>PLAN</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: C.text, fontSize: 14 }}>Starter</span>
              <Badge color="blue">Active</Badge>
              <Button variant="ghost" size="sm">Upgrade</Button>
            </div>
          </div>
          <Button onClick={save} style={{ width: "fit-content" }}>
            {saved ? <><Check size={14} /> Saved!</> : "Save changes"}
          </Button>
        </div>
      </Card>

      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${C.border}` }}>Change Password</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>CURRENT PASSWORD</label>
            <Input value={oldPass} onChange={e => setOldPass(e.target.value)} type="password" />
          </div>
          <div>
            <label style={{ color: C.textDim, fontSize: 12, fontWeight: 500, letterSpacing: "0.04em", display: "block", marginBottom: 6 }}>NEW PASSWORD</label>
            <Input value={newPass} onChange={e => setNewPass(e.target.value)} type="password" />
          </div>
          <Button variant="secondary" style={{ width: "fit-content" }}>Update password</Button>
        </div>
      </Card>

      <Card style={{ border: `1px solid #EF444430` }}>
        <div style={{ fontWeight: 700, marginBottom: 8, color: "#EF4444" }}>Danger Zone</div>
        <p style={{ color: C.textMuted, fontSize: 13, marginBottom: 14 }}>Permanently delete your account and all data.</p>
        <Button variant="danger" size="sm">Delete account</Button>
      </Card>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("landing");
  const [authed, setAuthed] = useState(false);

  const nav = page => {
    if (page === "dashboard" && !authed) { setView("login"); return; }
    setView(page);
  };

  if (authed) return <Dashboard onLogout={() => { setAuthed(false); setView("landing"); }} />;
  if (view === "login") return <AuthPage mode="login" onNavigate={setView} onLogin={() => { setAuthed(true); setView("dashboard"); }} />;
  if (view === "signup") return <AuthPage mode="signup" onNavigate={setView} onLogin={() => { setAuthed(true); setView("dashboard"); }} />;
  return <LandingPage onNavigate={nav} />;
}
