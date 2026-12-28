import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, LogOut, ChevronRight } from "lucide-react";
import axios from "axios";
import { useEffect, useState } from "react";

const navContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.045, delayChildren: 0.06 },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
  },
};

function UserSidebar({ linksArray, offCanvas, setOffCanvasToggle }) {
  const [userData, setUserData] = useState({});
  const [isUserLoading, setIsUserLoading] = useState(true);

  const userName = (fname, lname) => {
    const first = (fname || "").slice(0, 1);
    const last = (lname || "").slice(0, 1);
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

  useEffect(() => {
    if (userId) userDetails();
    else setIsUserLoading(false);
  }, [userId]);

  const navigate = useNavigate();

  const activeLink =
    "relative flex items-center justify-between px-4 py-3 bg-blue-50/90 text-blue-950 border-r-4 border-blue-900 shadow-xs transition-colors duration-200";
  const normalLink =
    "relative flex items-center justify-between px-4 py-3 text-slate-500 hover:bg-slate-50 hover:text-blue-900 transition-colors duration-200";

  const fullName =
    `${userData?.firstName || ""} ${userData?.lastName || ""}`.trim();

  const SidebarContent = ({ scope = "desktop" }) => (
    <div className="flex flex-col h-full bg-white">
      {/* --- Branding Header --- */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="px-7 py-6 flex items-center gap-3 border-b border-slate-50"
      >
        <motion.div
          whileHover={{ rotate: 12, scale: 1.04 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="h-9 w-9 bg-blue-950 rounded-xl flex items-center justify-center shadow-lg shadow-blue-950/15 shrink-0"
        >
          <div className="h-3.5 w-3.5 bg-white rounded-[3px] rotate-45" />
        </motion.div>
        <div className="flex flex-col leading-tight">
          <h2 className="text-xl font-black text-blue-950 tracking-tighter">
            Z-Coins
          </h2>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Dashboard
          </span>
        </div>
      </motion.div>

      {/* --- Navigation --- */}
      <motion.nav
        variants={navContainerVariants}
        initial="hidden"
        animate="visible"
        className="flex-1 px-4 space-y-1.5 mt-4 overflow-y-auto"
      >
        {linksArray.map((link, index) => (
          <motion.div key={index} variants={navItemVariants}>
            <NavLink
              to={link.path}
              end
              onClick={() => setOffCanvasToggle(false)}
              className={({ isActive }) =>
                `${isActive ? activeLink : normalLink} rounded-xl group`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <link.icon
                      size={19}
                      className={`transition-transform duration-200 group-hover:scale-110 ${
                        isActive
                          ? "text-blue-900"
                          : "text-slate-400 group-hover:text-blue-900"
                      }`}
                      strokeWidth={2.3}
                    />
                    <span className="font-bold text-sm">{link.text}</span>
                  </div>
                  {isActive && (
                    <motion.span
                      layoutId={`sidebar-dot-${scope}`}
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="h-1.5 w-1.5 rounded-full bg-blue-900"
                    />
                  )}
                </>
              )}
            </NavLink>
          </motion.div>
        ))}
      </motion.nav>

      {/* --- User Section --- */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.3, ease: "easeOut" }}
        className="p-5 mt-auto border-t border-slate-50"
      >
        <div className="flex items-center gap-3 p-3 mb-3 bg-slate-50/80 border border-slate-100 rounded-2xl transition-colors hover:border-slate-200/80">
          <div className="h-10 w-10 rounded-xl bg-blue-950 flex items-center justify-center text-white shadow-sm shrink-0 text-sm font-bold">
            {isUserLoading ? (
              <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              userName(userData.firstName, userData.lastName) || "U"
            )}
          </div>
          <div className="flex flex-col min-w-0">
            {isUserLoading ? (
              <>
                <span className="h-3.5 w-24 rounded bg-slate-200 animate-pulse" />
                <span className="h-3 w-32 rounded bg-slate-200 animate-pulse mt-1.5" />
              </>
            ) : (
              <>
                <span className="text-sm font-bold text-blue-950 truncate leading-tight">
                  {fullName || "User"}
                </span>
                <span className="text-[11px] text-slate-400 font-medium truncate">
                  {userData?.email || "—"}
                </span>
              </>
            )}
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          className="group flex items-center justify-between w-full px-5 py-3 text-sm font-bold text-red-500 bg-red-50/40
          hover:bg-red-50 border border-red-100/60 rounded-2xl transition-colors cursor-pointer"
          onClick={() => {
            localStorage.removeItem("id");
            localStorage.removeItem("uid");
            navigate("/auth");
          }}
        >
          <div className="flex items-center gap-2">
            <LogOut size={18} strokeWidth={2.5} />
            <span>Sign Out</span>
          </div>
          <ChevronRight
            size={15}
            className="opacity-40 group-hover:translate-x-1 transition-transform duration-200"
          />
        </motion.button>
      </motion.div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 h-screen border-r border-slate-100 sticky top-0 bg-white shrink-0">
        <SidebarContent scope="desktop" />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {offCanvas && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOffCanvasToggle(false)}
              className="absolute inset-0 bg-blue-950/40 backdrop-blur-md"
            />

            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="absolute inset-y-0 left-0 w-[85%] max-w-sm bg-white shadow-2xl flex flex-col"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                aria-label="Close navigation menu"
                onClick={() => setOffCanvasToggle(false)}
                className="absolute top-5 right-5 z-10 h-9 w-9 flex items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-blue-950 transition-colors cursor-pointer"
              >
                <X size={18} />
              </motion.button>

              <div className="flex-1 overflow-y-auto">
                <SidebarContent scope="mobile" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default UserSidebar;
