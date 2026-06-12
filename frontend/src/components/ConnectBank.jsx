import { useState } from "react";

export default function ConnectBank({ onSuccess }) {
  const [loading, setLoading] = useState(false);

  async function openWidget() {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/api/openfinance/connect-token", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      const pluggyConnect = new window.PluggyConnect({
        connectToken: data.accessToken,
        onSuccess: async ({ item }) => {
          localStorage.setItem("pluggyItemId", item.id);

          // Salva as transações no Firestore
          await fetch(`http://localhost:3001/api/openfinance/sync/${item.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          onSuccess(item.id);
        },
        onClose: () => setLoading(false),
      });

      pluggyConnect.init();
    } catch (err) {
      console.error("Erro ao abrir widget:", err);
      setLoading(false);
    }
  }

  return (
    <button onClick={openWidget} disabled={loading}>
      {loading ? "Conectando..." : "Conectar banco"}
    </button>
  );
}