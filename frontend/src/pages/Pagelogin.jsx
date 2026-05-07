import { useState, useEffect, useRef } from "react";
import { loginUser } from "../api/api.js";

/* ─── DEV MODE ─── 
   Muda para false antes de ir pra produção!
*/
const DEV_MODE = true;

function useParticleCanvas(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId, t = 0;
    const TICKER_ITEMS = ["+2.4%","R$4.200","87%","-0.8%","+R$800","+5.2%","94.7%","+R$1.200","BTC","ETH"];
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener("resize", resize);
    const particles = Array.from({ length: 80 }, () => ({ x: Math.random()*window.innerWidth, y: Math.random()*window.innerHeight, vx: (Math.random()-.5)*.3, vy: (Math.random()-.5)*.3, r: Math.random()*1.5+.5, o: Math.random()*.6+.2, color: Math.random()>.5?"#6ee7b7":"#38bdf8" }));
    const nodes = Array.from({ length: 12 }, () => ({ x: Math.random()*window.innerWidth, y: Math.random()*window.innerHeight, vx: (Math.random()-.5)*.15, vy: (Math.random()-.5)*.15, r: Math.random()*3+2, phase: Math.random()*Math.PI*2, color: Math.random()>.6?"#6ee7b7":Math.random()>.5?"#38bdf8":"#a78bfa" }));
    const floaters = Array.from({ length: 6 }, (_,i) => ({ x: Math.random()*window.innerWidth*.5+window.innerWidth*.45, y: Math.random()*window.innerHeight, vy: -.3-Math.random()*.2, o: 0, maxO: Math.random()*.15+.05, text: TICKER_ITEMS[i%TICKER_ITEMS.length], life: Math.random()*200 }));
    function draw() {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0,0,W,H); t++;
      ctx.strokeStyle="rgba(110,231,183,.025)"; ctx.lineWidth=1;
      for(let x=0;x<W;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
      for(let y=0;y<H;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
      for(let i=0;i<nodes.length;i++) for(let j=i+1;j<nodes.length;j++){const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y,d=Math.sqrt(dx*dx+dy*dy);if(d<200){ctx.beginPath();ctx.strokeStyle=`rgba(110,231,183,${.08*(1-d/200)})`;ctx.lineWidth=.5;ctx.moveTo(nodes[i].x,nodes[i].y);ctx.lineTo(nodes[j].x,nodes[j].y);ctx.stroke();}}
      nodes.forEach(n=>{n.x+=n.vx;n.y+=n.vy;n.phase+=.02;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1;const p=Math.sin(n.phase)*.5+.5;ctx.beginPath();ctx.arc(n.x,n.y,n.r*(1+p*.3),0,Math.PI*2);ctx.fillStyle=n.color;ctx.globalAlpha=.3+p*.4;ctx.fill();ctx.globalAlpha=1;});
      particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=p.color;ctx.globalAlpha=p.o;ctx.fill();ctx.globalAlpha=1;});
      floaters.forEach(f=>{f.y+=f.vy;f.life++;f.o=Math.sin(f.life*.02)*f.maxO;if(f.life>300){f.life=0;f.y=H+20;f.x=W*.45+Math.random()*W*.5;f.text=TICKER_ITEMS[Math.floor(Math.random()*TICKER_ITEMS.length)];}ctx.font="10px DM Mono,monospace";ctx.fillStyle="#6ee7b7";ctx.globalAlpha=Math.max(0,f.o);ctx.fillText(f.text,f.x,f.y);ctx.globalAlpha=1;});
      animId=requestAnimationFrame(draw);
    }
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, [canvasRef]);
}

