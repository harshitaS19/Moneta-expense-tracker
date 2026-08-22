import React, { useEffect, useState } from "react";
import {
  User, Mail, Phone, Save, Wallet, TrendingUp, TrendingDown,
  Receipt, Award, Calendar, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const currencyFmt = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0);

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    currency: user?.currency || "USD",
    monthlyIncomeGoal: user?.monthlyIncomeGoal || 0,
    monthlyBudgetGoal: user?.monthlyBudgetGoal || 0,
  });

  const fetchSummary = async () => {
    try {
      const { data } = await api.get("/users/profile-summary");
      setSummary(data);
    } catch (err) {
      toast.error("Failed to load profile summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put("/users/profile", form);
      updateUser(data);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your account and view your financial journey</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Edit Profile */}
        <div className="lg:col-span-1">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-brand-gradient flex items-center justify-center text-2xl font-bold mb-3">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-bold text-lg">{user?.name}</h3>
              <p className="text-gray-500 text-sm">{user?.email}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Phone</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+1 234 567 8900"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD"].map((c) => (
                    <option key={c} value={c} className="bg-bg-card">{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Income Goal</label>
                  <input
                    type="number"
                    value={form.monthlyIncomeGoal}
                    onChange={(e) => setForm({ ...form, monthlyIncomeGoal: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Budget Goal</label>
                  <input
                    type="number"
                    value={form.monthlyBudgetGoal}
                    onChange={(e) => setForm({ ...form, monthlyBudgetGoal: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 bg-brand-gradient py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>

        {/* Financial Summary + Recent Activity + Insights */}
        <div className="lg:col-span-2 space-y-6">
          {loading || !summary ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Financial Summary */}
              <div>
                <h3 className="font-bold mb-3">Financial Summary</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="glass-card rounded-2xl p-4">
                    <Wallet size={18} className="text-blue-400 mb-2" />
                    <p className="text-xs text-gray-400">Balance</p>
                    <p className="font-bold">{currencyFmt(summary.financialSummary.totalBalance, user?.currency)}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <TrendingUp size={18} className="text-emerald-400 mb-2" />
                    <p className="text-xs text-gray-400">Income</p>
                    <p className="font-bold">{currencyFmt(summary.financialSummary.totalIncome, user?.currency)}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <TrendingDown size={18} className="text-red-400 mb-2" />
                    <p className="text-xs text-gray-400">Expenses</p>
                    <p className="font-bold">{currencyFmt(summary.financialSummary.totalExpenses, user?.currency)}</p>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <Receipt size={18} className="text-purple-400 mb-2" />
                    <p className="text-xs text-gray-400">Transactions</p>
                    <p className="font-bold">{summary.financialSummary.totalTransactions}</p>
                  </div>
                </div>
              </div>

              {/* Finance Insights */}
              <div>
                <h3 className="font-bold mb-3">Finance Insights</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
                    <Award size={20} className="text-yellow-400" />
                    <div>
                      <p className="text-xs text-gray-400">Top Category</p>
                      <p className="font-semibold text-sm">{summary.insights.topCategory}</p>
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
                    <Calendar size={20} className="text-cyan-400" />
                    <div>
                      <p className="text-xs text-gray-400">Member Since</p>
                      <p className="font-semibold text-sm">{new Date(summary.insights.memberSince).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</p>
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-4 flex items-center gap-3">
                    <Receipt size={20} className="text-blue-400" />
                    <div>
                      <p className="text-xs text-gray-400">Avg Transaction</p>
                      <p className="font-semibold text-sm">{currencyFmt(summary.insights.avgTransactionAmount, user?.currency)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <h3 className="font-bold mb-3">Recent Activity</h3>
                <div className="glass-card rounded-2xl p-5 space-y-3">
                  {summary.recentActivity.length === 0 && (
                    <p className="text-sm text-gray-500">No recent activity.</p>
                  )}
                  {summary.recentActivity.map((t) => (
                    <div key={t._id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${t.type === "income" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
                          {t.type === "income" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{t.description || t.category}</p>
                          <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <span className={`text-sm font-semibold ${t.type === "income" ? "text-emerald-400" : "text-gray-300"}`}>
                        {t.type === "income" ? "+" : "-"}{currencyFmt(t.amount, user?.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
