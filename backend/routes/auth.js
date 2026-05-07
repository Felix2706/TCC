import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "financeos_secret_key";

/* ─── POST /api/auth/register ─── */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ error: "Preencha todos os campos." });

    if (password.length < 6)
      return res.status(400).json({ error: "Senha deve ter no mínimo 6 caracteres." });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(409).json({ error: "Este e-mail já está cadastrado." });

    const hashed = await bcrypt.hash(password, 10);
    const user   = await User.create({ name, email, password: hashed });
    const token  = jwt.sign({ id: user._id, name: user.name }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({ token, name: user.name });
  } catch (err) {
    res.status(500).json({ error: "Erro ao criar conta.", detail: err.message });
  }
});

/* ─── POST /api/auth/login ─── */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Preencha todos os campos." });

    const user  = await User.findOne({ email });
    const valid = user && await bcrypt.compare(password, user.password);

    if (!user || !valid)
      return res.status(401).json({ error: "E-mail ou senha inválidos." });

    const token = jwt.sign({ id: user._id, name: user.name }, JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, name: user.name });
  } catch (err) {
    res.status(500).json({ error: "Erro ao fazer login.", detail: err.message });
  }
});

export default router;