import "dotenv/config";
console.log("🔍 MONGO_URI:", process.env.MONGO_URI); // linha de debug
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import transactionRoutes from "./routes/transactions.js";
import authRoutes from "./routes/auth.js";  
import billRoutes from "./routes/Bills.js";

const app = express();
const PORT = process.env.PORT || 3001;

/* ─── MIDDLEWARES ─── */
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

/* ─── ROTAS ─── */
app.use("/api/transactions", transactionRoutes);
app.use("/api/auth", authRoutes);  
app.use("/api/bills", billRoutes);  

/* ─── ROTA DE TESTE ─── */
app.get("/", (req, res) => {
  res.json({ message: "Backend TCC rodando!" });
});

/* ─── CONEXÃO MONGODB ─── */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB conectado!");
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Erro ao conectar no MongoDB:", err.message);
  });