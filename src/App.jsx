import { useState, useEffect, useCallback, useMemo, useRef } from "react";

// ─── Constants ───
const CATEGORIES = [
  { id: "toxic-manager", label: "Toxic Manager", icon: "🐍", color: "#ef4444" },
  { id: "salary-secrets", label: "Salary Secrets", icon: "💰", color: "#eab308" },
  { id: "office-politics", label: "Office Politics", icon: "🎭", color: "#8b5cf6" },
  { id: "burnout", label: "Burnout", icon: "🔥", color: "#f97316" },
  { id: "funny-stories", label: "Funny Stories", icon: "😂", color: "#22c55e" },
  { id: "layoffs", label: "Layoffs", icon: "📦", color: "#64748b" },
  { id: "corporate-culture", label: "Corporate Culture", icon: "🏢", color: "#06b6d4" },
  { id: "interview-horror", label: "Interview Horror", icon: "😱", color: "#ec4899" },
];

const MOODS = [
  { id: "frustrated", emoji: "😤", label: "Frustrated" },
  { id: "sad", emoji: "😢", label: "Sad" },
  { id: "angry", emoji: "🤬", label: "Angry" },
  { id: "relieved", emoji: "😮‍💨", label: "Relieved" },
  { id: "amused", emoji: "😏", label: "Amused" },
  { id: "anxious", emoji: "😰", label: "Anxious" },
  { id: "hopeful", emoji: "🤞", label: "Hopeful" },
  { id: "numb", emoji: "😶", label: "Numb" },
];

const REACTIONS = [
  { id: "relatable", emoji: "🫠", label: "Relatable" },
  { id: "same-here", emoji: "🤝", label: "Same Here" },
  { id: "brutal", emoji: "💀", label: "Brutal" },
  { id: "spill-more", emoji: "🍵", label: "Spill More" },
];

const ADJECTIVES = [
  "Burnt Out", "Silent", "Caffeinated", "Overworked", "Underpaid", "Ghosted",
  "Promoted", "Demoted", "Invisible", "Micro-managed", "Remote", "Hybrid",
  "Stealth", "Anonymous", "Tired", "Wired", "Jaded", "Hustling", "Quiet-Quitting",
  "Moonlighting", "Disgruntled", "Disillusioned", "Sleepless", "Paranoid",
];

const NOUNS = [
  "Developer", "Manager", "Intern", "Designer", "Recruiter", "VP", "Analyst",
  "Engineer", "Lead", "Director", "Founder", "Contractor", "Freelancer",
  "Consultant", "Architect", "Strategist", "Operator", "Executive", "Employee",
  "Associate", "Coordinator", "Specialist", "Planner", "Advisor",
];

const COMPANIES = [
  "Google", "Amazon", "Meta", "Apple", "Microsoft", "Netflix", "Tesla",
  "Uber", "Airbnb", "Stripe", "Salesforce", "Oracle", "IBM", "Intel",
  "Adobe", "Spotify", "Twitter/X", "TikTok", "Snap", "LinkedIn",
  "Accenture", "Deloitte", "McKinsey", "BCG", "JPMorgan", "Goldman Sachs",
  "Infosys", "TCS", "Wipro", "HCL", "Flipkart", "Swiggy", "Zomato",
];

const SEED_CONFESSIONS = [
  {
    id: "seed-1", userId: "user-seed-1", userName: "BurntOutDeveloper",
    company: "Amazon", category: "burnout", mood: "frustrated",
    content: "Just finished my 3rd consecutive sprint where scope creep doubled the workload. My manager calls it 'agile'. I call it organized chaos. Haven't seen sunlight in weeks and the on-call rotation is destroying my sleep. But hey, at least I have unlimited snacks in the office kitchen that I never visit because I'm always in meetings.",
    createdAt: Date.now() - 3600000 * 2,
    reactions: { relatable: 47, "same-here": 32, brutal: 18, "spill-more": 24 },
    commentCount: 12, reported: false,
  },
  {
    id: "seed-2", userId: "user-seed-2", userName: "SilentManager",
    company: "Google", category: "salary-secrets", mood: "relieved",
    content: "I found out the person I hired last year at L4 makes more than me at L5. When I brought it up to HR, they told me to 'focus on my growth trajectory'. My growth trajectory is straight to LinkedIn. Three rounds of calibration and they still can't get compensation right.",
    createdAt: Date.now() - 3600000 * 5,
    reactions: { relatable: 89, "same-here": 65, brutal: 43, "spill-more": 31 },
    commentCount: 28, reported: false,
  },
  {
    id: "seed-3", userId: "user-seed-3", userName: "GhostedIntern",
    company: "Meta", category: "office-politics", mood: "sad",
    content: "Applied internally for a role my skip-level told me I was 'perfect for'. Got rejected without an interview. Found out later it was because my direct manager blocked the transfer. When I asked why, he said 'we need you on the team right now'. Right now has been 18 months.",
    createdAt: Date.now() - 3600000 * 8,
    reactions: { relatable: 56, "same-here": 41, brutal: 67, "spill-more": 38 },
    commentCount: 19, reported: false,
  },
  {
    id: "seed-4", userId: "user-seed-4", userName: "QuietQuitter",
    company: "Microsoft", category: "corporate-culture", mood: "numb",
    content: "Our team had 4 reorgs in 2 years. Each time, new leadership comes in with 'fresh vision' that's exactly the same strategy repackaged with different buzzwords. Last year it was 'synergy', now it's 'AI-first transformation'. Same Excel spreadsheets, same problems, fancier PowerPoints.",
    createdAt: Date.now() - 3600000 * 12,
    reactions: { relatable: 112, "same-here": 78, brutal: 29, "spill-more": 15 },
    commentCount: 34, reported: false,
  },
  {
    id: "seed-5", userId: "user-seed-5", userName: "CaffeinatedDesigner",
    company: "Apple", category: "funny-stories", mood: "amused",
    content: "My PM scheduled a meeting titled 'Quick Sync' that lasted 2 hours and 47 minutes. At minute 90, someone's cat walked across their keyboard and accidentally unmuted them saying 'I can't believe this meeting is still going.' The PM thanked them for their 'transparent feedback'. We now have a follow-up Quick Sync scheduled.",
    createdAt: Date.now() - 3600000 * 18,
    reactions: { relatable: 203, "same-here": 94, brutal: 45, "spill-more": 12 },
    commentCount: 41, reported: false,
  },
  {
    id: "seed-6", userId: "user-seed-6", userName: "ParanoidAnalyst",
    company: "Goldman Sachs", category: "layoffs", mood: "anxious",
    content: "They gave us branded hoodies last Friday. HR never gives free stuff unless something bad is coming. Last time we got pizza was the day before the 15% RIF. The hoodie is nice though. Might wear it to my next interview.",
    createdAt: Date.now() - 3600000 * 24,
    reactions: { relatable: 167, "same-here": 88, brutal: 112, "spill-more": 44 },
    commentCount: 55, reported: false,
  },
  {
    id: "seed-7", userId: "user-seed-7", userName: "OverworkedRecruiter",
    company: "Infosys", category: "toxic-manager", mood: "angry",
    content: "My manager sends Slack messages at 11:30 PM and then casually mentions in standup that I 'didn't respond quickly enough.' Sir, I was sleeping. You know, the thing humans need to survive? Apparently work-life balance is just something we put in the careers page.",
    createdAt: Date.now() - 3600000 * 30,
    reactions: { relatable: 234, "same-here": 156, brutal: 78, "spill-more": 52 },
    commentCount: 63, reported: false,
  },
  {
    id: "seed-8", userId: "user-seed-8", userName: "MoonlightingDev",
    company: "TCS", category: "interview-horror", mood: "amused",
    content: "Interviewer asked me to reverse a linked list on a whiteboard. I did it in 3 minutes. Then he asked me to do it again but 'with more passion.' I'm still trying to figure out what passionate pointer manipulation looks like. Maybe jazz hands while swapping nodes?",
    createdAt: Date.now() - 3600000 * 40,
    reactions: { relatable: 189, "same-here": 67, brutal: 34, "spill-more": 28 },
    commentCount: 47, reported: false,
  },
];

