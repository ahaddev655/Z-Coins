import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ToastContainer } from "react-toastify";
import { ShieldCheck, Zap, BarChart3, Lock } from "lucide-react";
import AuthFormItem from "../components/AuthFormItem";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: "Enterprise-Grade Security",
    desc: "256-bit encryption and protected session credentials.",
  },
  {
    icon: Zap,
    title: "Real-Time Execution",
    desc: "Live Binance pricing synced directly to your portfolio.",
  },
  {
    icon: BarChart3,
    title: "Clean Portfolio Analytics",
    desc: "Track holdings, live PnL, and performance at a glance.",
  },
];

const QUICK_STATS = [
  { value: "24/7", label: "Live Sync" },
  { value: "50+", label: "Tracked Coins" },
  { value: "256-Bit", label: "Encrypted" },
];

function AuthenticationPage() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-[#fafafa] px-4 py-10 overflow-hidden">
      <ToastContainer
        hideProgressBar
        autoClose={2500}
        position="top-center"
        theme="colored"
      />

      {/* Subtle Background Grid & Glow */}
      <div className="pointer-events-none fixed inset-0">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: "radial-gradient(#0f172a 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-100/60 rounded-full blur-[120px]" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-slate-200/60 rounded-full blur-[120px]" />
      </div>

      {/* Main Split Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white rounded-4xl border border-slate-100 shadow-2xl shadow-slate-200/70 overflow-hidden"
      >
        {/* --- Left Column: Brand & Welcome Panel --- */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 bg-blue-950 text-white overflow-hidden">
          {/* Decorative Grid & Ambient Glow */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.18, 0.28, 0.18] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -bottom-24 -right-24 w-72 h-72 bg-blue-500 rounded-full blur-[90px] pointer-events-none"
          />

          {/* Top Brand Mark + Status Pill */}
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                <div className="h-4 w-4 bg-white rounded-[3px] rotate-45" />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tighter leading-none">
                  Z-Coins
                </h2>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-blue-200/70 mt-1">
                  Crypto Platform
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-widest text-blue-100">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-300 animate-pulse" />
              Live
            </span>
          </div>

          {/* Center Dynamic Welcome Copy */}
          <div className="relative my-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={isLogin ? "signup-copy" : "login-copy"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-blue-300 mb-3">
                  {isLogin ? "Get Started" : "Welcome Back"}
                </p>
                <h1 className="text-3xl font-black tracking-tight leading-tight">
                  {isLogin
                    ? "Build and track your crypto portfolio in one place."
                    : "Pick up right where you left off."}
                </h1>
                <p className="mt-4 text-sm text-blue-100/75 leading-relaxed">
                  {isLogin
                    ? "Create your account to access live market data, instant paper trades, and real-time PnL insights."
                    : "Sign in to monitor your active positions, review performance charts, and execute spot trades."}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Highlights */}
            <div className="mt-8 space-y-4">
              {HIGHLIGHTS.map((item, i) => (
                <div key={i} className="flex items-start gap-3.5">
                  <div className="h-9 w-9 shrink-0 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-blue-200">
                    <item.icon size={17} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-blue-200/70 mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Compact Stats Bar */}
            <div className="mt-8 grid grid-cols-3 gap-2 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              {QUICK_STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-sm font-black text-white leading-tight">
                    {stat.value}
                  </p>
                  <p className="text-[10px] font-medium text-blue-200/65 mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="relative flex items-center justify-between text-[11px] text-blue-200/50 font-medium pt-4 border-t border-white/10">
            <span>© {new Date().getFullYear()} Z-Coins</span>
            <span className="tracking-wide">Privacy • Terms</span>
          </div>
        </div>

        {/* --- Right Column: Auth Form --- */}
        <div className="lg:col-span-7 flex flex-col justify-center p-8 sm:p-12 lg:p-14">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-6">
            <div className="h-9 w-9 rounded-xl bg-blue-950 flex items-center justify-center shadow-md shadow-blue-950/15">
              <div className="h-3.5 w-3.5 bg-white rounded-[3px] rotate-45" />
            </div>
            <span className="text-2xl font-black tracking-tighter text-blue-950">
              Z-Coins
            </span>
          </div>

          {/* Heading */}
          <div className="mb-6 text-center lg:text-left">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={isLogin ? "signup-heading" : "login-heading"}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <h2 className="text-3xl font-black tracking-tight text-blue-950">
                  {isLogin ? "Create Account" : "Sign In"}
                </h2>
                <p className="mt-1.5 text-sm text-slate-500 font-medium">
                  Secure • Fast • Modern Crypto Experience
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="grid grid-cols-2 p-1 mb-6 rounded-xl bg-slate-100 border border-slate-200/60">
            {[
              { label: "Create Account", value: true },
              { label: "Login", value: false },
            ].map((tab) => {
              const active = isLogin === tab.value;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setIsLogin(tab.value)}
                  className={`relative py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    active
                      ? "text-blue-950"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 bg-white rounded-lg shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form */}
          <AuthFormItem isLogin={isLogin} setIsLogin={setIsLogin} />

          {/* Footer Toggle + Security Note */}
          <motion.div
            layout="position"
            className="mt-7 flex flex-col items-center gap-3"
          >
            <p className="text-center text-sm text-slate-600">
              {isLogin ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                className="text-blue-950 font-bold hover:text-blue-800 hover:underline transition-colors cursor-pointer"
                onClick={() => setIsLogin((prev) => !prev)}
              >
                {isLogin ? "Login" : "Signup"}
              </button>
            </p>

            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Lock size={12} className="text-blue-900/60" />
              <span>Protected by 256-bit SSL encryption</span>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default AuthenticationPage;
