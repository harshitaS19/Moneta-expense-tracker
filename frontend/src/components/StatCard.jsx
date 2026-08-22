import React from "react";

const StatCard = ({ title, value, icon: Icon, trend, trendUp, accent = "blue" }) => {
  const accentMap = {
    blue: "from-blue-500 to-cyan-400",
    green: "from-emerald-500 to-green-400",
    red: "from-red-500 to-rose-400",
    purple: "from-purple-500 to-fuchsia-400",
  };

  return (
    <div className="glass-card rounded-2xl p-5 animate-fade-up">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {trend && (
            <span
              className={`text-xs font-medium mt-2 inline-block ${
                trendUp ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {trend}
            </span>
          )}
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-br ${accentMap[accent]} flex items-center justify-center shadow-lg`}
          >
            <Icon size={20} className="text-white" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
