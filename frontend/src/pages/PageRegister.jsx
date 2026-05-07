import { useState } from "react";
import { registerUser } from "../api/api.js";

export default function PageRegister({ onRegister, onGoLogin }) {
  const [form, setForm]       = useState({ name:"", email:"", password:"", confirm:"" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);
  const [userName, setUserName] = useState("");

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    setError("");
    if (!form.name.trim())    return setError("Informe seu nome.");
    if (!form.email.trim())   return setError("Informe seu e-mail.");
    if (!form.password)       return setError("Informe uma senha.");
    if (form.password.length < 6) return setError("Senha deve ter no mínimo 6 caracteres.");
    if (form.password !== form.confirm) return setError("As senhas não coincidem.");

    setLoading(true);
    try {
      const data = await registerUser({ name: form.name, email: form.email, password: form.password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("userName", data.name);
      setUserName(data.name);
      setSuccess(true);
      setTimeout(() => onRegister(data.name), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.root}>
      <div style={{ ...styles.orb, ...styles.orb1 }} />
      <div style={{ ...styles.orb, ...styles.orb2 }} />

      <div style={styles.center}>
        <div style={styles.card}>
          {/* Brand */}
          <div style={styles.brand}>
            <div style={styles.brandIcon}>💸</div>
            <div>
              <div style={styles.brandName}>FinanceOS</div>
              <div style={styles.brandTag}>Crie sua conta grátis</div>
            </div>
          </div>

          <div style={styles.cardTitle}>Criar conta</div>
          <div style={styles.cardSub}>Comece a controlar suas finanças hoje</div>

          {/* Nome */}
          <div style={styles.fieldWrap}>
            <label style={styles.label}>Primeiro nome</label>
            <div style={{ position:"relative", marginTop:7 }}>
              <span style={styles.inputIcon}>👤</span>
              <input style={styles.input} name="name" placeholder="Gustavo"
                value={form.name} onChange={handleChange}
                onKeyDown={e => e.key === "Enter" && handleSubmit()} />
            </div>
          </div>

          {/* Email */}
          <div style={styles.fieldWrap}>
            <label style={styles.label}>E-mail</label>
            <div style={{ position:"relative", marginTop:7 }}>
              <span style={styles.inputIcon}>✉</span>
              <input style={styles.input} name="email" type="email" placeholder="voce@email.com"
                value={form.email} onChange={handleChange}
                onKeyDown={e => e.key === "Enter" && handleSubmit()} />
            </div>
          </div>

          {/* Senha + Confirmar lado a lado */}
          <div style={{ display:"flex", gap:10 }}>
            <div style={{ ...styles.fieldWrap, flex:1 }}>
              <label style={styles.label}>Senha</label>
              <div style={{ position:"relative", marginTop:7 }}>
                <span style={styles.inputIcon}>🔒</span>
                <input style={styles.input} name="password" type="password" placeholder="Min. 6 caracteres"
                  value={form.password} onChange={handleChange}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()} />
              </div>
            </div>
            <div style={{ ...styles.fieldWrap, flex:1 }}>
              <label style={styles.label}>Confirmar</label>
              <div style={{ position:"relative", marginTop:7 }}>
                <span style={styles.inputIcon}>🔒</span>
                <input style={styles.input} name="confirm" type="password" placeholder="Repita a senha"
                  value={form.confirm} onChange={handleChange}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()} />
              </div>
            </div>
          </div>

          {error && <div style={styles.errorMsg}>{error}</div>}

          <button style={{ ...styles.btn, ...(loading ? styles.btnLoading : {}) }}
            onClick={handleSubmit} disabled={loading}>
            {loading ? <span style={styles.spinner} /> : "Criar minha conta →"}
          </button>

          <div style={styles.cardFoot}>
            Já tem conta?{" "}
            <span style={styles.cardFootLink} onClick={onGoLogin}>Entrar</span>
          </div>
        </div>
      </div>

      {/* Success */}
      {success && (
        <div style={styles.successOverlay}>
          <div style={styles.successInner}>
            <div style={styles.successCheck}>✓</div>
            <div style={styles.successTitle}>Conta criada!</div>
            <div style={styles.successSub}>Bem-vindo ao FinanceOS, {userName} 🎉</div>
            <div style={styles.progressBar}><div style={styles.progressFill} /></div>
            <div style={styles.redirectText}>Abrindo seu painel...</div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root:     { position:"relative", width:"100vw", height:"100vh", background:"#04080f", color:"#eef2f8", fontFamily:"'DM Sans',sans-serif", overflow:"hidden", display:"flex", alignItems:"center", justifyContent:"center" },
  orb:      { position:"absolute", borderRadius:"50%", pointerEvents:"none" },
  orb1:     { width:500, height:500, top:-150, left:-100, background:"radial-gradient(circle,rgba(110,231,183,.06) 0%,transparent 70%)" },
  orb2:     { width:400, height:400, bottom:-100, right:-50, background:"radial-gradient(circle,rgba(56,189,248,.07) 0%,transparent 70%)" },
  center:   { position:"relative", zIndex:1, width:"100%", display:"flex", justifyContent:"center", padding:20 },
  card:     { width:"100%", maxWidth:460, background:"rgba(15,22,35,.85)", border:"1px solid rgba(255,255,255,.08)", borderRadius:24, padding:"36px 32px", backdropFilter:"blur(24px)", boxShadow:"0 40px 80px rgba(0,0,0,.5)" },
  brand:    { display:"flex", alignItems:"center", gap:12, marginBottom:24 },
  brandIcon:{ width:40, height:40, borderRadius:12, background:"linear-gradient(135deg,#6ee7b7,#38bdf8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, boxShadow:"0 0 24px rgba(110,231,183,.3)" },
  brandName:{ fontSize:16, fontWeight:700 },
  brandTag: { fontSize:11, color:"#56687a" },
  cardTitle:{ fontSize:22, fontWeight:700, letterSpacing:"-.4px", marginBottom:4 },
  cardSub:  { fontSize:13, color:"#56687a", marginBottom:22 },
  fieldWrap:{ marginBottom:14 },
  label:    { fontSize:11, fontWeight:600, color:"#8a9bb0", textTransform:"uppercase", letterSpacing:".7px" },
  inputIcon:{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#56687a", fontSize:13, pointerEvents:"none" },
  input:    { width:"100%", height:44, padding:"0 14px 0 40px", background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:12, color:"#eef2f8", fontFamily:"inherit", fontSize:14, outline:"none" },
  errorMsg: { fontSize:12, color:"#f87171", marginBottom:10, padding:"8px 12px", background:"rgba(248,113,113,.08)", border:"1px solid rgba(248,113,113,.18)", borderRadius:8 },
  btn:      { width:"100%", height:48, marginTop:6, background:"linear-gradient(135deg,#6ee7b7,#38bdf8)", border:"none", borderRadius:12, color:"#04080f", fontFamily:"inherit", fontSize:15, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" },
  btnLoading: { opacity:0.7, cursor:"not-allowed" },
  spinner:  { width:20, height:20, border:"2.5px solid rgba(4,8,15,.3)", borderTop:"2.5px solid #04080f", borderRadius:"50%", animation:"spin .6s linear infinite" },
  cardFoot: { textAlign:"center", marginTop:18, fontSize:12, color:"#56687a" },
  cardFootLink: { color:"#6ee7b7", cursor:"pointer", fontWeight:500 },
  successOverlay: { position:"absolute", inset:0, zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", background:"#04080f" },
  successInner:   { textAlign:"center" },
  successCheck:   { width:72, height:72, borderRadius:"50%", background:"linear-gradient(135deg,#6ee7b7,#38bdf8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:32, margin:"0 auto 20px", boxShadow:"0 0 50px rgba(110,231,183,.4)" },
  successTitle:   { fontSize:28, fontWeight:700, marginBottom:8 },
  successSub:     { fontSize:14, color:"#8a9bb0", marginBottom:28 },
  progressBar:    { width:200, height:3, background:"rgba(255,255,255,.08)", borderRadius:3, margin:"0 auto", overflow:"hidden" },
  progressFill:   { height:"100%", background:"linear-gradient(90deg,#6ee7b7,#38bdf8)", borderRadius:3, animation:"fillBar 2s .4s ease forwards", width:0 },
  redirectText:   { fontSize:11, color:"#3d4f68", marginTop:10, fontFamily:"'DM Mono',monospace" },
};