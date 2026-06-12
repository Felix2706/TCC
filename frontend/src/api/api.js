const BASE_URL = "http://localhost:3001/api";

/* ─── Monta query string a partir de um objeto de filtros ─── */
function buildQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, v);
  });
  const str = q.toString();
  return str ? `?${str}` : "";
}

/* ─── Headers de autenticação (token JWT salvo no login) ─── */
function authHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* ─── TRANSACTIONS ─── */

// Busca transações com filtros opcionais: { type, category, month, year, limit }
export async function getTransactions(filters = {}) {
  const res = await fetch(`${BASE_URL}/transactions${buildQuery(filters)}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao buscar transações.");
  return res.json();
}

// Cria uma nova transação
export async function createTransaction(data) {
  const res = await fetch(`${BASE_URL}/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Erro ao criar transação.");
  return res.json();
}

// Remove uma transação pelo ID
export async function deleteTransaction(id) {
  const res = await fetch(`${BASE_URL}/transactions/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao remover transação.");
  return res.json();
}

/* ─── RELATÓRIOS ─── */

// Sumário por mês do ano: { 1: { credit, debit }, 2: {...}, ... }
export async function getSummary(year) {
  const res = await fetch(`${BASE_URL}/transactions/summary${buildQuery({ year })}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao buscar sumário.");
  return res.json();
}

// Totais por categoria: [{ _id, total, icon, type }]
export async function getByCategory(filters = {}) {
  const res = await fetch(`${BASE_URL}/transactions/by-category${buildQuery(filters)}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao buscar por categoria.");
  return res.json();
}

/* ─── AUTH ─── */

export async function loginUser({ email, password }) {
  const res  = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Erro ao fazer login.");
  return data; // { token, name }
}

export async function registerUser({ name, email, password }) {
  const res  = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Erro ao criar conta.");
  return data; // { token, name }
}
/* ─── BILLS ─── */

export async function getBills() {
  const res = await fetch(`${BASE_URL}/bills`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao buscar contas.");
  return res.json();
}

export async function createBill(data) {
  const res = await fetch(`${BASE_URL}/bills`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Erro ao criar conta.");
  return res.json();
}

export async function payBill(id) {
  const res = await fetch(`${BASE_URL}/bills/${id}/pay`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao marcar como paga.");
  return res.json();
}

export async function deleteBill(id) {
  const res = await fetch(`${BASE_URL}/bills/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Erro ao remover conta.");
  return res.json();
}