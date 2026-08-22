import React, { useEffect, useState } from "react";
import { Plus, Trash2, Edit2, X, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  "Food & Dining", "Groceries", "Transport", "Shopping", "Entertainment",
  "Utilities", "Rent", "Healthcare", "Education", "Travel", "Other",
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const currencyFmt = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0);

const Budgets = () => {
  const { user } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({ category: "Food & Dining", limit: "" });
  const [saving, setSaving] = useState(false);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/budgets", { params: { month, year } });
      setBudgets(data);
    } catch (err) {
      toast.error("Failed to load budgets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
    // eslint-disable-next-line
  }, [month, year]);

  const openCreate = () => {
    setEditData(null);
    setForm({ category: "Food & Dining", limit: "" });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditData(b);
    setForm({ category: b.category, limit: b.limit });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.limit || Number(form.limit) <= 0) {
      toast.error("Please enter a valid budget limit");
      return;
    }
    setSaving(true);
    try {
      if (editData) {
        await api.put(`/budgets/${editData._id}`, { limit: Number(form.limit) });
        toast.success("Budget updated");
      } else {
        await api.post("/budgets", { category: form.category, limit: Number(form.limit), month, year });
        toast.success("Budget created");
      }
      setModalOpen(false);
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this budget?")) return;
    try {
      await api.delete(`/budgets/${id}`);
      toast.success("Budget deleted");
      fetchBudgets();
    } catch (err) {
      toast.error("Failed to delete budget");
    }
  };

  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Budgets</h1>
          <p className="text-gray-400 text-sm mt-1">Set and track monthly category budgets</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1} className="bg-bg-card">{m}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
          >
            {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
              <option key={y} value={y} className="bg-bg-card">{y}</option>
            ))}
          </select>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-brand-gradient px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus size={16} /> New Budget
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-1">Total Budget</p>
          <p className="text-xl font-bold">{currencyFmt(totalLimit, user?.currency)}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-1">Total Spent</p>
          <p className="text-xl font-bold">{currencyFmt(totalSpent, user?.currency)}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-gray-400 mb-1">Remaining</p>
          <p className={`text-xl font-bold ${totalLimit - totalSpent < 0 ? "text-red-400" : "text-emerald-400"}`}>
            {currencyFmt(totalLimit - totalSpent, user?.currency)}
          </p>
        </div>
      </div>

      {/* Budget cards */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : budgets.length === 0 ? (
        <div className="glass-card rounded-2xl p-16 text-center">
          <Wallet size={40} className="mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 mb-4">No budgets set for {MONTHS[month - 1]} {year}.</p>
          <button onClick={openCreate} className="bg-brand-gradient px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
            Create your first budget
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((b) => (
            <div key={b._id} className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">{b.category}</h4>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(b)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-blue-400">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(b._id)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">Spent: {currencyFmt(b.spent, user?.currency)}</span>
                <span className="text-gray-400">Limit: {currencyFmt(b.limit, user?.currency)}</span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full rounded-full ${
                    b.percentUsed >= 100 ? "bg-red-500" : b.percentUsed >= 80 ? "bg-yellow-500" : "bg-gradient-to-r from-blue-500 to-cyan-400"
                  }`}
                  style={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{b.percentUsed}% used</span>
                <span className={`text-sm font-semibold ${b.remaining < 0 ? "text-red-400" : "text-emerald-400"}`}>
                  {b.remaining < 0 ? "Over by " : ""}{currencyFmt(Math.abs(b.remaining), user?.currency)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card bg-bg-card rounded-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">{editData ? "Edit Budget" : "New Budget"}</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Category</label>
                <select
                  disabled={!!editData}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 disabled:opacity-50"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-bg-card">{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Monthly Limit</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.limit}
                  onChange={(e) => setForm({ ...form, limit: e.target.value })}
                  placeholder="0.00"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-brand-gradient py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {saving ? "Saving..." : editData ? "Update Budget" : "Create Budget"}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Budgets;
