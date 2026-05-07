import { useState, useRef, useEffect } from "react";
import Header from "../components/Header";

/* ══════════════════════════════════════════════
   DADOS DE EXEMPLO (futuramente virão da API)
══════════════════════════════════════════════ */
const SAMPLE_CARDS = [
  {
    id: 1,
    label: "Nubank",
    number: "5162 •••• •••• 3821",
    holder: "GUSTAVO LIMA",
    expiry: "08/28",
    type: "mastercard",
    gradient: ["#8B5CF6", "#EC4899"],
    limit: 5000,
    used: 1847.50,
    transactions: [
      { name: "iFood", amount: 47.90, date: "03 Mai", icon: "🍔" },
      { name: "Spotify", amount: 21.90, date: "01 Mai", icon: "🎵" },
      { name: "Amazon", amount: 189.90, date: "28 Abr", icon: "📦" },
      { name: "Shell", amount: 95.00, date: "27 Abr", icon: "⛽" },
    ],
  },
  {
    id: 2,
    label: "Inter",
    number: "4532 •••• •••• 9104",
    holder: "GUSTAVO LIMA",
    expiry: "11/27",
    type: "visa",
    gradient: ["#F97316", "#EAB308"],
    limit: 3000,
    used: 621.40,
    transactions: [
      { name: "Mercado Livre", amount: 312.00, date: "02 Mai", icon: "🛒" },
      { name: "Uber", amount: 28.90, date: "01 Mai", icon: "🚗" },
      { name: "Netflix", amount: 55.90, date: "30 Abr", icon: "📺" },
      { name: "Farmácia", amount: 87.60, date: "29 Abr", icon: "💊" },
    ],
  },
  {
    id: 3,
    label: "C6 Bank",
    number: "4716 •••• •••• 2247",
    holder: "GUSTAVO LIMA",
    expiry: "03/26",
    type: "visa",
    gradient: ["#06B6D4", "#6366F1"],
    limit: 8000,
    used: 4250.00,
    transactions: [
      { name: "Aluguel", amount: 1800.00, date: "05 Mai", icon: "🏠" },
      { name: "Supermercado", amount: 420.00, date: "04 Mai", icon: "🛒" },
      { name: "Academia", amount: 89.90, date: "01 Mai", icon: "💪" },
      { name: "Plano de Saúde", amount: 389.00, date: "30 Abr", icon: "🏥" },
    ],
  },
  {
    id: 4,
    label: "Itaú",
    number: "5478 •••• •••• 6631",
    holder: "GUSTAVO LIMA",
    expiry: "06/29",
    type: "mastercard",
    gradient: ["#10B981", "#0EA5E9"],
    limit: 12000,
    used: 2100.00,
    transactions: [
      { name: "Passagem Aérea", amount: 890.00, date: "02 Mai", icon: "✈️" },
      { name: "Hotel", amount: 650.00, date: "02 Mai", icon: "🏨" },
      { name: "Restaurante", amount: 210.00, date: "28 Abr", icon: "🍽️" },
      { name: "Posto", amount: 150.00, date: "25 Abr", icon: "⛽" },
    ],
  },
];

