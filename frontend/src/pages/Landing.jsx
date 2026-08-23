import React from "react";
import { Link } from "react-router-dom";
import {
  Zap,
  Target,
  TrendingUp,
  ArrowRight,
  Wallet,
  PieChart,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen mesh-bg text-gray-100 overflow-x-hidden">
      {/* Nav */}
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center font-bold text-sm">
            M+
          </div>
          <span className="text-lg font-bold">Moneta</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-gray-300">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          {/* <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#about" className="hover:text-white transition-colors">About</a> */}
          <Link to="/login" className="hover:text-white transition-colors">Login</Link>
        </div>
        <Link
          to={user ? "/dashboard" : "/register"}
          className="bg-brand-gradient text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/20"
        >
          {user ? "Go to Dashboard" : "Get Started Free"}
        </Link>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="animate-fade-up">
          <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
            Master Your <br /> Money. <br />
            <span className="text-gradient">Effortlessly.</span>
          </h1>
          <p className="text-gray-400 text-lg mb-8 max-w-md">
            Moneta is the simplest way to track your spending, manage your
            budget, and achieve your financial goals with ease.
          </p>
          <div className="flex items-center gap-6 flex-wrap">
            <Link
              to={user ? "/dashboard" : "/register"}
              className="flex items-center gap-2 bg-brand-gradient text-white font-semibold px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/30"
            >
              Sign up for Free <ArrowRight size={18} />
            </Link>
            <a href="#features" className="text-gray-300 text-sm hover:text-white transition-colors underline underline-offset-4">
              Learn More
            </a>
          </div>
        </div>

        {/* Dashboard preview card */}
        <div className="relative animate-fade-up">
          <div className="glass-card rounded-2xl p-4 shadow-2xl shadow-blue-500/10 border-white/10">
            <div className="flex items-center gap-1.5 mb-4 px-1">
              <span className="w-3 h-3 rounded-full bg-red-400/70" />
              <span className="w-3 h-3 rounded-full bg-yellow-400/70" />
              <span className="w-3 h-3 rounded-full bg-green-400/70" />
              <span className="text-xs text-gray-500 ml-2">Moneta Dashboard</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 bg-white/5 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">Monthly Expenses</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">$3,430</p>
                  <span className="text-xs text-emerald-400 flex items-center"><TrendingUp size={12} className="mr-0.5" />+2.4%</span>
                </div>
                <div className="mt-4 h-16 flex items-end gap-1.5">
                  {[40, 60, 35, 80, 55, 70, 45].map((h, i) => (
                    <div key={i} className="flex-1 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-sm opacity-80" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4 flex flex-col items-center justify-center">
                <PieChart size={28} className="text-cyan-400 mb-2" />
                <p className="text-xs text-gray-400">Spending</p>
              </div>
              <div className="col-span-2 bg-white/5 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-2">Recent Transactions</p>
                <div className="space-y-2">
                  {[
                    { name: "Amazon Prime", cat: "Shopping", amt: "-$12.99" },
                    { name: "Starbucks", cat: "Food", amt: "-$6.20" },
                    { name: "Deposit", cat: "Transfer", amt: "+$180.00" },
                  ].map((t, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-gray-300">{t.name}</span>
                      <span className={t.amt.startsWith("+") ? "text-emerald-400" : "text-gray-400"}>{t.amt}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4 flex flex-col justify-center">
                <p className="text-xs text-gray-400 mb-1">Balance</p>
                <p className="text-lg font-bold">$4,215.80</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 pb-24 space-y-4">
        {[
          {
            icon: Zap,
            title: "Instant Spending Tracking",
            desc: "Sync accounts, log quickly to your proactive plan.",
          },
          {
            icon: Target,
            title: "Smart Budgeting",
            desc: "Set limits, stay on track, and monitor your progress.",
          },
          {
            icon: TrendingUp,
            title: "Powerful Insights",
            desc: "Visualize habits, save more, and create opportunities.",
          },
        ].map((f, i) => (
          <div
            key={i}
            className="glass-card rounded-2xl p-6 flex items-center gap-5 hover:border-blue-500/30 transition-colors"
          >
            <div className="w-12 h-12 rounded-xl bg-brand-gradient flex items-center justify-center shrink-0">
              <f.icon size={22} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Bottom CTA band */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="glass-card rounded-3xl p-10 text-center relative overflow-hidden">
          <Bell className="mx-auto mb-4 text-cyan-400" size={32} />
          <h2 className="text-3xl font-bold mb-3">Ready to take control of your finances?</h2>
          <p className="text-gray-400 mb-6 max-w-xl mx-auto">
            Join thousands of users who trust Moneta to manage budgets, track expenses, and hit their savings goals.
          </p>
          <Link
            to={user ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-2 bg-brand-gradient text-white font-semibold px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-lg shadow-blue-500/30"
          >
            <Wallet size={18} /> Start Tracking Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <div className="w-6 h-6 rounded-md bg-brand-gradient flex items-center justify-center font-bold text-[10px]">M+</div>
            Moneta &copy; {new Date().getFullYear()} Moneta Financial. All rights reserved.
          </div>
          {/* <div className="flex items-center gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Security</a>
            <a href="#" className="hover:text-white transition-colors">Contact Us</a>
          </div> */}
        </div>
      </footer>
    </div>
  );
};

export default Landing;
