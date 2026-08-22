import React, { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Repeat,
  Bell,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import TransactionModal from "../components/TransactionModal";
import { useAuth } from "../context/AuthContext";

const currencyFmt = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const { data } = await api.get("/dashboard");
      setData(data);
    } catch (err) {
      toast.error("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading || !data) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onAddTransaction={() => setModalOpen(true)}>
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchData}
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} </h1>
        <p className="text-gray-400 text-sm mt-1">Here's your financial overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
        <StatCard
          title="Total Balance"
          value={currencyFmt(data.totalBalance, user?.currency)}
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          title="Total Income"
          value={currencyFmt(data.totalIncome, user?.currency)}
          icon={TrendingUp}
          accent="green"
        />
        <StatCard
          title="Total Expenses"
          value={currencyFmt(data.totalExpenses, user?.currency)}
          icon={TrendingDown}
          accent="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Weekly Spending Chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <h3 className="font-bold mb-4">Weekly Spending</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.weeklySpending}>
              <defs>
                <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="day" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: "#161f32", border: "1px solid #1f2937", borderRadius: 12 }}
                formatter={(value) => currencyFmt(value, user?.currency)}
              />
              <Area type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} fill="url(#colorAmt)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Reminders */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell size={18} className="text-cyan-400" />
            <h3 className="font-bold">Reminders</h3>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {data.reminders.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500 text-sm">
                <CheckCircle2 size={28} className="mb-2 text-emerald-500" />
                All caught up!
              </div>
            )}
            {data.reminders.map((r, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 p-3 rounded-xl text-xs ${
                  r.severity === "danger"
                    ? "bg-red-500/10 text-red-300"
                    : r.severity === "warning"
                    ? "bg-yellow-500/10 text-yellow-300"
                    : "bg-blue-500/10 text-blue-300"
                }`}
              >
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                <span>{r.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Monthly Budget Progress */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold mb-4">Monthly Budget Progress</h3>
          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {data.budgetProgress.length === 0 && (
              <p className="text-sm text-gray-500">No budgets set for this month yet.</p>
            )}
            {data.budgetProgress.map((b, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-gray-300 font-medium">{b.category}</span>
                  <span className="text-gray-500">
                    {currencyFmt(b.spent, user?.currency)} / {currencyFmt(b.limit, user?.currency)}
                  </span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      b.percentUsed >= 100
                        ? "bg-red-500"
                        : b.percentUsed >= 80
                        ? "bg-yellow-500"
                        : "bg-gradient-to-r from-blue-500 to-cyan-400"
                    }`}
                    style={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold mb-4">Recent Transactions</h3>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {data.recentTransactions.length === 0 && (
              <p className="text-sm text-gray-500">No transactions yet.</p>
            )}
            {data.recentTransactions.map((t) => (
              <div key={t._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      t.type === "income" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {t.type === "income" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t.description || t.category}</p>
                    <p className="text-xs text-gray-500">{t.category} • {new Date(t.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`text-sm font-semibold ${t.type === "income" ? "text-emerald-400" : "text-gray-300"}`}>
                  {t.type === "income" ? "+" : "-"}{currencyFmt(t.amount, user?.currency)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recurring Payments */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Repeat size={18} className="text-purple-400" />
            <h3 className="font-bold">Recurring Payments</h3>
          </div>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {data.recurringPayments.length === 0 && (
              <p className="text-sm text-gray-500">No recurring payments set up.</p>
            )}
            {data.recurringPayments.map((r) => (
              <div key={r._id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{r.title}</p>
                  <p className="text-xs text-gray-500 capitalize">
                    {r.frequency} • Due {new Date(r.nextDueDate).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-sm font-semibold text-gray-300">
                  {currencyFmt(r.amount, user?.currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
