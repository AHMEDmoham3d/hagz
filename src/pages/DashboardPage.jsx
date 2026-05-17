import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageSquare, Users, Building2, Bell, MessageCircle } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useNotifications } from "../hooks/useNotifications";
import Navbar from "../components/layout/Navbar";

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { requestPermission } = useNotifications();
  const [groups, setGroups] = useState([]);
  const [teammates, setTeammates] = useState([]);
  const [activeSeason, setActiveSeason] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    requestPermission();
  }, [user]);

  async function fetchDashboardData() {
    setLoading(true);
    try {
      // Get active season
      const { data: season } = await supabase
        .from("seasons")
        .select("*")
        .eq("status", "active")
        .single();
      setActiveSeason(season);

      // Get user's groups
      const { data: memberGroups } = await supabase
        .from("group_members")
        .select(`
          *, 
          groups(
            id, name, description,
            companies(name, logo_url),
            seasons(name, status)
          )
        `)
        .eq("user_id", user.id);

      setGroups(memberGroups || []);

      // Get teammates (from same groups)
      if (memberGroups?.length > 0) {
        const groupIds = memberGroups.map((gm) => gm.group_id);
        const { data: members } = await supabase
          .from("group_members")
          .select("*, profiles(id, full_name, avatar_url, email)")
          .in("group_id", groupIds)
          .neq("user_id", user.id);

        // Deduplicate
        const seen = new Set();
        const unique = (members || []).filter((m) => {
          if (seen.has(m.user_id)) return false;
          seen.add(m.user_id);
          return true;
        });
        setTeammates(unique);
      }
    } finally {
      setLoading(false);
    }
  }

  const activeGroups = groups.filter((g) => g.groups?.seasons?.status === "active");

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="w-8 h-8 border-2 border-ink-900 border-t-accent-primary rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl font-bold text-ink-900 mb-1">
            Welcome back, {profile?.full_name?.split(" ")[0]} 👋
          </h1>
          {activeSeason ? (
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse-soft" />
              <p className="text-stone-500 text-sm">
                <span className="font-semibold text-ink-900">{activeSeason.name}</span> is currently active
              </p>
            </div>
          ) : (
            <p className="text-stone-400 text-sm mt-1">No active hackathon at the moment.</p>
          )}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Groups / Chat */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg text-ink-900">Your Groups</h2>
              <span className="text-sm text-stone-400">{activeGroups.length} active</span>
            </div>

            {activeGroups.length === 0 ? (
              <div className="card text-center py-12">
                <MessageSquare size={32} className="text-stone-300 mx-auto mb-3" />
                <p className="font-display font-medium text-ink-900 mb-1">No active groups</p>
                <p className="text-sm text-stone-400">
                  You'll be assigned to a group when the next hackathon begins.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeGroups.map((gm, i) => (
                  <motion.div
                    key={gm.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link
                      to={`/chat/${gm.group_id}`}
                      className="gradient-border card flex items-center justify-between 
                                 hover:shadow-lg transition-all duration-300 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-ink-900 rounded-2xl flex items-center justify-center flex-shrink-0">
                          {gm.groups?.companies?.logo_url ? (
                            <img src={gm.groups.companies.logo_url} className="w-8 h-8 object-contain" alt="" />
                          ) : (
                            <Building2 size={20} className="text-accent-primary" />
                          )}
                        </div>
                        <div>
                          <p className="font-display font-semibold text-ink-900 group-hover:text-ink-700">
                            {gm.groups?.name}
                          </p>
                          <p className="text-sm text-stone-400 mt-0.5">
                            {gm.groups?.companies?.name || "General Group"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-400 rounded-full" />
                        <MessageSquare size={18} className="text-stone-400 group-hover:text-ink-900 transition-colors" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Teammates */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg text-ink-900">Teammates</h2>
              <span className="text-sm text-stone-400">{teammates.length} people</span>
            </div>

            {teammates.length === 0 ? (
              <div className="card text-center py-8">
                <Users size={24} className="text-stone-300 mx-auto mb-2" />
                <p className="text-sm text-stone-400">No teammates yet</p>
              </div>
            ) : (
              <div className="card p-4 space-y-3">
                {teammates.map((tm, i) => (
                  <motion.div
                    key={tm.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-ink-900 rounded-full flex items-center justify-center flex-shrink-0">
                        {tm.profiles?.avatar_url ? (
                          <img src={tm.profiles.avatar_url} className="w-full h-full rounded-full object-cover" alt="" />
                        ) : (
                          <span className="text-cream-50 text-sm font-semibold">
                            {tm.profiles?.full_name?.[0]?.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-ink-900">{tm.profiles?.full_name}</p>
                        <p className="text-xs text-stone-400">{tm.team_name || "Team Member"}</p>
                      </div>
                    </div>
                    <Link
                      to={`/dm/${tm.user_id}`}
                      className="p-2 rounded-xl hover:bg-cream-200 transition-colors"
                    >
                      <MessageCircle size={16} className="text-stone-500 hover:text-ink-900" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Quick links */}
            <div className="mt-6 space-y-2">
              <Link
                to="/"
                className="flex items-center justify-between card py-3 px-4 hover:shadow-md transition-all"
              >
                <span className="text-sm font-medium text-ink-900">View Past Seasons</span>
                <span className="text-stone-400">→</span>
              </Link>
              <Link
                to="/apply"
                className="flex items-center justify-between card py-3 px-4 hover:shadow-md transition-all"
              >
                <span className="text-sm font-medium text-ink-900">Apply for Next Season</span>
                <span className="text-accent-secondary">→</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}