import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  Activity,
  BarChart3,
  SearchX,
  X,
  Zap,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import StateCardItem from "../../components/StateCardItem";

const tableBodyVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
  },
};

function MarketPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [isTrading, setIsTrading] = useState(false);
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [baseCoinData, setBaseCoinData] = useState([]);
  const [usdInput, setUsdInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [tradeSuccess, setTradeSuccess] = useState(false);

  const itemsPerPage = 6;

  useEffect(() => {
    axios
      .get("https://api.coingecko.com/api/v3/coins/markets", {
        params: { vs_currency: "usd", per_page: 50, page: 1 },
      })
      .then((res) => setBaseCoinData(res.data))
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!baseCoinData.length) return;

    const updatePrices = () => {
      const requests = baseCoinData.map((c) =>
        axios
          .get(
            `https://api.binance.com/api/v3/ticker/24hr?symbol=${c.symbol.toUpperCase()}USDT`,
          )
          .then(({ data }) => {
            const pct = parseFloat(data.priceChangePercent);
            return {
              ...c,
              symbol: c.symbol.toUpperCase(),
              price: `$${parseFloat(data.lastPrice).toLocaleString()}`,
              rawChange: pct,
              change: `${pct.toFixed(2)}%`,
              vol: `$${Math.round(data.quoteVolume).toLocaleString()}`,
              sentiment: pct >= 0 ? "Bullish" : "Bearish",
            };
          })
          .catch(() => null),
      );

      Promise.all(requests).then((res) => {
        setCoins(res.filter(Boolean));
        setLoading(false);
      });
    };

    updatePrices();
    const interval = setInterval(updatePrices, 10000);
    return () => clearInterval(interval);
  }, [baseCoinData]);

  const executeTrade = () => {
    if (isProcessing || !usdInput) return;
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setTradeSuccess(true);
      setTimeout(() => {
        setTradeSuccess(false);
        setSelectedCoin(null);
        setIsTrading(false);
        setUsdInput("");
      }, 2200);
    }, 1600);
  };

  const filtered = coins.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.symbol.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const currentItems = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="space-y-2">
            <div className="h-8 w-52 rounded-xl bg-slate-200/70 animate-pulse" />
            <div className="h-4 w-32 rounded-lg bg-slate-100 animate-pulse" />
          </div>
          <div className="h-12 w-full md:w-80 rounded-2xl bg-white border border-slate-100 animate-pulse" />
        </div>
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          {[0, 1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-14 w-full rounded-2xl bg-slate-50 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* --- Header & Search --- */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
      >
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-black text-blue-950 tracking-tight">
              Market Explorer
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold uppercase tracking-widest border border-blue-100/70">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
              Live
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium mt-0.5">
            Live Asset Index
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            type="text"
            value={searchTerm}
            placeholder="Search coins..."
            className="w-full pl-11 pr-10 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:border-blue-900/40 focus:ring-2 focus:ring-blue-900/10 font-medium text-sm text-blue-950 transition-all"
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
          {searchTerm && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchTerm("");
                setCurrentPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-blue-950 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </motion.div>

      {/* --- Market Table --- */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
      >
        {filtered.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/70 text-[10px] uppercase tracking-[0.2em] text-slate-400 font-black border-b border-slate-100/60">
                    {[
                      "Coin",
                      "Price",
                      "24h Change",
                      "24h Volume",
                      "Action",
                    ].map((h, i) => (
                      <th
                        key={h}
                        className={`px-8 py-5 ${
                          i === 3 ? "hidden md:table-cell" : ""
                        } ${i === 4 ? "text-right" : ""}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <motion.tbody
                  key={`${currentPage}-${searchTerm}`}
                  variants={tableBodyVariants}
                  initial="hidden"
                  animate="visible"
                  className="divide-y divide-slate-50"
                >
                  {currentItems.map((coin) => {
                    const isNegative = coin.rawChange < 0;
                    return (
                      <motion.tr
                        key={coin.id}
                        variants={rowVariants}
                        className="hover:bg-blue-50/35 transition-colors group"
                      >
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 bg-blue-950 text-white rounded-xl flex items-center justify-center font-bold text-xs shadow-xs group-hover:scale-105 transition-transform">
                              {coin.symbol.substring(0, 3)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-blue-950">
                                {coin.name}
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                {coin.symbol}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-sm font-black text-blue-950 tabular-nums">
                          {coin.price}
                        </td>
                        <td className="px-8 py-5">
                          <span
                            className={`text-xs font-bold inline-flex items-center gap-1 tabular-nums ${
                              isNegative ? "text-red-600" : "text-emerald-600"
                            }`}
                          >
                            {isNegative ? (
                              <TrendingDown size={14} />
                            ) : (
                              <TrendingUp size={14} />
                            )}
                            {coin.change}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-sm font-bold text-slate-500 hidden md:table-cell tabular-nums">
                          {coin.vol}
                        </td>
                        <td className="px-8 py-5 text-right">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setSelectedCoin(coin);
                              setIsTrading(false);
                            }}
                            className="px-4 py-2 bg-blue-50 text-blue-900 rounded-xl text-xs font-bold hover:bg-blue-950 hover:text-white transition-colors cursor-pointer"
                          >
                            Analyze
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </table>
            </div>

            <div className="p-6 border-t border-slate-50 flex items-center justify-between">
              <p className="text-xs font-bold text-slate-400 tabular-nums">
                Showing {currentItems.length} assets out of {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                {[ChevronLeft, ChevronRight].map((Icon, i) => {
                  const disabled =
                    i === 0 ? currentPage === 1 : currentPage === totalPages;
                  return (
                    <motion.button
                      key={i}
                      type="button"
                      whileTap={{ scale: disabled ? 1 : 0.92 }}
                      disabled={disabled}
                      onClick={() =>
                        setCurrentPage((p) => (i === 0 ? p - 1 : p + 1))
                      }
                      className="p-2 rounded-xl border border-slate-100 text-slate-600 hover:bg-slate-50 hover:text-blue-950 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Icon size={20} />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <SearchX size={48} className="text-slate-300 mb-4" />
            <h2 className="text-xl font-black text-blue-950">
              No results found
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Try searching another coin name or ticker.
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* --- Modal --- */}
      <AnimatePresence>
        {selectedCoin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => !isProcessing && setSelectedCoin(null)}
              className="absolute inset-0 bg-blue-950/40 backdrop-blur-md"
            />

            <motion.div
              initial={{ scale: 0.93, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.93, opacity: 0, y: 16 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="relative w-full max-w-md bg-white rounded-[36px] border border-slate-100 shadow-2xl p-8 overflow-hidden"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                disabled={isProcessing}
                onClick={() => setSelectedCoin(null)}
                aria-label="Close modal"
                className="absolute top-6 right-6 p-2 rounded-full bg-slate-50 text-slate-400 hover:text-blue-950 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X size={20} />
              </motion.button>

              {tradeSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-10"
                >
                  <CheckCircle2
                    size={60}
                    className="mx-auto text-emerald-500 mb-4"
                  />
                  <h2 className="text-2xl font-black text-blue-950">
                    Success!
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Transaction confirmed.
                  </p>
                </motion.div>
              ) : !isTrading ? (
                <div className="text-left">
                  <div className="flex items-center justify-between gap-3 mb-6 pr-8">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="h-14 w-14 bg-blue-950 text-white rounded-2xl flex items-center justify-center text-lg font-black shrink-0 shadow-md shadow-blue-950/15">
                        {selectedCoin.symbol[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-2xl font-black text-blue-950 truncate">
                            {selectedCoin.name}
                          </h2>
                          {selectedCoin.market_cap_rank && (
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold shrink-0">
                              #{selectedCoin.market_cap_rank}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-slate-400">
                          {selectedCoin.symbol} / USDT
                        </p>
                      </div>
                    </div>
                    <p className="text-xl font-black text-blue-950 tabular-nums shrink-0">
                      {selectedCoin.price}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <StateCardItem
                      label="24h Volume"
                      val={selectedCoin.vol}
                      icon={<BarChart3 size={14} />}
                    />
                    <StateCardItem
                      label="Sentiment"
                      val={selectedCoin.sentiment}
                      icon={<Activity size={14} />}
                    />
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      navigate(`/coin/${selectedCoin.id?.toLowerCase()}`)
                    }
                    className="w-full flex items-center justify-center gap-2 py-4 bg-blue-950 hover:bg-blue-900 text-white rounded-2xl font-bold mb-3 transition-colors cursor-pointer"
                  >
                    <Eye size={18} /> View Asset
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsTrading(true)}
                    className="w-full py-4 bg-emerald-50 hover:bg-emerald-100/70 text-emerald-600 rounded-2xl font-bold transition-colors cursor-pointer"
                  >
                    Quick Trade
                  </motion.button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center gap-4 mb-8">
                    <div className="h-12 w-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-100">
                      <Zap size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-blue-950">
                        Quick Trade
                      </h2>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                        Symbol: {selectedCoin.symbol}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-100 focus-within:border-blue-900/30 rounded-2xl mb-6 transition-colors">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                      Amount (USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={usdInput}
                      onChange={(e) => setUsdInput(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-transparent text-2xl font-black text-blue-950 outline-none tabular-nums"
                    />
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ y: isProcessing || !usdInput ? 0 : -1 }}
                    whileTap={{ scale: isProcessing || !usdInput ? 1 : 0.98 }}
                    disabled={isProcessing || !usdInput}
                    onClick={executeTrade}
                    className="w-full py-4.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white rounded-2xl font-black transition-colors shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isProcessing && (
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    )}
                    <span>
                      {isProcessing ? "Connecting..." : "Confirm Trade"}
                    </span>
                  </motion.button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => setIsTrading(false)}
                    className="w-full mt-4 text-xs font-bold text-slate-400 hover:text-blue-950 transition-colors cursor-pointer"
                  >
                    Back to Details
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default MarketPage;