const SEED_COMMENTS = [
  { id: "c1", confessionId: "seed-1", userId: "user-c1", userName: "TiredEngineer", content: "This is literally every sprint at my company too. 'Agile' is just a fancy word for 'we didn't plan properly'.", createdAt: Date.now() - 3600000, parentId: null },
  { id: "c2", confessionId: "seed-1", userId: "user-c2", userName: "JadedLead", content: "Wait, you guys get snacks?", createdAt: Date.now() - 1800000, parentId: null },
  { id: "c3", confessionId: "seed-1", userId: "user-c3", userName: "RemoteWorker", content: "The on-call rotation is what finally broke me. Switched to a startup and never looked back.", createdAt: Date.now() - 900000, parentId: "c1" },
  { id: "c4", confessionId: "seed-2", userId: "user-c4", userName: "UnderpaidManager", content: "Happened to me at a FAANG too. The pay bands are a joke when new hires negotiate better packages.", createdAt: Date.now() - 7200000, parentId: null },
  { id: "c5", confessionId: "seed-2", userId: "user-c5", userName: "SalaryDetective", content: "Always check levels.fyi before performance reviews. Knowledge is power.", createdAt: Date.now() - 5400000, parentId: null },
  { id: "c6", confessionId: "seed-5", userId: "user-c6", userName: "MeetingSurvivor", content: "I once had a 'Quick Sync' turn into a full roadmap planning session. 4 hours. No bathroom break.", createdAt: Date.now() - 36000000, parentId: null },
  { id: "c7", confessionId: "seed-6", userId: "user-c7", userName: "LayoffSurvivor", content: "At my last company, they ordered fancy catering the day before laying off 200 people. The audacity.", createdAt: Date.now() - 43200000, parentId: null },
  { id: "c8", confessionId: "seed-7", userId: "user-c8", userName: "BoundarySettr", content: "I started putting my Slack on DND after 6pm. Manager complained. I showed him our 'flexible work' policy. He stopped.", createdAt: Date.now() - 54000000, parentId: null },
];

// ─── Utilities ───
const generateId = () => Math.random().toString(36).substr(2, 9);
const generateUserName = () => {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return adj.replace(/\s/g, "") + noun;
};

const timeAgo = (ts) => {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
};

const getTrendScore = (c) => {
  const totalReactions = Object.values(c.reactions || {}).reduce((a, b) => a + b, 0);
  const ageHours = (Date.now() - c.createdAt) / 3600000;
  const decay = Math.pow(0.95, ageHours);
  return (totalReactions * 2 + (c.commentCount || 0) * 3) * decay;
};

const totalReactions = (r) => Object.values(r || {}).reduce((a, b) => a + b, 0);

