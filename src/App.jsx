import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ─── Constants ───────────────────────────────────────────────────────────────
const USERS_DB = { "user@123": "userdemo" };
const ADMIN_DB = { "Admin@123": "admindemo" };
const GRAVITY = 0.55, JUMP_FORCE = -13, GROUND_Y = 320;
const OBSTACLE_SPEED_INIT = 4, SPEED_INC = 0.0015;

const demoStats = { gamesPlayed: 47, highScore: 2840, avgScore: 912, winRate: 68 };
const weeklyScores = [
  { day: "Mon", score: 820 }, { day: "Tue", score: 1240 }, { day: "Wed", score: 980 },
  { day: "Thu", score: 1560 }, { day: "Fri", score: 2100 }, { day: "Sat", score: 1800 }, { day: "Sun", score: 2840 }
];
const leaderboard = [
  { rank: 1, name: "Aryan Mehta", score: 9420, games: 312 },
  { rank: 2, name: "Priya Sharma", score: 8870, games: 278 },
  { rank: 3, name: "Rahul Singh", score: 7650, games: 201 },
  { rank: 4, name: "Neha Gupta", score: 6990, games: 189 },
  { rank: 5, name: "Vikram Rao", score: 6210, games: 167 },
  { rank: 6, name: "Demo User", score: 2840, games: 47 },
];
const adminUsers = [
  { id: 1, name: "Aryan Mehta", email: "aryan@example.com", games: 312, score: 9420, status: "Active" },
  { id: 2, name: "Priya Sharma", email: "priya@example.com", games: 278, score: 8870, status: "Active" },
  { id: 3, name: "Rahul Singh", email: "rahul@example.com", games: 201, score: 7650, status: "Inactive" },
  { id: 4, name: "Neha Gupta", email: "neha@example.com", games: 189, score: 6990, status: "Active" },
  { id: 5, name: "Demo User", email: "user@123", games: 47, score: 2840, status: "Active" },
];
const engagementData = [
  { month: "Jan", users: 120 }, { month: "Feb", users: 210 }, { month: "Mar", users: 380 },
  { month: "Apr", users: 540 }, { month: "May", users: 720 }, { month: "Jun", users: 910 },
];
const pieData = [
  { name: "Mobile", value: 58 }, { name: "Desktop", value: 30 }, { name: "Tablet", value: 12 },
];
const PIE_COLORS = ["#6366f1", "#8b5cf6", "#a78bfa"];

// ─── Watermark ────────────────────────────────────────────────────────────────
const Watermark = () => (
  <div style={{
    position: "fixed", bottom: 18, right: 22, opacity: 0.2, fontSize: 12,
    fontWeight: 700, letterSpacing: 1, color: "#fff", zIndex: 9999,
    pointerEvents: "none", userSelect: "none", textAlign: "right"
  }}>
    Affobe +91 8791685054
  </div>
);

// ─── Theme ────────────────────────────────────────────────────────────────────
const themes = {
  dark: {
    bg: "#0f0f1a", card: "#1a1a2e", border: "#2d2d4e",
    text: "#e2e8f0", muted: "#94a3b8", accent: "#6366f1", accent2: "#8b5cf6",
  },
  light: {
    bg: "#f1f5f9", card: "#ffffff", border: "#e2e8f0",
    text: "#1e293b", muted: "#64748b", accent: "#6366f1", accent2: "#8b5cf6",
  }
};

