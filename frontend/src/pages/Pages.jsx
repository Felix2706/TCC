import { useEffect, useState, useCallback, useRef } from "react";
import Card from "../components/Card";
import Header from "../components/Header";
import Modal from "../components/Modal";
import { getTransactions, deleteTransaction, getSummary, getByCategory } from "../api/api.js";
import { getBills, createBill, payBill, deleteBill } from "../api/api.js";


/* ══════════════════════════════════════════════
   CONSTANTES COMPARTILHADAS
══════════════════════════════════════════════ */
const MONTH_NAMES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const CATEGORIES  = ["Moradia","Alimentação","Transporte","Assinatura","Saúde","Lazer","Outros","Salário","Freelance","Investimento"];

/* ══════════════════════════════════════════════
   SPARKLINE (sem alterações)
══════════════════════════════════════════════ */
const monthData = {
  "6M": [3200, 4100, 3750, 5200, 4800, 5800],
  "3M": [4800, 5200, 5800],
  "1M": [5800],
};
const months6 = ["Dez","Jan","Fev","Mar","Abr","Mai"];
const months3 = ["Mar","Abr","Mai"];

function Sparkline({ tab }) {
  const data   = monthData[tab] || monthData["6M"];
  const labels = tab === "3M" ? months3 : tab === "1M" ? ["Mai"] : months6;
  const W = 500, H = 90, pad = 10;
  const min = Math.min(...data) * 0.92;
  const max = Math.max(...data) * 1.05;
  const toX = (i) => pad + (i / (data.length - 1 || 1)) * (W - pad * 2);
  const toY = (v) => H - pad - ((v - min) / (max - min)) * (H - pad * 2);
  const points = data.map((v, i) => `${toX(i)},${toY(v)}`).join(" ");
  const areaPoints = `${toX(0)},${H} ${points} ${toX(data.length - 1)},${H}`;
  return (
    <div className="sparkline-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#sparkGrad)" />
        <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {data.map((v, i) => (
          <circle key={i} cx={toX(i)} cy={toY(v)} r="3.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
        ))}
      </svg>
      <div className="chart-labels">
        {labels.map((l) => <span key={l}>{l}</span>)}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   SPENDING WIDGET (sem alterações)
══════════════════════════════════════════════ */
const spendingData = [
  { label: "Moradia",     pct: 38, value: "R$ 722,72", color: "#6ee7b7", icon: "🏠" },
  { label: "Alimentação", pct: 22, value: "R$ 418,42", color: "#38bdf8", icon: "🛒" },
  { label: "Transporte",  pct: 16, value: "R$ 304,30", color: "#fbbf24", icon: "🚗" },
  { label: "Assinaturas", pct: 14, value: "R$ 266,27", color: "#a78bfa", icon: "📱" },
  { label: "Outros",      pct: 10, value: "R$ 190,19", color: "#f87171", icon: "📦" },
];
/* ══════════════════════════════════════════════
   FINANCIAL HEALTH SCORE
══════════════════════════════════════════════ */
function HealthScore({ transactions }) {
  const [animated, setAnimated] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);

  const totalEntradas = transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const totalSaidas   = transactions.filter(t => t.type === "debit").reduce((s, t) => s + Math.abs(t.amount), 0);
  const saldo         = totalEntradas - totalSaidas;

  const score = (() => {
    if (totalEntradas === 0) return 0;
    const savingsRate  = Math.max(0, saldo / totalEntradas);
    const expenseRatio = Math.min(1, totalSaidas / (totalEntradas || 1));
    const diversity    = new Set(transactions.map(t => t.category)).size;
    const raw = (savingsRate * 50) + ((1 - expenseRatio) * 30) + (Math.min(diversity / 6, 1) * 20);
    return Math.round(Math.min(100, Math.max(0, raw)));
  })();

  const getInfo = (s) => {
    if (s >= 75) return { main: "#6ee7b7", label: "Excelente 🌟", tip: "Você está economizando muito bem!" };
    if (s >= 50) return { main: "#fbbf24", label: "Boa 👍",       tip: "Pequenos ajustes farão diferença." };
    if (s >= 25) return { main: "#fb923c", label: "Regular ⚠️",   tip: "Seus gastos estão altos. Revise categorias." };
    return              { main: "#f87171", label: "Atenção 🚨",   tip: "Gastos maiores que entradas. Cuidado!" };
  };
  const { main, label, tip } = getInfo(score);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!animated) return;
    let start;
    const tick = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1400, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplayScore(Math.round(ease * score));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [animated, score]);

  // Meia lua PARA CIMA — arco de 180° na parte de cima
  const cx = 130, cy = 110, R = 90;

  // Ponto no arco: ângulo 0 = direita, PI = esquerda, arco superior = PI até 2PI (ou 0)
  // Usamos: início = 180° (esquerda), fim = 0° (direita), sentido anti-horário = meia lua em cima
  const polarX = (angle) => cx + R * Math.cos((angle * Math.PI) / 180);
  const polarY = (angle) => cy - R * Math.sin((angle * Math.PI) / 180);

  // Arco de fundo: 0° a 180° (meia lua em cima)
  const bgArc = `M ${polarX(0)} ${polarY(0)} A ${R} ${R} 0 0 0 ${polarX(180)} ${polarY(180)}`;

  // Arco preenchido proporcional ao score
  const fillAngle = animated ? score * 1.8 : 0; // 0-100 → 0-180°
  const fillArc = fillAngle > 0
    ? `M ${polarX(0)} ${polarY(0)} A ${R} ${R} 0 ${fillAngle > 180 ? 1 : 0} 0 ${polarX(fillAngle)} ${polarY(fillAngle)}`
    : "";

  // Agulha
  const needleAngle = animated ? fillAngle : 0;
  const needleX = polarX(needleAngle);
  const needleY = polarY(needleAngle);

  return (
    <div className="spending-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3>Saúde Financeira</h3>

      {/* SVG meia lua */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg width="260" height="130" viewBox="0 0 260 130" style={{ overflow: "visible" }}>
          <defs>
            <filter id="glow2">
              <feGaussianBlur stdDeviation="4" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>

          {/* Trilha de fundo */}
          <path d={bgArc} fill="none" stroke="var(--surface2)" strokeWidth="16" strokeLinecap="round"/>

          {/* Segmentos de cor (fundo) */}
          {[
            { from: 0,   to: 45,  color: "#f87171" },
            { from: 45,  to: 90,  color: "#fb923c" },
            { from: 90,  to: 135, color: "#fbbf24" },
            { from: 135, to: 180, color: "#6ee7b7" },
          ].map((seg, i) => (
            <path key={i}
              d={`M ${polarX(seg.from)} ${polarY(seg.from)} A ${R} ${R} 0 0 0 ${polarX(seg.to)} ${polarY(seg.to)}`}
              fill="none" stroke={seg.color} strokeWidth="16" opacity="0.18" strokeLinecap="butt"
            />
          ))}

          {/* Arco preenchido */}
          {fillArc && (
            <path d={fillArc} fill="none" stroke={main} strokeWidth="16" strokeLinecap="round"
              filter="url(#glow2)"
              style={{ transition: "all 1.4s cubic-bezier(0.16,1,0.3,1)" }}
            />
          )}

          {/* Marcações */}
          {[0, 45, 90, 135, 180].map((a) => (
            <line key={a}
              x1={cx + (R - 8)  * Math.cos((a * Math.PI) / 180)}
              y1={cy - (R - 8)  * Math.sin((a * Math.PI) / 180)}
              x2={cx + (R + 8)  * Math.cos((a * Math.PI) / 180)}
              y2={cy - (R + 8)  * Math.sin((a * Math.PI) / 180)}
              stroke="var(--border-hover)" strokeWidth="1.5"
            />
          ))}

          {/* Labels 0 e 100 */}
          <text x={polarX(0)  + 10} y={polarY(0)  + 4}  fontSize="9" fill="var(--text-muted)" fontFamily="DM Mono">0</text>
          <text x={polarX(180) - 20} y={polarY(180) + 4} fontSize="9" fill="var(--text-muted)" fontFamily="DM Mono">100</text>

          {/* Agulha */}
          <line
            x1={cx} y1={cy}
            x2={needleX} y2={needleY}
            stroke={main} strokeWidth="3" strokeLinecap="round"
            style={{ transition: "all 1.4s cubic-bezier(0.16,1,0.3,1)", filter: `drop-shadow(0 0 5px ${main})` }}
          />

          {/* Pino central */}
          <circle cx={cx} cy={cy} r="7" fill={main} style={{ filter: `drop-shadow(0 0 8px ${main})` }}/>
          <circle cx={cx} cy={cy} r="3.5" fill="var(--surface)"/>

          {/* Score e label centralizados abaixo do pino */}
          <text x={cx} y={cy + 22} textAnchor="middle" fontSize="26" fontWeight="700"
            fill={main} fontFamily="DM Mono, monospace"
            style={{ filter: `drop-shadow(0 0 8px ${main})` }}>
            {displayScore}
          </text>
          <text x={cx} y={cy + 34} textAnchor="middle" fontSize="9" fill="var(--text-muted)" fontFamily="DM Sans">/100</text>
        </svg>
      </div>

      {/* Badge label */}
      <div style={{ textAlign: "center", marginTop: -4 }}>
        <span style={{
          fontSize: 12, fontWeight: 700, color: main,
          background: `${main}18`, padding: "4px 14px",
          borderRadius: 20, border: `1px solid ${main}44`,
          boxShadow: `0 0 10px ${main}44`,
        }}>
          {label}
        </span>
      </div>

      {/* Métricas */}
      <div style={{ display: "flex", gap: 8 }}>
        {[
          { label: "Entradas", value: `R$ ${totalEntradas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, color: "var(--accent)" },
          { label: "Saídas",   value: `R$ ${totalSaidas.toLocaleString("pt-BR",   { minimumFractionDigits: 2 })}`, color: "var(--danger)" },
          { label: "Saldo",    value: `R$ ${Math.abs(saldo).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, color: saldo >= 0 ? "var(--accent)" : "var(--danger)" },
        ].map(m => (
          <div key={m.label} style={{
            flex: 1, background: "var(--surface2)", borderRadius: 10,
            padding: "8px 6px", textAlign: "center", border: "1px solid var(--border)",
          }}>
            <div style={{ fontSize: 9, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 3 }}>{m.label}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: m.color, fontFamily: "DM Mono, monospace" }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Dica */}
      <div style={{
        padding: "9px 12px", background: `${main}0d`,
        border: `1px solid ${main}28`, borderRadius: 10,
        fontSize: 12, color: "var(--text-dim)", lineHeight: 1.5,
      }}>
        💡 {tip}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   GOALS STACK (corrigido)
══════════════════════════════════════════════ */
const goals = [
  { icon:"✈️", name:"Viagem Europa",  desc:"Julho 2026",       current:3200,  target:8000,  color:"#38bdf8", colorBg:"rgba(56,189,248,0.10)",  monthly:"R$ 400/mês" },
  { icon:"🏠", name:"Entrada Apê",    desc:"Meta longo prazo", current:12500, target:30000, color:"#6ee7b7", colorBg:"rgba(110,231,183,0.10)", monthly:"R$ 800/mês" },
  { icon:"📱", name:"iPhone 16 Pro",  desc:"Em breve!",        current:2800,  target:3200,  color:"#a78bfa", colorBg:"rgba(167,139,250,0.10)", monthly:"R$ 200/mês" },
];
function GoalsStack({ visible }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const g = goals[activeIdx];
  const pct = Math.round((g.current / g.target) * 100);
  const remaining = g.target - g.current;
  return (
    <div className="goals-card">
      <div className="goals-header">
        <h3>🎯 Metas financeiras</h3>
        <span className="goals-count">{activeIdx + 1} / {goals.length}</span>
      </div>
      <div style={{ position: "relative", paddingBottom: 18 }}>
        {/* cards de fundo */}
        <div style={{ position:"absolute", bottom:0, left:16, right:16, height:18, background:"#090d18", borderRadius:"var(--radius)", border:"1px solid rgba(255,255,255,0.03)", opacity:0.4, zIndex:0, pointerEvents:"none" }} />
        <div style={{ position:"absolute", bottom:0, left:8, right:8, height:18, background:"var(--surface3)", borderRadius:"var(--radius)", border:"1px solid var(--border)", opacity:0.65, zIndex:1, pointerEvents:"none" }} />
        {/* card ativo */}
        <div className="goal-stack-card goal-stack-card--active" style={{ position:"relative", zIndex:2 }}>
          <div className="goal-card-top">
            <div className="goal-icon-wrap" style={{ background: g.colorBg }}>
              <span style={{ fontSize: 22 }}>{g.icon}</span>
            </div>
            <div className="goal-info">
              <div className="goal-name">{g.name}</div>
              <div className="goal-desc">{g.desc}</div>
            </div>
            <div className="goal-pct-circle" style={{ color: g.color, borderColor: `${g.color}44` }}>{pct}%</div>
          </div>
          <div className="goal-amounts-row">
            <div>
              <div className="goal-amount-label">Guardado</div>
              <div className="goal-amount-value" style={{ color: g.color }}>R$ {g.current.toLocaleString("pt-BR")}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div className="goal-amount-label">Faltam</div>
              <div className="goal-amount-value">R$ {remaining.toLocaleString("pt-BR")}</div>
            </div>
          </div>
          <div className="goal-bar-bg">
            <div className="goal-bar-fill" style={{ width: visible ? `${pct}%` : "0%", background: g.color, boxShadow: `0 0 10px ${g.color}55` }} />
          </div>
          <div className="goal-footer">
            <span className="goal-monthly">{g.monthly} sugerido</span>
            <div className="goal-nav">
              <button className="goal-nav-btn" onClick={() => setActiveIdx((p) => (p - 1 + goals.length) % goals.length)}>‹</button>
              <button className="goal-nav-btn" onClick={() => setActiveIdx((p) => (p + 1) % goals.length)}>›</button>
            </div>
          </div>
        </div>
      </div>
      <div className="goal-dots" style={{ marginTop: 12 }}>
        {goals.map((_, di) => (
          <div key={di} className={`goal-dot${di === activeIdx ? " goal-dot--active" : ""}`}
            style={{ background: di === activeIdx ? g.color : undefined }}
            onClick={() => setActiveIdx(di)} />
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   FILTER BAR
══════════════════════════════════════════════ */
function FilterBar({ filters, onChange, total }) {
  const now = new Date();
  const years = [now.getFullYear() - 1, now.getFullYear()];

  const setFilter = (key, value) => onChange({ ...filters, [key]: value });
  const isActive = filters.type || filters.category || filters.month;

  return (
    <div className="filter-bar">
      <span className="filter-label">Filtrar:</span>

      {/* Tipo */}
      <button
        className={`filter-chip${filters.type === "credit" ? " active" : ""}`}
        onClick={() => setFilter("type", filters.type === "credit" ? "" : "credit")}
      >↑ Entradas</button>
      <button
        className={`filter-chip${filters.type === "debit" ? " active-red" : ""}`}
        onClick={() => setFilter("type", filters.type === "debit" ? "" : "debit")}
      >↓ Saídas</button>

      <div className="filter-sep" />

      {/* Mês */}
      <select className="filter-select" value={filters.month || ""} onChange={e => setFilter("month", e.target.value)}>
        <option value="">Todos os meses</option>
        {MONTH_NAMES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
      </select>

      {/* Ano */}
      <select className="filter-select" value={filters.year || now.getFullYear()} onChange={e => setFilter("year", e.target.value)}>
        {years.map(y => <option key={y} value={y}>{y}</option>)}
      </select>

      {/* Categoria */}
      <select className="filter-select" value={filters.category || ""} onChange={e => setFilter("category", e.target.value)}>
        <option value="">Todas as categorias</option>
        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Limpar */}
      {isActive && (
        <button className="filter-clear" onClick={() => onChange({ year: now.getFullYear() })}>
          ✕ Limpar
        </button>
      )}

      <span className="filter-count">{total} transaç{total === 1 ? "ão" : "ões"}</span>
    </div>
  );
}

/* ══════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════ */
function formatBRL(value) {
  return Math.abs(value).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}
/* ══════════════════════════════════════════════
   COUNTDOWN HOOK
══════════════════════════════════════════════ */
function useCountdown(dueDate) {
  const calc = () => {
    const diff = new Date(dueDate) - new Date();
    if (diff <= 0) return { days: 0, hours: 0, mins: 0, overdue: true };
    const days  = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins  = Math.floor((diff % 3600000)  / 60000);
    return { days, hours, mins, overdue: false };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 60000);
    return () => clearInterval(id);
  }, [dueDate]);
  return time;
}

/* ══════════════════════════════════════════════
   BILL CARD
══════════════════════════════════════════════ */
function BillCard({ bill, onPay, onDelete, index }) {
  const { days, hours, mins, overdue } = useCountdown(bill.dueDate);
  const [paying, setPaying] = useState(false);

  const urgency = overdue ? "overdue"
    : days === 0           ? "today"
    : days <= 3            ? "soon"
    :                        "ok";

  const colors = {
    overdue: { main: "#f87171", bg: "rgba(248,113,113,0.08)", border: "rgba(248,113,113,0.25)", glow: "rgba(248,113,113,0.4)" },
    today:   { main: "#fb923c", bg: "rgba(251,146,60,0.08)",  border: "rgba(251,146,60,0.25)",  glow: "rgba(251,146,60,0.4)"  },
    soon:    { main: "#fbbf24", bg: "rgba(251,191,36,0.08)",  border: "rgba(251,191,36,0.25)",  glow: "rgba(251,191,36,0.4)"  },
    ok:      { main: "#6ee7b7", bg: "rgba(110,231,183,0.06)", border: "rgba(110,231,183,0.15)", glow: "rgba(110,231,183,0.3)" },
  };
  const c = colors[urgency];

  const handlePay = async () => {
    setPaying(true);
    await onPay(bill._id);
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "12px 14px",
      background: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: 14,
      animation: `fadeUp 0.4s ${index * 0.08}s ease both`,
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
      position: "relative", overflow: "hidden",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateX(4px)"; e.currentTarget.style.boxShadow = `0 4px 20px ${c.glow}`; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
    >
      {/* Barra lateral colorida */}
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: 3,
        background: c.main, borderRadius: "14px 0 0 14px",
        boxShadow: `0 0 8px ${c.glow}`,
      }} />

      {/* Ícone */}
      <div style={{
        width: 38, height: 38, borderRadius: 11,
        background: `${c.main}18`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18, flexShrink: 0, marginLeft: 4,
      }}>
        {bill.icon}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>
          {bill.name}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {new Date(bill.dueDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
          {" · "}
          <span style={{ color: c.main, fontWeight: 600 }}>
            {overdue
              ? "Vencida!"
              : days === 0
              ? `Hoje • ${hours}h ${mins}m`
              : days === 1
              ? "Amanhã"
              : `${days} dias`}
          </span>
        </div>
      </div>

      {/* Countdown + valor */}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 700,
          fontFamily: "DM Mono, monospace",
          color: c.main,
        }}>
          R$ {bill.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
        </div>

        {/* Pagar */}
        <button
          onClick={handlePay}
          disabled={paying}
          style={{
            marginTop: 4, padding: "2px 10px",
            background: paying ? "var(--surface2)" : c.main,
            border: "none", borderRadius: 6,
            color: paying ? "var(--text-muted)" : "#04080f",
            fontSize: 10, fontWeight: 700, cursor: paying ? "not-allowed" : "pointer",
            fontFamily: "inherit", transition: "all 0.2s",
          }}
        >
          {paying ? "✓ Pago" : "Pagar"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MODAL NOVA CONTA
══════════════════════════════════════════════ */
const BILL_CATEGORIES = [
  { label: "Moradia",    icon: "🏠" },
  { label: "Assinatura", icon: "📱" },
  { label: "Saúde",      icon: "🏥" },
  { label: "Transporte", icon: "🚗" },
  { label: "Educação",   icon: "📚" },
  { label: "Outros",     icon: "📄" },
];

function BillModal({ onClose, onSave }) {
  const [form, setForm]     = useState({ name: "", amount: "", dueDate: "", icon: "📄", category: "Outros" });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const handleCat = (cat) => setForm(f => ({ ...f, category: cat.label, icon: cat.icon }));
  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    setError("");
    if (!form.name.trim()) return setError("Informe o nome da conta.");
    if (!form.amount || Number(form.amount) <= 0) return setError("Informe um valor válido.");
    if (!form.dueDate) return setError("Informe a data de vencimento.");
    setLoading(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      onClose();
    } catch (err) {
      setError("Erro ao salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Nova conta a pagar</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-section-label">Categoria</div>
        <div className="modal-categories">
          {BILL_CATEGORIES.map(cat => (
            <button key={cat.label}
              className={`modal-cat-btn${form.category === cat.label ? " modal-cat-btn--active" : ""}`}
              onClick={() => handleCat(cat)}>
              <span className="modal-cat-icon">{cat.icon}</span>
              <span className="modal-cat-label">{cat.label}</span>
            </button>
          ))}
        </div>

        <div className="modal-section-label">Descrição</div>
        <input className="modal-input" name="name" placeholder="Ex: Aluguel, Netflix..."
          value={form.name} onChange={handleChange} />

        <div className="modal-row">
          <div style={{ flex: 1 }}>
            <div className="modal-section-label">Valor (R$)</div>
            <input className="modal-input" name="amount" type="number" placeholder="0,00"
              min="0" step="0.01" value={form.amount} onChange={handleChange} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="modal-section-label">Vencimento</div>
            <input className="modal-input" name="dueDate" type="date"
              value={form.dueDate} onChange={handleChange} />
          </div>
        </div>

        {error && <div className="modal-error">{error}</div>}

        <div className="modal-actions">
          <button className="modal-btn-cancel" onClick={onClose}>Cancelar</button>
          <button className="modal-btn-save modal-btn-save--debit"
            onClick={handleSave} disabled={loading}>
            {loading ? "Salvando..." : "Salvar conta"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   BILLS WIDGET
══════════════════════════════════════════════ */
function BillsWidget() {
  const [bills, setBills]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchBills = async () => {
    try {
      const data = await getBills();
      setBills(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBills(); }, []);

  const handlePay = async (id) => {
    await payBill(id);
    fetchBills();
  };

  const handleSave = async (data) => {
    await createBill(data);
    fetchBills();
  };

  const totalPendente = bills.reduce((s, b) => s + b.amount, 0);
  const venceHoje     = bills.filter(b => {
    const d = new Date(b.dueDate);
    const n = new Date();
    return d.getDate() === n.getDate() && d.getMonth() === n.getMonth();
  }).length;

  return (
    <div className="spending-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {showModal && <BillModal onClose={() => setShowModal(false)} onSave={handleSave} />}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0 }}>📅 Contas a pagar</h3>
        <button onClick={() => setShowModal(true)} style={{
          height: 28, padding: "0 12px",
          background: "linear-gradient(135deg, var(--accent), var(--accent2))",
          border: "none", borderRadius: 8,
          color: "#04080f", fontSize: 12, fontWeight: 700,
          cursor: "pointer", fontFamily: "inherit",
        }}>
          + Adicionar
        </button>
      </div>

      {/* Resumo */}
      <div style={{ display: "flex", gap: 8 }}>
        <div style={{
          flex: 1, background: "var(--surface2)", borderRadius: 10,
          padding: "8px 12px", border: "1px solid var(--border)",
        }}>
          <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 3 }}>
            Total pendente
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--danger)", fontFamily: "DM Mono, monospace" }}>
            R$ {totalPendente.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div style={{
          flex: 1, background: "var(--surface2)", borderRadius: 10,
          padding: "8px 12px", border: "1px solid var(--border)",
        }}>
          <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 3 }}>
            Vencem hoje
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: venceHoje > 0 ? "var(--warning)" : "var(--accent)", fontFamily: "DM Mono, monospace" }}>
            {venceHoje} conta{venceHoje !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {/* Lista */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto" }}>
        {loading && (
          <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", padding: 20 }}>
            Carregando...
          </div>
        )}
        {!loading && bills.length === 0 && (
          <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)", fontSize: 13 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
            Nenhuma conta pendente!
          </div>
        )}
        {!loading && bills.map((bill, i) => (
          <BillCard key={bill._id} bill={bill} index={i}
            onPay={handlePay}
            onDelete={async (id) => { await deleteBill(id); fetchBills(); }}
          />
        ))}
      </div>
    </div>
  );
}
/* ══════════════════════════════════════════════
   PAGE DASHBOARD
══════════════════════════════════════════════ */
export function PageDashboard({ onNewTransaction }) {
  const now = new Date();
  const [chartTab, setChartTab]     = useState("6M");
  const [visible, setVisible]       = useState(false);
  const [transactions, setTx]       = useState([]);
  const [loadingTx, setLoadingTx]   = useState(true);
  const [filters, setFilters]       = useState({ year: now.getFullYear() });

  const fetchTx = useCallback(async () => {
    setLoadingTx(true);
    try {
      const data = await getTransactions(filters);
      setTx(data);
    } catch (err) {
      console.error("Erro ao carregar transações:", err);
    } finally {
      setLoadingTx(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => { fetchTx(); }, [fetchTx]);

  const totalEntradas = transactions.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const totalSaidas   = transactions.filter(t => t.type === "debit").reduce((s, t) => s + Math.abs(t.amount), 0);
  const saldo         = totalEntradas - totalSaidas;

  const handleDelete = async (id) => {
    try { await deleteTransaction(id); fetchTx(); }
    catch (err) { console.error("Erro ao deletar:", err); }
  };

  return (
    <div className="page">
      <Header onNewTransaction={onNewTransaction} />

      <div className="cards">
        <Card title="Entradas"   value={totalEntradas.toFixed(2)} icon="↑" iconClass="green"  colorClass="positive" change="12%" changeType="up"  isMoney />
        <Card title="Saídas"     value={totalSaidas.toFixed(2)}   icon="↓" iconClass="red"    colorClass="negative" change="3%"  changeType="down" isMoney />
        <Card title="Saldo"      value={Math.abs(saldo).toFixed(2)} icon="◈" iconClass="blue" colorClass={saldo >= 0 ? "positive" : "negative"} change="18%" changeType="up" isMoney />
        <Card title="Transações" value={String(transactions.length)} icon="#" iconClass="purple" isMoney={false} />
      </div>

      <div className="dash-grid" style={{ marginBottom: 14 }}>
  <div className="chart-card">
    <div className="chart-card-header">
      <h3>Entradas ao longo do tempo</h3>
      <div className="chart-tabs">
        {["1M","3M","6M"].map(t => (
          <button key={t} className={`chart-tab${chartTab === t ? " active" : ""}`} onClick={() => setChartTab(t)}>{t}</button>
        ))}
      </div>
    </div>
    <p className="chart-subtitle">Maio 2025 — <strong>R$ {formatBRL(totalEntradas)}</strong></p>
    <Sparkline tab={chartTab} />
  </div>
  <BillsWidget />
</div>

      <div className="bottom-grid">
        <div className="transactions">
          <div className="transactions-header">
            <h3>Transações recentes</h3>
            <span className="view-all">Ver todas →</span>
          </div>

          {/* ─ Filtros ─ */}
          <div style={{ padding: "12px 20px 0" }}>
            <FilterBar filters={filters} onChange={setFilters} total={transactions.length} />
          </div>

          {loadingTx && <div className="tx-loading">Carregando...</div>}

          {!loadingTx && transactions.length === 0 && (
            <div className="tx-empty">
              <span>Nenhuma transação encontrada.</span>
<span>{Object.values(filters).some(v => v && v !== now.getFullYear()) ? "Tente mudar os filtros." : 'Clique em "+ Nova transação" para começar.'}</span>
            </div>
          )}

          {!loadingTx && transactions.slice(0, 8).map((tx, i) => (
            <div className="tx-row" key={tx._id} style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="tx-icon">{tx.icon}</div>
              <div className="tx-info">
                <div className="tx-name">{tx.name}</div>
                <div className="tx-date">{formatDate(tx.date)} · {tx.category}</div>
              </div>
              <div className={`tx-amount ${tx.type}`}>
                {tx.type === "credit" ? "+" : "-"}R$ {formatBRL(tx.amount)}
              </div>
              <button className="tx-delete" onClick={() => handleDelete(tx._id)} title="Remover">✕</button>
            </div>
          ))}
        </div>

        <HealthScore transactions={transactions} />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE RELATÓRIOS
══════════════════════════════════════════════ */

// Chart.js só é carregado uma vez
let chartJsLoaded = false;
function loadChartJs() {
  return new Promise((resolve) => {
    if (chartJsLoaded || window.Chart) { chartJsLoaded = true; resolve(); return; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
    s.onload = () => { chartJsLoaded = true; resolve(); };
    document.head.appendChild(s);
  });
}

// Paleta fixa
const CHART_COLORS = ["#6ee7b7","#38bdf8","#fbbf24","#a78bfa","#f87171","#34d399","#60a5fa","#fb923c","#e879f9","#4ade80"];

function BarChartMensal({ summary, year }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!summary || !canvasRef.current) return;
    loadChartJs().then(() => {
      if (chartRef.current) chartRef.current.destroy();
      const labels  = MONTH_NAMES;
      const credits = MONTH_NAMES.map((_, i) => summary[i + 1]?.credit || 0);
      const debits  = MONTH_NAMES.map((_, i) => summary[i + 1]?.debit  || 0);

      chartRef.current = new window.Chart(canvasRef.current, {
        type: "bar",
        data: {
          labels,
          datasets: [
            { label: "Entradas", data: credits, backgroundColor: "#6ee7b744", borderColor: "#6ee7b7", borderWidth: 2, borderRadius: 5 },
            { label: "Saídas",   data: debits,  backgroundColor: "#f8717144", borderColor: "#f87171", borderWidth: 2, borderRadius: 5 },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#64748b", font: { size: 11 } } },
            y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#64748b", font: { size: 11 }, callback: (v) => `R$${(v/1000).toFixed(0)}k` } },
          },
        },
      });
    });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [summary, year]);

  return (
    <>
      <div className="chart-legend">
        <div className="chart-legend-item"><div className="chart-legend-dot" style={{ background:"#6ee7b7" }} />Entradas</div>
        <div className="chart-legend-item"><div className="chart-legend-dot" style={{ background:"#f87171" }} />Saídas</div>
      </div>
      <div className="relatorio-chart-wrap tall">
        <canvas ref={canvasRef} role="img" aria-label={`Gráfico de barras: entradas e saídas mensais de ${year}`}>Entradas e saídas mensais de {year}</canvas>
      </div>
    </>
  );
}

function LineChartSaldo({ summary, year }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!summary || !canvasRef.current) return;
    loadChartJs().then(() => {
      if (chartRef.current) chartRef.current.destroy();
      let accumulated = 0;
      const saldos = MONTH_NAMES.map((_, i) => {
        const s = summary[i + 1] || { credit: 0, debit: 0 };
        accumulated += s.credit - s.debit;
        return Math.round(accumulated);
      });

      chartRef.current = new window.Chart(canvasRef.current, {
        type: "line",
        data: {
          labels: MONTH_NAMES,
          datasets: [{
            label: "Saldo acumulado",
            data: saldos,
            borderColor: "#38bdf8",
            backgroundColor: "rgba(56,189,248,0.10)",
            borderWidth: 2,
            pointBackgroundColor: "#38bdf8",
            pointRadius: 4,
            fill: true,
            tension: 0.35,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#64748b", font: { size: 11 } } },
            y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#64748b", font: { size: 11 }, callback: (v) => `R$${(v/1000).toFixed(0)}k` } },
          },
        },
      });
    });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [summary, year]);

  return (
    <>
      <div className="chart-legend">
        <div className="chart-legend-item"><div className="chart-legend-dot" style={{ background:"#38bdf8" }} />Saldo acumulado</div>
      </div>
      <div className="relatorio-chart-wrap">
        <canvas ref={canvasRef} role="img" aria-label={`Evolução do saldo acumulado em ${year}`}>Saldo acumulado ao longo de {year}</canvas>
      </div>
    </>
  );
}

function DonutCategoria({ catData, month }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!catData || catData.length === 0 || !canvasRef.current) return;
    loadChartJs().then(() => {
      if (chartRef.current) chartRef.current.destroy();
      const labels = catData.map(c => c._id);
      const values = catData.map(c => Math.round(c.total));
      const colors = catData.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]);

      chartRef.current = new window.Chart(canvasRef.current, {
        type: "doughnut",
        data: { labels, datasets: [{ data: values, backgroundColor: colors.map(c => c + "bb"), borderColor: colors, borderWidth: 2, hoverOffset: 6 }] },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => ` R$ ${ctx.parsed.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` } },
          },
          cutout: "65%",
        },
      });
    });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [catData, month]);

  const total = catData.reduce((s, c) => s + c.total, 0);

  return (
    <div style={{ display:"flex", gap:20, alignItems:"center" }}>
      <div style={{ position:"relative", width:160, height:160, flexShrink:0 }}>
        <canvas ref={canvasRef} role="img" aria-label="Distribuição de gastos por categoria">Gastos por categoria</canvas>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:7, flex:1 }}>
        {catData.slice(0, 6).map((c, i) => {
          const pct = total > 0 ? Math.round((c.total / total) * 100) : 0;
          return (
            <div key={c._id} style={{ display:"flex", alignItems:"center", gap:8 }}>
              <div style={{ width:10, height:10, borderRadius:2, flexShrink:0, background: CHART_COLORS[i % CHART_COLORS.length] }} />
              <span style={{ flex:1, fontSize:12, color:"var(--text-dim)" }}>{c.icon} {c._id}</span>
              <span style={{ fontSize:11, color:"var(--text-muted)", fontFamily:"DM Mono" }}>{pct}%</span>
              <span style={{ fontSize:11, color:"var(--text-muted)", fontFamily:"DM Mono", minWidth:70, textAlign:"right" }}>
                R$ {c.total.toLocaleString("pt-BR", { minimumFractionDigits:2, maximumFractionDigits:2 })}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PageRelatorios() {
  const now = new Date();
  const [year, setYear]         = useState(now.getFullYear());
  const [month, setMonth]       = useState(now.getMonth() + 1);
  const [summary, setSummary]   = useState(null);
  const [catData, setCatData]   = useState([]);
  const [loading, setLoading]   = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, catRes] = await Promise.all([
        getSummary(year),
        getByCategory({ year, month, type: "debit" }),
      ]);
      setSummary(sumRes);
      setCatData(catRes);
    } catch (err) {
      console.error("Erro ao carregar relatórios:", err);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Totais do ano
  const totalEntradas = summary ? Object.values(summary).reduce((s, m) => s + (m.credit || 0), 0) : 0;
  const totalSaidas   = summary ? Object.values(summary).reduce((s, m) => s + (m.debit  || 0), 0) : 0;
  const saldoAnual    = totalEntradas - totalSaidas;

  return (
    <div className="page">
      <div className="header">
        <div className="header-left">
          <h2>Relatórios 📊</h2>
          <p>Visão geral das suas finanças</p>
        </div>
        <div className="header-right">
          {/* Seletor de ano */}
          <div className="year-selector">
            <button className="year-btn" onClick={() => setYear(y => y - 1)}>‹</button>
            <span className="year-label">{year}</span>
            <button className="year-btn" onClick={() => setYear(y => Math.min(y + 1, now.getFullYear()))}>›</button>
          </div>
          {/* Seletor de mês (para o donut) */}
          <select className="filter-select" value={month} onChange={e => setMonth(Number(e.target.value))}>
            {MONTH_NAMES.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* Totais do ano */}
      <div className="relatorio-totals">
        <div className="relatorio-total-card" style={{ animationDelay:"0.04s" }}>
          <div className="relatorio-total-label">Entradas {year}</div>
          <div className="relatorio-total-value positive">R$ {totalEntradas.toLocaleString("pt-BR", { minimumFractionDigits:2 })}</div>
        </div>
        <div className="relatorio-total-card" style={{ animationDelay:"0.08s" }}>
          <div className="relatorio-total-label">Saídas {year}</div>
          <div className="relatorio-total-value negative">R$ {totalSaidas.toLocaleString("pt-BR", { minimumFractionDigits:2 })}</div>
        </div>
        <div className="relatorio-total-card" style={{ animationDelay:"0.12s" }}>
          <div className="relatorio-total-label">Saldo líquido {year}</div>
          <div className={`relatorio-total-value ${saldoAnual >= 0 ? "positive" : "negative"}`}>
            {saldoAnual < 0 ? "-" : ""}R$ {Math.abs(saldoAnual).toLocaleString("pt-BR", { minimumFractionDigits:2 })}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="relatorio-card" style={{ minHeight:300, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div className="chart-loading">⏳ Carregando dados...</div>
        </div>
      ) : (
        <>
          {/* Gráficos lado a lado */}
          <div className="relatorio-grid">
            <div className="relatorio-card">
              <div className="relatorio-card-header">
                <h3>Entradas vs Saídas</h3>
                <span>{year}</span>
              </div>
              <BarChartMensal summary={summary} year={year} />
            </div>

            <div className="relatorio-card">
              <div className="relatorio-card-header">
                <h3>Evolução do saldo</h3>
                <span>acumulado {year}</span>
              </div>
              <LineChartSaldo summary={summary} year={year} />
            </div>
          </div>

          {/* Donut por categoria (largura total) */}
          <div className="relatorio-card full-width" style={{ marginTop: 0 }}>
            <div className="relatorio-card-header">
              <h3>Gastos por categoria</h3>
              <span>{MONTH_NAMES[month - 1]} {year}</span>
            </div>
            {catData.length === 0 ? (
              <div style={{ color:"var(--text-muted)", fontSize:13, padding:"20px 0", textAlign:"center" }}>
                Nenhum gasto registrado em {MONTH_NAMES[month - 1]}.
              </div>
            ) : (
              <DonutCategoria catData={catData} month={month} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGES PLACEHOLDER
══════════════════════════════════════════════ */


export function PageConfig() {
  return (
    <div className="page">
      <Header title="Configurações ⚙️" />
      <div className="page-placeholder">
        <div className="ph-icon">⚙️</div>
        <h3>Configurações</h3>
        <p>Preferências da conta e do app</p>
      </div>
    </div>
  );
}