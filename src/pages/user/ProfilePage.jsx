import {
  User,
  Mail,
  Phone,
  Hash,
  Wallet,
  TrendingUp,
  Copy,
  Check,
  Clock,
  TrendingDown,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import axios from "axios";

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
  },
};

function ProfilePage() {
  const [userData, setUserData] = useState({});
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const userName = (fname, lname) => {
    const first = (fname || "")?.slice(0, 1);
    const last = (lname || "")?.slice(0, 1);
    return `${first}${last}`.toUpperCase();
  };

  const userId = localStorage.getItem("id");

  const userDetails = () => {
    setIsUserLoading(true);
    axios
      .get(`https://z-coins-backend.vercel.app/api/user/details/${userId}`)
      .then((response) => {
        setUserData(response?.data?.user_details || {});
      })
      .catch(() => {})
      .finally(() => {
        setTimeout(() => {
          setIsUserLoading(false);
        }, 2000);
      });
  };

  const handleCopyUID = async () => {
    if (!userData?.uid) return;
    try {
      await navigator.clipboard.writeText(String(userData.uid));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (_) {}
  };

  useEffect(() => {
    if (userId) userDetails();
    else setIsUserLoading(false);
  }, [userId]);

  const numericPnl = Number(userData?.pnl || 0);
  const isPositivePnl = numericPnl > 0;
  const isNegativePnl = numericPnl < 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6">
      {/* --- Main Profile Header Card --- */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="relative bg-blue-950 rounded-[36px] p-8 sm:p-10 overflow-hidden shadow-xl shadow-blue-950/15 text-white border border-blue-900/50"
      >
        {/* Subtle Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Ambient Glow Background */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.18, 0.28, 0.18] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none"
        />

        <div className="relative flex flex-col md:flex-row items-center gap-8 md:gap-10">
          {/* Large Avatar Circle */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className="h-28 w-28 sm:h-32 sm:w-32 bg-linear-to-br from-blue-400 to-blue-700 rounded-[32%] flex items-center justify-center text-3xl sm:text-4xl font-black shadow-2xl border-4 border-white/15 shrink-0"
          >
            {isUserLoading ? (
              <span className="h-8 w-8 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              userName(userData?.firstName, userData?.lastName) || "U"
            )}
          </motion.div>

          <div className="flex-1 text-center md:text-left space-y-4 min-w-0">
            <div>
              {isUserLoading ? (
                <div className="space-y-2.5 flex flex-col items-center md:items-start">
                  <div className="h-9 w-56 rounded-xl bg-white/15 animate-pulse" />
                  <div className="h-4 w-44 rounded-lg bg-white/10 animate-pulse" />
                </div>
              ) : (
                <>
                  <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-1 truncate">
                    {userData?.firstName || ""} {userData?.lastName || ""}
                  </h1>
                  <div className="flex items-center justify-center md:justify-start gap-2 text-blue-200/90 font-semibold text-sm">
                    <Mail size={14} className="text-blue-300 shrink-0" />
                    <span className="truncate">
                      {userData?.email || "No email"}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleCopyUID}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-2xl text-xs font-bold transition-colors border border-white/10 cursor-pointer"
              >
                <Hash size={14} className="text-blue-300" />
                <span>UID:</span>
                {isUserLoading ? (
                  <span className="h-3.5 w-24 rounded bg-white/20 animate-pulse inline-block" />
                ) : (
                  <span className="font-mono">{userData?.uid || "—"}</span>
                )}
                {copied ? (
                  <Check size={13} className="text-emerald-300" />
                ) : (
                  <Copy size={12} className="text-blue-200" />
                )}
              </motion.button>

              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-2xl text-xs font-bold border border-white/10 text-blue-100">
                <Clock size={14} className="text-blue-300" />
                <span>Member since</span>
                {isUserLoading ? (
                  <span className="h-3.5 w-20 rounded bg-white/20 animate-pulse inline-block" />
                ) : (
                  <span>
                    {userData?.user_created_at
                      ? new Date(userData.user_created_at).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )
                      : "N/A"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* --- Financial & Personal Data Grid --- */}
      <motion.div
        variants={gridVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* Financial Overview Section */}
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 360, damping: 26 }}
          className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-shadow space-y-6"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-50">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center">
              <Wallet size={18} />
            </div>
            <h2 className="text-lg font-black text-blue-950 uppercase tracking-tight">
              Portfolio
            </h2>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-1.5">
                Total Balance
              </p>
              <h3 className="text-3xl font-black text-blue-950 tabular-nums">
                {isUserLoading ? (
                  <span className="h-8 w-36 rounded-xl bg-slate-100 animate-pulse inline-block" />
                ) : (
                  <>${Number(userData?.userBalance || 0).toLocaleString()}</>
                )}
              </h3>
            </div>

            <div
              className={`p-4 rounded-2xl border transition-colors ${
                isPositivePnl
                  ? "bg-emerald-50 border-emerald-100"
                  : isNegativePnl
                    ? "bg-red-50 border-red-100"
                    : "bg-slate-50 border-slate-100"
              }`}
            >
              <p
                className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                  isPositivePnl
                    ? "text-emerald-600"
                    : isNegativePnl
                      ? "text-red-600"
                      : "text-slate-500"
                }`}
              >
                Total PNL (Profit/Loss)
              </p>
              <div
                className={`flex items-center gap-2 text-xl font-black tabular-nums ${
                  isPositivePnl
                    ? "text-emerald-700"
                    : isNegativePnl
                      ? "text-red-700"
                      : "text-blue-950"
                }`}
              >
                {isPositivePnl ? (
                  <TrendingUp size={20} />
                ) : isNegativePnl ? (
                  <TrendingDown size={20} />
                ) : null}

                {isUserLoading ? (
                  <span className="h-5 w-28 rounded-lg bg-slate-200/70 animate-pulse inline-block" />
                ) : (
                  <span>
                    {isPositivePnl ? "+" : ""}
                    {numericPnl.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Account Details Section */}
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 360, damping: 26 }}
          className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-md transition-shadow space-y-6"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-50">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center">
              <User size={18} />
            </div>
            <h2 className="text-lg font-black text-blue-950 uppercase tracking-tight">
              Personal
            </h2>
          </div>

          <div className="grid gap-5">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl shrink-0">
                <User size={18} className="text-slate-500" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Full Name
                </p>
                <p className="text-blue-950 font-bold truncate mt-0.5">
                  {isUserLoading ? (
                    <span className="h-4 w-36 rounded bg-slate-100 animate-pulse inline-block" />
                  ) : (
                    <>
                      {userData?.firstName || "—"} {userData?.lastName || ""}
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl shrink-0">
                <Phone size={18} className="text-slate-500" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Phone Number
                </p>
                <p className="text-blue-950 font-bold truncate mt-0.5">
                  {isUserLoading ? (
                    <span className="h-4 w-36 rounded bg-slate-100 animate-pulse inline-block" />
                  ) : (
                    userData?.phone || "—"
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl shrink-0">
                <Mail size={18} className="text-slate-500" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Primary Email
                </p>
                <p className="text-blue-950 font-bold truncate mt-0.5">
                  {isUserLoading ? (
                    <span className="h-4 w-44 rounded bg-slate-100 animate-pulse inline-block" />
                  ) : (
                    userData?.email || "—"
                  )}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default ProfilePage;
