import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../firebase.js";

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

    // Verifica se email já existe
    const existing = await db.collection("users").where("email", "==", email.toLowerCase()).get();
    if (!existing.empty)
      return res.status(409).json({ error: "Este e-mail já está cadastrado." });

    const hashed = await bcrypt.hash(password, 10);
    const userRef = await db.collection("users").add({
      name,
      email: email.toLowerCase(),
      password: hashed,
      createdAt: new Date().toISOString(),
    });

    const token = jwt.sign({ id: userRef.id, name }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, name });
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

    const snapshot = await db.collection("users").where("email", "==", email.toLowerCase()).get();
    if (snapshot.empty)
      return res.status(401).json({ error: "E-mail ou senha inválidos." });

    const userDoc = snapshot.docs[0];
    const user = userDoc.data();
    const valid = await bcrypt.compare(password, user.password);

    if (!valid)
      return res.status(401).json({ error: "E-mail ou senha inválidos." });

    const token = jwt.sign({ id: userDoc.id, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, name: user.name });
  } catch (err) {
    res.status(500).json({ error: "Erro ao fazer login.", detail: err.message });
  }
});

export default router;