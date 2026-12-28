import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
  Wallet,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";

const API_BASE = "https://z-coins-backend.vercel.app/api";

const tableBodyVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.045 },
  },
};

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
  },
};

function PortfolioPage() {
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiquidating, setIsLiquidating] = useState(false);
  const [userBalance, setUserBalance] = useState(null);

  const userId = localStorage.getItem("id");

  const parsePrice = (value) => Number(value) || 0;

  const profitCoin = (buyingPrice, currentPrice) => {
    return parsePrice(currentPrice) - parsePrice(buyingPrice);
  };

  const formatPnL = (value) => {
    const sign = value >= 0 ? "+" : "-";
    return `${sign}$${Math.abs(value).toLocaleString()}`;
  };

  const fetchHoldings = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${API_BASE}/trade/holdings/${userId}`);
      const rawHoldings = response?.data?.holdedCoins?.holdedCoins;

      if (!Array.isArray(rawHoldings) || rawHoldings.length === 0) {
        setHoldings([]);
        return;
      }

      const tickers = await Promise.allSettled(
        rawHoldings.map((item) => {
          const symbol = (item.symbol || item.coinName || "").toUpperCase();
          return axios.get(
            `https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}USDT`,
          );
        }),
      );

      const formattedHoldings = rawHoldings.map((item, idx) => {
        const tickerRes = tickers[idx];
        const tickerData =
          tickerRes?.status === "fulfilled" ? tickerRes.value?.data : null;
        const askPrice = Number(tickerData?.askPrice);
        const safePrice =
          Number.isFinite(askPrice) && askPrice > 0 ? askPrice : 0;
        const balance = Number(item.lots) || 0;

        return {
          id: item.coinName || item.symbol || idx,
          symbol: item.symbol || item.coinName,
          name: item.coinName || item.symbol,
          buyingPrice: Number(item.buyingPrice) || 0,
          currentPrice: safePrice,
          volume24h: Number(tickerData?.quoteVolume) || 0,
          value: safePrice * (balance || 1),
          balance,
        };
      });

      setHoldings(formattedHoldings);
    } catch (_) {
      // Keep existing state on transient errors
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const deleteHolding = async (buyingPrice, currentPrice, coinSymbol) => {
    if (isLiquidating) return;

    const bp = parsePrice(buyingPrice);
    const cp = parsePrice(currentPrice);

    if (Number.isNaN(bp) || Number.isNaN(cp)) {
      toast.error("Invalid price values");
      return;
    }

    const PNL = Math.round(cp - bp);
    const newBalance = Math.round(Number(userBalance || 0) + PNL);

    setIsLiquidating(true);
    try {
      const response = await axios.delete(
        `${API_BASE}/trade/delete-holding/${userId}/${coinSymbol}`,
        { data: { newBalance } },
      );

      toast.success(response?.data?.message || "Position liquidated");
      setUserBalance(newBalance);
      setSelectedCoin(null);
      await fetchHoldings();

      await Promise.allSettled([
        axios.put(`${API_BASE}/trade/update-pnl/${userId}`, { PNL }),
        axios.put(`${API_BASE}/trade/update-assets/${userId}`),
      ]);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to liquidate asset");
    } finally {
      setIsLiquidating(false);
    }
  };

  useEffect(() => {
    fetchHoldings();
    const interval = setInterval(fetchHoldings, 5000);
    return () => clearInterval(interval);
  }, [fetchHoldings]);

  useEffect(() => {
    if (!userId) return;
    axios
      .get(`${API_BASE}/user/details/${userId}`)
      .then((response) => {
        setUserBalance(response?.data?.user_details?.userBalance ?? "");
      })
      .catch(() => {});
  }, [userId]);

  return (
    <div className="space-y-6 relative">
      <ToastContainer
        theme="colored"
        autoClose={1200}
        hideProgressBar
        position="top-center"
      />

      {/* --- Header --- */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2"
      >
        <div>
          <h1 className="text-3xl font-black text-blue-950 tracking-tight">
            Portfolio Analysis
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Tracking {holdings.length} active positions
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold uppercase tracking-widest border border-blue-100/70">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
          Live Ticker
        </span>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* --- Holdings Table --- */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-3 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-blue-950">Holding Coins</h3>
            <span className="text-[10px] font-black text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full uppercase tracking-widest">
              Click row for details
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/70 text-[10px] uppercase tracking-[0.15em] text-slate-400 font-black border-b border-slate-100/60">
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-6 py-4">Balance</th>
                  <th className="px-6 py-4">Buying Price</th>
                  <th className="px-6 py-4">Current Value</th>
                  <th className="px-6 py-4 text-right">Profit/Loss</th>
                </tr>
              </thead>

              {isLoading ? (
                <tbody className="divide-y divide-slate-50">
                  {[0, 1, 2].map((skeleton) => (
                    <tr key={skeleton}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 animate-pulse" />
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-24 rounded bg-slate-100 animate-pulse" />
                            <div className="h-2.5 w-12 rounded bg-slate-100 animate-pulse" />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 rounded bg-slate-100 animate-pulse" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 rounded bg-slate-100 animate-pulse" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="h-4 w-20 rounded bg-slate-100 animate-pulse" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="ml-auto h-4 w-16 rounded bg-slate-100 animate-pulse" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              ) : holdings.length === 0 ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-14 text-center text-sm font-medium text-slate-400"
                    >
                      No active holdings found in your portfolio.
                    </td>
                  </tr>
                </tbody>
              ) : (
                <motion.tbody
                  variants={tableBodyVariants}
                  initial="hidden"
                  animate="visible"
                  className="divide-y divide-slate-50"
                >
                  {holdings.map((coin) => {
                    const pnl = profitCoin(
                      coin?.buyingPrice,
                      coin?.currentPrice,
                    );
                    const isPositive = pnl >= 0;

                    return (
                      <motion.tr
                        key={coin.id}
                        variants={rowVariants}
                        whileHover={{ x: 2 }}
                        onClick={() => setSelectedCoin(coin)}
                        className="hover:bg-blue-50/40 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-blue-50 border border-blue-100/60 rounded-xl flex items-center justify-center font-black text-xs text-blue-900 group-hover:bg-blue-950 group-hover:text-white transition-colors">
                              {coin?.symbol}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-blue-950">
                                {coin?.name}
                              </p>
                              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                                {coin?.symbol}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-blue-950 tabular-nums">
                          {coin?.balance} {coin?.symbol}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-600 tabular-nums">
                          ${coin?.buyingPrice.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-700 tabular-nums">
                          ${coin?.value.toLocaleString()}
                        </td>
                        <td
                          className={`px-6 py-4 text-sm font-bold text-right tabular-nums ${
                            isPositive ? "text-emerald-600" : "text-red-600"
                          }`}
                        >
                          {formatPnL(pnl)}
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              )}
            </table>
          </div>
        </motion.div>
      </div>

      {/* --- Coin Details Modal --- */}
      <AnimatePresence>
        {selectedCoin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => !isLiquidating && setSelectedCoin(null)}
              className="absolute inset-0 bg-blue-950/40 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 18 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="relative w-full max-w-xl bg-white rounded-[36px] border border-slate-100 shadow-2xl p-8 lg:p-10 overflow-hidden"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                disabled={isLiquidating}
                onClick={() => setSelectedCoin(null)}
                aria-label="Close modal"
                className="absolute top-7 right-7 p-2.5 rounded-full border border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
              >
                <X size={18} />
              </motion.button>

              <div className="flex items-center gap-5 mb-8">
                <div className="h-16 w-16 bg-blue-950 rounded-2xl flex items-center justify-center text-white text-lg font-black shadow-lg shadow-blue-950/15 shrink-0">
                  {selectedCoin.symbol}
                </div>
                <div>
                  <h2 className="text-3xl font-black text-blue-950 tracking-tight">
                    {selectedCoin.name}
                  </h2>
                  <p
                    className={`text-sm font-bold mt-1 tabular-nums ${
                      profitCoin(
                        selectedCoin.buyingPrice,
                        selectedCoin.currentPrice,
                      ) >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {formatPnL(
                      profitCoin(
                        selectedCoin.buyingPrice,
                        selectedCoin.currentPrice,
                      ),
                    )}{" "}
                    Current PnL
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <CircleDollarSign size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Buying Price
                    </span>
                  </div>
                  <p className="text-sm font-black text-blue-950 tabular-nums">
                    ${selectedCoin.buyingPrice.toLocaleString()}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <BarChart3 size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Ask Price
                    </span>
                  </div>
                  <p className="text-sm font-black text-blue-950 tabular-nums">
                    ${Number(selectedCoin.currentPrice || 0).toLocaleString()}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <Wallet size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      Balance
                    </span>
                  </div>
                  <p className="text-sm font-black text-blue-950 tabular-nums">
                    {selectedCoin.balance} {selectedCoin.symbol}
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                whileHover={{ y: isLiquidating ? 0 : -1 }}
                whileTap={{ scale: isLiquidating ? 1 : 0.98 }}
                disabled={isLiquidating}
                onClick={() =>
                  deleteHolding(
                    selectedCoin?.buyingPrice,
                    selectedCoin?.currentPrice,
                    selectedCoin?.symbol,
                  )
                }
                className="w-full flex items-center justify-center gap-3 py-4.5 bg-red-500 text-white rounded-2xl font-black
                hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-xl shadow-red-100 cursor-pointer"
              >
                {isLiquidating ? (
                  <span className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <ArrowUpRight size={20} strokeWidth={3} />
                )}
                <span>
                  {isLiquidating ? "LIQUIDATING..." : "LIQUIDATE ASSETS (SELL)"}
                </span>
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default PortfolioPage;
