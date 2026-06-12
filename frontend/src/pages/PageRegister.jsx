import { useState } from "react";
import { registerUser } from "../api/api.js";

export default function PageRegister({ onRegister, onGoLogin }) {
  const [form, setForm]       = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);
  const [userName, setUserName] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    setError("");
    if (!form.name.trim())              return setError("Informe seu nome.");
    if (!form.email.trim())             return setError("Informe seu e-mail.");
    if (!form.password)                 return setError("Informe uma senha.");
    if (form.password.length < 6)       return setError("Senha deve ter no mínimo 6 caracteres.");
    if (form.password !== form.confirm) return setError("As senhas não coincidem.");

    setLoading(true);
    try {
      const data = await registerUser({ name: form.name, email: form.email, password: form.password });
      setUserName(data.name);
      setSuccess(true);
      setTimeout(() => onRegister(), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.root}>
      {/* background orbs */}
      <div style={{ ...s.orb, top: -100, left: -100, width: 400, height: 400, background: "radial-gradient(circle, rgba(13,154,108,0.08) 0%, transparent 70%)" }} />
      <div style={{ ...s.orb, bottom: -80, right: -80, width: 350, height: 350, background: "radial-gradient(circle, rgba(31,122,92,0.06) 0%, transparent 70%)" }} />

      <div style={s.center}>
        {/* Logo */}
        <div style={s.logo}>
          <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
            <path d="M8 28 L18 8 L28 18 L20 28 Z" fill="#13253b"/>
            <path d="M20 8 Q30 4 32 14 Q28 10 22 14 Z" fill="#0d9a6c"/>
          </svg>
          <span style={s.logoText}>LUXOS<span style={s.logoPay}>PAY</span></span>
        </div>

        <div style={s.card}>
          <div style={s.cardHeader}>
            <div style={s.cardTitle}>Criar conta</div>
            <div style={s.cardSub}>Comece a controlar suas finanças hoje</div>
          </div>

          {/* Nome */}
          <div style={s.field}>
            <label style={s.label}>Nome</label>
            <input
              style={s.input}
              name="name"
              placeholder="Gustavo"
              value={form.name}
              onChange={handleChange}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>

          {/* Email */}
          <div style={s.field}>
            <label style={s.label}>E-mail</label>
            <input
              style={s.input}
              name="email"
              type="email"
              placeholder="voce@email.com"
              value={form.email}
              onChange={handleChange}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>

          {/* Senha + Confirmar */}
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ ...s.field, flex: 1 }}>
              <label style={s.label}>Senha</label>
              <div style={{ position: "relative" }}>
                <input
                  style={{ ...s.input, paddingRight: 40 }}
                  name="password"
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 6 caracteres"
                  value={form.password}
                  onChange={handleChange}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                />
                <button style={s.eyeBtn} onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>
            <div style={{ ...s.field, flex: 1 }}>
              <label style={s.label}>Confirmar</label>
              <input
                style={s.input}
                name="confirm"
                type="password"
                placeholder="Repita a senha"
                value={form.confirm}
                onChange={handleChange}
                onKeyDown={e => e.key === "Enter" && handleSubmit()}
              />
            </div>
          </div>

          {error && <div style={s.errorBox}>{error}</div>}

          <button
            style={{ ...s.btnPrimary, ...(loading ? s.btnDisabled : {}) }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <span style={s.spinner} /> : "Criar conta →"}
          </button>

          <div style={s.footer}>
            Já tem conta?{" "}
            <span style={s.link} onClick={onGoLogin}>Entrar</span>
          </div>
        </div>
      </div>

      {success && (
        <div style={s.overlay}>
          <div style={{ textAlign: "center" }}>
            <div style={s.overlayIcon}>✓</div>
            <div style={s.overlayTitle}>Conta criada!</div>
            <div style={s.overlaySub}>Bem-vindo ao LuxosPay, {userName} 🎉</div>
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
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  orb: { position: "absolute", borderRadius: "50%", pointerEvents: "none" },
  logo: { display: "flex", alignItems: "center", gap: 10, marginBottom: 4 },
  logoText: { fontSize: 20, fontWeight: 700, letterSpacing: 3, color: "#d6dae0" },
  logoPay: { color: "#0d9a6c" },
  center: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
    maxWidth: 480,
    padding: "0 20px",
  },
  card: {
    width: "100%",
    background: "rgba(13,18,26,0.9)",
    border: "1px solid rgba(13,154,108,0.2)",
    borderRadius: 20,
    padding: "32px 28px",
    backdropFilter: "blur(24px)",
    boxShadow: "0 32px 64px rgba(0,0,0,0.5)",
    animation: "fadeIn 0.4s ease",
  },
  cardHeader: { marginBottom: 24 },
  cardTitle: { fontSize: 22, fontWeight: 700, color: "#d6dae0", marginBottom: 4 },
  cardSub: { fontSize: 13, color: "#5d776d" },
  field: { marginBottom: 16 },
  label: {
    display: "block",
    fontSize: 11,
    fontWeight: 600,
    color: "#95a5a3",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 7,
  },
  input: {
    width: "100%",
    height: 44,
    padding: "0 14px",
    background: "rgba(19,37,59,0.5)",
    border: "1px solid rgba(13,154,108,0.2)",
    borderRadius: 10,
    color: "#d6dae0",
    fontSize: 14,
    fontFamily: "inherit",
    transition: "all 0.2s",
  },
  eyeBtn: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 15,
    padding: 4,
  },
  errorBox: {
    fontSize: 12,
    color: "#e05c5c",
    background: "rgba(224,92,92,0.08)",
    border: "1px solid rgba(224,92,92,0.2)",
    borderRadius: 8,
    padding: "10px 14px",
    marginBottom: 14,
  },
  btnPrimary: {
    width: "100%",
    height: 46,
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
  footer: { textAlign: "center", fontSize: 13, color: "#5d776d", marginTop: 20 },
  link: { fontSize: 13, color: "#0d9a6c", cursor: "pointer", fontWeight: 500 },
  overlay: {
    position: "absolute",
    inset: 0,
    zIndex: 100,
    background: "#0b0f14",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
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
    margin: "0 auto 16px",
    boxShadow: "0 0 40px rgba(13,154,108,0.4)",
  },
  overlayTitle: { fontSize: 26, fontWeight: 700, color: "#d6dae0", marginBottom: 8 },
  overlaySub: { fontSize: 14, color: "#95a5a3", marginBottom: 24 },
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