/* ══════════════════════════════════════════════
   CARD 3D VISUAL
══════════════════════════════════════════════ */
function CreditCard({ card, scale = 1, rotateY = 0, rotateX = 0, opacity = 1, zIndex = 0, style = {} }) {
  const [g1, g2] = card.gradient;
  return (
    <div style={{
      width: 320,
      height: 196,
      borderRadius: 20,
      background: `linear-gradient(135deg, ${g1} 0%, ${g2} 100%)`,
      padding: "24px 28px",
      position: "absolute",
      transform: `rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
      opacity,
      zIndex,
      transition: "all 0.55s cubic-bezier(0.34, 1.26, 0.64, 1)",
      boxShadow: `0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2)`,
      userSelect: "none",
      overflow: "hidden",
      ...style,
    }}>
      {/* Círculos decorativos */}
      <div style={{
        position: "absolute", top: -40, right: -40,
        width: 180, height: 180, borderRadius: "50%",
        background: "rgba(255,255,255,0.08)",
      }} />
      <div style={{
        position: "absolute", bottom: -60, left: -20,
        width: 200, height: 200, borderRadius: "50%",
        background: "rgba(255,255,255,0.05)",
      }} />
      {/* Chip */}
      <div style={{
        width: 40, height: 30, borderRadius: 5,
        background: "linear-gradient(135deg, #d4a844, #f0d070)",
        marginBottom: 20,
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        position: "relative", zIndex: 1,
      }} />
      {/* Número */}
      <div style={{
        fontSize: 17, fontFamily: "'DM Mono', monospace",
        color: "rgba(255,255,255,0.95)", letterSpacing: 3,
        marginBottom: 16, position: "relative", zIndex: 1,
        textShadow: "0 2px 8px rgba(0,0,0,0.2)",
      }}>
        {card.number}
      </div>
      {/* Footer */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", position: "relative", zIndex: 1 }}>
        <div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>Card Holder</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", letterSpacing: 1 }}>{card.holder}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 3 }}>Valid Until</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{card.expiry}</div>
        </div>
      </div>
      {/* Bandeira */}
      <div style={{ position: "absolute", top: 22, right: 24, zIndex: 1 }}>
        {card.type === "visa" ? (
          <div style={{ fontSize: 22, fontWeight: 900, fontStyle: "italic", color: "rgba(255,255,255,0.9)", fontFamily: "serif", letterSpacing: -1 }}>VISA</div>
        ) : (
          <div style={{ display: "flex" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(235,70,50,0.85)" }} />
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(255,165,0,0.75)", marginLeft: -10 }} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   CARROSSEL / ROLETA
══════════════════════════════════════════════ */
function CardCarousel({ cards, activeIdx, onSelect }) {
  const total = cards.length;

  return (
    <div style={{
      position: "relative",
      width: 340,
      height: 280,
      perspective: "1200px",
      perspectiveOrigin: "50% 40%",
      flexShrink: 0,
    }}>
      {cards.map((card, i) => {
        const offset = i - activeIdx;
        const normalizedOffset = ((offset % total) + total) % total;
        const wrappedOffset = normalizedOffset > total / 2 ? normalizedOffset - total : normalizedOffset;

        const absOff = Math.abs(wrappedOffset);
        const isActive = wrappedOffset === 0;

        let translateY = 0;
        let translateZ = 0;
        let scale = 1;
        let opacity = 1;
        let rotateX = 0;

        if (wrappedOffset === 0) {
          translateY = 0; translateZ = 60; scale = 1; opacity = 1; rotateX = 0;
        } else if (wrappedOffset === 1 || wrappedOffset === -1) {
          translateY = wrappedOffset < 0 ? -130 : 130;
          translateZ = -20; scale = 0.85; opacity = 0.7;
          rotateX = wrappedOffset < 0 ? -18 : 18;
        } else if (wrappedOffset === 2 || wrappedOffset === -2) {
          translateY = wrappedOffset < 0 ? -220 : 220;
          translateZ = -80; scale = 0.72; opacity = 0.35;
          rotateX = wrappedOffset < 0 ? -30 : 30;
        } else {
          translateY = wrappedOffset < 0 ? -280 : 280;
          translateZ = -120; scale = 0.6; opacity = 0;
          rotateX = wrappedOffset < 0 ? -40 : 40;
        }

        return (
          <div
            key={card.id}
            onClick={() => !isActive && onSelect(i)}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              marginLeft: -160,
              marginTop: -98,
              transform: `translateY(${translateY}px) translateZ(${translateZ}px) rotateX(${rotateX}deg) scale(${scale})`,
              opacity,
              zIndex: 10 - absOff,
              transition: "all 0.55s cubic-bezier(0.34, 1.26, 0.64, 1)",
              cursor: isActive ? "default" : "pointer",
              transformStyle: "preserve-3d",
            }}
          >
            <CreditCard card={card} />
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════
   DOTS NAVEGAÇÃO
══════════════════════════════════════════════ */
function NavDots({ cards, activeIdx, onSelect }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
      {cards.map((card, i) => {
        const isActive = i === activeIdx;
        const [g1, g2] = card.gradient;
        return (
          <div
            key={card.id}
            onClick={() => onSelect(i)}
            title={card.label}
            style={{
              width: isActive ? 10 : 8,
              height: isActive ? 10 : 8,
              borderRadius: "50%",
              background: isActive
                ? `linear-gradient(135deg, ${g1}, ${g2})`
                : "var(--surface4)",
              cursor: "pointer",
              transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
              boxShadow: isActive ? `0 0 10px ${g1}88` : "none",
            }}
          />
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAINEL DIREITO: SETTINGS DO CARTÃO
══════════════════════════════════════════════ */
function CardSettings({ card }) {
  const [toggles, setToggles] = useState({ online: true, atm: true, abroad: false, contactless: true });
  const [g1, g2] = card.gradient;

  const toggle = (key) => setToggles(t => ({ ...t, [key]: !t[key] }));

  const usedPct = Math.round((card.used / card.limit) * 100);
  const available = card.limit - card.used;

  const settings = [
    { key: "online", label: "Pagamentos online", desc: "Permitir compras pela internet", icon: "🌐" },
    { key: "atm", label: "Saques em caixas", desc: "Saques em qualquer banco", icon: "🏧" },
    { key: "abroad", label: "Uso internacional", desc: "Habilitar uso no exterior", icon: "✈️" },
    { key: "contactless", label: "Pagamento por aproximação", desc: "NFC e carteiras digitais", icon: "📲" },
  ];

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>

      {/* Mini card preview no topo */}
      <div style={{
        width: "100%",
        height: 120,
        borderRadius: 16,
        background: `linear-gradient(135deg, ${g1} 0%, ${g2} 100%)`,
        padding: "16px 20px",
        position: "relative",
        overflow: "hidden",
        boxShadow: `0 16px 48px rgba(0,0,0,0.35)`,
        transition: "all 0.55s cubic-bezier(0.34,1.26,0.64,1)",
      }}>
        <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginBottom: 4, fontFamily: "'DM Mono', monospace" }}>{card.label}</div>
        <div style={{ fontSize: 15, fontFamily: "'DM Mono', monospace", color: "#fff", letterSpacing: 2, marginBottom: 8 }}>{card.number}</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: 1 }}>Titular</div>
            <div style={{ fontSize: 11, color: "#fff", fontWeight: 600 }}>{card.holder}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", letterSpacing: 1 }}>Validade</div>
            <div style={{ fontSize: 11, color: "#fff", fontWeight: 600 }}>{card.expiry}</div>
          </div>
        </div>
      </div>

      {/* Uso do limite */}
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 14, padding: "16px 18px",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Usado</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'DM Mono', monospace", color: usedPct > 70 ? "var(--danger)" : "var(--text)" }}>
              R$ {card.used.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>Disponível</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'DM Mono', monospace", color: "var(--accent)" }}>
              R$ {available.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Barra de progresso */}
        <div style={{ height: 6, background: "var(--surface2)", borderRadius: 4, overflow: "hidden", marginBottom: 6 }}>
          <div style={{
            height: "100%",
            width: `${usedPct}%`,
            background: usedPct > 70
              ? "linear-gradient(90deg, #f87171, #fb923c)"
              : `linear-gradient(90deg, ${g1}, ${g2})`,
            borderRadius: 4,
            transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
            boxShadow: usedPct > 70 ? "0 0 8px rgba(248,113,113,0.4)" : `0 0 8px ${g1}55`,
          }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{usedPct}% utilizado</span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Limite: R$ {card.limit.toLocaleString("pt-BR")}</span>
        </div>
      </div>

      {/* Configurações / Toggles */}
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 14, overflow: "hidden",
      }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Configurações do cartão</span>
        </div>
        {settings.map((s, i) => (
          <div
            key={s.key}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "13px 18px",
              borderBottom: i < settings.length - 1 ? "1px solid var(--border)" : "none",
              transition: "background 0.15s",
              cursor: "pointer",
            }}
            onClick={() => toggle(s.key)}
            onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
            onMouseLeave={e => e.currentTarget.style.background = ""}
          >
            <span style={{ fontSize: 16, flexShrink: 0 }}>{s.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 1 }}>{s.label}</div>
              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.desc}</div>
            </div>
            {/* Toggle */}
            <div style={{
              width: 40, height: 22, borderRadius: 11,
              background: toggles[s.key] ? `linear-gradient(135deg, ${g1}, ${g2})` : "var(--surface4)",
              position: "relative", transition: "all 0.25s",
              flexShrink: 0,
              boxShadow: toggles[s.key] ? `0 0 10px ${g1}55` : "none",
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: "50%", background: "#fff",
                position: "absolute", top: 3,
                left: toggles[s.key] ? 21 : 3,
                transition: "left 0.25s cubic-bezier(0.34,1.56,0.64,1)",
                boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
              }} />
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

/* ══════════════════════════════════════════════
   PAINEL TRANSAÇÕES
══════════════════════════════════════════════ */
function CardTransactions({ card }) {
  const [g1] = card.gradient;
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 14, overflow: "hidden",
    }}>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "14px 18px", borderBottom: "1px solid var(--border)",
      }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Últimas transações</span>
        <span style={{ fontSize: 11, color: "var(--accent)", cursor: "pointer" }}>Ver todas →</span>
      </div>
      {card.transactions.map((tx, i) => (
        <div
          key={i}
          style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "11px 18px",
            borderBottom: i < card.transactions.length - 1 ? "1px solid var(--border)" : "none",
            transition: "background 0.15s",
            animation: `fadeUp 0.35s ${i * 0.07}s ease both`,
          }}
          onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
          onMouseLeave={e => e.currentTarget.style.background = ""}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "var(--surface2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, flexShrink: 0,
          }}>
            {tx.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{tx.name}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{tx.date}</div>
          </div>
          <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "'DM Mono', monospace", color: "var(--danger)" }}>
            -R$ {tx.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE PRINCIPAL
══════════════════════════════════════════════ */
export default function PageCartoes() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(null);
  const activeCard = SAMPLE_CARDS[activeIdx];

  const handleSelect = (idx) => {
    setPrevIdx(activeIdx);
    setActiveIdx(idx);
  };

  const prev = () => handleSelect((activeIdx - 1 + SAMPLE_CARDS.length) % SAMPLE_CARDS.length);
  const next = () => handleSelect((activeIdx + 1) % SAMPLE_CARDS.length);

  // Navegação por teclado
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") prev();
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeIdx]);

  return (
    <div className="page">
      <Header title="Cartões 💳" />

      <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 20, alignItems: "start" }}>

        {/* COLUNA ESQUERDA: Carrossel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Label do cartão ativo */}
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "0 4px",
          }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.3px" }}>{activeCard.label}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                {activeCard.type.toUpperCase()} · {activeCard.number.slice(-4)}
              </div>
            </div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "'DM Mono', monospace" }}>
              {activeIdx + 1} / {SAMPLE_CARDS.length}
            </div>
          </div>

          {/* Carrossel + dots */}
          <div style={{
            display: "flex", gap: 24, alignItems: "center",
            background: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 20, padding: "32px 24px",
            position: "relative", overflow: "hidden",
          }}>
            {/* Glow de fundo */}
            <div style={{
              position: "absolute", top: "30%", left: "30%",
              width: 200, height: 200, borderRadius: "50%",
              background: `radial-gradient(circle, ${activeCard.gradient[0]}22, transparent 70%)`,
              pointerEvents: "none",
              transition: "background 0.6s ease",
            }} />

            {/* Botão prev */}
            <button
              onClick={prev}
              style={{
                position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
                width: 32, height: 32, borderRadius: "50%",
                background: "var(--surface2)", border: "1px solid var(--border)",
                color: "var(--text)", fontSize: 16, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 20, transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--surface4)"; e.currentTarget.style.borderColor = "var(--border-hover)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--surface2)"; e.currentTarget.style.borderColor = "var(--border)"; }}
            >
              ‹
            </button>

            {/* Carrossel 3D */}
            <div style={{
              flex: 1, display: "flex", justifyContent: "center",
              transformStyle: "preserve-3d",
            }}>
              <CardCarousel
                cards={SAMPLE_CARDS}
                activeIdx={activeIdx}
                onSelect={handleSelect}
              />
            </div>

            {/* Dots */}
            <NavDots cards={SAMPLE_CARDS} activeIdx={activeIdx} onSelect={handleSelect} />

            {/* Botão next */}
            <button
              onClick={next}
              style={{
                position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)",
                width: 32, height: 32, borderRadius: "50%",
                background: "var(--surface2)", border: "1px solid var(--border)",
                color: "var(--text)", fontSize: 16, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                zIndex: 20, transition: "all 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = "var(--surface4)"; e.currentTarget.style.borderColor = "var(--border-hover)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "var(--surface2)"; e.currentTarget.style.borderColor = "var(--border)"; }}
            >
              ›
            </button>
          </div>

          {/* Hint de navegação */}
          <p style={{ textAlign: "center", fontSize: 11, color: "var(--text-muted)", margin: 0 }}>
            Clique nos cartões ou use ← → para navegar
          </p>

          {/* Transações do cartão ativo */}
          <CardTransactions key={activeCard.id} card={activeCard} />
        </div>

        {/* COLUNA DIREITA: Settings + limite */}
        <CardSettings key={`settings-${activeCard.id}`} card={activeCard} />
      </div>
    </div>
  );
}