import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  X,
  Info,
  ExternalLink,
  RefreshCcw,
  ChevronLeft,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";

const API_BASE = "https://z-coins-backend.vercel.app/api";

function CoinPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = localStorage.getItem("id");

  const pathParts = location.pathname.split("/");
  const coinGeckoId = pathParts[2] || "bitcoin";

  const [tradeType, setTradeType] = useState(null);
  const [lots, setLots] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userBalance, setUserBalance] = useState(10000);

  const [coin, setCoin] = useState({
    id: coinGeckoId,
    name: "",
    symbol: "",
    price: "0.00",
    change: "0.00%",
    high24h: "$0",
    low24h: "$0",
    rawPrice: 0,
  });

  const numericLots = parseFloat(lots) || 0;
  const totalAmount = numericLots * coin.rawPrice;
  const isPositiveChange = parseFloat(coin.change) >= 0;

  const tradingViewUrl = `https://s.tradingview.com/widgetembed/?hideideas=1&theme=Light&symbol=BINANCE:${coin.symbol}USDT`;

  // --- Fetch Metadata from CoinGecko ---
  useEffect(() => {
    axios
      .get(`https://api.coingecko.com/api/v3/coins/${coinGeckoId}`)
      .then((res) => {
        setCoin((prev) => ({
          ...prev,
          name: res.data.name,
          symbol: res.data.symbol.toUpperCase(),
        }));
      })
      .catch((err) => console.error("CoinGecko Metadata Error:", err));
  }, [coinGeckoId]);

  // --- Fetch Live Price from Binance ---
  useEffect(() => {
    if (!coin.symbol) return;

    const fetchBinanceData = () => {
      const binanceSymbol = `${coin.symbol}USDT`;
      axios
        .get(
          `https://api.binance.com/api/v3/ticker/24hr?symbol=${binanceSymbol}`,
        )
        .then((res) => {
          const data = res.data;
          const rawPrice = parseFloat(data.lastPrice);
          setCoin((prev) => ({
            ...prev,
            rawPrice,
            price: rawPrice.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            }),
            change: `${parseFloat(data.priceChangePercent).toFixed(2)}%`,
            high24h: parseFloat(data.highPrice).toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            }),
            low24h: parseFloat(data.lowPrice).toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            }),
          }));
          setLoading(false);
        })
        .catch((err) => {
          console.error("Binance Price Error:", err);
          setLoading(false);
        });
    };

    fetchBinanceData();
    const interval = setInterval(fetchBinanceData, 5000);
    return () => clearInterval(interval);
  }, [coin.symbol]);

  // --- Fetch User Balance ---
  useEffect(() => {
    if (!userId) return;
    axios
      .get(`${API_BASE}/user/details/${userId}`)
      .then((response) => {
        const balance = response?.data?.user_details?.userBalance;
        if (balance !== undefined && balance !== null) {
          setUserBalance(Number(balance));
        }
      })
      .catch(() => {});
  }, [userId]);

  // --- Lots Submit ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!lots || String(lots).trim() === "" || numericLots <= 0) {
      toast.error("Valid lots are required");
      return;
    }

    if (!userId) {
      toast.error("User id is required");
      return;
    }

    if (tradeType === "buy" && userBalance < totalAmount) {
      toast.error("Not enough money");
      return;
    }

    const userNewBalance =
      tradeType === "buy"
        ? userBalance - totalAmount
        : userBalance + totalAmount;

    const newLot = {
      coinName: coin.name,
      symbol: coin.symbol,
      buyingPrice: coin.rawPrice,
      lots: numericLots,
      newBalance: Number(userNewBalance).toFixed(2),
    };

    setSubmitting(true);
    try {
      await axios.post(`${API_BASE}/trade/insert-holdings/${userId}`, {
        coin: JSON.stringify(newLot),
      });
      toast.success(
        tradeType === "buy" ? "Lots purchased" : "Sell order submitted",
      );
      setUserBalance(userNewBalance);
      setTradeType(null);
      setLots("");
    } catch (error) {
      toast.error(error?.response?.data?.error || "Internal Server Error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-slate-50 font-sans">
      <ToastContainer
        theme="colored"
        autoClose={1200}
        hideProgressBar
        position="top-center"
      />

      {/* Back Button */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={() => navigate("/u/")}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-950 transition-colors font-bold text-sm group cursor-pointer"
      >
        <div className="bg-white p-2 rounded-xl shadow-xs border border-slate-100 group-hover:border-slate-200 group-hover:shadow-sm transition-all">
          <ChevronLeft size={18} />
        </div>
        Back to Dashboard
      </motion.button>

      {/* Header Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm"
      >
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-blue-950 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-blue-950/15 uppercase shrink-0 text-sm">
            {coin.symbol || "..."}
          </div>
          <div>
            {coin.name ? (
              <h1 className="text-2xl font-black text-blue-950 tracking-tight">
                {coin.name}
              </h1>
            ) : (
              <div className="h-7 w-36 rounded-lg bg-slate-100 animate-pulse" />
            )}
            <p
              className={`${
                isPositiveChange ? "text-emerald-600" : "text-red-600"
              } text-xs font-bold flex items-center gap-1 mt-0.5 tabular-nums`}
            >
              {isPositiveChange ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              {coin.change}
              <span className="inline-flex items-center gap-1 text-slate-400 font-medium ml-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                {loading ? "Syncing..." : "Binance Live"}
              </span>
            </p>
          </div>
        </div>
        <div className="sm:text-right">
          {loading && coin.rawPrice === 0 ? (
            <div className="h-8 w-32 rounded-lg bg-slate-100 animate-pulse sm:ml-auto" />
          ) : (
            <p className="text-3xl font-black text-blue-950 tracking-tighter tabular-nums">
              {coin.price}
            </p>
          )}
          <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
            Market Index
          </span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.08,
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="rounded-3xl overflow-hidden shadow-xl shadow-slate-200/60 h-130 sm:h-150 relative bg-white border border-slate-100"
          >
            {coin.symbol ? (
              <iframe
                title="TradingView"
                src={tradingViewUrl}
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                className="w-full h-full"
              />
            ) : (
              <div className="w-full h-full bg-slate-50 animate-pulse" />
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.14,
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="bg-white rounded-3xl p-7 border border-slate-100 shadow-sm"
          >
            <h3 className="text-xs font-black text-blue-950 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Info size={16} className="text-blue-900" /> Asset Overview
            </h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">
              Metadata provided by{" "}
              <strong className="text-blue-950">CoinGecko</strong>. Pricing and
              market stats streamed directly from{" "}
              <strong className="text-blue-950">Binance</strong>.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-slate-50">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Market Metrics
              </h3>
              {loading && (
                <RefreshCcw size={13} className="animate-spin text-blue-900" />
              )}
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400">
                  24h High
                </span>
                <span className="text-sm font-black text-blue-950 tabular-nums">
                  {coin.high24h}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400">
                  24h Low
                </span>
                <span className="text-sm font-black text-blue-950 tabular-nums">
                  {coin.low24h}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-50">
                <span className="text-xs font-bold text-slate-400">
                  Available
                </span>
                <span className="text-sm font-black text-blue-950 tabular-nums">
                  ${Number(userBalance || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTradeType("buy")}
              className="w-full py-4.5 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-100 hover:bg-emerald-600 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              Buy {coin.symbol} <ExternalLink size={14} />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTradeType("sell")}
              className="w-full py-4.5 bg-white text-red-600 border border-red-100 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-50 transition-colors cursor-pointer"
            >
              Sell {coin.symbol}
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* --- Trade Modal --- */}
      <AnimatePresence>
        {tradeType && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => !submitting && setTradeType(null)}
              className="absolute inset-0 bg-blue-950/60 backdrop-blur-md"
            />
            <motion.form
              onSubmit={handleSubmit}
              initial={{ scale: 0.93, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.93, opacity: 0, y: 16 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="relative w-full max-w-sm bg-white rounded-[36px] border border-slate-100 p-8 sm:p-10 shadow-2xl"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                disabled={submitting}
                onClick={() => setTradeType(null)}
                aria-label="Close order modal"
                className="absolute top-6 right-6 p-2 rounded-full bg-slate-50 text-slate-400 hover:text-blue-950 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X size={20} />
              </motion.button>

              <h2 className="text-2xl font-black text-blue-950 uppercase text-center mb-1">
                {tradeType} {coin.symbol}
              </h2>
              <p className="text-center text-xs font-medium text-slate-400 mb-6 tabular-nums">
                Balance: ${Number(userBalance || 0).toLocaleString()}
              </p>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 focus-within:border-blue-900/40 transition-colors mb-5">
                <label
                  htmlFor="lots-input"
                  className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1"
                >
                  Lots
                </label>
                <input
                  id="lots-input"
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0.0"
                  value={lots}
                  onChange={(e) => setLots(e.target.value)}
                  className="w-full bg-transparent text-2xl font-black text-blue-950 outline-none tabular-nums"
                />
              </div>

              {tradeType === "buy" && (
                <p className="text-right text-sm font-bold text-slate-500 mb-5 tabular-nums">
                  Total:{" "}
                  <span className="text-blue-950 font-black">
                    {totalAmount.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
                  </span>
                </p>
              )}

              <motion.button
                type="submit"
                whileHover={{ y: submitting ? 0 : -1 }}
                whileTap={{ scale: submitting ? 1 : 0.98 }}
                disabled={submitting}
                className={`w-full py-4 rounded-2xl font-black text-white uppercase tracking-wider shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
                  tradeType === "buy"
                    ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100"
                    : "bg-red-500 hover:bg-red-600 shadow-red-100"
                }`}
              >
                {submitting && (
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                )}
                <span>{submitting ? "Processing..." : "Confirm Order"}</span>
              </motion.button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CoinPage;
