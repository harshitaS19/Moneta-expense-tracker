import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { TrendingUp, DollarSign, Lightbulb, Award, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const COLORS = ["#3b82f6", "#22d3ee", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#84cc16"];

const currencyFmt = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0);

const Analytics = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get("/analytics", { params: { months: 6 } });
        setData(data);
      } catch (err) {
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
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

  // Build heatmap grid (last 90 days, 7 columns)
  const heatmapMap = {};
  data.spendingHeatmap.forEach((h) => (heatmapMap[h.date] = h.amount));
  const maxHeat = Math.max(...data.spendingHeatmap.map((h) => h.amount), 1);
  const heatCells = [];
  for (let i = 89; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    heatCells.push({ date: key, amount: heatmapMap[key] || 0 });
  }

  const heatColor = (amt) => {
    if (amt === 0) return "bg-white/5";
    const intensity = amt / maxHeat;
    if (intensity > 0.75) return "bg-blue-500";
    if (intensity > 0.5) return "bg-blue-500/70";
    if (intensity > 0.25) return "bg-blue-500/40";
    return "bg-blue-500/20";
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Deep insights into your financial habits</p>
      </div>

      {/* Insight cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        <div className="glass-card rounded-2xl p-5">
          <Award size={20} className="text-yellow-400 mb-2" />
          <p className="text-xs text-gray-400">Highest Spending Category</p>
          <p className="text-lg font-bold mt-1">{data.insights.highestSpendingCategory || "N/A"}</p>
          <p className="text-xs text-gray-500 mt-1">{currencyFmt(data.insights.highestSpendingAmount, user?.currency)}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <Calendar size={20} className="text-cyan-400 mb-2" />
          <p className="text-xs text-gray-400">Average Daily Expense</p>
          <p className="text-lg font-bold mt-1">{currencyFmt(data.insights.averageDailyExpense, user?.currency)}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <TrendingUp size={20} className="text-emerald-400 mb-2" />
          <p className="text-xs text-gray-400">Savings Rate (this month)</p>
          <p className="text-lg font-bold mt-1">{data.insights.savingsRate}%</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <DollarSign size={20} className="text-purple-400 mb-2" />
          <p className="text-xs text-gray-400">Expenses This Month</p>
          <p className="text-lg font-bold mt-1">{currencyFmt(data.insights.totalExpenseThisMonth, user?.currency)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Category Distribution */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold mb-4">Category-wise Expense Distribution</h3>
          {data.categoryDistribution.length === 0 ? (
            <p className="text-sm text-gray-500 py-16 text-center">No expense data for this month.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={data.categoryDistribution}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                >
                  {data.categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#161f32", border: "1px solid #1f2937", borderRadius: 12 }}
                  formatter={(value) => currencyFmt(value, user?.currency)}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Income vs Expense Trend */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold mb-4">Income vs Expense Trends</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.incomeVsExpenseTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: "#161f32", border: "1px solid #1f2937", borderRadius: 12 }}
                formatter={(value) => currencyFmt(value, user?.currency)}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} name="Income" />
              <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} name="Expense" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6 items-start">
        {/* Monthly Expense Analysis */}
        <div className="glass-card rounded-2xl p-6 h-[360px] flex flex-col">
          <h3 className="font-bold mb-4 shrink-0">Monthly Expense Analysis</h3>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyExpenseAnalysis}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "#161f32", border: "1px solid #1f2937", borderRadius: 12 }}
                  formatter={(value) => currencyFmt(value, user?.currency)}
                />
                <Bar dataKey="expense" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Spending Heatmap */}
        <div className="glass-card rounded-2xl p-6 h-[360px] flex flex-col overflow-hidden">
          <h3 className="font-bold mb-4 shrink-0">Spending Heatmap (Last 90 Days)</h3>
          <div className="flex-1 min-h-0 flex items-center justify-center overflow-x-auto">
            <div
              className="grid"
              style={{
                gridTemplateRows: "repeat(7, 16px)",
                gridAutoFlow: "column",
                gridAutoColumns: "16px",
                gap: "4px",
              }}
            >
              {heatCells.map((cell, i) => (
                <div
                  key={i}
                  title={`${cell.date}: ${currencyFmt(cell.amount, user?.currency)}`}
                  className={`w-4 h-4 rounded-sm ${heatColor(cell.amount)}`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-gray-500 shrink-0">
            <span>Less</span>
            <div className="w-3 h-3 rounded-sm bg-white/5" />
            <div className="w-3 h-3 rounded-sm bg-blue-500/20" />
            <div className="w-3 h-3 rounded-sm bg-blue-500/40" />
            <div className="w-3 h-3 rounded-sm bg-blue-500/70" />
            <div className="w-3 h-3 rounded-sm bg-blue-500" />
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Smart Financial Tips */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={18} className="text-yellow-400" />
          <h3 className="font-bold">Smart Financial Tips</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.smartTips.map((tip, i) => (
            <div key={i} className="bg-white/5 rounded-xl p-4 text-sm text-gray-300 border border-white/5">
              {tip}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
