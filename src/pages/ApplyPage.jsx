import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CheckCircle, Plus, X } from "lucide-react";
import { supabase } from "../lib/supabase";
import toast from "react-hot-toast";

const SKILLS = ["React", "Node.js", "Python", "AI/ML", "UI/UX", "Product", "Data", "DevOps", "Mobile", "Blockchain"];

export default function ApplyPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    team_name: "",
    leader_name: "",
    leader_email: "",
    leader_phone: "",
    team_size: 2,
    skills: [],
    motivation: "",
    github_url: "",
    portfolio_url: "",
    preferred_company_type: "",
  });

  function toggleSkill(skill) {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill)
        ? f.skills.filter((s) => s !== skill)
        : [...f.skills, skill],
    }));
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      // Get upcoming/active season
      const { data: season } = await supabase
        .from("seasons")
        .select("id")
        .in("status", ["active", "upcoming"])
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      const { error } = await supabase.from("applications").insert({
        ...form,
        season_id: season?.id,
      });

      if (error) throw error;
      setSubmitted(true);
    } catch (err) {
      toast.error(err.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-20 h-20 bg-accent-primary rounded-2xl flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle size={36} className="text-ink-900" />
          </motion.div>
          <h2 className="font-display text-3xl font-bold text-ink-900 mb-3">
            Application Submitted!
          </h2>
          <p className="text-stone-500 mb-8 leading-relaxed">
            Your team <span className="font-semibold text-ink-900">"{form.team_name}"</span> has been registered.
            We'll review your application and reach out via email.
          </p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Header */}
      <nav className="border-b border-border px-8 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-stone-500 hover:text-ink-900 transition-colors text-sm">
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-ink-900 rounded-lg flex items-center justify-center">
              <span className="text-accent-primary font-display font-bold text-xs">HB</span>
            </div>
            <span className="font-display font-semibold text-ink-900">HackBridge</span>
          </div>
          <div className="text-sm text-stone-400">Step {step} of 3</div>
        </div>
      </nav>

      {/* Progress */}
      <div className="max-w-3xl mx-auto px-8 pt-8">
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                s <= step ? "bg-ink-900" : "bg-cream-200"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-8 pb-16">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-4xl font-bold text-ink-900 mb-2">Team Info</h1>
              <p className="text-stone-400 mb-8">Tell us about your team.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Team Name *</label>
                  <input
                    className="input-base"
                    placeholder="e.g. CodeCrafters"
                    value={form.team_name}
                    onChange={(e) => setForm({ ...form, team_name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Team Leader Name *</label>
                    <input
                      className="input-base"
                      placeholder="Your full name"
                      value={form.leader_name}
                      onChange={(e) => setForm({ ...form, leader_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Email *</label>
                    <input
                      type="email"
                      className="input-base"
                      placeholder="you@email.com"
                      value={form.leader_email}
                      onChange={(e) => setForm({ ...form, leader_email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Phone</label>
                    <input
                      className="input-base"
                      placeholder="+20 xxx xxx xxxx"
                      value={form.leader_phone}
                      onChange={(e) => setForm({ ...form, leader_phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">Team Size</label>
                    <select
                      className="input-base"
                      value={form.team_size}
                      onChange={(e) => setForm({ ...form, team_size: parseInt(e.target.value) })}
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>{n} member{n > 1 ? "s" : ""}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!form.team_name || !form.leader_name || !form.leader_email) {
                    toast.error("Please fill required fields");
                    return;
                  }
                  setStep(2);
                }}
                className="btn-primary mt-8 flex items-center gap-2"
              >
                Continue <ArrowLeft size={16} className="rotate-180" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-4xl font-bold text-ink-900 mb-2">Skills & Motivation</h1>
              <p className="text-stone-400 mb-8">What can your team do?</p>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold mb-3">Team Skills</label>
                  <div className="flex flex-wrap gap-2">
                    {SKILLS.map((skill) => (
                      <button
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                                   ${form.skills.includes(skill)
                                     ? "bg-ink-900 text-cream-50"
                                     : "border border-border hover:bg-cream-200"
                                   }`}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">Why do you want to participate? *</label>
                  <textarea
                    className="input-base"
                    rows={4}
                    placeholder="Tell us your motivation, what problem you'd like to solve, or why your team would be a great fit..."
                    value={form.motivation}
                    onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">Preferred Industry/Company Type</label>
                  <input
                    className="input-base"
                    placeholder="e.g. FinTech, HealthTech, EdTech..."
                    value={form.preferred_company_type}
                    onChange={(e) => setForm({ ...form, preferred_company_type: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(1)} className="border border-border px-6 py-3 rounded-xl hover:bg-cream-200 transition-colors font-semibold">
                  Back
                </button>
                <button
                  onClick={() => {
                    if (!form.motivation) { toast.error("Please add your motivation"); return; }
                    setStep(3);
                  }}
                  className="btn-primary flex items-center gap-2"
                >
                  Continue <ArrowLeft size={16} className="rotate-180" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h1 className="font-display text-4xl font-bold text-ink-900 mb-2">Portfolio</h1>
              <p className="text-stone-400 mb-8">Optional but recommended.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">GitHub Organization/Profile</label>
                  <input
                    className="input-base"
                    placeholder="https://github.com/your-team"
                    value={form.github_url}
                    onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Portfolio / Website</label>
                  <input
                    className="input-base"
                    placeholder="https://your-team.com"
                    value={form.portfolio_url}
                    onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="mt-8 p-6 bg-cream-100 rounded-2xl border border-border">
                <h3 className="font-display font-semibold mb-4">Application Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Team</span>
                    <span className="font-semibold">{form.team_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Leader</span>
                    <span className="font-semibold">{form.leader_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Size</span>
                    <span className="font-semibold">{form.team_size} members</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Skills</span>
                    <span className="font-semibold">{form.skills.join(", ") || "—"}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(2)} className="border border-border px-6 py-3 rounded-xl hover:bg-cream-200 transition-colors font-semibold">
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-accent flex items-center gap-2 flex-1 justify-center"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-ink-900/30 border-t-ink-900 rounded-full animate-spin" />
                  ) : (
                    <>Submit Application <CheckCircle size={18} /></>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}