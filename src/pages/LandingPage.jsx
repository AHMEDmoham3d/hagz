import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import { Trophy, Users, Building2, Calendar, ArrowRight, Star, ChevronDown, Image } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function LandingPage() {
  const [seasons, setSeasons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("seasons")
      .select("*, companies(id, name), season_photos(url), groups(id, name, group_members(count))")
      .order("year", { ascending: false })
      .then(({ data }) => {
        setSeasons(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass border-b border-border px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-ink-900 rounded-lg flex items-center justify-center">
              <span className="text-accent-primary font-display font-bold text-sm">HB</span>
            </div>
            <span className="font-display font-semibold text-ink-900 text-lg">HackBridge</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#seasons" className="text-sm font-medium text-stone-500 hover:text-ink-900 transition-colors">
              Past Seasons
            </a>
            <Link to="/apply" className="btn-accent text-sm py-2 px-5">
              Apply Now
            </Link>
            <Link to="/login" className="btn-primary text-sm py-2 px-5">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 right-20 w-96 h-96 bg-accent-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-accent-blue/20 rounded-full blur-3xl" />
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "radial-gradient(#0A0A0F 1px, transparent 1px)", backgroundSize: "32px 32px" }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-8 py-24 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-2 bg-ink-900 text-cream-50 px-4 py-2 
                            rounded-full text-sm font-medium mb-8">
              <span className="w-2 h-2 bg-accent-primary rounded-full animate-pulse-soft" />
              Where Industry Meets Innovation
            </div>

            <h1 className="font-display text-6xl md:text-8xl font-bold text-ink-900 leading-[0.95] mb-8">
              Build the<br />
              <span className="relative inline-block">
                <span className="relative z-10">Future</span>
                <div className="absolute bottom-2 left-0 right-0 h-4 bg-accent-primary -z-0 -skew-x-2" />
              </span>
              <br />Together.
            </h1>

            <p className="text-xl text-stone-500 max-w-2xl leading-relaxed mb-12">
              HackBridge connects ambitious teams with real industry challenges.
              Collaborate, innovate, and ship solutions that matter — all in one platform.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/apply" className="btn-accent flex items-center gap-2 text-lg py-4 px-8">
                Apply for Next Hackathon
                <ArrowRight size={20} />
              </Link>
              <a href="#seasons" className="flex items-center gap-2 text-lg py-4 px-8 border border-border 
                                            rounded-xl hover:bg-cream-200 transition-all font-display font-semibold">
                View Past Seasons
              </a>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="grid grid-cols-3 gap-8 mt-24 max-w-lg"
          >
            {[
              { value: `${seasons.length}+`, label: "Seasons" },
              { value: `${seasons.reduce((a, s) => a + (s.companies?.length || 0), 0)}+`, label: "Companies" },
              { value: `${seasons.reduce((a, s) => a + (s.groups?.length || 0), 0)}+`, label: "Teams" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-4xl font-bold text-ink-900">{stat.value}</p>
                <p className="text-sm text-stone-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.a
          href="#seasons"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 
                     text-stone-400 text-xs animate-bounce"
        >
          <span>Scroll to explore</span>
          <ChevronDown size={16} />
        </motion.a>
      </section>

      {/* Past Seasons */}
      <section id="seasons" className="py-24 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-16">
            <div>
              <p className="text-accent-secondary font-semibold text-sm mb-2 tracking-widest uppercase">
                History
              </p>
              <h2 className="font-display text-5xl font-bold text-ink-900">Past Seasons</h2>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-2 border-ink-900 border-t-accent-primary rounded-full animate-spin" />
            </div>
          ) : seasons.length === 0 ? (
            <div className="text-center py-24 card">
              <Calendar size={32} className="text-stone-300 mx-auto mb-4" />
              <p className="font-display font-medium text-ink-900 mb-2">No seasons yet</p>
              <p className="text-stone-400">The first hackathon season will appear here.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {seasons.map((season, i) => (
                <SeasonCard key={season.id} season={season} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-8 bg-ink-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "radial-gradient(#E8FF47 1px, transparent 1px)", backgroundSize: "40px 40px" }}
        />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-5xl font-bold text-cream-50 mb-6">
              Ready to build<br />something{" "}
              <span className="text-accent-primary">remarkable?</span>
            </h2>
            <p className="text-stone-400 text-xl mb-10">
              Applications for the next hackathon are now open.
            </p>
            <Link
              to="/apply"
              className="btn-accent inline-flex items-center gap-2 text-lg py-4 px-10"
            >
              Apply Now <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-8 py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-ink-900 rounded-lg flex items-center justify-center">
              <span className="text-accent-primary font-display font-bold text-xs">HB</span>
            </div>
            <span className="font-display font-semibold text-ink-900">HackBridge</span>
          </div>
          <p className="text-sm text-stone-400">
            Connecting teams with industry challenges
          </p>
        </div>
      </footer>
    </div>
  );
}

function SeasonCard({ season, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const isActive = season.status === "active";
  const isCompleted = season.status === "completed";

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className={`card relative overflow-hidden ${isActive ? "border-accent-primary" : ""}`}
    >
      {isActive && (
        <div className="absolute top-4 right-4 flex items-center gap-2 bg-accent-primary text-ink-900 
                        px-3 py-1 rounded-full text-xs font-bold">
          <span className="w-1.5 h-1.5 bg-ink-900 rounded-full animate-pulse" />
          LIVE
        </div>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <p className="text-stone-400 text-sm font-mono">{season.year}</p>
            {isCompleted && (
              <span className="text-xs bg-stone-100 text-stone-500 px-2 py-0.5 rounded-full">Completed</span>
            )}
          </div>
          <h3 className="font-display text-2xl font-bold text-ink-900 mb-3">{season.name}</h3>
          {season.description && (
            <p className="text-stone-500 text-sm leading-relaxed mb-4">{season.description}</p>
          )}

          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2 text-stone-500">
              <Building2 size={15} />
              <span>{season.companies?.length || 0} companies</span>
            </div>
            <div className="flex items-center gap-2 text-stone-500">
              <Users size={15} />
              <span>{season.groups?.length || 0} teams</span>
            </div>
            {season.season_photos?.length > 0 && (
              <div className="flex items-center gap-2 text-stone-500">
                <Image size={15} />
                <span>{season.season_photos.length} photos</span>
              </div>
            )}
          </div>
        </div>

        {/* Photos */}
        {season.season_photos?.length > 0 && (
          <div className="flex -space-x-2">
            {season.season_photos.slice(0, 4).map((photo, i) => (
              <div key={i} className="w-16 h-16 rounded-xl overflow-hidden border-2 border-white shadow-sm">
                <img src={photo.url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}