// ─── Persistent Storage Helpers ───
const loadStorage = async (key, fallback) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch { return fallback; }
};
const saveStorage = async (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

// ─── Styles (CSS-in-JS via style tag) ───
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&display=swap');
    
    :root {
      --bg-primary: #0a0a0c;
      --bg-secondary: #111114;
      --bg-card: #16161a;
      --bg-card-hover: #1c1c22;
      --bg-elevated: #1e1e24;
      --bg-input: #1a1a20;
      --border: #2a2a32;
      --border-hover: #3a3a44;
      --text-primary: #e8e8ed;
      --text-secondary: #8e8e9a;
      --text-muted: #5a5a66;
      --accent: #7c5cfc;
      --accent-hover: #9478ff;
      --accent-muted: rgba(124, 92, 252, 0.15);
      --danger: #ef4444;
      --danger-muted: rgba(239, 68, 68, 0.12);
      --success: #22c55e;
      --warning: #eab308;
      --gradient-1: linear-gradient(135deg, #7c5cfc 0%, #ec4899 100%);
      --gradient-2: linear-gradient(135deg, #06b6d4 0%, #7c5cfc 100%);
      --shadow-sm: 0 1px 2px rgba(0,0,0,0.4);
      --shadow-md: 0 4px 12px rgba(0,0,0,0.5);
      --shadow-lg: 0 8px 32px rgba(0,0,0,0.6);
      --radius-sm: 8px;
      --radius-md: 12px;
      --radius-lg: 16px;
      --radius-xl: 20px;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body, #root {
      background: var(--bg-primary);
      color: var(--text-primary);
      font-family: 'Outfit', sans-serif;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: var(--border-hover); }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.15); }
    }
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    @keyframes glow {
      0%, 100% { box-shadow: 0 0 20px rgba(124, 92, 252, 0.1); }
      50% { box-shadow: 0 0 40px rgba(124, 92, 252, 0.2); }
    }
    .animate-in { animation: fadeInUp 0.4s ease-out both; }
    .animate-fade { animation: fadeIn 0.3s ease-out both; }
    .stagger-1 { animation-delay: 0.05s; }
    .stagger-2 { animation-delay: 0.1s; }
    .stagger-3 { animation-delay: 0.15s; }
    .stagger-4 { animation-delay: 0.2s; }
    .stagger-5 { animation-delay: 0.25s; }
    .stagger-6 { animation-delay: 0.3s; }
    .stagger-7 { animation-delay: 0.35s; }
    .stagger-8 { animation-delay: 0.4s; }
  `}</style>
);

// ─── Icon Components ───
const Icons = {
  Home: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Plus: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Search: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Compass: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>,
  Grid: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  TrendingUp: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  MessageCircle: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>,
  Clock: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Flag: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
  ArrowLeft: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  Send: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  X: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  ChevronDown: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
  Fire: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"/></svg>,
  Shield: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Check: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Reply: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 00-4-4H4"/></svg>,
  AlertTriangle: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  User: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
};

// ─── Reusable Components ───
const Badge = ({ children, color, style = {} }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 4,
    padding: "3px 10px", borderRadius: 20,
    fontSize: 12, fontWeight: 600, letterSpacing: 0.3,
    background: color ? `${color}18` : "var(--accent-muted)",
    color: color || "var(--accent)",
    border: `1px solid ${color ? `${color}30` : "rgba(124,92,252,0.2)"}`,
    ...style,
  }}>{children}</span>
);

const Button = ({ children, variant = "primary", size = "md", onClick, disabled, style = {} }) => {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    border: "none",
    fontFamily: "'Outfit', sans-serif", fontWeight: 600,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.2s ease",
    opacity: disabled ? 0.5 : 1,
    borderRadius: 8,
  };
  const sizes = {
    sm: { padding: "6px 14px", fontSize: 13 },
    md: { padding: "10px 20px", fontSize: 14 },
    lg: { padding: "14px 28px", fontSize: 15 },
  };
  const variants = {
    primary: { background: "var(--accent)", color: "#fff" },
    secondary: { background: "var(--bg-elevated)", color: "var(--text-primary)", border: "1px solid var(--border)" },
    ghost: { background: "transparent", color: "var(--text-secondary)" },
    danger: { background: "var(--danger-muted)", color: "var(--danger)", border: "1px solid rgba(239,68,68,0.2)" },
  };
  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{ ...base, ...sizes[size], ...variants[variant], ...style }}
      onMouseEnter={e => { if (!disabled) { e.target.style.transform = "translateY(-1px)"; e.target.style.filter = "brightness(1.1)"; }}}
      onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.filter = "brightness(1)"; }}
    >{children}</button>
  );
};

const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
      background: type === "success" ? "#16a34a" : type === "error" ? "#dc2626" : "var(--bg-elevated)",
      color: "#fff", padding: "12px 24px", borderRadius: "var(--radius-md)",
      fontWeight: 500, fontSize: 14, zIndex: 1000,
      boxShadow: "var(--shadow-lg)", animation: "slideDown 0.3s ease-out",
      display: "flex", alignItems: "center", gap: 8,
    }}>
      {type === "success" ? <Icons.Check /> : <Icons.AlertTriangle />}
      {message}
    </div>
  );
};

// ─── Main App ───
export default function CorporateConfessions() {
  const [page, setPage] = useState("home");
  const [confessions, setConfessions] = useState(SEED_CONFESSIONS);
  const [comments, setComments] = useState(SEED_COMMENTS);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedConfession, setSelectedConfession] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [userReactions, setUserReactions] = useState({});
  const [loading, setLoading] = useState(true);

  // Init user & load data
  useEffect(() => {
    const init = async () => {
      let user = await loadStorage("cc-user", null);
      if (!user) {
        user = { id: generateId(), name: generateUserName(), createdAt: Date.now() };
        await saveStorage("cc-user", user);
      }
      setCurrentUser(user);

      const saved = await loadStorage("cc-confessions", null);
      if (saved && saved.length > 0) setConfessions(saved);
      else await saveStorage("cc-confessions", SEED_CONFESSIONS);

      const savedComments = await loadStorage("cc-comments", null);
      if (savedComments && savedComments.length > 0) setComments(savedComments);
      else await saveStorage("cc-comments", SEED_COMMENTS);

      const savedReactions = await loadStorage("cc-user-reactions", {});
      if (savedReactions) setUserReactions(savedReactions);

      setLoading(false);
    };
    init();
  }, []);

  // Save state changes
  useEffect(() => {
    if (!loading) saveStorage("cc-confessions", confessions);
  }, [confessions, loading]);
  useEffect(() => {
    if (!loading) saveStorage("cc-comments", comments);
  }, [comments, loading]);
  useEffect(() => {
    if (!loading) saveStorage("cc-user-reactions", userReactions);
  }, [userReactions, loading]);

  const addConfession = useCallback((data) => {
    const newConf = {
      id: generateId(),
      userId: currentUser.id,
      userName: currentUser.name,
      ...data,
      createdAt: Date.now(),
      reactions: { relatable: 0, "same-here": 0, brutal: 0, "spill-more": 0 },
      commentCount: 0,
      reported: false,
    };
    setConfessions(prev => [newConf, ...prev]);
    setToast({ message: "Confession posted anonymously", type: "success" });
    setPage("home");
  }, [currentUser]);

  const addReaction = useCallback((confId, reactionType) => {
    const key = `${confId}-${reactionType}`;
    if (userReactions[key]) return;
    setUserReactions(prev => ({ ...prev, [key]: true }));
    setConfessions(prev => prev.map(c =>
      c.id === confId ? { ...c, reactions: { ...c.reactions, [reactionType]: (c.reactions[reactionType] || 0) + 1 }} : c
    ));
  }, [userReactions]);

  const addComment = useCallback((confId, content, parentId = null) => {
    const newComment = {
      id: generateId(), confessionId: confId, userId: currentUser.id,
      userName: currentUser.name, content, createdAt: Date.now(), parentId,
    };
    setComments(prev => [...prev, newComment]);
    setConfessions(prev => prev.map(c =>
      c.id === confId ? { ...c, commentCount: (c.commentCount || 0) + 1 } : c
    ));
  }, [currentUser]);

  const reportConfession = useCallback((confId) => {
    setConfessions(prev => prev.map(c => c.id === confId ? { ...c, reported: true } : c));
    setToast({ message: "Confession reported for review", type: "info" });
  }, []);

  const openConfession = useCallback((conf) => {
    setSelectedConfession(conf);
    setPage("detail");
  }, []);

  const navigate = useCallback((p, cat = null) => {
    setPage(p);
    if (cat !== null) setSelectedCategory(cat);
    if (p !== "detail") setSelectedConfession(null);
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg-primary)" }}>
      <GlobalStyles />
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🏢</div>
        <div style={{ color: "var(--text-secondary)", fontFamily: "'JetBrains Mono', monospace", fontSize: 14 }}>Loading confessions...</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      <GlobalStyles />

      {/* ─── Header ─── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(10,10,12,0.85)", backdropFilter: "blur(20px) saturate(180%)",
        borderBottom: "1px solid var(--border)",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => navigate("home")}>
            <span style={{ fontSize: 26 }}>🏢</span>
            <div>
              <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: -0.5, color: "var(--text-primary)" }}>Corporate</span>
              <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: -0.5, background: "var(--gradient-1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}> Confessions</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 6, background: "var(--bg-input)",
              borderRadius: "var(--radius-sm)", padding: "6px 12px", border: "1px solid var(--border)",
            }}>
              <Icons.Search />
              <input
                placeholder="Search confessions..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && searchQuery.trim()) { navigate("explore"); }}}
                style={{
                  background: "transparent", border: "none", outline: "none",
                  color: "var(--text-primary)", fontSize: 13, width: 140,
                  fontFamily: "'Outfit', sans-serif",
                }}
              />
            </div>
            <div style={{
              display: "flex", alignItems: "center", gap: 4,
              background: "var(--bg-input)", borderRadius: "var(--radius-sm)", padding: "4px 10px",
              border: "1px solid var(--border)", fontSize: 12, color: "var(--text-secondary)",
            }}>
              <Icons.Shield />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>{currentUser?.name}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Navigation ─── */}
      <nav style={{
        position: "sticky", top: 60, zIndex: 99,
        background: "rgba(10,10,12,0.8)", backdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--border)",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 20px", display: "flex", gap: 2, height: 48, alignItems: "center" }}>
          {[
            { id: "home", icon: <Icons.Home />, label: "Home" },
            { id: "post", icon: <Icons.Plus />, label: "Confess" },
            { id: "explore", icon: <Icons.Compass />, label: "Explore" },
            { id: "categories", icon: <Icons.Grid />, label: "Categories" },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
                background: page === item.id ? "var(--accent-muted)" : "transparent",
                color: page === item.id ? "var(--accent)" : "var(--text-secondary)",
                border: page === item.id ? "1px solid rgba(124,92,252,0.25)" : "1px solid transparent",
                borderRadius: "var(--radius-sm)", cursor: "pointer",
                fontSize: 13, fontWeight: 500, fontFamily: "'Outfit', sans-serif",
                transition: "all 0.2s ease",
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* ─── Content ─── */}
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px 100px" }}>
        {page === "home" && (
          <HomePage confessions={confessions} onOpen={openConfession} onReact={addReaction} userReactions={userReactions} navigate={navigate} />
        )}
        {page === "post" && (
          <PostPage onSubmit={addConfession} />
        )}
        {page === "detail" && selectedConfession && (
          <DetailPage
            confession={confessions.find(c => c.id === selectedConfession.id) || selectedConfession}
            comments={comments.filter(c => c.confessionId === selectedConfession.id)}
            onBack={() => navigate("home")}
            onReact={addReaction}
            onComment={addComment}
            onReport={reportConfession}
            userReactions={userReactions}
          />
        )}
        {page === "explore" && (
          <ExplorePage confessions={confessions} searchQuery={searchQuery} setSearchQuery={setSearchQuery} onOpen={openConfession} onReact={addReaction} userReactions={userReactions} />
        )}
        {page === "categories" && (
          <CategoriesPage confessions={confessions} onOpen={openConfession} navigate={navigate} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} onReact={addReaction} userReactions={userReactions} />
        )}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── Confession Card ───
const ConfessionCard = ({ confession, onOpen, onReact, userReactions, index = 0, compact = false }) => {
  const cat = CATEGORIES.find(c => c.id === confession.category);
  const mood = MOODS.find(m => m.id === confession.mood);
  const total = totalReactions(confession.reactions);

  return (
    <div
      className={`animate-in stagger-${Math.min(index + 1, 8)}`}
      onClick={() => onOpen(confession)}
      style={{
        background: "var(--bg-card)", borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border)", padding: compact ? 16 : 20,
        cursor: "pointer", transition: "all 0.25s ease",
        position: "relative", overflow: "hidden",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = "var(--border-hover)";
        e.currentTarget.style.background = "var(--bg-card-hover)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "var(--shadow-md)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.background = "var(--bg-card)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Top row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: `linear-gradient(135deg, ${cat?.color || "#7c5cfc"}44, ${cat?.color || "#7c5cfc"}22)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: `1px solid ${cat?.color || "#7c5cfc"}33`,
            fontSize: 14,
          }}>{cat?.icon || "🏢"}</div>
          <div>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{confession.userName}</span>
            <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: 8 }}>{timeAgo(confession.createdAt)}</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {mood && <Badge color={cat?.color}>{mood.emoji} {mood.label}</Badge>}
        </div>
      </div>

      {/* Company & Category */}
      <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{
          fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4,
          background: "var(--accent-muted)", color: "var(--accent)",
          fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.5, textTransform: "uppercase",
        }}>{confession.company}</span>
        <span style={{
          fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 4,
          background: `${cat?.color || "#666"}15`, color: cat?.color || "#888",
        }}>{cat?.label || confession.category}</span>
      </div>

      {/* Content */}
      <p style={{
        fontSize: 14, lineHeight: 1.65, color: "var(--text-primary)",
        marginBottom: 14,
        display: "-webkit-box", WebkitLineClamp: compact ? 2 : 4,
        WebkitBoxOrient: "vertical", overflow: "hidden",
      }}>{confession.content}</p>

      {/* Bottom row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {REACTIONS.map(r => {
            const key = `${confession.id}-${r.id}`;
            const reacted = userReactions[key];
            const count = confession.reactions?.[r.id] || 0;
            return (
              <button
                key={r.id}
                onClick={e => { e.stopPropagation(); onReact(confession.id, r.id); }}
                style={{
                  display: "flex", alignItems: "center", gap: 4,
                  padding: "4px 10px", borderRadius: 20,
                  background: reacted ? "var(--accent-muted)" : "var(--bg-elevated)",
                  border: reacted ? "1px solid rgba(124,92,252,0.3)" : "1px solid var(--border)",
                  color: reacted ? "var(--accent)" : "var(--text-secondary)",
                  cursor: reacted ? "default" : "pointer",
                  fontSize: 12, fontFamily: "'Outfit', sans-serif", fontWeight: 500,
                  transition: "all 0.2s ease",
                }}
              >
                <span style={{ fontSize: 13 }}>{r.emoji}</span>
                {count > 0 && <span>{count}</span>}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, color: "var(--text-muted)", fontSize: 12 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Icons.MessageCircle /> {confession.commentCount || 0}
          </span>
          {total > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Icons.Fire /> {total}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Home Page ───
const HomePage = ({ confessions, onOpen, onReact, userReactions, navigate }) => {
  const [tab, setTab] = useState("trending");
  const [visibleCount, setVisibleCount] = useState(6);

  const sorted = useMemo(() => {
    const visible = confessions.filter(c => !c.reported);
    if (tab === "trending") return [...visible].sort((a, b) => getTrendScore(b) - getTrendScore(a));
    return [...visible].sort((a, b) => b.createdAt - a.createdAt);
  }, [confessions, tab]);

  return (
    <div>
      {/* Hero */}
      <div className="animate-in" style={{
        background: "var(--bg-card)", borderRadius: "var(--radius-xl)",
        border: "1px solid var(--border)", padding: "32px 28px",
        marginBottom: 28, position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: -60, right: -60, width: 200, height: 200,
          background: "radial-gradient(circle, rgba(124,92,252,0.12) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{
          position: "absolute", bottom: -40, left: -40, width: 150, height: 150,
          background: "radial-gradient(circle, rgba(236,72,153,0.08) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{ position: "relative" }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -1, marginBottom: 8, lineHeight: 1.2 }}>
            Your workplace secrets,<br />
            <span style={{ background: "var(--gradient-1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>safely anonymous.</span>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15, marginBottom: 20, maxWidth: 500, lineHeight: 1.6 }}>
            Share what you can't say at the office. No accounts, no trails, no judgment.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Button variant="primary" onClick={() => navigate("post")}>
              <Icons.Plus /> Post a Confession
            </Button>
            <Button variant="secondary" onClick={() => navigate("explore")}>
              <Icons.Compass /> Explore
            </Button>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="animate-in stagger-1" style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24,
      }}>
        {[
          { label: "Confessions", value: confessions.length, icon: "📝" },
          { label: "Reactions", value: confessions.reduce((a, c) => a + totalReactions(c.reactions), 0), icon: "🔥" },
          { label: "Companies", value: [...new Set(confessions.map(c => c.company))].length, icon: "🏢" },
        ].map((stat, i) => (
          <div key={i} style={{
            background: "var(--bg-card)", borderRadius: "var(--radius-md)",
            border: "1px solid var(--border)", padding: "14px 16px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>{stat.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>{stat.value}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="animate-in stagger-2" style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[
          { id: "trending", icon: <Icons.TrendingUp />, label: "Trending" },
          { id: "latest", icon: <Icons.Clock />, label: "Latest" },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 18px",
              background: tab === t.id ? "var(--accent)" : "var(--bg-card)",
              color: tab === t.id ? "#fff" : "var(--text-secondary)",
              border: tab === t.id ? "none" : "1px solid var(--border)",
              borderRadius: "var(--radius-sm)", cursor: "pointer",
              fontSize: 13, fontWeight: 600, fontFamily: "'Outfit', sans-serif",
              transition: "all 0.2s ease",
            }}
          >{t.icon}{t.label}</button>
        ))}
      </div>

      {/* Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {sorted.slice(0, visibleCount).map((c, i) => (
          <ConfessionCard key={c.id} confession={c} onOpen={onOpen} onReact={onReact} userReactions={userReactions} index={i} />
        ))}
      </div>

      {visibleCount < sorted.length && (
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Button variant="secondary" onClick={() => setVisibleCount(v => v + 6)}>Load More</Button>
        </div>
      )}
    </div>
  );
};

// ─── Post Page ───
const PostPage = ({ onSubmit }) => {
  const [company, setCompany] = useState("");
  const [category, setCategory] = useState("");
  const [mood, setMood] = useState("");
  const [content, setContent] = useState("");
  const [companySearch, setCompanySearch] = useState("");
  const [showCompanies, setShowCompanies] = useState(false);
  const [errors, setErrors] = useState({});

  const filteredCompanies = COMPANIES.filter(c => c.toLowerCase().includes(companySearch.toLowerCase()));

  const handleSubmit = () => {
    const e = {};
    if (!company) e.company = true;
    if (!category) e.category = true;
    if (!mood) e.mood = true;
    if (content.length < 20) e.content = true;
    if (Object.keys(e).length) { setErrors(e); return; }
    onSubmit({ company, category, mood, content });
  };

  return (
    <div className="animate-in" style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5, marginBottom: 4 }}>
        Post a Confession
      </h2>
      <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 28 }}>
        Everything is anonymous. Your identity stays hidden.
      </p>

      {/* Company */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Company *</label>
        <div style={{ position: "relative" }}>
          <input
            value={company || companySearch}
            onChange={e => { setCompanySearch(e.target.value); setCompany(""); setShowCompanies(true); }}
            onFocus={() => setShowCompanies(true)}
            placeholder="Search or type company name..."
            style={{
              width: "100%", padding: "12px 16px", background: "var(--bg-input)",
              border: errors.company ? "1px solid var(--danger)" : "1px solid var(--border)",
              borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
              fontSize: 14, fontFamily: "'Outfit', sans-serif", outline: "none",
              transition: "border 0.2s",
            }}
          />
          {showCompanies && companySearch && (
            <div style={{
              position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4,
              background: "var(--bg-elevated)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)", maxHeight: 200, overflowY: "auto",
              zIndex: 10, boxShadow: "var(--shadow-lg)",
            }}>
              {filteredCompanies.slice(0, 8).map(c => (
                <div
                  key={c}
                  onClick={() => { setCompany(c); setCompanySearch(""); setShowCompanies(false); setErrors(e => ({ ...e, company: false })); }}
                  style={{
                    padding: "10px 16px", cursor: "pointer", fontSize: 14,
                    color: "var(--text-primary)", transition: "background 0.15s",
                  }}
                  onMouseEnter={e => e.target.style.background = "var(--bg-card-hover)"}
                  onMouseLeave={e => e.target.style.background = "transparent"}
                >{c}</div>
              ))}
              {companySearch && !filteredCompanies.includes(companySearch) && (
                <div
                  onClick={() => { setCompany(companySearch); setCompanySearch(""); setShowCompanies(false); setErrors(e => ({ ...e, company: false })); }}
                  style={{ padding: "10px 16px", cursor: "pointer", fontSize: 14, color: "var(--accent)", fontWeight: 500 }}
                >+ Add "{companySearch}"</div>
              )}
            </div>
          )}
        </div>
        {company && <Badge style={{ marginTop: 8 }}>{company}</Badge>}
      </div>

      {/* Category */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Category *</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              onClick={() => { setCategory(c.id); setErrors(e => ({ ...e, category: false })); }}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 14px", borderRadius: "var(--radius-sm)",
                background: category === c.id ? `${c.color}20` : "var(--bg-input)",
                border: category === c.id ? `1px solid ${c.color}40` : errors.category ? "1px solid var(--danger)" : "1px solid var(--border)",
                color: category === c.id ? c.color : "var(--text-secondary)",
                cursor: "pointer", fontSize: 13, fontWeight: 500,
                fontFamily: "'Outfit', sans-serif", transition: "all 0.2s",
              }}
            >{c.icon} {c.label}</button>
          ))}
        </div>
      </div>

      {/* Mood */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>How are you feeling? *</label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {MOODS.map(m => (
            <button
              key={m.id}
              onClick={() => { setMood(m.id); setErrors(e => ({ ...e, mood: false })); }}
              style={{
                padding: "8px 14px", borderRadius: "var(--radius-sm)",
                background: mood === m.id ? "var(--accent-muted)" : "var(--bg-input)",
                border: mood === m.id ? "1px solid rgba(124,92,252,0.3)" : errors.mood ? "1px solid var(--danger)" : "1px solid var(--border)",
                color: mood === m.id ? "var(--accent)" : "var(--text-secondary)",
                cursor: "pointer", fontSize: 13, fontWeight: 500,
                fontFamily: "'Outfit', sans-serif", transition: "all 0.2s",
              }}
            >{m.emoji} {m.label}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ marginBottom: 28 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Your Confession *</label>
        <textarea
          value={content}
          onChange={e => { setContent(e.target.value); if (e.target.value.length >= 20) setErrors(er => ({ ...er, content: false })); }}
          placeholder="Spill the tea... (minimum 20 characters)"
          rows={6}
          style={{
            width: "100%", padding: "14px 16px", background: "var(--bg-input)",
            border: errors.content ? "1px solid var(--danger)" : "1px solid var(--border)",
            borderRadius: "var(--radius-sm)", color: "var(--text-primary)",
            fontSize: 14, fontFamily: "'Outfit', sans-serif", outline: "none",
            resize: "vertical", lineHeight: 1.6, transition: "border 0.2s",
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
          <span style={{ fontSize: 12, color: content.length < 20 ? "var(--danger)" : "var(--text-muted)" }}>
            {content.length < 20 ? `${20 - content.length} more characters needed` : "✓ Good to go"}
          </span>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{content.length}/2000</span>
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{
        background: "var(--bg-input)", borderRadius: "var(--radius-sm)",
        border: "1px solid var(--border)", padding: 14, marginBottom: 20,
        display: "flex", gap: 10, alignItems: "flex-start",
      }}>
        <Icons.Shield />
        <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
          <strong style={{ color: "var(--text-primary)" }}>Anonymous & Safe</strong><br />
          Your confession will be posted under a randomly generated anonymous name. No personal data is collected or stored.
        </div>
      </div>

      <Button variant="primary" size="lg" onClick={handleSubmit} disabled={content.length > 2000} style={{ width: "100%" }}>
        <Icons.Send /> Post Anonymously
      </Button>
    </div>
  );
};

// ─── Detail Page ───
const DetailPage = ({ confession, comments, onBack, onReact, onComment, onReport, userReactions }) => {
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sortComments, setSortComments] = useState("latest");
  const [showReportModal, setShowReportModal] = useState(false);
  const cat = CATEGORIES.find(c => c.id === confession.category);
  const mood = MOODS.find(m => m.id === confession.mood);

  const topLevel = comments.filter(c => !c.parentId);
  const sorted = [...topLevel].sort((a, b) => sortComments === "latest" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
  const getReplies = (parentId) => comments.filter(c => c.parentId === parentId).sort((a, b) => a.createdAt - b.createdAt);

  const submitComment = (parentId = null) => {
    const text = parentId ? replyText : commentText;
    if (!text.trim()) return;
    onComment(confession.id, text.trim(), parentId);
    if (parentId) { setReplyText(""); setReplyTo(null); }
    else setCommentText("");
  };

  return (
    <div className="animate-fade">
      <button onClick={onBack} style={{
        display: "flex", alignItems: "center", gap: 6, background: "none", border: "none",
        color: "var(--text-secondary)", cursor: "pointer", fontSize: 14, fontWeight: 500,
        fontFamily: "'Outfit', sans-serif", marginBottom: 20, padding: 0,
      }}>
        <Icons.ArrowLeft /> Back to feed
      </button>

      {/* Main confession */}
      <div style={{
        background: "var(--bg-card)", borderRadius: "var(--radius-xl)",
        border: "1px solid var(--border)", padding: 24, marginBottom: 20,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: "50%",
              background: `linear-gradient(135deg, ${cat?.color || "#7c5cfc"}44, ${cat?.color || "#7c5cfc"}22)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `1px solid ${cat?.color || "#7c5cfc"}33`, fontSize: 18,
            }}>{cat?.icon || "🏢"}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{confession.userName}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{timeAgo(confession.createdAt)}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <Badge color={cat?.color}>{cat?.icon} {cat?.label}</Badge>
            {mood && <Badge>{mood.emoji} {mood.label}</Badge>}
          </div>
        </div>

        <span style={{
          display: "inline-block", fontSize: 11, fontWeight: 700, padding: "3px 10px",
          borderRadius: 4, background: "var(--accent-muted)", color: "var(--accent)",
          fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.5,
          textTransform: "uppercase", marginBottom: 14,
        }}>{confession.company}</span>

        <p style={{ fontSize: 15, lineHeight: 1.75, color: "var(--text-primary)", marginBottom: 20 }}>
          {confession.content}
        </p>

        {/* Reactions */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {REACTIONS.map(r => {
            const key = `${confession.id}-${r.id}`;
            const reacted = userReactions[key];
            const count = confession.reactions?.[r.id] || 0;
            return (
              <button
                key={r.id}
                onClick={() => onReact(confession.id, r.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 16px", borderRadius: 24,
                  background: reacted ? "var(--accent-muted)" : "var(--bg-elevated)",
                  border: reacted ? "1px solid rgba(124,92,252,0.3)" : "1px solid var(--border)",
                  color: reacted ? "var(--accent)" : "var(--text-secondary)",
                  cursor: reacted ? "default" : "pointer",
                  fontSize: 13, fontFamily: "'Outfit', sans-serif", fontWeight: 500,
                  transition: "all 0.2s ease",
                }}
              >
                <span style={{ fontSize: 16 }}>{r.emoji}</span>
                <span>{r.label}</span>
                {count > 0 && <span style={{ fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>{count}</span>}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="danger" size="sm" onClick={() => setShowReportModal(true)}>
            <Icons.Flag /> Report
          </Button>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex",
          alignItems: "center", justifyContent: "center", zIndex: 200,
        }} onClick={() => setShowReportModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: "var(--bg-elevated)", borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)", padding: 28, maxWidth: 400, width: "90%",
            animation: "slideDown 0.2s ease-out",
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Report Confession</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>
              This confession will be flagged for content moderation review. Reports are anonymous.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Button variant="ghost" size="sm" onClick={() => setShowReportModal(false)}>Cancel</Button>
              <Button variant="danger" size="sm" onClick={() => { onReport(confession.id); setShowReportModal(false); }}>
                <Icons.Flag /> Submit Report
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Comment input */}
      <div style={{
        background: "var(--bg-card)", borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border)", padding: 18, marginBottom: 20,
      }}>
        <div style={{ display: "flex", gap: 10 }}>
          <textarea
            value={commentText}
            onChange={e => setCommentText(e.target.value)}
            placeholder="Add an anonymous comment..."
            rows={2}
            style={{
              flex: 1, padding: "10px 14px", background: "var(--bg-input)",
              border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
              color: "var(--text-primary)", fontSize: 14,
              fontFamily: "'Outfit', sans-serif", outline: "none", resize: "none",
            }}
          />
          <Button variant="primary" size="sm" onClick={() => submitComment()} disabled={!commentText.trim()} style={{ alignSelf: "flex-end" }}>
            <Icons.Send />
          </Button>
        </div>
      </div>

      {/* Comments */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>
          Comments <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>({comments.length})</span>
        </h3>
        <div style={{ display: "flex", gap: 6 }}>
          {["latest", "oldest"].map(s => (
            <button
              key={s}
              onClick={() => setSortComments(s)}
              style={{
                padding: "4px 12px", borderRadius: 16,
                background: sortComments === s ? "var(--accent-muted)" : "transparent",
                color: sortComments === s ? "var(--accent)" : "var(--text-muted)",
                border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500,
                fontFamily: "'Outfit', sans-serif", textTransform: "capitalize",
              }}
            >{s}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.map(comment => (
          <CommentItem
            key={comment.id}
            comment={comment}
            replies={getReplies(comment.id)}
            replyTo={replyTo}
            setReplyTo={setReplyTo}
            replyText={replyText}
            setReplyText={setReplyText}
            submitComment={submitComment}
          />
        ))}
        {sorted.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
            <p>No comments yet. Be the first to respond.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const CommentItem = ({ comment, replies, replyTo, setReplyTo, replyText, setReplyText, submitComment }) => (
  <div className="animate-in" style={{
    background: "var(--bg-card)", borderRadius: "var(--radius-md)",
    border: "1px solid var(--border)", padding: 16,
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%", background: "var(--bg-elevated)",
        display: "flex", alignItems: "center", justifyContent: "center",
        border: "1px solid var(--border)",
      }}><Icons.User /></div>
      <span style={{ fontSize: 13, fontWeight: 600 }}>{comment.userName}</span>
      <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{timeAgo(comment.createdAt)}</span>
    </div>
    <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-primary)", marginBottom: 8, paddingLeft: 36 }}>
      {comment.content}
    </p>
    <button
      onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
      style={{
        display: "flex", alignItems: "center", gap: 4, background: "none",
        border: "none", color: "var(--text-muted)", cursor: "pointer",
        fontSize: 12, fontFamily: "'Outfit', sans-serif", paddingLeft: 36,
      }}
    ><Icons.Reply /> Reply</button>

    {replyTo === comment.id && (
      <div style={{ marginTop: 10, paddingLeft: 36, display: "flex", gap: 8 }}>
        <input
          value={replyText}
          onChange={e => setReplyText(e.target.value)}
          placeholder="Write a reply..."
          onKeyDown={e => { if (e.key === "Enter") submitComment(comment.id); }}
          style={{
            flex: 1, padding: "8px 12px", background: "var(--bg-input)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
            color: "var(--text-primary)", fontSize: 13,
            fontFamily: "'Outfit', sans-serif", outline: "none",
          }}
        />
        <Button variant="primary" size="sm" onClick={() => submitComment(comment.id)} disabled={!replyText.trim()}>
          <Icons.Send />
        </Button>
      </div>
    )}

    {/* Replies */}
    {replies.length > 0 && (
      <div style={{ marginTop: 12, paddingLeft: 36, display: "flex", flexDirection: "column", gap: 8 }}>
        {replies.map(reply => (
          <div key={reply.id} style={{
            background: "var(--bg-elevated)", borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)", padding: 12,
            borderLeft: "3px solid var(--accent)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{reply.userName}</span>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{timeAgo(reply.createdAt)}</span>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.5, color: "var(--text-primary)" }}>{reply.content}</p>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ─── Explore Page ───
const ExplorePage = ({ confessions, searchQuery, setSearchQuery, onOpen, onReact, userReactions }) => {
  const [filterCompany, setFilterCompany] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [sortBy, setSortBy] = useState("trending");
  const [visibleCount, setVisibleCount] = useState(8);

  const companies = [...new Set(confessions.map(c => c.company))].sort();

  const filtered = useMemo(() => {
    let list = confessions.filter(c => !c.reported);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => c.content.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.userName.toLowerCase().includes(q));
    }
    if (filterCompany) list = list.filter(c => c.company === filterCompany);
    if (filterCategory) list = list.filter(c => c.category === filterCategory);
    if (sortBy === "trending") list.sort((a, b) => getTrendScore(b) - getTrendScore(a));
    else if (sortBy === "latest") list.sort((a, b) => b.createdAt - a.createdAt);
    else list.sort((a, b) => totalReactions(b.reactions) - totalReactions(a.reactions));
    return list;
  }, [confessions, searchQuery, filterCompany, filterCategory, sortBy]);

  return (
    <div className="animate-in">
      <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5, marginBottom: 20 }}>Explore Confessions</h2>

      {/* Filters */}
      <div style={{
        display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center",
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 6, background: "var(--bg-input)",
          borderRadius: "var(--radius-sm)", padding: "8px 14px", border: "1px solid var(--border)", flex: "1 1 200px",
        }}>
          <Icons.Search />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search..."
            style={{
              background: "transparent", border: "none", outline: "none",
              color: "var(--text-primary)", fontSize: 14, width: "100%",
              fontFamily: "'Outfit', sans-serif",
            }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
              <Icons.X />
            </button>
          )}
        </div>

        <select
          value={filterCompany}
          onChange={e => setFilterCompany(e.target.value)}
          style={{
            padding: "8px 14px", background: "var(--bg-input)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
            color: "var(--text-primary)", fontSize: 13,
            fontFamily: "'Outfit', sans-serif", outline: "none", cursor: "pointer",
          }}
        >
          <option value="">All Companies</option>
          {companies.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          style={{
            padding: "8px 14px", background: "var(--bg-input)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
            color: "var(--text-primary)", fontSize: 13,
            fontFamily: "'Outfit', sans-serif", outline: "none", cursor: "pointer",
          }}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
        </select>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          style={{
            padding: "8px 14px", background: "var(--bg-input)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
            color: "var(--text-primary)", fontSize: 13,
            fontFamily: "'Outfit', sans-serif", outline: "none", cursor: "pointer",
          }}
        >
          <option value="trending">Trending</option>
          <option value="latest">Latest</option>
          <option value="top">Most Reacted</option>
        </select>
      </div>

      {/* Results count */}
      <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
        {filtered.length} confession{filtered.length !== 1 ? "s" : ""} found
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {filtered.slice(0, visibleCount).map((c, i) => (
          <ConfessionCard key={c.id} confession={c} onOpen={onOpen} onReact={onReact} userReactions={userReactions} index={i} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 16, fontWeight: 500 }}>No confessions match your filters</p>
        </div>
      )}

      {visibleCount < filtered.length && (
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Button variant="secondary" onClick={() => setVisibleCount(v => v + 8)}>Load More ({filtered.length - visibleCount} remaining)</Button>
        </div>
      )}
    </div>
  );
};

// ─── Categories Page ───
const CategoriesPage = ({ confessions, onOpen, navigate, selectedCategory, setSelectedCategory, onReact, userReactions }) => {
  const [visibleCount, setVisibleCount] = useState(6);

  const categoryCounts = useMemo(() => {
    const counts = {};
    confessions.filter(c => !c.reported).forEach(c => { counts[c.category] = (counts[c.category] || 0) + 1; });
    return counts;
  }, [confessions]);

  const filtered = selectedCategory
    ? confessions.filter(c => c.category === selectedCategory && !c.reported).sort((a, b) => b.createdAt - a.createdAt)
    : [];

  return (
    <div className="animate-in">
      <h2 style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5, marginBottom: 20 }}>Categories</h2>

      {!selectedCategory ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
          {CATEGORIES.map((cat, i) => (
            <div
              key={cat.id}
              className={`animate-in stagger-${Math.min(i + 1, 8)}`}
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                background: "var(--bg-card)", borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)", padding: 20,
                cursor: "pointer", transition: "all 0.25s ease",
                position: "relative", overflow: "hidden",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = cat.color + "50";
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = `0 8px 24px ${cat.color}15`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{
                position: "absolute", top: -20, right: -20, width: 80, height: 80,
                background: `radial-gradient(circle, ${cat.color}15 0%, transparent 70%)`,
                borderRadius: "50%",
              }} />
              <div style={{ fontSize: 32, marginBottom: 10 }}>{cat.icon}</div>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4, color: cat.color }}>{cat.label}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {categoryCounts[cat.id] || 0} confession{(categoryCounts[cat.id] || 0) !== 1 ? "s" : ""}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <button
            onClick={() => setSelectedCategory(null)}
            style={{
              display: "flex", alignItems: "center", gap: 6, background: "none", border: "none",
              color: "var(--text-secondary)", cursor: "pointer", fontSize: 14, fontWeight: 500,
              fontFamily: "'Outfit', sans-serif", marginBottom: 20, padding: 0,
            }}
          >
            <Icons.ArrowLeft /> All Categories
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <span style={{ fontSize: 28 }}>{CATEGORIES.find(c => c.id === selectedCategory)?.icon}</span>
            <h3 style={{ fontSize: 22, fontWeight: 700, color: CATEGORIES.find(c => c.id === selectedCategory)?.color }}>
              {CATEGORIES.find(c => c.id === selectedCategory)?.label}
            </h3>
            <Badge>{filtered.length} posts</Badge>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {filtered.slice(0, visibleCount).map((c, i) => (
              <ConfessionCard key={c.id} confession={c} onOpen={onOpen} onReact={onReact} userReactions={userReactions} index={i} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>
              <p>No confessions in this category yet. Be the first!</p>
              <Button variant="primary" style={{ marginTop: 12 }} onClick={() => navigate("post")}>Post a Confession</Button>
            </div>
          )}

          {visibleCount < filtered.length && (
            <div style={{ textAlign: "center", marginTop: 24 }}>
              <Button variant="secondary" onClick={() => setVisibleCount(v => v + 6)}>Load More</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
