import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, LogOut, User, Settings, ChevronDown } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { useNotifications } from "../../hooks/useNotifications";

export default function Navbar() {
  const { profile, isAdmin, signOut } = useAuth();
  const { unreadCount, notifications, markAllRead } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
<nav className="sticky top-0 z-50 glass border-b border-border px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-ink-900 rounded-lg flex items-center justify-center">
            <span className="text-accent-primary font-display font-bold text-sm">HB</span>
          </div>
          <span className="font-display font-semibold text-ink-900 text-lg tracking-tight">
            HackBridge
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="text-sm font-body font-medium text-ink-900 px-3 py-1.5 
                         bg-accent-primary rounded-lg hover:brightness-105 transition-all"
            >
              Admin Panel
            </Link>
          )}

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => { setShowNotifs(!showNotifs); setShowProfile(false); if (!showNotifs) markAllRead(); }}
              className="relative p-2 rounded-xl hover:bg-cream-200 transition-colors"
            >
              <Bell size={20} className="text-ink-900" />
              {unreadCount > 0 && (
                <span className="notif-badge absolute -top-1 -right-1 w-5 h-5 bg-accent-primary 
                                 text-ink-900 text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifs && (
<motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-[min(20rem,90vw)] bg-white rounded-2xl border border-border shadow-xl overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-border">
                    <p className="font-display font-semibold text-sm">Notifications</p>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-center py-8 text-stone-400 text-sm">All caught up!</p>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 border-b border-border/50 hover:bg-cream-100 
                                     transition-colors cursor-pointer ${!n.is_read ? "bg-cream-100" : ""}`}
                        >
                          <p className="text-sm font-medium text-ink-900">New message in your group</p>
                          <p className="text-xs text-stone-400 mt-0.5">
                            {new Date(n.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => { setShowProfile(!showProfile); setShowNotifs(false); }}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-cream-200 transition-colors"
            >
              <div className="w-8 h-8 bg-ink-900 rounded-full overflow-hidden flex items-center justify-center">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-cream-50 font-display font-semibold text-sm">
                    {profile?.full_name?.[0]?.toUpperCase() || "U"}
                  </span>
                )}
              </div>
              <ChevronDown size={14} className="text-stone-500" />
            </button>

            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-border shadow-xl overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-border">
                    <p className="font-semibold text-sm text-ink-900">{profile?.full_name}</p>
                    <p className="text-xs text-stone-400">{profile?.email}</p>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 
                               hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </nav>
  );
}