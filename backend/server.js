import "dotenv/config";
import express from "express";
import cors from "cors";
import transactionRoutes from "./routes/transactions.js";
import authRoutes from "./routes/auth.js";
import billRoutes from "./routes/bills.js";
import openfinanceRoutes from "./routes/openfinance.js";

const app = express();
const PORT = process.env.PORT || 3001;

/* ─── MIDDLEWARES ─── */
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

/* ─── ROTAS ─── */
app.use("/api/transactions", transactionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/openfinance", openfinanceRoutes);

/* ─── ROTA DE TESTE ─── */
app.get("/", (req, res) => {
  res.json({ message: "Backend LuxosPay rodando!" });
});

/* ─── START ─── */
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`🔥 Firebase Firestore conectado!`);
});