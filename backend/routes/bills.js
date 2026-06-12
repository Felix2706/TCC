import express from "express";
import { db } from "../firebase.js";
import requireAuth from "../middleware/auth.js";

const router = express.Router();

/* ─── GET /api/bills ─── */
router.get("/", requireAuth, async (req, res) => {
  try {
    const snapshot = await db.collection("bills")
      .where("userId", "==", req.user.id)
      .orderBy("dueDate", "asc")
      .get();

    const bills = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(bills);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar contas.", detail: err.message });
  }
});

/* ─── POST /api/bills ─── */
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, amount, dueDate, icon, category, paid } = req.body;
    const bill = {
      userId: req.user.id,
      name,
      amount,
      dueDate,
      icon: icon || "📄",
      category: category || "Outros",
      paid: paid || false,
      createdAt: new Date().toISOString(),
    };
    const ref = await db.collection("bills").add(bill);
    res.status(201).json({ id: ref.id, ...bill });
  } catch (err) {
    res.status(400).json({ error: "Erro ao criar conta.", detail: err.message });
  }
});

/* ─── PATCH /api/bills/:id ─── */
router.patch("/:id", requireAuth, async (req, res) => {
  try {
    await db.collection("bills").doc(req.params.id).update(req.body);
    res.json({ message: "Conta atualizada." });
  } catch (err) {
    res.status(500).json({ error: "Erro ao atualizar conta.", detail: err.message });
  }
});

/* ─── DELETE /api/bills/:id ─── */
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    await db.collection("bills").doc(req.params.id).delete();
    res.json({ message: "Conta removida." });
  } catch (err) {
    res.status(500).json({ error: "Erro ao remover conta.", detail: err.message });
  }
});
// Adiciona no Bills.js antes do export
router.patch("/:id/pay", requireAuth, async (req, res) => {
  try {
    await db.collection("bills").doc(req.params.id).update({ paid: true });
    res.json({ message: "Conta marcada como paga." });
  } catch (err) {
    res.status(500).json({ error: "Erro ao pagar conta.", detail: err.message });
  }
});

export default router;