import React, { useState, useEffect } from "react";
import { X, TrendingDown, TrendingUp, Repeat, CalendarClock } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";

const CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Shopping",
  "Entertainment",
  "Utilities",
  "Rent",
  "Healthcare",
  "Education",
  "Travel",
  "Salary",
  "Freelance",
  "Investment",
  "Gifts",
  "Other",
];

const FREQUENCIES = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

const defaultForm = {
  type: "expense",
  amount: "",
  category: "Food & Dining",
  description: "",
  paymentMethod: "card",
  date: new Date().toISOString().split("T")[0],
  isRecurring: false,
  frequency: "monthly",
};

const computeNextDueDate = (dateStr, frequency) => {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (frequency === "weekly") d.setDate(d.getDate() + 7);
  else if (frequency === "yearly") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString().split("T")[0];
};

const TransactionModal = ({ isOpen, onClose, onSaved, editData }) => {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        type: editData.type,
        amount: editData.amount,
        category: editData.category,
        description: editData.description || "",
        paymentMethod: editData.paymentMethod || "card",
        date: new Date(editData.date).toISOString().split("T")[0],
        isRecurring: false,
        frequency: "monthly",
      });
    } else {
      setForm(defaultForm);
    }
  }, [editData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        type: form.type,
        amount: form.amount,
        category: form.category,
        description: form.description,
        paymentMethod: form.paymentMethod,
        date: form.date,
        isRecurring: !editData && form.isRecurring,
      };

      if (editData) {
        await api.put(`/transactions/${editData._id}`, payload);
        toast.success("Transaction updated");
      } else {
        await api.post("/transactions", payload);

        if (form.isRecurring) {
          try {
            await api.post("/recurring", {
              title: form.description || form.category,
              amount: Number(form.amount),
              category: form.category,
              type: form.type,
              frequency: form.frequency,
              nextDueDate: computeNextDueDate(form.date, form.frequency),
            });
            toast.success("Transaction added & recurring payment scheduled");
          } catch (recErr) {
            toast.error("Transaction saved, but recurring setup failed");
          }
        } else {
          toast.success("Transaction added");
        }
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass-card bg-bg-card rounded-2xl w-full max-w-md p-6 animate-fade-up max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">
            {editData ? "Edit Transaction" : "Add Transaction"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, type: "expense" })}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                form.type === "expense"
                  ? "bg-red-500/15 text-red-400 border border-red-500/40 shadow-inner"
                  : "bg-white/5 text-gray-400 border border-transparent hover:bg-white/10"
              }`}
            >
              <TrendingDown size={15} /> Expense
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, type: "income" })}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                form.type === "income"
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-inner"
                  : "bg-white/5 text-gray-400 border border-transparent hover:bg-white/10"
              }`}
            >
              <TrendingUp size={15} /> Income
            </button>
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="0.00"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
                required
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-bg-card">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Dinner with friends"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
            />
          </div>

          {/* Payment method + date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Payment Method</label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
              >
                <option value="cash" className="bg-bg-card">Cash</option>
                <option value="card" className="bg-bg-card">Card</option>
                <option value="bank_transfer" className="bg-bg-card">Bank Transfer</option>
                <option value="upi" className="bg-bg-card">UPI</option>
                <option value="other" className="bg-bg-card">Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-colors"
              />
            </div>
          </div>

          {/* Recurring payment section (only for new transactions) */}
          {!editData && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                    <Repeat size={15} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Make this recurring</p>
                    <p className="text-xs text-gray-500">Auto-track this as a repeating payment</p>
                  </div>
                </div>
                {/* Toggle switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.isRecurring}
                  onClick={() => setForm({ ...form, isRecurring: !form.isRecurring })}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                    form.isRecurring ? "bg-brand-gradient" : "bg-white/10"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      form.isRecurring ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {form.isRecurring && (
                <div className="mt-4 pt-4 border-t border-white/10 space-y-3 animate-fade-up">
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">Repeats</label>
                    <div className="grid grid-cols-3 gap-2">
                      {FREQUENCIES.map((f) => (
                        <button
                          key={f.value}
                          type="button"
                          onClick={() => setForm({ ...form, frequency: f.value })}
                          className={`py-2 rounded-lg text-xs font-medium transition-colors ${
                            form.frequency === f.value
                              ? "bg-brand-gradient text-white"
                              : "bg-white/5 text-gray-400 hover:bg-white/10"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 bg-white/5 rounded-lg px-3 py-2">
                    <CalendarClock size={13} className="shrink-0" />
                    Next due on {new Date(computeNextDueDate(form.date, form.frequency)).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-gradient py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 mt-2 shadow-lg shadow-blue-500/20"
          >
            {loading ? "Saving..." : editData ? "Update Transaction" : "Add Transaction"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