function useCountUp(target, suffix="", delay=0) {
  const [val, setVal] = useState("0"+suffix);
  useEffect(() => {
    const timer = setTimeout(() => {
      let start; const dur=1200;
      function step(ts){if(!start)start=ts;const p=Math.min((ts-start)/dur,1);const ease=1-Math.pow(1-p,3);setVal(Math.round(ease*target)+suffix);if(p<1)requestAnimationFrame(step);}
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, suffix, delay]);
  return val;
}

export default function PageLogin({ onLogin, onGoRegister }) {
  const canvasRef = useRef(null);
  const [email, setEmail]       = useState("");
  const [pass, setPass]         = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState(false);
  const [userName, setUserName] = useState("");
  const [remembered, setRemembered] = useState(true);

  useParticleCanvas(canvasRef);
  const ctr1 = useCountUp(347, "", 800);
  const ctr2 = useCountUp(94, "%", 900);
  const ctr3 = useCountUp(3, "", 1000);

  /* ─── LOGIN REAL ─── */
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
      setTimeout(() => onLogin(data.name), 2200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ─── BYPASS DEV ─── */
  const handleDevBypass = () => {
    const name = "Dev";
    localStorage.setItem("token", "dev-token-fake-123");
    localStorage.setItem("userName", name);
    setUserName(name);
    setSuccess(true);
    setTimeout(() => onLogin(name), 2200);
  };

  return (
    <div style={styles.root}>
      <canvas ref={canvasRef} style={styles.canvas} />
      <div style={{ ...styles.orb, ...styles.orb1 }} />
      <div style={{ ...styles.orb, ...styles.orb2 }} />
      <div style={{ ...styles.orb, ...styles.orb3 }} />

      <div style={styles.scene}>
        {/* LEFT */}
        <div style={styles.left}>
          <div style={styles.brand}>
            <div style={styles.brandIcon}>💸</div>
            <div>
              <div style={styles.brandName}>FinanceOS</div>
              <div style={styles.brandTag}>Controle financeiro pessoal</div>
            </div>
          </div>
          <div style={styles.heroText}>
            <div style={styles.heroSup}><span style={styles.heroSupLine} />Bem-vindo de volta</div>
            <h1 style={styles.h1}>Seu dinheiro,<br /><span style={styles.h1Gradient}>sob controle.</span></h1>
            <p style={styles.heroSub}>Visualize entradas, saídas, metas e relatórios — tudo em um único lugar.</p>
          </div>
          <div style={styles.statsRow}>
            <div style={styles.stat}><span style={styles.statVal}>{ctr1}</span><span style={styles.statLbl}>Transações</span></div>
            <div style={styles.statSep} />
            <div style={styles.stat}><span style={styles.statVal}>{ctr2}</span><span style={styles.statLbl}>Taxa de sucesso</span></div>
            <div style={styles.statSep} />
            <div style={styles.stat}><span style={styles.statVal}>{ctr3}</span><span style={styles.statLbl}>Metas ativas</span></div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={styles.right}>
          <div style={styles.card}>
            <div style={{ marginBottom: 28 }}>
              <div style={styles.cardTitle}>Entrar na conta</div>
              <div style={styles.cardSub}>Acesse seu painel financeiro</div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: 16 }}>
              <label style={styles.label}>E-mail</label>
              <div style={{ position: "relative", marginTop: 7 }}>
                <span style={styles.inputIcon}>✉</span>
                <input style={styles.input} type="email" placeholder="voce@email.com"
                  value={email} onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleLogin()} />
              </div>
            </div>

            {/* Senha */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom: 7 }}>
              <label style={styles.label}>Senha</label>
              <span style={styles.forgot}>Esqueci a senha</span>
            </div>
            <div style={{ position: "relative", marginBottom: 16 }}>
              <span style={styles.inputIcon}>🔒</span>
              <input style={styles.input} type="password" placeholder="••••••••"
                value={pass} onChange={e => setPass(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()} />
            </div>

            {error && <div style={styles.errorMsg}>{error}</div>}

            {/* Lembrar */}
            <div style={{ display:"flex", alignItems:"center", gap:7, marginTop:4, cursor:"pointer" }}
              onClick={() => setRemembered(r => !r)}>
              <div style={{ ...styles.rememberBox, ...(remembered ? styles.rememberBoxChecked : {}) }}>✓</div>
              <span style={styles.rememberText}>Lembrar de mim</span>
            </div>

            {/* Botão login normal */}
            <button style={{ ...styles.btnLogin, ...(loading ? styles.btnLoading : {}) }}
              onClick={handleLogin} disabled={loading}>
              {loading ? <span style={styles.spinner} /> : "Entrar no painel →"}
            </button>

            {/* ─── BOTÃO DEV BYPASS ─── */}
            {DEV_MODE && (
              <div style={{ marginTop: 12 }}>
                {/* Divisor */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 10, marginBottom: 12,
                }}>
                  <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
                  <span style={{ fontSize: 10, color: "#3d4f68", textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap" }}>
                    🛠 modo dev
                  </span>
                  <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
                </div>

                <button
                  onClick={handleDevBypass}
                  style={{
                    width: "100%", height: 42,
                    background: "rgba(110,231,183,0.06)",
                    border: "1px dashed rgba(110,231,183,0.35)",
                    borderRadius: 12,
                    color: "#6ee7b7",
                    fontFamily: "inherit",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    transition: "all 0.2s",
                    letterSpacing: "0.3px",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(110,231,183,0.12)";
                    e.currentTarget.style.borderColor = "rgba(110,231,183,0.6)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(110,231,183,0.06)";
                    e.currentTarget.style.borderColor = "rgba(110,231,183,0.35)";
                  }}
                >
                  ⚡ Entrar sem backend
                </button>

                <p style={{
                  textAlign: "center", fontSize: 10,
                  color: "#3d4f68", marginTop: 7,
                  fontFamily: "'DM Mono', monospace",
                }}>
                  Bypassa MongoDB · dados mockados · só em DEV_MODE
                </p>
              </div>
            )}

            {/* Link registro */}
            <div style={styles.cardFoot}>
              Não tem conta?{" "}
              <span style={styles.cardFootLink} onClick={onGoRegister}>
                Criar conta grátis
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success overlay */}
      {success && (
        <div style={styles.successOverlay}>
          <div style={styles.successInner}>
            <div style={styles.successCheck}>✓</div>
            <div style={styles.successTitle}>Bem-vindo, {userName}!</div>
            <div style={styles.successSub}>
              {DEV_MODE && userName === "Dev"
                ? "Modo desenvolvedor ativo 🛠"
                : "Login realizado com sucesso"}
            </div>
            <div style={styles.progressBar}><div style={styles.progressFill} /></div>
            <div style={styles.redirectText}>Abrindo seu painel...</div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  root:     { position:"relative", width:"100vw", height:"100vh", background:"#04080f", color:"#eef2f8", fontFamily:"'DM Sans',sans-serif", overflow:"hidden" },
  canvas:   { position:"absolute", inset:0, zIndex:0, opacity:.6 },
  orb:      { position:"absolute", borderRadius:"50%", pointerEvents:"none", zIndex:0 },
  orb1:     { width:500, height:500, top:-150, left:-100, background:"radial-gradient(circle,rgba(110,231,183,.06) 0%,transparent 70%)" },
  orb2:     { width:400, height:400, bottom:-100, right:100, background:"radial-gradient(circle,rgba(56,189,248,.07) 0%,transparent 70%)" },
  orb3:     { width:300, height:300, top:"30%", left:"40%", background:"radial-gradient(circle,rgba(167,139,250,.04) 0%,transparent 70%)" },
  scene:    { position:"relative", zIndex:1, width:"100%", height:"100vh", display:"flex", alignItems:"center", justifyContent:"center" },
  left:     { position:"absolute", left:0, top:0, bottom:0, width:"52%", display:"flex", flexDirection:"column", justifyContent:"center", padding:"0 60px 0 64px", zIndex:2 },
  brand:    { display:"flex", alignItems:"center", gap:12, marginBottom:60 },
  brandIcon:{ width:44, height:44, borderRadius:12, background:"linear-gradient(135deg,#6ee7b7,#38bdf8)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, boxShadow:"0 0 30px rgba(110,231,183,.35)" },
  brandName:{ fontSize:18, fontWeight:700 },
  brandTag: { fontSize:11, color:"#56687a", marginTop:2 },
  heroText: {},
  heroSup:  { fontSize:11, fontWeight:600, letterSpacing:2, textTransform:"uppercase", color:"#6ee7b7", marginBottom:14, display:"flex", alignItems:"center", gap:8 },
  heroSupLine: { display:"inline-block", width:24, height:2, background:"#6ee7b7", borderRadius:1 },
  h1:       { fontSize:42, fontWeight:700, lineHeight:1.1, letterSpacing:"-1.5px", marginBottom:16 },
  h1Gradient: { background:"linear-gradient(90deg,#6ee7b7,#38bdf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" },
  heroSub:  { fontSize:15, color:"#8a9bb0", lineHeight:1.6, maxWidth:380 },
  statsRow: { display:"flex", gap:28, marginTop:40 },
  stat:     { display:"flex", flexDirection:"column", gap:3 },
  statVal:  { fontSize:22, fontWeight:700, fontFamily:"'DM Mono',monospace" },
  statLbl:  { fontSize:11, color:"#56687a" },
  statSep:  { width:1, background:"rgba(255,255,255,.07)", alignSelf:"stretch" },
  right:    { position:"absolute", right:0, top:0, bottom:0, width:"48%", display:"flex", alignItems:"center", justifyContent:"center", padding:40, zIndex:2 },
  card:     { width:"100%", maxWidth:400, background:"rgba(15,22,35,.85)", border:"1px solid rgba(255,255,255,.08)", borderRadius:24, padding:"36px 32px", backdropFilter:"blur(24px)", boxShadow:"0 40px 80px rgba(0,0,0,.5)" },
  cardTitle:{ fontSize:22, fontWeight:700, letterSpacing:"-.4px", marginBottom:6 },
  cardSub:  { fontSize:13, color:"#56687a" },
  label:    { fontSize:11, fontWeight:600, color:"#8a9bb0", textTransform:"uppercase", letterSpacing:".7px" },
  inputIcon:{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:"#56687a", fontSize:14, pointerEvents:"none" },
  input:    { width:"100%", height:46, padding:"0 14px 0 40px", background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:12, color:"#eef2f8", fontFamily:"inherit", fontSize:14, outline:"none" },
  forgot:   { fontSize:11, color:"#38bdf8", cursor:"pointer", fontWeight:500 },
  errorMsg: { fontSize:12, color:"#f87171", marginBottom:10, padding:"8px 12px", background:"rgba(248,113,113,.08)", border:"1px solid rgba(248,113,113,.18)", borderRadius:8 },
  rememberBox: { width:16, height:16, borderRadius:4, border:"1px solid rgba(255,255,255,.15)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:"transparent", background:"transparent", transition:".2s", flexShrink:0 },
  rememberBoxChecked: { background:"#6ee7b7", borderColor:"#6ee7b7", color:"#04080f" },
  rememberText: { fontSize:12, color:"#56687a" },
  btnLogin: { width:"100%", height:48, marginTop:22, background:"linear-gradient(135deg,#6ee7b7,#38bdf8)", border:"none", borderRadius:12, color:"#04080f", fontFamily:"inherit", fontSize:15, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:".2s" },
  btnLoading: { opacity:0.7, cursor:"not-allowed" },
  spinner:  { width:20, height:20, border:"2.5px solid rgba(4,8,15,.3)", borderTop:"2.5px solid #04080f", borderRadius:"50%", animation:"spin .6s linear infinite" },
  cardFoot: { textAlign:"center", marginTop:20, fontSize:12, color:"#56687a" },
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