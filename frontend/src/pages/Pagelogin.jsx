import { useState, useEffect, useRef } from "react";
import { loginUser } from "../api/api.js";

/* ══ AMBIENT CANVAS ══ */
function AmbientCanvas({ canvasRef }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Floating orbs
    const orbs = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 120 + Math.random() * 180,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      phase: Math.random() * Math.PI * 2,
      color: i % 2 === 0 ? "#0d9a6c" : "#1f7a5c",
    }));

    // Grid lines
    function drawGrid() {
      ctx.strokeStyle = "rgba(13,154,108,0.04)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 48) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 48) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
    }

    let t = 0;
    function draw() {
      t++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGrid();
      orbs.forEach(o => {
        o.x += o.vx; o.y += o.vy; o.phase += 0.008;
        if (o.x < -o.r) o.x = canvas.width + o.r;
        if (o.x > canvas.width + o.r) o.x = -o.r;
        if (o.y < -o.r) o.y = canvas.height + o.r;
        if (o.y > canvas.height + o.r) o.y = -o.r;
        const alpha = 0.04 + Math.sin(o.phase) * 0.02;
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        grad.addColorStop(0, o.color + Math.round(alpha * 255).toString(16).padStart(2, "0"));
        grad.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, [canvasRef]);
  return null;
}

export default function PageLogin({ onLogin, onGoRegister }) {
  const canvasRef = useRef(null);
  const [email, setEmail]     = useState("");
  const [pass, setPass]       = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);
  const [userName, setUserName] = useState("");
  const [showPass, setShowPass] = useState(false);

  AmbientCanvas({ canvasRef });

  const handleLogin = async () => {
    setError("");
    if (!email.trim()) { setError("Informe seu e-mail."); return; }
    if (!pass)         { setError("Informe sua senha.");  return; }
    setLoading(true);
    try {
      const data = await loginUser({ email, password: pass });
      localStorage.setItem("token", data.token);
      localStorage.setItem("userName", data.name);
      setUserName(data.name);
      setSuccess(true);
      setTimeout(() => onLogin(data.name), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.root}>
      <canvas ref={canvasRef} style={s.canvas} />

      <div style={s.layout}>
        {/* ── LEFT PANEL ── */}
        <div style={s.left}>
          {/* Logo */}
          <div style={s.logo}>
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
              <path d="M8 28 L18 8 L28 18 L20 28 Z" fill="#13253b"/>
              <path d="M20 8 Q30 4 32 14 Q28 10 22 14 Z" fill="#0d9a6c"/>
            </svg>
            <span style={s.logoText}>LUXOS<span style={s.logoPay}>PAY</span></span>
          </div>

          <div style={s.hero}>
            <div style={s.heroEyebrow}>Gestão financeira inteligente</div>
            <h1 style={s.heroH1}>
              Seus gastos,<br />
              <span style={s.heroAccent}>classificados por IA.</span>
            </h1>
            <p style={s.heroSub}>
              Conecte seu banco, importe suas transações e deixe a inteligência artificial organizar tudo para você.
            </p>
          </div>

          <div style={s.features}>
            {[
              { icon: "🏦", text: "Open Finance integrado" },
              { icon: "🤖", text: "Classificação automática por IA" },
              { icon: "📊", text: "Relatórios e fluxo de caixa" },
            ].map(f => (
              <div key={f.text} style={s.feature}>
                <span style={s.featureIcon}>{f.icon}</span>
                <span style={s.featureText}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={s.right}>
          <div style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.cardTitle}>Entrar</div>
              <div style={s.cardSub}>Acesse seu painel financeiro</div>
            </div>

            {/* Email */}
            <div style={s.field}>
              <label style={s.label}>E-mail</label>
              <input
                style={{ ...s.input, ...(error && !email ? s.inputError : {}) }}
                type="email"
                placeholder="voce@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
              />
            </div>

            {/* Senha */}
            <div style={s.field}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <label style={s.label}>Senha</label>
                <span style={s.link}>Esqueci a senha</span>
              </div>
              <div style={{ position: "relative" }}>
                <input
                  style={{ ...s.input, paddingRight: 44 }}
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={pass}
                  onChange={e => setPass(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
                <button
                  style={s.eyeBtn}
                  onClick={() => setShowPass(v => !v)}
                  tabIndex={-1}
                >
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {error && <div style={s.errorBox}>{error}</div>}

            <button
              style={{ ...s.btnPrimary, ...(loading ? s.btnDisabled : {}) }}
              onClick={handleLogin}
              disabled={loading}
            >
              {loading
                ? <span style={s.spinner} />
                : "Entrar →"
              }
            </button>

            <div style={s.divider}>
              <div style={s.dividerLine} />
              <span style={s.dividerText}>ou</span>
              <div style={s.dividerLine} />
            </div>

            <div style={s.footer}>
              Não tem conta?{" "}
              <span style={s.link} onClick={onGoRegister}>Criar conta grátis</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── SUCCESS OVERLAY ── */}
      {success && (
        <div style={s.overlay}>
          <div style={s.overlayContent}>
            <div style={s.overlayIcon}>✓</div>
            <div style={s.overlayTitle}>Bem-vindo, {userName}!</div>
            <div style={s.overlayBar}><div style={s.overlayFill} /></div>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: #5d776d; }
        input:focus { outline: none; border-color: #0d9a6c !important; box-shadow: 0 0 0 3px rgba(13,154,108,0.15); }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fillBar { to { width: 100%; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

const s = {
  root: {
    position: "relative",
    width: "100vw",
    height: "100vh",
    background: "#0b0f14",
    color: "#d6dae0",
    fontFamily: "'Inter', sans-serif",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  canvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    zIndex: 0,
  },
  layout: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    width: "100%",
    maxWidth: 1100,
    height: "100vh",
    alignItems: "center",
    padding: "0 48px",
    gap: 80,
  },
  left: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 40,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  logoText: {
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: 3,
    color: "#d6dae0",
  },
  logoPay: {
    color: "#0d9a6c",
  },
  hero: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  heroEyebrow: {
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#0d9a6c",
  },
  heroH1: {
    fontSize: 44,
    fontWeight: 700,
    lineHeight: 1.15,
    letterSpacing: "-1px",
    color: "#d6dae0",
  },
  heroAccent: {
    color: "#0d9a6c",
  },
  heroSub: {
    fontSize: 15,
    color: "#95a5a3",
    lineHeight: 1.7,
    maxWidth: 380,
  },
  features: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  feature: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 16px",
    background: "rgba(19,37,59,0.6)",
    border: "1px solid rgba(13,154,108,0.15)",
    borderRadius: 10,
  },
  featureIcon: { fontSize: 18 },
  featureText: { fontSize: 13, color: "#95a5a3" },

  right: {
    width: 400,
    flexShrink: 0,
  },
  card: {
    background: "rgba(13,18,26,0.9)",
    border: "1px solid rgba(13,154,108,0.2)",
    borderRadius: 20,
    padding: "36px 32px",
    backdropFilter: "blur(24px)",
    boxShadow: "0 32px 64px rgba(0,0,0,0.5)",
    animation: "fadeIn 0.4s ease",
  },
  cardHeader: { marginBottom: 28 },
  cardTitle: { fontSize: 24, fontWeight: 700, color: "#d6dae0", marginBottom: 6 },
  cardSub: { fontSize: 13, color: "#5d776d" },
  field: { marginBottom: 18 },
  label: {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    color: "#95a5a3",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    width: "100%",
    height: 46,
    padding: "0 14px",
    background: "rgba(19,37,59,0.5)",
    border: "1px solid rgba(13,154,108,0.2)",
    borderRadius: 10,
    color: "#d6dae0",
    fontSize: 14,
    fontFamily: "inherit",
    transition: "all 0.2s",
  },
  inputError: {
    borderColor: "#e05c5c",
  },
  eyeBtn: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 16,
    padding: 4,
  },
  errorBox: {
    fontSize: 12,
    color: "#e05c5c",
    background: "rgba(224,92,92,0.08)",
    border: "1px solid rgba(224,92,92,0.2)",
    borderRadius: 8,
    padding: "10px 14px",
    marginBottom: 16,
  },
  btnPrimary: {
    width: "100%",
    height: 48,
    background: "linear-gradient(135deg, #0d9a6c, #1f7a5c)",
    border: "none",
    borderRadius: 10,
    color: "#fff",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    letterSpacing: "0.3px",
    transition: "all 0.2s",
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.6, cursor: "not-allowed" },
  spinner: {
    width: 20,
    height: 20,
    border: "2.5px solid rgba(255,255,255,0.3)",
    borderTop: "2.5px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.6s linear infinite",
    display: "inline-block",
  },
  divider: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    margin: "20px 0",
  },
  dividerLine: { flex: 1, height: 1, background: "rgba(13,154,108,0.15)" },
  dividerText: { fontSize: 11, color: "#5d776d" },
  link: { fontSize: 12, color: "#0d9a6c", cursor: "pointer", fontWeight: 500 },
  footer: { textAlign: "center", fontSize: 13, color: "#5d776d" },

  overlay: {
    position: "absolute",
    inset: 0,
    zIndex: 100,
    background: "#0b0f14",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  overlayContent: { textAlign: "center" },
  overlayIcon: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #0d9a6c, #1f7a5c)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 28,
    color: "#fff",
    margin: "0 auto 20px",
    boxShadow: "0 0 40px rgba(13,154,108,0.4)",
  },
  overlayTitle: { fontSize: 26, fontWeight: 700, color: "#d6dae0", marginBottom: 24 },
  overlayBar: {
    width: 200,
    height: 2,
    background: "rgba(13,154,108,0.2)",
    borderRadius: 2,
    margin: "0 auto",
    overflow: "hidden",
  },
  overlayFill: {
    height: "100%",
    background: "#0d9a6c",
    borderRadius: 2,
    animation: "fillBar 2s ease forwards",
    width: 0,
  },
};