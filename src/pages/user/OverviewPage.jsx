import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ApexCharts from "apexcharts";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  TrendingUp,
  CircleDollarSign,
  TrendingDown,
} from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";

const statsContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

function OverviewPage() {
  const [totalBalance, setTotalBalance] = useState("");
  const [totalPnl, setTotalPnl] = useState("");
  const [totalCoins, setTotalCoins] = useState("");
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [balanceHistory, setBalanceHistory] = useState([]);

  const userId = localStorage.getItem("id");

  const userDetails = () => {
    setIsUserLoading(true);
    axios
      .get(`https://z-coins-backend.vercel.app/api/user/details/${userId}`)
      .then((response) => {
        setTotalBalance(response?.data.user_details.userBalance || "");
        setTotalCoins(response?.data.user_details.tradedCoins || "");
        setTotalPnl(response?.data.user_details.pnl || "");
      })
      .catch(() => {})
      .finally(() => {
        setTimeout(() => {
          setIsUserLoading(false);
        }, 2000);
      });
  };

  useEffect(() => {
    if (userId) userDetails();
    else setIsUserLoading(false);
  }, [userId]);

  // --- Chart Logic ---
  const chartRef = useRef(null);
  const balanceHistoryKey = userId
    ? `balanceHistory:${userId}`
    : "balanceHistory";

  useEffect(() => {
    if (!userId) return;
    const savedHistory = localStorage.getItem(balanceHistoryKey);
    if (!savedHistory) return;

    try {
      const parsed = JSON.parse(savedHistory);
      if (!Array.isArray(parsed)) return;

      const normalized = parsed
        .map((item) => {
          if (typeof item === "number" || typeof item === "string") {
            const value = Number(item);
            return Number.isFinite(value) ? { day: "Older", value } : null;
          }
          const numValue = Number(item?.value);
          if (item?.day && Number.isFinite(numValue)) {
            return { day: item.day, value: numValue };
          }
          return null;
        })
        .filter(Boolean);

      setBalanceHistory(normalized);
    } catch (_) {}
  }, [userId, balanceHistoryKey]);

  useEffect(() => {
    const numericBalance = Number(totalBalance);
    if (!Number.isFinite(numericBalance)) return;
    const today = new Date().toLocaleDateString("en-US", { weekday: "short" });

    setBalanceHistory((prev) => {
      if (!prev.length) {
        const first = [{ day: today, value: numericBalance }];
        localStorage.setItem(balanceHistoryKey, JSON.stringify(first));
        return first;
      }

      const updated = [...prev];
      const lastEntry = updated[updated.length - 1];
      if (lastEntry.day === today) {
        if (lastEntry.value === numericBalance) return prev;
        updated[updated.length - 1] = { day: today, value: numericBalance };
      } else {
        if (lastEntry.value === numericBalance) return prev;
        updated.push({ day: today, value: numericBalance });
      }

      localStorage.setItem(balanceHistoryKey, JSON.stringify(updated));
      return updated;
    });
  }, [totalBalance, balanceHistoryKey]);

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = new ApexCharts(chartRef.current, {
      chart: {
        type: "area",
        height: "100%",
        fontFamily: "inherit",
        toolbar: { show: false },
        sparkline: { enabled: false },
        animations: {
          enabled: true,
          easing: "easeinout",
          speed: 650,
        },
      },
      series: [
        {
          name: "Portfolio Value",
          data: balanceHistory.map((item) => item.value),
        },
      ],
      dataLabels: { enabled: false },
      stroke: { curve: "smooth", width: 3 },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.45,
          opacityTo: 0.05,
          stops: [20, 100],
        },
      },
      tooltip: {
        y: {
          formatter: (val) => `$${Number(val || 0).toLocaleString()}`,
        },
      },
      xaxis: {
        categories: balanceHistory.map((item) => item.day),
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: { style: { colors: "#94a3b8", fontSize: "11px" } },
      },
      yaxis: { show: false },
      grid: { borderColor: "#f1f5f9", strokeDashArray: 4 },
      colors: ["#1e3a8a"],
    });
    chart.render();

    return () => {
      chart.destroy();
    };
  }, [balanceHistory]);

  const numericPnl = Number(totalPnl);

  const stats = [
    {
      label: "Total Balance",
      value: `$${Number(totalBalance || 0).toLocaleString()}`,
      icon: Wallet,
      color: "text-blue-600",
      bg: "bg-blue-50",
      ring: "ring-blue-100/70",
    },
    {
      label: "PNL",
      value: `${numericPnl > 0 ? "+" : ""}${numericPnl.toLocaleString()}`,
      icon: numericPnl > 0 ? TrendingUp : TrendingDown,
      color: numericPnl > 0 ? "text-emerald-600" : "text-red-600",
      bg: numericPnl > 0 ? "bg-emerald-50" : "bg-red-50",
      ring: numericPnl > 0 ? "ring-emerald-100/70" : "ring-red-100/70",
    },
    {
      label: "Total Assets",
      value: `${Number(totalCoins || 0).toLocaleString()} Coins`,
      icon: CircleDollarSign,
      color: "text-amber-600",
      bg: "bg-amber-50",
      ring: "ring-amber-100/70",
    },
  ];

  return (
    <div className="space-y-6">
      {/* --- Top Stats Grid --- */}
      <motion.div
        variants={statsContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            variants={cardVariants}
            whileHover={{ y: -3 }}
            transition={{ type: "spring", stiffness: 360, damping: 26 }}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200/80 flex items-center gap-4"
          >
            <div
              className={`h-12 w-12 shrink-0 ${stat.bg} ${stat.color} ring-4 ${stat.ring} rounded-xl flex items-center justify-center`}
            >
              <stat.icon size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {stat.label}
              </p>
              {isUserLoading ? (
                <div className="mt-1.5 h-6 w-28 rounded-md bg-slate-100 animate-pulse" />
              ) : (
                <motion.h3
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className={`text-xl font-black truncate ${
                    stat.label === "PNL"
                      ? numericPnl > 0
                        ? "text-emerald-600"
                        : numericPnl < 0
                          ? "text-red-600"
                          : "text-blue-950"
                      : "text-blue-950"
                  }`}
                >
                  {stat.value}
                </motion.h3>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* --- Main Chart --- */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-50">
            <div>
              <h3 className="text-lg font-bold text-blue-950 tracking-tight">
                Portfolio Performance
              </h3>
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                Dynamic growth for the current week
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                LIVE
              </span>
            </div>
          </div>
          <div className="relative w-full h-72 sm:h-80">
            {isUserLoading && balanceHistory.length === 0 ? (
              <div className="w-full h-full rounded-xl bg-slate-50 animate-pulse" />
            ) : (
              <div className="w-full h-full" ref={chartRef} />
            )}
          </div>
        </motion.div>

        {/* --- Quick Trade / Assets --- */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-fit"
        >
          <div className="mb-4 pb-3 border-b border-slate-50">
            <h3 className="text-lg font-bold text-blue-950 tracking-tight">
              Quick Trade
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Execute spot orders instantly
            </p>
          </div>
          <div className="mb-2">
            <Link to={"/u/market"} className="block">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center gap-2 p-4 bg-emerald-500 text-white rounded-xl font-bold
              hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-100 cursor-pointer"
              >
                <ArrowDownLeft size={18} />
                <span>Buy Assets</span>
              </motion.button>
            </Link>
            <Link to={"/u/market"} className="block">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center mt-3 gap-2 p-4 bg-blue-950 text-white rounded-xl font-bold
              hover:bg-blue-900 transition-colors shadow-lg shadow-blue-100 cursor-pointer"
              >
                <ArrowUpRight size={18} />
                <span>Sell Assets</span>
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default OverviewPage;
