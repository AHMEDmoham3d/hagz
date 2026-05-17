import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream-50 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex w-1/2 bg-ink-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 border border-accent-primary rounded-full" />
          <div className="absolute bottom-20 right-20 w-96 h-96 border border-accent-primary rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-accent-primary rounded-full blur-3xl opacity-20" />
        </div>

        <Link
          to="/"
          className="flex items-center gap-2 relative z-10"
        >
          <div className="w-9 h-9 bg-accent-primary rounded-xl flex items-center justify-center">
            <span className="font-display font-bold text-ink-900">HB</span>
          </div>
          <span className="font-display font-semibold text-cream-50 text-xl">HackBridge</span>
        </Link>

        <div className="relative z-10">
          <h2 className="font-display text-4xl font-bold text-cream-50 leading-tight mb-4">
            Connect.<br />Build.<br />
            <span className="text-accent-primary">Innovate.</span>
          </h2>
          <p className="text-stone-400 text-lg leading-relaxed">
            The platform where exceptional teams meet industry challenges head-on.
          </p>
        </div>

        <div className="flex gap-4 relative z-10">
          {["Teams", "Companies", "Ideas"].map((tag) => (
            <span key={tag} className="px-3 py-1.5 border border-stone-700 text-stone-400 
                                        rounded-lg text-sm font-body">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Right login panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-ink-900 
                       transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-ink-900 mb-2">
              Sign in
            </h1>
            <p className="text-stone-500">
              Only registered participants can access the platform.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-ink-900 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-base"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink-900 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="input-base pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 
                             hover:text-ink-900 transition-colors"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-cream-200 border-t-cream-50 rounded-full animate-spin" />
              ) : (
                "Sign in to HackBridge"
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-sm text-stone-400">
              Want to participate in the next hackathon?{" "}
              <Link to="/apply" className="text-ink-900 font-semibold hover:underline">
                Apply here
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}