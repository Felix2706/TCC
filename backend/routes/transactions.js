import express from "express";
import mongoose from "mongoose";

const router = express.Router();

const transactionSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    amount:   { type: Number, required: true },
    type:     { type: String, enum: ["credit", "debit"], required: true },
    category: { type: String, required: true },
    icon:     { type: String, default: "💰" },
    date:     { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);

/* ─── GET /api/transactions ─── */
// Query params opcionais: ?type=debit&category=Moradia&month=5&year=2025&limit=50
router.get("/", async (req, res) => {
  try {
    const { type, category, month, year, limit } = req.query;
    const filter = {};

    if (type)     filter.type = type;
    if (category) filter.category = category;

    if (month || year) {
      const y = parseInt(year)  || new Date().getFullYear();
      const m = parseInt(month) || null;

      if (m) {
        // início e fim do mês
        filter.date = {
          $gte: new Date(y, m - 1, 1),
          $lt:  new Date(y, m, 1),
        };
      } else {
        // só ano
        filter.date = {
          $gte: new Date(y, 0, 1),
          $lt:  new Date(y + 1, 0, 1),
        };
      }
    }

    const maxLimit = Math.min(parseInt(limit) || 200, 500);
    const transactions = await Transaction.find(filter).sort({ date: -1 }).limit(maxLimit);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar transações." });
  }
});

/* ─── GET /api/transactions/summary ─── */
// Retorna totais agrupados por mês para o gráfico de relatórios
// Query: ?year=2025
router.get("/summary", async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const result = await Transaction.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(year, 0, 1),
            $lt:  new Date(year + 1, 0, 1),
          },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$date" },
            type:  "$type",
          },
          total: { $sum: { $abs: "$amount" } },
        },
      },
      { $sort: { "_id.month": 1 } },
    ]);

    // Formata em objeto { 1: { credit: 0, debit: 0 }, 2: {...}, ... }
    const summary = {};
    for (let i = 1; i <= 12; i++) {
      summary[i] = { credit: 0, debit: 0 };
    }
    result.forEach(({ _id, total }) => {
      summary[_id.month][_id.type] = total;
    });

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Erro ao gerar sumário." });
  }
});

/* ─── GET /api/transactions/by-category ─── */
// Totais agrupados por categoria (para o donut do relatório)
// Query: ?month=5&year=2025&type=debit
router.get("/by-category", async (req, res) => {
  try {
    const { month, year, type } = req.query;
    const y = parseInt(year)  || new Date().getFullYear();
    const m = parseInt(month) || new Date().getMonth() + 1;

    const match = {
      date: {
        $gte: new Date(y, m - 1, 1),
        $lt:  new Date(y, m, 1),
      },
    };
    if (type) match.type = type;

    const result = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id:   "$category",
          total: { $sum: { $abs: "$amount" } },
          icon:  { $first: "$icon" },
          type:  { $first: "$type" },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar por categoria." });
  }
});

/* ─── POST /api/transactions ─── */
router.post("/", async (req, res) => {
  try {
    const { name, amount, type, category, icon, date } = req.body;
    const transaction = new Transaction({
      name,
      amount: type === "debit" ? -Math.abs(amount) : Math.abs(amount),
      type,
      category,
      icon,
      date: date || Date.now(),
    });
    const saved = await transaction.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: "Erro ao criar transação.", detail: err.message });
  }
});

/* ─── DELETE /api/transactions/:id ─── */
router.delete("/:id", async (req, res) => {
  try {
    await Transaction.findByIdAndDelete(req.params.id);
    res.json({ message: "Transação removida." });
  } catch (err) {
    res.status(500).json({ error: "Erro ao remover transação." });
  }
});

export default router;