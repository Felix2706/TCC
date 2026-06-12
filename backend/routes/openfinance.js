import express from "express";
import PluggyClient from "pluggy-sdk";
import requireAuth from "../middleware/auth.js";
import { db } from "../firebase.js"; // ← adicionar

const router = express.Router();

router.get("/sync/:itemId", requireAuth, async (req, res) => {
  try {
    const client = getClient();
    const userId = req.user.id;
    const { results: accounts } = await client.fetchAccounts(req.params.itemId);

    const transactions = [];
    for (const account of accounts) {
      const { results } = await client.fetchTransactions(account.id, {
        from: "2025-01-01",
        to: new Date().toISOString().split("T")[0],
      });
      transactions.push(...results);
    }

    // ✅ Salva cada transação no Firestore
    const batch = db.batch();
    for (const tx of transactions) {
      const ref = db.collection("transactions").doc(tx.id);
      batch.set(ref, {
        userId,
        name: tx.description,
        amount: tx.amount,
        type: tx.type === "CREDIT" ? "credit" : "debit",
        category: tx.category?.id || "Outros",
        icon: "🏦",
        date: tx.date,
        createdAt: new Date().toISOString(),
        source: "pluggy",
      }, { merge: true }); // merge evita duplicatas
    }
    await batch.commit();

    res.json({ saved: transactions.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
export default router;