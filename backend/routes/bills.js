import express from "express";
import Bill from "../models/Bill.js";

const router = express.Router();

/* GET /api/bills */
router.get("/", async (req, res) => {
  try {
    const bills = await Bill.find({ paid: false }).sort({ dueDate: 1 }).limit(10);
    res.json(bills);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar contas." });
  }
});

/* POST /api/bills */
router.post("/", async (req, res) => {
  try {
    const { name, amount, dueDate, icon, category } = req.body;
    const bill = await Bill.create({ name, amount, dueDate, icon, category });
    res.status(201).json(bill);
  } catch (err) {
    res.status(400).json({ error: "Erro ao criar conta.", detail: err.message });
  }
});

/* PATCH /api/bills/:id/pay — marca como paga */
router.patch("/:id/pay", async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, { paid: true }, { new: true });
    res.json(bill);
  } catch (err) {
    res.status(500).json({ error: "Erro ao marcar como paga." });
  }
});

/* DELETE /api/bills/:id */
router.delete("/:id", async (req, res) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    res.json({ message: "Conta removida." });
  } catch (err) {
    res.status(500).json({ error: "Erro ao remover conta." });
  }
});

export default router;