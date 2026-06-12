import express from "express";
import { db } from "../firebase.js";
import requireAuth from "../middleware/auth.js";

const router = express.Router();

/* ─── GET /api/transactions ─── */
router.get("/", requireAuth, async (req, res) => {
  try {
    const { type, category, month, year, limit } = req.query;
    const userId = req.user.id;

    let query = db.collection("transactions").where("userId", "==", userId);

    if (type) query = query.where("type", "==", type);
    if (category) query = query.where("category", "==", category);

    const snapshot = await query.orderBy("date", "desc").limit(parseInt(limit) || 200).get();

    let transactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Filtro por mês/ano no lado do servidor (Firestore não suporta range + where combinados facilmente)
    if (month || year) {
      const y = parseInt(year) || new Date().getFullYear();
      const m = parseInt(month) || null;
      transactions = transactions.filter(tx => {
        const d = new Date(tx.date);
        if (m) return d.getFullYear() === y && d.getMonth() + 1 === m;
        return d.getFullYear() === y;
      });
    }

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar transações.", detail: err.message });
  }
});

/* ─── GET /api/transactions/summary ─── */
router.get("/summary", requireAuth, async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const userId = req.user.id;

    const snapshot = await db.collection("transactions").where("userId", "==", userId).get();
    const summary = {};
    for (let i = 1; i <= 12; i++) summary[i] = { credit: 0, debit: 0 };

    snapshot.docs.forEach(doc => {
      const tx = doc.data();
      const d = new Date(tx.date);
      if (d.getFullYear() === year) {
        const m = d.getMonth() + 1;
        summary[m][tx.type] = (summary[m][tx.type] || 0) + Math.abs(tx.amount);
      }
    });

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Erro ao gerar sumário.", detail: err.message });
  }
});

/* ─── GET /api/transactions/by-category ─── */
router.get("/by-category", requireAuth, async (req, res) => {
  try {
    const { month, year, type } = req.query;
    const y = parseInt(year) || new Date().getFullYear();
    const m = parseInt(month) || new Date().getMonth() + 1;
    const userId = req.user.id;

    const snapshot = await db.collection("transactions").where("userId", "==", userId).get();
    const map = {};

    snapshot.docs.forEach(doc => {
      const tx = doc.data();
      const d = new Date(tx.date);
      if (d.getFullYear() === y && d.getMonth() + 1 === m) {
        if (type && tx.type !== type) return;
        if (!map[tx.category]) map[tx.category] = { total: 0, icon: tx.icon, type: tx.type };
        map[tx.category].total += Math.abs(tx.amount);
      }
    });

    const result = Object.entries(map)
      .map(([_id, v]) => ({ _id, ...v }))
      .sort((a, b) => b.total - a.total);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar por categoria.", detail: err.message });
  }
});

/* ─── POST /api/transactions ─── */
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, amount, type, category, icon, date } = req.body;
    const userId = req.user.id;

    const tx = {
      userId,
      name,
      amount: type === "debit" ? -Math.abs(amount) : Math.abs(amount),
      type,
      category,
      icon: icon || "💰",
      date: date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection("transactions").add(tx);
    res.status(201).json({ id: ref.id, ...tx });
  } catch (err) {
    res.status(400).json({ error: "Erro ao criar transação.", detail: err.message });
  }
});

/* ─── DELETE /api/transactions/:id ─── */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    await db.collection("transactions").doc(req.params.id).delete();
    res.json({ message: "Transação removida." });
  } catch (err) {
    res.status(500).json({ error: "Erro ao remover transação.", detail: err.message });
  }
});

export default router;