// ─── NavBar ───────────────────────────────────────────────────────────────────
function NavBar({ page, setPage, dark, toggleDark, session, logout }) {
  const t = dark ? themes.dark : themes.light;
  const [menu, setMenu] = useState(false);
  const links = [
    { label: "Home", key: "home" },
    { label: "Game", key: "game" },
    { label: "Leaderboard", key: "leaderboard" },
    ...(session?.role === "user" ? [{ label: "Dashboard", key: "user_dash" }] : []),
    ...(session?.role === "admin" ? [{ label: "Admin", key: "admin_dash" }] : []),
  ];
  return (
    <nav style={{ background: t.card, borderBottom: `1px solid ${t.border}`, position: "sticky", top: 0, zIndex: 100, padding: "0 24px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", height: 60, gap: 12 }}>
        <div onClick={() => setPage("home")} style={{ cursor: "pointer", fontWeight: 900, fontSize: 22, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          AFFOBE
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }} className="desktop-nav">
          {links.map(l => (
            <button key={l.key} onClick={() => setPage(l.key)}
              style={{ background: page === l.key ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent", color: page === l.key ? "#fff" : t.muted, border: "none", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13, transition: "all .2s" }}>
              {l.label}
            </button>
          ))}
          {session
            ? <button onClick={logout} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>Logout</button>
            : <>
              <button onClick={() => setPage("login")} style={{ background: "transparent", color: t.muted, border: `1px solid ${t.border}`, borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>Login</button>
              <button onClick={() => setPage("admin_login")} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>Admin</button>
            </>
          }
          <button onClick={toggleDark} style={{ background: t.border, border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: t.text, fontSize: 14 }}>{dark ? "Light" : "Dark"}</button>
        </div>
        <button onClick={() => setMenu(!menu)} style={{ display: "none", background: "transparent", border: "none", color: t.text, fontSize: 22, cursor: "pointer" }} className="mobile-menu-btn">
          {menu ? "X" : "="}
        </button>
      </div>
      {menu && (
        <div style={{ background: t.card, borderTop: `1px solid ${t.border}`, padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
          {links.map(l => (
            <button key={l.key} onClick={() => { setPage(l.key); setMenu(false); }}
              style={{ background: page === l.key ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent", color: page === l.key ? "#fff" : t.text, border: "none", borderRadius: 8, padding: "10px 14px", cursor: "pointer", fontWeight: 600, textAlign: "left" }}>
              {l.label}
            </button>
          ))}
          {session
            ? <button onClick={() => { logout(); setMenu(false); }} style={{ background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, padding: "10px 14px", cursor: "pointer", fontWeight: 600, textAlign: "left" }}>Logout</button>
            : <>
              <button onClick={() => { setPage("login"); setMenu(false); }} style={{ background: "transparent", color: t.text, border: `1px solid ${t.border}`, borderRadius: 8, padding: "10px 14px", cursor: "pointer", fontWeight: 600, textAlign: "left" }}>Login</button>
              <button onClick={() => { setPage("admin_login"); setMenu(false); }} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 8, padding: "10px 14px", cursor: "pointer", fontWeight: 600, textAlign: "left" }}>Admin Login</button>
            </>
          }
          <button onClick={toggleDark} style={{ background: t.border, border: "none", borderRadius: 8, padding: "10px 14px", cursor: "pointer", color: t.text, textAlign: "left", fontWeight: 600 }}>{dark ? "Light Mode" : "Dark Mode"}</button>
        </div>
      )}
      <style>{`
        @media(max-width:768px){.desktop-nav{display:none!important}.mobile-menu-btn{display:block!important}}
      `}</style>
    </nav>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ setPage, dark }) {
  const t = dark ? themes.dark : themes.light;
  const features = [
    { title: "One Button Control", desc: "Master deep gameplay with a single tap. Every press counts." },
    { title: "Physics Engine", desc: "Smooth, satisfying movement powered by real physics simulation." },
    { title: "Progressive Challenge", desc: "Dynamic difficulty that scales with your skill level." },
    { title: "Score Tracking", desc: "Compete globally with persistent high score tracking." },
    { title: "Instant Play", desc: "Zero loading, zero setup. Jump in and play immediately." },
    { title: "Cross Platform", desc: "Flawless experience on mobile, tablet, and desktop." },
  ];
  return (
    <div style={{ background: t.bg, minHeight: "100vh", color: t.text }}>
      {/* Hero */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 24px 60px", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "linear-gradient(135deg,rgba(99,102,241,.15),rgba(139,92,246,.15))", border: "1px solid rgba(99,102,241,.3)", borderRadius: 20, padding: "6px 18px", fontSize: 12, fontWeight: 700, color: "#6366f1", marginBottom: 24, letterSpacing: 2, textTransform: "uppercase" }}>
          One Button. Infinite Challenge.
        </div>
        <h1 style={{ fontSize: "clamp(36px,7vw,72px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 24, background: "linear-gradient(135deg,#e2e8f0,#6366f1,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Welcome to AFFOBE
        </h1>
        <p style={{ fontSize: "clamp(15px,2.5vw,20px)", color: t.muted, maxWidth: 560, margin: "0 auto 40px", lineHeight: 1.7 }}>
          The most addictive one-button game experience. Tap to jump, dodge, and survive an ever-accelerating world.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={() => setPage("game")} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 12, padding: "16px 40px", fontSize: 17, fontWeight: 700, cursor: "pointer", boxShadow: "0 8px 32px rgba(99,102,241,.4)", transition: "transform .2s, box-shadow .2s" }}
            onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 12px 40px rgba(99,102,241,.5)"; }}
            onMouseLeave={e => { e.target.style.transform = "none"; e.target.style.boxShadow = "0 8px 32px rgba(99,102,241,.4)"; }}>
            Play Now
          </button>
          <button onClick={() => setPage("leaderboard")} style={{ background: "transparent", color: t.text, border: `1px solid ${t.border}`, borderRadius: 12, padding: "16px 40px", fontSize: 17, fontWeight: 700, cursor: "pointer", transition: "all .2s" }}
            onMouseEnter={e => { e.target.style.background = t.border; }}
            onMouseLeave={e => { e.target.style.background = "transparent"; }}>
            Leaderboard
          </button>
        </div>
        {/* Mini game preview */}
        <div style={{ marginTop: 60, background: t.card, borderRadius: 20, border: `1px solid ${t.border}`, padding: 24, maxWidth: 640, margin: "60px auto 0", boxShadow: "0 20px 60px rgba(0,0,0,.2)" }}>
          <div style={{ background: dark ? "#0f0f1a" : "#1e1e3a", borderRadius: 12, height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, overflow: "hidden", position: "relative" }}>
            <div style={{ width: 32, height: 32, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 6, animation: "previewJump 1.2s ease-in-out infinite" }} />
            <div style={{ width: 18, height: 40, background: "#ef4444", borderRadius: 4, position: "absolute", right: "35%", bottom: 0 }} />
            <div style={{ width: 14, height: 56, background: "#f59e0b", borderRadius: 4, position: "absolute", right: "20%", bottom: 0 }} />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg,#6366f1,#8b5cf6)" }} />
            <style>{`@keyframes previewJump{0%,100%{transform:translateY(0)}50%{transform:translateY(-50px)}}`}</style>
          </div>
          <p style={{ color: t.muted, fontSize: 13, marginTop: 12 }}>Tap or press Space to control your character</p>
        </div>
      </div>
      {/* Features */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px 80px" }}>
        <h2 style={{ textAlign: "center", fontSize: 32, fontWeight: 800, marginBottom: 40, color: t.text }}>Why AFFOBE?</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 20 }}>
          {features.map((f, i) => (
            <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24, transition: "transform .2s, box-shadow .2s", cursor: "default" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(99,102,241,.15)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ width: 40, height: 40, background: "linear-gradient(135deg,rgba(99,102,241,.2),rgba(139,92,246,.2))", borderRadius: 10, marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 16, height: 16, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: 4 }} />
              </div>
              <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 16 }}>{f.title}</div>
              <div style={{ color: t.muted, fontSize: 14, lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Game Page ────────────────────────────────────────────────────────────────
function GamePage({ dark }) {
  const t = dark ? themes.dark : themes.light;
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const animRef = useRef(null);
  const [uiState, setUiState] = useState("idle"); // idle | playing | dead
  const [score, setScore] = useState(0);
  const [hi, setHi] = useState(() => parseInt(localStorage.getItem("affobe_hi") || "0"));

  const initState = () => ({
    player: { x: 80, y: GROUND_Y, vy: 0, onGround: true, w: 32, h: 32 },
    obstacles: [],
    score: 0,
    frame: 0,
    speed: OBSTACLE_SPEED_INIT,
    mode: "running",
  });

  const spawnObstacle = (speed) => {
    const h = 24 + Math.random() * 48;
    return { x: 680, y: GROUND_Y + 32 - h, w: 18, h, color: Math.random() > .5 ? "#ef4444" : "#f59e0b" };
  };

  const jump = useCallback(() => {
    if (!stateRef.current) return;
    const s = stateRef.current;
    if (s.player.onGround) {
      s.player.vy = JUMP_FORCE;
      s.player.onGround = false;
    }
  }, []);

  const startGame = useCallback(() => {
    stateRef.current = initState();
    setUiState("playing");
    setScore(0);
  }, []);

  useEffect(() => {
    if (uiState !== "playing") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const loop = () => {
      const s = stateRef.current;
      if (!s) return;
      s.frame++;
      s.speed += SPEED_INC;
      s.score = Math.floor(s.frame / 6);

      // Physics
      const p = s.player;
      p.vy += GRAVITY;
      p.y += p.vy;
      if (p.y >= GROUND_Y) { p.y = GROUND_Y; p.vy = 0; p.onGround = true; }

      // Obstacles
      if (s.frame % Math.max(55, 90 - Math.floor(s.frame / 200)) === 0)
        s.obstacles.push(spawnObstacle(s.speed));
      s.obstacles.forEach(o => { o.x -= s.speed; });
      s.obstacles = s.obstacles.filter(o => o.x > -30);

      // Collision
      for (const o of s.obstacles) {
        if (p.x + p.w - 6 > o.x && p.x + 6 < o.x + o.w && p.y + p.h - 4 > o.y && p.y + 4 < o.y + o.h) {
          const newHi = Math.max(s.score, parseInt(localStorage.getItem("affobe_hi") || "0"));
          localStorage.setItem("affobe_hi", newHi);
          setHi(newHi);
          setScore(s.score);
          setUiState("dead");
          cancelAnimationFrame(animRef.current);
          return;
        }
      }

      setScore(s.score);

      // Draw
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const W = canvas.width, H = canvas.height;
      const GY = H - 60;

      ctx.clearRect(0, 0, W, H);

      // BG gradient
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, dark ? "#0a0a16" : "#1e1e3a");
      bg.addColorStop(1, dark ? "#0f0f28" : "#16163a");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      for (let i = 0; i < 30; i++) {
        const sx = ((i * 137 + s.frame * 0.3) % W);
        ctx.fillRect(sx, (i * 97) % (GY - 20), 1.5, 1.5);
      }

      // Ground
      const gr = ctx.createLinearGradient(0, GY, 0, GY + 8);
      gr.addColorStop(0, "#6366f1"); gr.addColorStop(1, "#8b5cf6");
      ctx.fillStyle = gr; ctx.fillRect(0, GY, W, 8);
      ctx.fillStyle = "rgba(99,102,241,.1)"; ctx.fillRect(0, GY + 8, W, H);

      // Player
      const px = p.x * (W / 680), py = GY - (GROUND_Y - p.y) - p.h * (H / 480);
      const pw = p.w * (W / 680), ph = p.h;
      const pgr = ctx.createLinearGradient(px, py, px + pw, py + ph);
      pgr.addColorStop(0, "#6366f1"); pgr.addColorStop(1, "#8b5cf6");
      ctx.fillStyle = pgr;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 6); ctx.fill();
      ctx.shadowColor = "#6366f1"; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;

      // Obstacles
      s.obstacles.forEach(o => {
        const ox = o.x * (W / 680), oy = GY - (GROUND_Y - o.y) - o.h;
        const ow = o.w * (W / 680), oh = o.h;
        ctx.fillStyle = o.color;
        ctx.beginPath(); ctx.roundRect(ox, oy, ow, oh, 4); ctx.fill();
        ctx.shadowColor = o.color; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;
      });

      // Score HUD
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = `bold ${Math.max(14, W / 40)}px system-ui`;
      ctx.fillText(`Score: ${s.score}`, 16, 30);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.font = `${Math.max(12, W / 50)}px system-ui`;
      ctx.fillText(`Best: ${Math.max(s.score, parseInt(localStorage.getItem("affobe_hi") || "0"))}`, 16, 52);

      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);

    const onKey = e => { if (e.code === "Space") { e.preventDefault(); jump(); } };
    const onTouch = e => { e.preventDefault(); jump(); };
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("touchstart", onTouch, { passive: false });
    canvas.addEventListener("mousedown", jump);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("touchstart", onTouch);
      canvas.removeEventListener("mousedown", jump);
    };
  }, [uiState, dark, jump]);

  return (
    <div style={{ background: t.bg, minHeight: "calc(100vh - 60px)", display: "flex", flexDirection: "column", alignItems: "center", padding: "32px 16px", color: t.text }}>
      <div style={{ width: "100%", maxWidth: 800 }}>
        <h2 style={{ fontWeight: 800, fontSize: 26, marginBottom: 8, textAlign: "center" }}>One Button Game</h2>
        <p style={{ color: t.muted, textAlign: "center", marginBottom: 24, fontSize: 14 }}>
          Press SPACE or tap the canvas to jump. Avoid all obstacles.
        </p>
        <div style={{ position: "relative", background: "#0a0a16", borderRadius: 20, border: `2px solid ${t.border}`, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.4)" }}>
          <canvas ref={canvasRef} style={{ width: "100%", height: "clamp(220px,40vw,380px)", display: "block", cursor: "pointer" }} />
          {/* Overlay screens */}
          {uiState === "idle" && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.7)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#fff" }}>AFFOBE</div>
              <div style={{ color: "#94a3b8", fontSize: 15 }}>One Button. Infinite Skill.</div>
              <button onClick={startGame} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 12, padding: "14px 40px", fontSize: 16, fontWeight: 700, cursor: "pointer", marginTop: 8, boxShadow: "0 8px 24px rgba(99,102,241,.4)" }}>
                Start Game
              </button>
              <div style={{ color: "#64748b", fontSize: 12 }}>Best: {hi}</div>
            </div>
          )}
          {uiState === "dead" && (
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.8)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, animation: "fadeIn .3s ease" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: "#ef4444", letterSpacing: 2 }}>GAME OVER</div>
              <div style={{ display: "flex", gap: 32, marginTop: 8 }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 4 }}>Score</div>
                  <div style={{ color: "#fff", fontSize: 28, fontWeight: 800 }}>{score}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 4 }}>Best</div>
                  <div style={{ color: "#6366f1", fontSize: 28, fontWeight: 800 }}>{hi}</div>
                </div>
              </div>
              {score >= hi && score > 0 && <div style={{ color: "#f59e0b", fontWeight: 700, fontSize: 14 }}>New Personal Best!</div>}
              <button onClick={startGame} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 12, padding: "12px 36px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
                Play Again
              </button>
              <style>{`@keyframes fadeIn{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}`}</style>
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, padding: "0 4px" }}>
          <span style={{ color: t.muted, fontSize: 13 }}>Current: <strong style={{ color: t.text }}>{score}</strong></span>
          <span style={{ color: t.muted, fontSize: 13 }}>Personal Best: <strong style={{ color: "#6366f1" }}>{hi}</strong></span>
        </div>
      </div>
    </div>
  );
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────
function LeaderboardPage({ dark }) {
  const t = dark ? themes.dark : themes.light;
  return (
    <div style={{ background: t.bg, minHeight: "calc(100vh - 60px)", padding: "40px 24px", color: t.text }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <h2 style={{ fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Global Leaderboard</h2>
        <p style={{ color: t.muted, marginBottom: 32 }}>Top players ranked by all-time high score</p>
        <div style={{ background: t.card, borderRadius: 16, border: `1px solid ${t.border}`, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "50px 1fr 100px 80px", padding: "12px 20px", background: dark ? "#111126" : "#f8fafc", fontWeight: 700, fontSize: 12, color: t.muted, textTransform: "uppercase", letterSpacing: 1 }}>
            <span>Rank</span><span>Player</span><span style={{ textAlign: "right" }}>Score</span><span style={{ textAlign: "right" }}>Games</span>
          </div>
          {leaderboard.map((u, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "50px 1fr 100px 80px", padding: "16px 20px", borderTop: `1px solid ${t.border}`, alignItems: "center", background: u.name === "Demo User" ? (dark ? "rgba(99,102,241,.08)" : "rgba(99,102,241,.05)") : "transparent", transition: "background .2s" }}
              onMouseEnter={e => e.currentTarget.style.background = dark ? "rgba(255,255,255,.03)" : "rgba(0,0,0,.02)"}
              onMouseLeave={e => e.currentTarget.style.background = u.name === "Demo User" ? (dark ? "rgba(99,102,241,.08)" : "rgba(99,102,241,.05)") : "transparent"}>
              <span style={{ fontWeight: 800, color: i === 0 ? "#f59e0b" : i === 1 ? "#94a3b8" : i === 2 ? "#cd7c3b" : t.muted, fontSize: i < 3 ? 18 : 14 }}>#{u.rank}</span>
              <span style={{ fontWeight: 600, color: u.name === "Demo User" ? "#6366f1" : t.text }}>{u.name}</span>
              <span style={{ textAlign: "right", fontWeight: 700, color: t.text }}>{u.score.toLocaleString()}</span>
              <span style={{ textAlign: "right", color: t.muted, fontSize: 13 }}>{u.games}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Login Pages ──────────────────────────────────────────────────────────────
function LoginPage({ dark, setSession, setPage }) {
  const t = dark ? themes.dark : themes.light;
  const [id, setId] = useState(""), [pw, setPw] = useState(""), [err, setErr] = useState("");
  const submit = () => {
    if (USERS_DB[id] === pw) { setSession({ id, role: "user" }); setPage("user_dash"); }
    else setErr("Invalid credentials. Try user@123 / userdemo");
  };
  return <AuthForm title="Player Login" dark={dark} t={t} fields={[{ label: "User ID", val: id, set: setId, type: "text", ph: "user@123" }, { label: "Password", val: pw, set: setPw, type: "password", ph: "userdemo" }]} onSubmit={submit} btnLabel="Sign In" err={err} hint="Demo: user@123 / userdemo" setPage={setPage} adminLink />;
}

function AdminLoginPage({ dark, setSession, setPage }) {
  const t = dark ? themes.dark : themes.light;
  const [id, setId] = useState(""), [pw, setPw] = useState(""), [err, setErr] = useState("");
  const submit = () => {
    if (ADMIN_DB[id] === pw) { setSession({ id, role: "admin" }); setPage("admin_dash"); }
    else setErr("Invalid credentials. Try Admin@123 / admindemo");
  };
  return <AuthForm title="Admin Portal" dark={dark} t={t} fields={[{ label: "Email", val: id, set: setId, type: "text", ph: "Admin@123" }, { label: "Password", val: pw, set: setPw, type: "password", ph: "admindemo" }]} onSubmit={submit} btnLabel="Admin Login" err={err} hint="Demo: Admin@123 / admindemo" setPage={setPage} />;
}

function AuthForm({ title, t, fields, onSubmit, btnLabel, err, hint, setPage, adminLink, dark }) {
  return (
    <div style={{ background: t.bg, minHeight: "calc(100vh - 60px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 20, padding: "40px 36px", width: "100%", maxWidth: 420, boxShadow: "0 20px 60px rgba(0,0,0,.2)" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontWeight: 900, fontSize: 24, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 8 }}>AFFOBE</div>
          <div style={{ fontWeight: 700, fontSize: 18, color: t.text }}>{title}</div>
        </div>
        {fields.map((f, i) => (
          <div key={i} style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: t.muted, marginBottom: 6 }}>{f.label}</label>
            <input value={f.val} onChange={e => f.set(e.target.value)} type={f.type} placeholder={f.ph}
              onKeyDown={e => e.key === "Enter" && onSubmit()}
              style={{ width: "100%", background: dark ? "#111126" : "#f8fafc", border: `1px solid ${t.border}`, borderRadius: 10, padding: "12px 14px", color: t.text, fontSize: 14, outline: "none", boxSizing: "border-box", transition: "border-color .2s" }}
              onFocus={e => e.target.style.borderColor = "#6366f1"}
              onBlur={e => e.target.style.borderColor = t.border} />
          </div>
        ))}
        {err && <div style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.3)", borderRadius: 8, padding: "10px 14px", color: "#ef4444", fontSize: 13, marginBottom: 16 }}>{err}</div>}
        <button onClick={onSubmit} style={{ width: "100%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 4 }}>
          {btnLabel}
        </button>
        <div style={{ textAlign: "center", marginTop: 16, color: t.muted, fontSize: 12 }}>{hint}</div>
        {adminLink && (
          <div style={{ textAlign: "center", marginTop: 12, fontSize: 13, color: t.muted }}>
            Admin? <span onClick={() => setPage("admin_login")} style={{ color: "#6366f1", cursor: "pointer", fontWeight: 600 }}>Admin Login</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── User Dashboard ───────────────────────────────────────────────────────────
function UserDashboard({ dark, setPage }) {
  const t = dark ? themes.dark : themes.light;
  const hi = parseInt(localStorage.getItem("affobe_hi") || "0");
  const stats = [
    { label: "Games Played", val: demoStats.gamesPlayed },
    { label: "High Score", val: Math.max(hi, demoStats.highScore) },
    { label: "Avg Score", val: demoStats.avgScore },
    { label: "Win Rate", val: `${demoStats.winRate}%` },
  ];
  return (
    <div style={{ background: t.bg, minHeight: "calc(100vh - 60px)", padding: "40px 24px", color: t.text }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
          <div style={{ width: 56, height: 56, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: "#fff" }}>U</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 22 }}>Demo User</div>
            <div style={{ color: t.muted, fontSize: 14 }}>user@123 - Player since April 2025</div>
          </div>
          <div style={{ flex: 1 }} />
          <button onClick={() => setPage("game")} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", borderRadius: 10, padding: "10px 24px", fontWeight: 700, cursor: "pointer" }}>
            Play Now
          </button>
        </div>
        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginBottom: 32 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
              <div style={{ color: t.muted, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: i === 1 ? "#6366f1" : t.text }}>{s.val}</div>
            </div>
          ))}
        </div>
        {/* Chart */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Score History (This Week)</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weeklyScores}>
              <XAxis dataKey="day" stroke={t.muted} tick={{ fontSize: 12 }} />
              <YAxis stroke={t.muted} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, color: t.text }} />
              <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ fill: "#6366f1", r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {/* Progress */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Achievements</div>
          {[
            { label: "First 100 Points", done: true }, { label: "500 Point Run", done: true },
            { label: "1000 Point Club", done: true }, { label: "Top 10 Global", done: false },
            { label: "2500 Point Legend", done: false },
          ].map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 4 ? `1px solid ${t.border}` : "none" }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", background: a.done ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : t.border, flexShrink: 0 }} />
              <span style={{ color: a.done ? t.text : t.muted, fontWeight: a.done ? 600 : 400 }}>{a.label}</span>
              {a.done && <span style={{ marginLeft: "auto", fontSize: 11, color: "#6366f1", fontWeight: 700 }}>UNLOCKED</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
function AdminDashboard({ dark }) {
  const t = dark ? themes.dark : themes.light;
  const adminStats = [
    { label: "Total Users", val: "910" }, { label: "Active Today", val: "214" },
    { label: "Games Played", val: "12,847" }, { label: "Avg Session", val: "8.4 min" },
  ];
  return (
    <div style={{ background: t.bg, minHeight: "calc(100vh - 60px)", padding: "40px 24px", color: t.text }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontWeight: 800, fontSize: 26, marginBottom: 6 }}>Admin Dashboard</div>
          <div style={{ color: t.muted, fontSize: 14 }}>Full platform analytics and user management</div>
        </div>
        {/* Stat row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16, marginBottom: 28 }}>
          {adminStats.map((s, i) => (
            <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
              <div style={{ color: t.muted, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 900 }}>{s.val}</div>
            </div>
          ))}
        </div>
        {/* Charts row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr minmax(200px,320px)", gap: 20, marginBottom: 28 }}>
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24 }}>
            <div style={{ fontWeight: 700, marginBottom: 16 }}>Monthly Active Users</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={engagementData}>
                <XAxis dataKey="month" stroke={t.muted} tick={{ fontSize: 12 }} />
                <YAxis stroke={t.muted} tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, color: t.text }} />
                <Bar dataKey="users" fill="url(#grad1)" radius={[4, 4, 0, 0]} />
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: 24 }}>
            <div style={{ fontWeight: 700, marginBottom: 16 }}>Platform Breakdown</div>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}%`} labelLine={false} fontSize={11}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, color: t.text }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        {/* User table */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: `1px solid ${t.border}`, fontWeight: 700, fontSize: 16 }}>User Management</div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ background: dark ? "#111126" : "#f8fafc" }}>
                  {["ID", "Name", "Email", "Games", "High Score", "Status"].map(h => (
                    <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontWeight: 700, fontSize: 12, color: t.muted, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {adminUsers.map((u, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${t.border}`, transition: "background .15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = dark ? "rgba(255,255,255,.02)" : "rgba(0,0,0,.015)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "14px 20px", color: t.muted }}>{u.id}</td>
                    <td style={{ padding: "14px 20px", fontWeight: 600 }}>{u.name}</td>
                    <td style={{ padding: "14px 20px", color: t.muted }}>{u.email}</td>
                    <td style={{ padding: "14px 20px" }}>{u.games}</td>
                    <td style={{ padding: "14px 20px", fontWeight: 700, color: "#6366f1" }}>{u.score.toLocaleString()}</td>
                    <td style={{ padding: "14px 20px" }}>
                      <span style={{ background: u.status === "Active" ? "rgba(34,197,94,.15)" : "rgba(239,68,68,.1)", color: u.status === "Active" ? "#22c55e" : "#ef4444", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>{u.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [dark, setDark] = useState(true);
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem("affobe_session") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const navigate = (p) => {
    setLoading(true);
    setTimeout(() => { setPage(p); setLoading(false); }, 280);
  };

  const logout = () => {
    localStorage.removeItem("affobe_session");
    setSession(null);
    navigate("home");
  };

  const handleSetSession = (s) => {
    localStorage.setItem("affobe_session", JSON.stringify(s));
    setSession(s);
  };

  const t = dark ? themes.dark : themes.light;

  const renderPage = () => {
    if (loading) return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "calc(100vh - 60px)", background: t.bg }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,.2)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin .7s linear infinite", margin: "0 auto 16px" }} />
          <div style={{ color: t.muted, fontSize: 14 }}>Loading...</div>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      </div>
    );
    switch (page) {
      case "home": return <HomePage setPage={navigate} dark={dark} />;
      case "game": return <GamePage dark={dark} />;
      case "leaderboard": return <LeaderboardPage dark={dark} />;
      case "login": return <LoginPage dark={dark} setSession={handleSetSession} setPage={navigate} />;
      case "admin_login": return <AdminLoginPage dark={dark} setSession={handleSetSession} setPage={navigate} />;
      case "user_dash": return session?.role === "user" ? <UserDashboard dark={dark} setPage={navigate} /> : <LoginPage dark={dark} setSession={handleSetSession} setPage={navigate} />;
      case "admin_dash": return session?.role === "admin" ? <AdminDashboard dark={dark} /> : <AdminLoginPage dark={dark} setSession={handleSetSession} setPage={navigate} />;
      default: return <HomePage setPage={navigate} dark={dark} />;
    }
  };

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", minHeight: "100vh", background: t.bg }}>
      <NavBar page={page} setPage={navigate} dark={dark} toggleDark={() => setDark(d => !d)} session={session} logout={logout} />
      <div style={{ opacity: loading ? 0 : 1, transition: "opacity .25s" }}>
        {renderPage()}
      </div>
      <Watermark />
    </div>
  );
}