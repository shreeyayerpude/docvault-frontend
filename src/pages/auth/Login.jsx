import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-6">
      {/* OUTER FRAME */}
      <div className="w-full max-w-lg">
        <div className="border border-gray-200 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.12)] bg-white">
          <div className="p-10">
            {/* BRAND */}
            <div className="mb-10 text-center">
              <h1 className="text-4xl font-extrabold tracking-tight text-black">
                DocVault
              </h1>
              <p className="text-sm text-gray-500 mt-2">
                 Secure document management
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="mb-6 text-sm text-red-600 border border-red-200 bg-red-50 rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* EMAIL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-2">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    required
                    className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transition"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-gray-600 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••"
                    required
                    className="w-full h-12 pl-11 pr-12 rounded-xl border border-gray-300 focus:border-black focus:ring-2 focus:ring-black/10 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black transition"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-black text-white font-semibold tracking-wide hover:opacity-90 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Authenticating…" : "Sign in"}
              </button>
            </form>
          </div>

          {/* FOOTER STRIP */}
          <div className="border-t border-gray-200 px-10 py-4 text-center">
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} DocVault · All rights reserved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}