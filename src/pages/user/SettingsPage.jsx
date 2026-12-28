import { useEffect, useState } from "react";
import { User, Lock, Save, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import InputItem from "../../components/InputItem";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";

const API_BASE = "https://z-coins-backend.vercel.app/api/user";

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay, duration: 0.34, ease: [0.22, 1, 0.36, 1] },
  }),
};

function SettingsPage() {
  const userId = localStorage.getItem("id");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const handleFormDataChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const userDetails = async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    try {
      const response = await axios.get(`${API_BASE}/details/${userId}`);
      const details = response?.data?.user_details || {};
      setFormData({
        firstName: details.firstName || "",
        lastName: details.lastName || "",
        phone: details.phone || "",
        email: details.email || "",
      });
    } catch (_) {
      // Keep current form values on transient error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    userDetails();
  }, [userId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving || !userId) return;

    setIsSaving(true);
    try {
      const profileRes = await axios.put(
        `${API_BASE}/update/${userId}`,
        formData,
      );
      toast.success(profileRes?.data?.message || "Account details updated");

      if (password.trim()) {
        const passRes = await axios.put(
          `${API_BASE}/update-password/${userId}`,
          {
            password: password.trim(),
          },
        );
        setPassword("");
        setShowPassword(false);
        toast.success(passRes?.data?.message || "Password updated");
      }

      await userDetails();
    } catch (error) {
      toast.error(error?.response?.data?.error || "Internal Server Error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setPassword("");
    setShowPassword(false);
    setIsLoading(true);
    userDetails();
  };

  return (
    <div className="space-y-8">
      <ToastContainer
        hideProgressBar
        autoClose={2500}
        position="top-center"
        theme="colored"
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="text-3xl font-black text-blue-950 tracking-tight uppercase">
          Settings
        </h1>
        <p className="text-sm text-slate-500 font-medium mt-0.5">
          Update your personal and security information
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* --- Personal Information Section --- */}
        <motion.section
          custom={0.05}
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-3xl border border-slate-100 p-7 sm:p-8 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-7 border-b border-slate-50 pb-4">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center">
              <User size={18} />
            </div>
            <h2 className="text-lg font-bold text-blue-950">
              Personal Details
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 w-full rounded-xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <InputItem
                  id="firstName"
                  label="First Name"
                  name="firstName"
                  onChange={handleFormDataChange}
                  placeholder=" "
                  type="text"
                  value={formData.firstName}
                />
              </div>
              <div className="relative">
                <InputItem
                  id="lastName"
                  label="Last Name"
                  name="lastName"
                  onChange={handleFormDataChange}
                  placeholder=" "
                  type="text"
                  value={formData.lastName}
                />
              </div>
              <div className="relative">
                <InputItem
                  id="phone"
                  label="Phone Number"
                  name="phone"
                  onChange={handleFormDataChange}
                  placeholder=" "
                  type="tel"
                  value={formData.phone}
                />
              </div>
              <div className="relative">
                <InputItem
                  id="email"
                  label="Email Address"
                  name="email"
                  onChange={handleFormDataChange}
                  placeholder=" "
                  type="email"
                  value={formData.email}
                />
              </div>
            </div>
          )}
        </motion.section>

        {/* --- Security Section --- */}
        <motion.section
          custom={0.12}
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-3xl border border-slate-100 p-7 sm:p-8 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-7 border-b border-slate-50 pb-4">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center">
              <Lock size={18} />
            </div>
            <h2 className="text-lg font-bold text-blue-950">
              Account Security
            </h2>
          </div>

          <div className="max-w-md relative">
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                id="password"
                placeholder=" "
                className="peer block w-full h-12 pl-3.5 pr-11 text-sm font-medium text-blue-950 bg-white border-2 border-gray-200 rounded-xl appearance-none outline-none focus:border-blue-900 transition-colors"
                onChange={(e) => setPassword(e.target.value)}
                value={password}
              />
              <label
                htmlFor="password"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 px-1.5 text-sm text-gray-500 bg-white transition-all duration-200 origin-left
        peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-900
        peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:text-gray-600"
              >
                New Password
              </label>
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-950 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400 font-medium">
              Leave blank if you don&apos;t wish to change your current
              password.
            </p>
          </div>

          <div className="mt-7 flex items-center gap-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
            <ShieldCheck className="text-emerald-600 shrink-0" size={18} />
            <p className="text-xs font-medium text-emerald-900">
              Your account is verified and secured with SSL encryption.
            </p>
          </div>
        </motion.section>

        {/* --- Form Actions --- */}
        <motion.div
          custom={0.18}
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          className="flex items-center justify-end gap-4 pt-2"
        >
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={isSaving}
            onClick={handleCancel}
            className="px-6 py-3 text-sm font-bold text-slate-400 hover:text-blue-950 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </motion.button>
          <motion.button
            type="submit"
            whileHover={{ y: isSaving ? 0 : -1 }}
            whileTap={{ scale: isSaving ? 1 : 0.97 }}
            disabled={isSaving || isLoading}
            className="flex items-center gap-2 px-10 py-4 bg-blue-950 text-white rounded-2xl font-black shadow-lg shadow-blue-950/15
            hover:bg-blue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSaving ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save size={18} />
            )}
            <span>{isSaving ? "Saving..." : "Update Account"}</span>
          </motion.button>
        </motion.div>
      </form>
    </div>
  );
}

export default SettingsPage;
