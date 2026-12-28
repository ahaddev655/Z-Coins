import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const LOADING_STEPS = [
  "Initializing secure vault...",
  "Verifying session credentials...",
  "Syncing network nodes...",
  "Ready.",
];

const REDIRECT_DURATION = 4000;

function SplashScreen() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const handleRedirect = () => {
    const id = localStorage.getItem("id");
    const uid = localStorage.getItem("uid");
    navigate(id && uid ? "/u/" : "/auth");
  };

  useEffect(() => {
    // 1. Progress bar animation (0 -> 100 over 4s)
    const startTime = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / REDIRECT_DURATION) * 100, 100);
      setProgress(pct);

      const nextStep = Math.min(
        Math.floor((pct / 100) * LOADING_STEPS.length),
        LOADING_STEPS.length - 1,
      );
      setStepIndex(nextStep);
    }, 40);

    // 2. Redirect timer
    const timer = setTimeout(handleRedirect, REDIRECT_DURATION);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(timer);
    };
  }, [navigate]);

  return (
    <div className="relative flex items-center justify-center h-screen w-screen bg-[#fafafa] text-black overflow-hidden select-none">
      {/* --- Background Aesthetic --- */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Subtle Dot Grid with radial fade */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `radial-gradient(#0f172a 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse at center, black 35%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 35%, transparent 75%)",
          }}
        />

        {/* Soft Ambient Blue Glow */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-130 h-130 bg-blue-100/60 rounded-full blur-[120px]"
        />

        {/* Thin Architectural Corner Brackets */}
        <div className="absolute top-6 left-6 w-5 h-5 border-t border-l border-gray-300" />
        <div className="absolute top-6 right-6 w-5 h-5 border-t border-r border-gray-300" />
        <div className="absolute bottom-6 left-6 w-5 h-5 border-b border-l border-gray-300" />
        <div className="absolute bottom-6 right-6 w-5 h-5 border-b border-r border-gray-300" />
      </div>

      {/* --- Top Status Pill --- */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="absolute top-8 flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-gray-200/80 shadow-xs"
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-600 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-900" />
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500">
          Mainnet Live
        </span>
      </motion.div>

      {/* --- Main Content --- */}
      <div className="relative z-10 flex flex-col items-center px-6">
        {/* Minimal Animated Logo Mark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-6 flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-950 text-white shadow-lg shadow-blue-950/15"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path
              d="M5 6h14L5 18h14"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, ease: "easeInOut" }}
            />
          </svg>
        </motion.div>

        {/* Wordmark Animation */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center"
        >
          <h1 className="text-5xl sm:text-6xl font-black tracking-tighter text-blue-950 flex items-center justify-center gap-0.5">
            {"Z-COINS".split("").map((char, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, filter: "blur(8px)", y: 8 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.45 }}
              >
                {char}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="mt-3 text-[10px] uppercase tracking-[0.32em] font-semibold text-blue-900/60"
          >
            Secure • Fast • Modern Crypto
          </motion.p>
        </motion.div>

        {/* Progress Bar + Live Percentage */}
        <div className="mt-10 w-64">
          <div className="flex items-center justify-between mb-2 text-[10px] font-medium text-gray-500">
            <div className="h-4 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={stepIndex}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="block tracking-wide"
                >
                  {LOADING_STEPS[stepIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
            <span className="font-mono text-blue-950 font-semibold tabular-nums">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-linear-to-r from-blue-950 via-blue-800 to-blue-600 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* --- Footer --- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-8 flex flex-col items-center gap-2.5"
      >
        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          <span>256-Bit Encrypted</span>
          <span className="w-1 h-1 rounded-full bg-gray-300" />
          <span>Enterprise Grade</span>
        </div>
        <p className="text-[11px] text-gray-500 font-medium">
          © {new Date().getFullYear()} Z-Coins Corporation
        </p>
        <button
          onClick={handleRedirect}
          className="mt-1 text-[10px] uppercase tracking-widest text-gray-400 hover:text-blue-900 transition-colors cursor-pointer"
        >
          Skip →
        </button>
      </motion.div>
    </div>
  );
}

export default SplashScreen;
