import { motion, AnimatePresence } from "framer-motion";
import InputItem from "../components/InputItem";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { FaGoogle } from "react-icons/fa6";

const API_BASE = "https://z-coins-backend.vercel.app/api/auth";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const formContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
};

function AuthFormItem({ isLogin }) {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    email: "",
    password: "",
    pNumber: "",
  });

  const handleFormDataChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const persistSessionAndRedirect = (data, message) => {
    localStorage.setItem("uid", data?.uid);
    localStorage.setItem("id", data?.id);
    toast.success(message);
    setFormData({
      fname: "",
      lname: "",
      email: "",
      password: "",
      pNumber: "",
    });
    setTimeout(() => navigate("/u/"), 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || googleLoading) return;

    if (isLogin) {
      if (
        !formData.fname ||
        !formData.lname ||
        !formData.email ||
        !formData.password ||
        !formData.pNumber
      ) {
        toast.error("All fields are required");
        return;
      }
      if (!formData.email?.trim().includes("@")) {
        toast.error("Email is Invalid");
        return;
      }
      if (formData.pNumber?.trim().length !== 17) {
        toast.error("Phone Number is Invalid");
        return;
      }

      setLoading(true);
      try {
        const response = await axios.post(`${API_BASE}/register`, formData);
        persistSessionAndRedirect(response?.data, "Signup successful");
      } catch (error) {
        toast.error(error?.response?.data?.error || "Internal Server Error");
      } finally {
        setTimeout(() => setLoading(false), 600);
      }
    } else {
      if (!formData.email || !formData.password) {
        toast.error("All fields are required");
        return;
      }
      if (!formData.email?.trim().includes("@")) {
        toast.error("Email is Invalid");
        return;
      }

      setLoading(true);
      try {
        const response = await axios.post(`${API_BASE}/login`, formData);
        persistSessionAndRedirect(response?.data, "Login successful");
      } catch (error) {
        toast.error(error?.response?.data?.error || "Internal Server Error");
      } finally {
        setTimeout(() => setLoading(false), 600);
      }
    }
  };

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const googleRes = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
          },
        );

        const googleData = {
          fname: googleRes.data.given_name || "",
          lname: googleRes.data.family_name || "",
          email: googleRes.data.email || "",
        };

        const endpoint = isLogin
          ? `${API_BASE}/google-register`
          : `${API_BASE}/google-login`;

        const response = await axios.post(endpoint, googleData);
        persistSessionAndRedirect(
          response?.data,
          isLogin
            ? "Google Registration Successful!"
            : "Google Login Successful!",
        );
      } catch (error) {
        toast.error(error?.response?.data?.error || "Google sync failed");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: () => {
      toast.error("Google Sign-In Failed");
      setGoogleLoading(false);
    },
  });

  const handleGoogleSubmit = () => {
    if (!GOOGLE_CLIENT_ID) {
      toast.error("Missing Google client_id (VITE_GOOGLE_CLIENT_ID)");
      return;
    }
    setGoogleLoading(true);
    triggerGoogleLogin();
  };

  const isBusy = loading || googleLoading;

  return (
    <motion.div
      variants={formContainerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <AnimatePresence initial={false} mode="popLayout">
          {isLogin && (
            <motion.div
              key="signup-fields"
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <InputItem
                    id="fname"
                    label="Full Name"
                    name="fname"
                    onChange={handleFormDataChange}
                    placeholder=" "
                    type="text"
                    value={formData.fname}
                  />
                </div>

                <div className="relative">
                  <InputItem
                    id="lname"
                    label="Last Name"
                    name="lname"
                    onChange={handleFormDataChange}
                    placeholder=" "
                    type="text"
                    value={formData.lname}
                  />
                </div>
              </div>

              <div className="relative">
                <InputItem
                  id="pNumber"
                  label="Phone Number"
                  name="pNumber"
                  onChange={handleFormDataChange}
                  placeholder=" "
                  type="text"
                  value={formData.pNumber}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          variants={itemVariants}
          layout="position"
          className="relative"
        >
          <InputItem
            id="email"
            label="Email Address"
            name="email"
            onChange={handleFormDataChange}
            placeholder=" "
            type="email"
            value={formData.email}
          />
        </motion.div>

        <motion.div
          variants={itemVariants}
          layout="position"
          className="relative"
        >
          <InputItem
            id="password"
            label="Password"
            name="password"
            onChange={handleFormDataChange}
            placeholder=" "
            type="password"
            value={formData.password}
          />
        </motion.div>

        <motion.button
          variants={itemVariants}
          layout="position"
          type="submit"
          disabled={isBusy}
          whileHover={{ y: isBusy ? 0 : -1 }}
          whileTap={{ scale: isBusy ? 1 : 0.98 }}
          className="w-full bg-blue-950 text-white font-bold h-12 rounded-xl hover:bg-blue-900 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 shadow-lg shadow-blue-950/15 flex items-center justify-center gap-2 cursor-pointer"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={
                isLogin
                  ? loading
                    ? "signup-loading"
                    : "signup"
                  : loading
                    ? "login-loading"
                    : "login"
              }
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2"
            >
              {loading && (
                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              )}
              {isLogin
                ? loading
                  ? "Creating your Account..."
                  : "Create an Account"
                : loading
                  ? "Logging you in..."
                  : "Login"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </form>

      {/* --- Divider --- */}
      <motion.div
        variants={itemVariants}
        layout="position"
        className="relative flex items-center py-6"
      >
        <div className="grow border-t border-gray-200" />
        <span className="shrink mx-4 text-gray-400 text-xs font-semibold uppercase tracking-widest">
          Or
        </span>
        <div className="grow border-t border-gray-200" />
      </motion.div>

      {/* --- Social Login --- */}
      <motion.button
        type="button"
        variants={itemVariants}
        layout="position"
        disabled={isBusy}
        onClick={handleGoogleSubmit}
        whileHover={{ y: isBusy ? 0 : -1 }}
        whileTap={{ scale: isBusy ? 1 : 0.98 }}
        className="w-full flex items-center justify-center gap-3 h-12 bg-white border-2 border-gray-100 rounded-xl hover:bg-gray-50 hover:border-blue-900/20 disabled:opacity-60 disabled:cursor-not-allowed transition-colors font-semibold text-gray-800 cursor-pointer"
      >
        {googleLoading ? (
          <span className="h-4 w-4 rounded-full border-2 border-gray-300 border-t-blue-950 animate-spin" />
        ) : (
          <FaGoogle className="text-blue-900" />
        )}
        <span>
          {googleLoading ? "Connecting Google..." : "Continue With Google"}
        </span>
      </motion.button>
    </motion.div>
  );
}

export default AuthFormItem;
