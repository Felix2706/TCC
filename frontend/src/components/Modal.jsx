import { useState, useEffect, useRef } from "react";
import { createTransaction } from "../api/api.js";

const CATEGORIES = [
  { label: "Salário",      icon: "💼", type: "credit" },
  { label: "Freelance",    icon: "🎨", type: "credit" },
  { label: "Investimento", icon: "📈", type: "credit" },
  { label: "Moradia",      icon: "🏠", type: "debit"  },
  { label: "Alimentação",  icon: "🛒", type: "debit"  },
  { label: "Transporte",   icon: "🚗", type: "debit"  },
  { label: "Assinatura",   icon: "📱", type: "debit"  },
  { label: "Saúde",        icon: "🏥", type: "debit"  },
  { label: "Lazer",        icon: "🎮", type: "debit"  },
  { label: "Outros",       icon: "📦", type: "debit"  },
];

const EMPTY = {
  name: "",
  amount: "",
  type: "debit",
  category: "",
  icon: "📦",
  date: new Date().toISOString().split("T")[0],
};

export default function Modal({ onClose, onSuccess }) {
  const [form, setForm]     = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const overlayRef          = useRef(null);

  // Fecha ao apertar ESC
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Fecha ao clicar fora do modal
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  const handleCategoryClick = (cat) => {
    setForm((f) => ({
      ...f,
      category: cat.label,
      icon: cat.icon,
      type: cat.type,
    }));
  };

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    setError("");

    // Validações
    if (!form.name.trim())    return setError("Informe uma descrição.");
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      return setError("Informe um valor válido.");
    if (!form.category)       return setError("Selecione uma categoria.");

    setLoading(true);
    try {
      await createTransaction({
        name:     form.name.trim(),
        amount:   Number(form.amount),
        type:     form.type,
        category: form.category,
        icon:     form.icon,
        date:     form.date,
      });
      onSuccess(); // avisa o dashboard pra recarregar
      onClose();
    } catch (err) {
      setError("Erro ao salvar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Categorias filtradas pelo tipo selecionado
  const filteredCats = CATEGORIES.filter((c) => c.type === form.type);

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="modal">

        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Nova transação</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Tipo: entrada / saída */}
        <div className="modal-type-tabs">
          <button
            className={`modal-type-btn${form.type === "credit" ? " modal-type-btn--active-credit" : ""}`}
            onClick={() => setForm((f) => ({ ...f, type: "credit", category: "", icon: "💰" }))}
          >
            ↑ Entrada
          </button>
          <button
            className={`modal-type-btn${form.type === "debit" ? " modal-type-btn--active-debit" : ""}`}
            onClick={() => setForm((f) => ({ ...f, type: "debit", category: "", icon: "📦" }))}
          >
            ↓ Saída
          </button>
        </div>

        {/* Categorias */}
        <div className="modal-section-label">Categoria</div>
        <div className="modal-categories">
          {filteredCats.map((cat) => (
            <button
              key={cat.label}
              className={`modal-cat-btn${form.category === cat.label ? " modal-cat-btn--active" : ""}`}
              onClick={() => handleCategoryClick(cat)}
            >
              <span className="modal-cat-icon">{cat.icon}</span>
              <span className="modal-cat-label">{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Descrição */}
        <div className="modal-section-label">Descrição</div>
        <input
          className="modal-input"
          name="name"
          placeholder="Ex: Salário maio, Aluguel..."
          value={form.name}
          onChange={handleChange}
          autoComplete="off"
        />

        {/* Valor + Data */}
        <div className="modal-row">
          <div style={{ flex: 1 }}>
            <div className="modal-section-label">Valor (R$)</div>
            <input
              className="modal-input"
              name="amount"
              type="number"
              placeholder="0,00"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div className="modal-section-label">Data</div>
            <input
              className="modal-input"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Erro */}
        {error && <div className="modal-error">{error}</div>}

        {/* Botões */}
        <div className="modal-actions">
          <button className="modal-btn-cancel" onClick={onClose}>
            Cancelar
          </button>
          <button
            className={`modal-btn-save${form.type === "credit" ? " modal-btn-save--credit" : " modal-btn-save--debit"}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Salvando..." : "Salvar transação"}
          </button>
        </div>

      </div>
    </div>
  );
}