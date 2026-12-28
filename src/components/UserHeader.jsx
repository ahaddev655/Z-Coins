import axios from "axios";
import { motion } from "framer-motion";
import { Menu, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function UserHeader({ setOffCanvasToggle }) {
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

  const fullName = [userData.firstName, userData.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-slate-100 bg-white/85 px-4 backdrop-blur-md sm:px-8"
    >
      {/* --- Heading --- */}
      <div className="flex items-center gap-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          aria-label="Open navigation menu"
          onClick={() => setOffCanvasToggle(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-blue-950 lg:hidden cursor-pointer"
        >
          <Menu size={20} />
        </motion.button>

        <div className="flex flex-col">
          <h1 className="text-lg font-black tracking-tight text-blue-950 sm:text-xl leading-tight">
            Portfolio Overview
          </h1>
          <div className="hidden sm:flex items-center gap-1.5 mt-0.5">
            {isUserLoading ? (
              <div className="h-3 w-32 rounded bg-slate-100 animate-pulse" />
            ) : (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="text-[11px] font-medium uppercase tracking-widest text-slate-400"
              >
                Welcome back
                {userData.firstName ? `, ${userData.firstName}` : ""}
              </motion.p>
            )}
          </div>
        </div>
      </div>

      {/* --- Notifications & Profile --- */}
      <div className="flex items-center gap-3 sm:gap-5">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Notifications"
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-50 hover:text-blue-900 cursor-pointer"
        >
          <Bell
            size={20}
            className="transition-transform duration-200 group-hover:rotate-12"
          />
          <span className="absolute right-2.5 top-2.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full border-2 border-white bg-red-500" />
          </span>
        </motion.button>

        {/* Profile Section */}
        <Link to="/u/profile" className="group">
          <motion.div
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 pl-3 sm:border-l sm:border-slate-100"
          >
            <div className="hidden flex-col items-end sm:flex">
              {isUserLoading ? (
                <>
                  <div className="h-3.5 w-24 rounded bg-slate-100 animate-pulse" />
                  <div className="mt-1.5 h-3 w-28 rounded bg-slate-100 animate-pulse" />
                </>
              ) : (
                <>
                  <span className="text-sm font-bold text-blue-950 transition-colors group-hover:text-blue-800 leading-tight">
                    {fullName || "Account"}
                  </span>
                  <span className="max-w-35 truncate text-[12px] font-medium text-slate-400">
                    {userData.email || "—"}
                  </span>
                </>
              )}
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100/70 bg-blue-50 text-sm font-bold text-blue-900 shadow-sm transition-all duration-200 group-hover:bg-blue-100 group-hover:ring-4 group-hover:ring-blue-50">
              {isUserLoading ? (
                <span className="h-4 w-4 rounded-full border-2 border-blue-200 border-t-blue-900 animate-spin" />
              ) : (
                userName(userData.firstName, userData.lastName) || "U"
              )}
            </div>
          </motion.div>
        </Link>
      </div>
    </motion.header>
  );
}

export default UserHeader;
