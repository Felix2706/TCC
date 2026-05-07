import { useState, useEffect, useRef, useCallback } from "react";
import PageLogin    from "./pages/Pagelogin";
import PageRegister from "./pages/PageRegister";
import Sidebar from "./components/Sidebar";
import Modal   from "./components/Modal";
import { PageDashboard, PageRelatorios, PageConfig } from "./pages/Pages";
import PageCartoes from "./pages/PageCartoes";
import "./style.css";

function PageGestao() {
  return (
    <div className="page">
      <div className="header">
        <div className="header-left">
          <h2>Gestão 📁</h2>
          <p>Gerencie suas categorias e dados</p>
        </div>
      </div>
      <div className="page-placeholder">
        <div className="ph-icon">📁</div>
        <h3>Gestão</h3>
        <p>Em construção — em breve aqui você gerencia categorias, metas e muito mais.</p>
      </div>
    </div>
  );
}

const PAGES = {
  dashboard:  PageDashboard,
  relatorios: PageRelatorios,
  cartoes:    PageCartoes,
  gestao:     PageGestao,
  config:     PageConfig,
};

function ThemeWipe({ color, origin, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handler = () => onDone();
    el.addEventListener("animationend", handler);
    return () => el.removeEventListener("animationend", handler);
  }, [onDone]);
  return <div ref={ref} className="theme-wipe" style={{ "--wipe-color": color, "--ox": origin.x, "--oy": origin.y }} />;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem("token"));
  const [screen, setScreen]         = useState("login");
  const [theme, setTheme]           = useState("dark");
  const [activePage, setActivePage] = useState("dashboard");
  const [pageKey, setPageKey]       = useState(0);
  const [wipe, setWipe]             = useState(null);
  const [showModal, setShowModal]   = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const toggleRef = useRef(null);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    // Chumbo quente escuro → areia clara
    const wipeColor = nextTheme === "dark" ? "#131313" : "#CFC8BC";
    let ox = "50%", oy = "50%";
    if (toggleRef.current) {
      const rect = toggleRef.current.getBoundingClientRect();
      ox = `${rect.left + rect.width / 2}px`;
      oy = `${rect.top  + rect.height / 2}px`;
    }
    setWipe({ color: wipeColor, origin: { x: ox, y: oy } });
    setTimeout(() => { document.documentElement.setAttribute("data-theme", nextTheme); setTheme(nextTheme); }, 260);
  }, [theme]);

  const clearWipe = useCallback(() => setWipe(null), []);

  const navigate = (page) => {
    if (page === activePage) return;
    setActivePage(page);
    setPageKey(k => k + 1);
  };

  const handleLogin    = () => setIsLoggedIn(true);
  const handleRegister = () => setIsLoggedIn(true);
  const handleLogout   = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    setIsLoggedIn(false);
    setScreen("login");
  };

  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); }, []);

  if (!isLoggedIn) {
    if (screen === "register")
      return <PageRegister onRegister={handleRegister} onGoLogin={() => setScreen("login")} />;
    return <PageLogin onLogin={handleLogin} onGoRegister={() => setScreen("register")} />;
  }

  const PageComponent = PAGES[activePage];
  const sidebarWidth = sidebarCollapsed ? 72 : 220;

  return (
    <div className="app">
      {wipe && <ThemeWipe color={wipe.color} origin={wipe.origin} onDone={clearWipe} />}
      {showModal && <Modal onClose={() => setShowModal(false)} onSuccess={() => setRefreshKey(k => k + 1)} />}

      <Sidebar
        theme={theme}
        onToggleTheme={toggleTheme}
        toggleRef={toggleRef}
        activePage={activePage}
        onNavigate={navigate}
        onLogout={handleLogout}
        onCollapsedChange={setSidebarCollapsed}
      />

      <div
        className="main"
        style={{
          marginLeft: sidebarWidth,
          transition: "margin-left 0.38s cubic-bezier(0.4,0,0.2,1)",
        }}
        key={`${pageKey}-${refreshKey}`}
      >
        <PageComponent onNewTransaction={() => setShowModal(true)} />
      </div>
    </div>
  );
}