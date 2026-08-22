import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import DashboardLayout from "../components/DashboardLayout";
import TransactionModal from "../components/TransactionModal";
import { useAuth } from "../context/AuthContext";

const currencyFmt = (n, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0);

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: "",
    category: "all",
    type: "all",
    sortBy: "date",
    order: "desc",
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/transactions", { params: filters });
      setTransactions(data.transactions);
      setPagination({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get("/transactions/categories");
      setCategories(data);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success("Transaction deleted");
      fetchTransactions();
      fetchCategories();
    } catch (err) {
      toast.error("Failed to delete transaction");
    }
  };

  const handleSort = (field) => {
    setFilters((f) => ({
      ...f,
      sortBy: field,
      order: f.sortBy === field && f.order === "desc" ? "asc" : "desc",
      page: 1,
    }));
  };

  const handleExport = async (format) => {
    try {
      const response = await api.get("/transactions/export", {
        params: { format, category: filters.category, type: filters.type },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `transactions.${format === "pdf" ? "pdf" : "xlsx"}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error("Export failed");
    }
    setExportMenuOpen(false);
  };

  return (
    <DashboardLayout onAddTransaction={() => { setEditData(null); setModalOpen(true); }}>
      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => { fetchTransactions(); fetchCategories(); }}
        editData={editData}
      />

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-gray-400 text-sm mt-1">{pagination.total} total transactions</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setExportMenuOpen(!exportMenuOpen)}
            className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors"
          >
            <Download size={16} /> Export
          </button>
          {exportMenuOpen && (
            <div className="absolute right-0 mt-2 w-44 glass-card bg-bg-card rounded-xl overflow-hidden z-10 shadow-xl">
              <button onClick={() => handleExport("excel")} className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-white/5 text-left">
                <FileSpreadsheet size={16} className="text-emerald-400" /> Export as Excel
              </button>
              <button onClick={() => handleExport("pdf")} className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-white/5 text-left">
                <FileText size={16} className="text-red-400" /> Export as PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 mb-5 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={filters.type}
          onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
        >
          <option value="all" className="bg-bg-card">All Types</option>
          <option value="income" className="bg-bg-card">Income</option>
          <option value="expense" className="bg-bg-card">Expense</option>
        </select>
        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
        >
          <option value="all" className="bg-bg-card">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c} className="bg-bg-card">{c}</option>
          ))}
        </select>
        <select
          value={filters.limit}
          onChange={(e) => setFilters((f) => ({ ...f, limit: Number(e.target.value), page: 1 }))}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
        >
          <option value={10} className="bg-bg-card">10 / page</option>
          <option value={25} className="bg-bg-card">25 / page</option>
          <option value={50} className="bg-bg-card">50 / page</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-gray-400 text-xs uppercase">
                <th className="text-left px-5 py-3 font-medium">
                  <button onClick={() => handleSort("date")} className="flex items-center gap-1 hover:text-white">
                    Date <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left px-5 py-3 font-medium">Description</th>
                <th className="text-left px-5 py-3 font-medium">
                  <button onClick={() => handleSort("category")} className="flex items-center gap-1 hover:text-white">
                    Category <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-left px-5 py-3 font-medium">Method</th>
                <th className="text-right px-5 py-3 font-medium">
                  <button onClick={() => handleSort("amount")} className="flex items-center gap-1 hover:text-white ml-auto">
                    Amount <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="text-right px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">Loading...</td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">No transactions found.</td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5 text-gray-400">{new Date(t.date).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${t.type === "income" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
                          {t.type === "income" ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        </div>
                        <span className="font-medium">{t.description || "—"}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="bg-white/5 px-2.5 py-1 rounded-full text-xs">{t.category}</span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 capitalize">{t.paymentMethod?.replace("_", " ")}</td>
                    <td className={`px-5 py-3.5 text-right font-semibold ${t.type === "income" ? "text-emerald-400" : "text-gray-200"}`}>
                      {t.type === "income" ? "+" : "-"}{currencyFmt(t.amount, user?.currency)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => { setEditData(t); setModalOpen(true); }}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-blue-400"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(t._id)}
                          className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-white/5">
          <p className="text-xs text-gray-500">
            Page {pagination.page} of {pagination.pages || 1}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              className="p-2 rounded-lg bg-white/5 disabled:opacity-30 hover:bg-white/10"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              disabled={filters.page >= pagination.pages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="p-2 rounded-lg bg-white/5 disabled:opacity-30 hover:bg-white/10"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Transactions;
