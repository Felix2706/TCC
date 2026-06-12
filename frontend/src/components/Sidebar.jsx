  import { useState, useEffect, useRef } from "react";

  const NAV = [
    { id: "dashboard",  icon: "🏠", label: "Dashboard" },
    { id: "relatorios", icon: "📊", label: "Relatórios" },
    { id: "cartoes",    icon: "💳", label: "Cartões" },
    { id: "gestao",     icon: "📁", label: "Gestão" },
  ];

  export default function Sidebar({ theme, onToggleTheme, toggleRef, activePage, onNavigate, onLogout, onCollapsedChange }) {
    const [collapsed, setCollapsed] = useState(true);
    const [animating, setAnimating] = useState(false);
    const popupRef  = useRef(null);
    const avatarRef = useRef(null);
    const [showPopup, setShowPopup] = useState(false);

    const userName = localStorage.getItem("userName") || "Usuário";
    const initial  = userName.charAt(0).toUpperCase();
    const isDark   = theme === "dark";

    useEffect(() => {
      if (!showPopup) return;
      const handler = (e) => {
        if (
          popupRef.current  && !popupRef.current.contains(e.target) &&
          avatarRef.current && !avatarRef.current.contains(e.target)
        ) setShowPopup(false);
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, [showPopup]);

    const handleToggle = () => {
      setAnimating(true);
      const next = !collapsed;
      setCollapsed(next);
      onCollapsedChange?.(next);
      setTimeout(() => setAnimating(false), 420);
    };

    const w = collapsed ? 72 : 220;

    return (
      <>
        <style>{`
          @keyframes slideExpand {
            0%   { opacity: 0; transform: translateX(-8px) scaleX(0.85); filter: blur(3px); }
            60%  { opacity: 0.8; transform: translateX(2px) scaleX(1.02); filter: blur(0); }
            100% { opacity: 1; transform: translateX(0) scaleX(1); filter: blur(0); }
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateX(-4px); }
            to   { opacity: 1; transform: translateX(0); }
          }
          @keyframes fadeUp { from { opacity:0; transform:translateY(16px) scale(0.98); } to { opacity:1; transform:translateY(0) scale(1); } }
          @keyframes togglePulse {
            0%   { box-shadow: 0 0 0 0 var(--accent-glow); }
            50%  { box-shadow: 0 0 0 6px var(--accent-glow); }
            100% { box-shadow: 0 0 0 0 var(--accent-glow); }
          }
          @keyframes iconSpin {
            0%   { transform: rotate(0deg) scale(1); }
            40%  { transform: rotate(180deg) scale(0.8); }
            100% { transform: rotate(360deg) scale(1); }
          }

          .sb-root {
            width: ${w}px;
            height: 100vh;
            position: fixed;
            left: 0; top: 0;
            background: var(--surface);
            border-right: 1px solid var(--border);
            display: flex;
            flex-direction: column;
            padding: 0;
            z-index: 100;
            box-shadow: 4px 0 32px rgba(0,0,0,0.22), 1px 0 0 var(--border);
            transition: width 0.38s cubic-bezier(0.4,0,0.2,1);
            overflow: hidden;
          }

          .sb-profile {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: ${collapsed ? "18px 17px" : "18px 16px"};
            border-bottom: 1px solid var(--border);
            min-height: 72px;
            position: relative;
            flex-shrink: 0;
            cursor: default;
            user-select: none;
          }

          /* Avatar: gradiente cobre → âmbar (sem azul) */
          .sb-avatar {
            width: 38px; height: 38px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--accent), var(--accent2));
            display: flex; align-items: center; justify-content: center;
            font-size: 16px; font-weight: 700;
            color: #13100D;
            flex-shrink: 0;
            transition: box-shadow var(--transition);
            cursor: default;
          }

          .sb-profile-info {
            flex: 1; min-width: 0;
            opacity: ${collapsed ? 0 : 1};
            transition: opacity 0.2s ease;
            pointer-events: none;
          }
          .sb-profile-name {
            font-size: 13px; font-weight: 600;
            color: var(--text);
            white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          }
          .sb-profile-sub {
            font-size: 10px; color: var(--text-muted);
            margin-top: 1px; white-space: nowrap;
          }

          .sb-nav {
            flex: 1;
            padding: 12px 10px;
            display: flex;
            flex-direction: column;
            gap: 2px;
            overflow-y: auto;
            overflow-x: hidden;
          }
          .sb-nav::-webkit-scrollbar { width: 0; }

          .sb-nav-section {
            font-size: 9px; font-weight: 600;
            letter-spacing: 0.9px; text-transform: uppercase;
            color: var(--text-muted);
            padding: 10px 8px 4px;
            opacity: ${collapsed ? 0 : 0.6};
            transition: opacity 0.2s ease;
            white-space: nowrap; pointer-events: none;
          }

          .sb-item {
            display: flex;
            align-items: center;
            gap: 10px;
            height: 42px;
            padding: 0 ${collapsed ? "12px" : "10px"};
            border-radius: 11px;
            cursor: pointer;
            position: relative;
            transition: background var(--transition), transform 0.18s cubic-bezier(0.34,1.56,0.64,1);
            white-space: nowrap;
            overflow: hidden;
            user-select: none;
          }
          .sb-item:hover { background: var(--surface2); transform: translateX(2px); }
          .sb-item:active { transform: scale(0.97); }
          .sb-item.active { background: var(--surface2); }
          /* Indicador lateral: cobre */
          .sb-item.active::before {
            content: '';
            position: absolute; left: 0; top: 50%;
            transform: translateY(-50%);
            width: 3px; height: 22px;
            background: var(--accent);
            border-radius: 0 3px 3px 0;
            box-shadow: 0 0 10px var(--accent), 0 0 4px var(--accent);
          }

          .sb-item-icon {
            font-size: 17px; flex-shrink: 0;
            width: 28px; text-align: center;
            transition: transform var(--spring);
          }
          .sb-item:hover .sb-item-icon { transform: scale(1.18) rotate(-4deg); }

          .sb-item-label {
            font-size: 13px; font-weight: 500;
            color: var(--text-dim);
            opacity: ${collapsed ? 0 : 1};
            transition: opacity 0.18s ease;
            pointer-events: ${collapsed ? "none" : "auto"};
            flex: 1;
            animation: ${!collapsed ? "fadeIn 0.28s ease both" : "none"};
          }
          .sb-item.active .sb-item-label { color: var(--text); font-weight: 600; }

          .sb-tooltip {
            position: absolute;
            left: calc(100% + 14px);
            top: 50%; transform: translateY(-50%) translateX(-6px);
            background: var(--surface2);
            border: 1px solid var(--border-hover);
            color: var(--text);
            font-size: 12px; font-weight: 500;
            padding: 5px 10px;
            border-radius: var(--radius-xs);
            white-space: nowrap;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.14s ease, transform 0.14s ease;
            box-shadow: 0 4px 16px rgba(0,0,0,0.3);
            z-index: 200;
          }
          ${collapsed ? `.sb-item:hover .sb-tooltip, .sb-footer-item:hover .sb-tooltip, .sb-theme-row:hover .sb-tooltip { opacity: 1; transform: translateY(-50%) translateX(0); }` : ""}

          .sb-divider {
            height: 1px; background: var(--border);
            margin: 0 10px 8px; flex-shrink: 0;
          }

          .sb-footer {
            padding: 0 10px 16px;
            display: flex; flex-direction: column;
            gap: 2px; flex-shrink: 0;
          }

          /* Theme switch: cobre no dark, âmbar no light */
          .sb-theme-row {
            display: flex; align-items: center; gap: 10px;
            height: 42px; padding: 0 ${collapsed ? "12px" : "10px"};
            border-radius: 11px; cursor: pointer;
            transition: background var(--transition), transform 0.16s ease;
            white-space: nowrap; overflow: hidden; user-select: none;
            position: relative;
          }
          .sb-theme-row:hover { background: var(--surface2); transform: translateX(2px); }
          .sb-theme-row:active { transform: scale(0.96); }

          .sb-theme-switch {
            width: 36px; height: 20px;
            border-radius: 10px;
            background: ${isDark ? "rgba(200,121,65,0.15)" : "rgba(212,162,74,0.18)"};
            border: 1px solid ${isDark ? "rgba(200,121,65,0.35)" : "rgba(212,162,74,0.45)"};
            position: relative;
            flex-shrink: 0;
            transition: all 0.35s ease;
            box-shadow: ${isDark ? "0 0 8px rgba(200,121,65,0.18)" : "0 0 8px rgba(212,162,74,0.22)"};
          }
          .sb-theme-switch-knob {
            position: absolute;
            top: 2px;
            left: ${isDark ? "2px" : "16px"};
            width: 14px; height: 14px;
            border-radius: 50%;
            background: ${isDark ? "var(--accent)" : "var(--accent2)"};
            display: flex; align-items: center; justify-content: center;
            font-size: 8px; line-height: 1;
            transition: left 0.32s cubic-bezier(0.34,1.56,0.64,1), background 0.3s ease;
            box-shadow: 0 1px 4px rgba(0,0,0,0.3);
          }
          .sb-theme-row:hover .sb-theme-switch {
            border-color: ${isDark ? "var(--accent)" : "var(--accent2)"};
            box-shadow: 0 0 0 3px ${isDark ? "var(--accent-glow)" : "var(--accent2-glow)"};
          }

          .sb-theme-text-wrap {
            display: flex; flex-direction: column;
            opacity: ${collapsed ? 0 : 1};
            transition: opacity 0.18s ease;
            pointer-events: none;
          }
          .sb-theme-label {
            font-size: 13px; font-weight: 500;
            color: var(--text-dim); line-height: 1.2;
          }
          .sb-theme-sublabel {
            font-size: 10px; color: var(--text-muted);
            margin-top: 1px;
          }

          .sb-footer-item {
            display: flex; align-items: center; gap: 10px;
            height: 40px; padding: 0 ${collapsed ? "12px" : "10px"};
            border-radius: 10px; cursor: pointer;
            transition: background var(--transition), transform 0.16s ease;
            white-space: nowrap; overflow: hidden; user-select: none;
            position: relative;
          }
          .sb-footer-item:hover { background: var(--surface2); transform: translateX(2px); }
          .sb-footer-item:active { transform: scale(0.96); }
          .sb-footer-icon {
            flex-shrink: 0; width: 28px; text-align: center;
            font-size: 15px;
            transition: transform var(--spring);
          }
          .sb-footer-item:hover .sb-footer-icon { transform: scale(1.15) rotate(-4deg); }
          .sb-footer-label {
            font-size: 13px; font-weight: 500;
            color: var(--text-dim);
            opacity: ${collapsed ? 0 : 1};
            transition: opacity 0.18s ease;
            animation: ${!collapsed ? "fadeIn 0.28s ease both" : "none"};
          }
          .sb-footer-item.danger .sb-footer-label { color: var(--danger); }
          .sb-footer-item.danger:hover { background: var(--danger-glow); }

          /* Botão toggle: acento cobre */
          /* Botão toggle — destaque premium */
.sb-toggle-btn {
  display: flex; align-items: center; justify-content: center;
  height: 44px;
  margin: 8px 10px 4px;
  border-radius: 11px;
  border: 1px solid var(--accent);
  background: linear-gradient(135deg, var(--accent-glow), var(--accent-glow2));
  cursor: pointer;
  gap: 8px;
  color: var(--accent);
  font-size: 13px; font-weight: 600;
  transition: all 0.22s cubic-bezier(0.4,0,0.2,1);
  position: relative; overflow: hidden;
  user-select: none;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0 0 0 1px var(--accent-glow), 0 4px 18px var(--accent-glow);
}
.sb-toggle-btn::before {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(135deg, var(--accent-glow), transparent);
  opacity: 0.6;
  transition: opacity 0.22s ease;
}
.sb-toggle-btn:hover {
  border-color: var(--accent2);
  color: var(--accent2);
  background: linear-gradient(135deg, var(--accent-glow), var(--accent2-glow));
  transform: translateY(-2px);
  box-shadow: 0 0 0 1px var(--accent2-glow), 0 6px 24px var(--accent-glow);
}
.sb-toggle-btn:hover::before { opacity: 1; }
.sb-toggle-btn:active {
  transform: scale(0.97);
  box-shadow: none;
  animation: togglePulse 0.4s ease;
}

          .sb-toggle-arrow {
            font-size: 16px; line-height: 1;
            transition: transform 0.38s cubic-bezier(0.34,1.56,0.64,1);
            transform: ${collapsed ? "rotate(0deg)" : "rotate(180deg)"};
            flex-shrink: 0;
          }
          .sb-toggle-btn:hover .sb-toggle-arrow {
            animation: ${animating ? "none" : "iconSpin 0.5s cubic-bezier(0.34,1.56,0.64,1)"};
          }

          .sb-toggle-label {
            opacity: ${collapsed ? 0 : 1};
            transition: opacity 0.18s ease;
            pointer-events: none;
            font-size: 12px; font-weight: 600;
            letter-spacing: 0.3px;
            animation: ${!collapsed ? "fadeIn 0.3s ease both" : "none"};
          }

          .sb-popup {
            position: fixed;
            left: ${w + 8}px;
            bottom: 80px;
            background: var(--surface2);
            border: 1px solid var(--border-hover);
            border-radius: 14px;
            min-width: 160px;
            box-shadow: 0 12px 40px rgba(0,0,0,0.45);
            z-index: 300;
            overflow: hidden;
            animation: fadeUp 0.22s cubic-bezier(0.34,1.56,0.64,1) both;
            transition: left 0.38s cubic-bezier(0.4,0,0.2,1);
          }
          .sb-popup-user {
            padding: 12px 14px;
            border-bottom: 1px solid var(--border);
            display: flex; align-items: center; gap: 9px;
          }
          .sb-popup-avatar {
            width: 30px; height: 30px; border-radius: 50%;
            background: linear-gradient(135deg, var(--accent), var(--accent2));
            display: flex; align-items: center; justify-content: center;
            font-size: 13px; font-weight: 700; color: #13100D; flex-shrink: 0;
          }
        `}</style>

        <div className="sb-root">
          <div ref={avatarRef} className="sb-profile">
            <div className="sb-avatar">{initial}</div>
            <div className="sb-profile-info">
              <div className="sb-profile-name">{userName}</div>
              <div className="sb-profile-sub">Conta pessoal</div>
            </div>
          </div>

          <nav className="sb-nav">
            {!collapsed && <div className="sb-nav-section">Menu</div>}
            {NAV.map((item) => (
              <div
                key={item.id}
                className={`sb-item${activePage === item.id ? " active" : ""}`}
                onClick={() => onNavigate(item.id)}
              >
                <span className="sb-item-icon">{item.icon}</span>
                <span className="sb-item-label">{item.label}</span>
                <span className="sb-tooltip">{item.label}</span>
              </div>
            ))}
          </nav>

         <div className="sb-toggle-btn" onClick={handleToggle} title={collapsed ? "Expandir menu" : "Recolher menu"}>
  <span className="sb-toggle-arrow" style={{ fontSize: 18 }}>
    {collapsed ? "›" : "‹"}
  </span>
  <span className="sb-toggle-label">
    {collapsed ? "" : "Recolher menu"}
  </span>
</div>

          <div className="sb-divider" />

          <div className="sb-footer">
            <div ref={toggleRef} className="sb-theme-row" onClick={onToggleTheme} title="Alternar tema">
              <div className="sb-theme-switch">
                <div className="sb-theme-switch-knob">{isDark ? "🌙" : "☀️"}</div>
              </div>
              <div className="sb-theme-text-wrap">
                <span className="sb-theme-label">Mudar tema</span>
                <span className="sb-theme-sublabel">{isDark ? "Modo escuro" : "Modo claro"}</span>
              </div>
              <span className="sb-tooltip">Mudar tema</span>
            </div>

            <div className="sb-footer-item" onClick={() => alert("Suporte em breve!")}>
              <span className="sb-footer-icon">💬</span>
              <span className="sb-footer-label">Suporte</span>
              <span className="sb-tooltip">Suporte</span>
            </div>

            <div
              className={`sb-footer-item${activePage === "config" ? " active" : ""}`}
              onClick={() => onNavigate("config")}
            >
              <span className="sb-footer-icon">⚙️</span>
              <span className="sb-footer-label">Configurações</span>
              <span className="sb-tooltip">Configurações</span>
            </div>

            <div className="sb-footer-item danger" onClick={onLogout}>
              <span className="sb-footer-icon">🚪</span>
              <span className="sb-footer-label">Sair da conta</span>
              <span className="sb-tooltip">Sair da conta</span>
            </div>
          </div>
        </div>

        {showPopup && (
          <div ref={popupRef} className="sb-popup">
            <div className="sb-popup-user">
              <div className="sb-popup-avatar">{initial}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", whiteSpace: "nowrap" }}>{userName}</div>
                <div style={{ fontSize: 10, color: "var(--text-muted)" }}>Conta pessoal</div>
              </div>
            </div>
            <button
              onClick={() => { setShowPopup(false); onLogout(); }}
              style={{
                width: "100%", padding: "10px 14px",
                background: "none", border: "none",
                color: "var(--danger)", fontFamily: "inherit",
                fontSize: 13, fontWeight: 500, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 8,
                transition: "background 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--danger-glow)"}
              onMouseLeave={e => e.currentTarget.style.background = "none"}
            >
              🚪 Sair da conta
            </button>
          </div>
        )}
      </>
    );
  }