import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "financeos_secret_key";

export default function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Token não enviado." });

  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido." });
  }
}