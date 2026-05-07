export default function Header({ onNewTransaction }) {
  const today = new Date().toLocaleDateString("pt-BR", {
    weekday: "long", day: "numeric", month: "long",
  });

  // Pega o nome salvo no login/registro
  const userName = localStorage.getItem("userName") || "Usuário";

  return (
    <div className="header">
      <div className="header-left">
        <h2>Olá, {userName} 👋</h2>
        <p style={{ textTransform: "capitalize" }}>{today}</p>
      </div>
      <div className="header-right">
        <div className="search-wrapper">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Buscar transação..." />
        </div>
        <button className="header-btn" onClick={onNewTransaction}>
          + Nova transação
        </button>
      </div>
    </div>
  );
}