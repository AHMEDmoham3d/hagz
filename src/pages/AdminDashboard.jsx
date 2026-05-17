import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Building2,
  Hash,
  Send,
  Plus,
  Megaphone,
  UserPlus,
  Calendar,
  Eye,
  Trash2,
  Ban,
  CheckCircle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  Shield,
  Clock,
  User,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import Navbar from "../components/layout/Navbar";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";

const TABS = [
  "Overview",
  "Users",
  "Groups",
  "Companies",
  "Messages",
  "Applications",
  "Broadcast",
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("Overview");

  const [seasons, setSeasons] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [blockedUsers, setBlockedUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchAll() {
    setLoading(true);
    const [s, c, g, u, a, m, b] = await Promise.all([
      supabase
        .from("seasons")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("companies")
        .select("*, seasons(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("groups")
        .select(`
          *, 
          companies(name), 
          seasons(name, status),
          group_members(count)
        `)
        .order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("applications")
        .select("*, seasons(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("messages")
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(id, full_name, email, avatar_url),
          groups(name),
          message_reads(user_id, read_at, profiles(full_name))
        `)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("blocked_users")
        .select(`
          *,
          profile:profiles!blocked_users_user_id_fkey(full_name, email),
          blocker:profiles!blocked_users_blocked_by_fkey(full_name)
        `),
    ]);

    setSeasons(s.data || []);
    setCompanies(c.data || []);
    setGroups(g.data || []);
    setUsers(u.data || []);
    setApplications(a.data || []);
    setMessages(m.data || []);
    setBlockedUsers(b.data || []);
    setLoading(false);
  }

  async function blockUser(userId, reason = "") {
    const { error } = await supabase.from("blocked_users").insert({
      user_id: userId,
      blocked_by: user.id,
      reason,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("User blocked");
      fetchAll();
    }
  }

  async function unblockUser(userId) {
    const { error } = await supabase
      .from("blocked_users")
      .delete()
      .eq("user_id", userId);

    if (error) toast.error(error.message);
    else {
      toast.success("User unblocked");
      fetchAll();
    }
  }

  async function deleteMessage(msgId) {
    const { error } = await supabase.from("messages").delete().eq("id", msgId);
    if (error) toast.error(error.message);
    else {
      toast.success("Message deleted");
      fetchAll();
    }
  }

  async function deleteUser(userId) {
    const { error } = await supabase.from("profiles").delete().eq("id", userId);
    if (error) toast.error(error.message);
    else {
      toast.success("User removed");
      fetchAll();
    }
  }

  async function setUserRole(userId, role) {
    const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
    if (error) toast.error(error.message);
    else {
      toast.success(`Role updated to ${role}`);
      fetchAll();
    }
  }

  async function updateApplicationStatus(id, status) {
    await supabase.from("applications").update({ status }).eq("id", id);
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(`Application ${status}`);
  }

  async function broadcastToAll(message, groupId = null) {
    if (groupId) {
      await supabase.from("messages").insert({
        group_id: groupId,
        sender_id: user.id,
        content: message,
        message_type: "text",
      });
      toast.success("Message sent!");
    } else {
      for (const g of groups) {
        await supabase.from("messages").insert({
          group_id: g.id,
          sender_id: user.id,
          content: message,
          message_type: "text",
        });
      }
      toast.success(`Broadcast sent to ${groups.length} groups!`);
    }

    fetchAll();
  }

  const isBlocked = (userId) => blockedUsers.some((b) => b.user_id === userId);

  const statusColor = {
    active: "bg-green-100 text-green-700",
    upcoming: "bg-yellow-100 text-yellow-700",
    completed: "bg-stone-100 text-stone-600",
    pending: "bg-blue-100 text-blue-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-600",
  };

  const filteredUsers = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMessages = messages.filter(
    (m) =>
      m.content?.toLowerCase().includes(search.toLowerCase()) ||
      m.sender?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.groups?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading)
    return (
      <div className="min-h-screen bg-[#FEFCF8]">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="w-8 h-8 border-2 border-[#0A0A0F] border-t-[#E8FF47] rounded-full animate-spin" />
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-[#FEFCF8]">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#0A0A0F] rounded-2xl flex items-center justify-center">
            <Shield size={18} className="text-[#E8FF47]" />
          </div>
          <div>
            <h1
              style={{ fontFamily: "'Clash Display', sans-serif" }}
              className="text-2xl font-bold text-[#0A0A0F]"
            >
              Admin Panel
            </h1>
            <p className="text-sm text-stone-400">Full platform control & monitoring</p>
          </div>
        </div>

        <div className="mb-6 bg-[#FAF0DC] p-1 rounded-2xl overflow-x-auto">
          <div className="flex gap-1 w-max">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSearch("");
                }}
                className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap"
                style={{
                  background: activeTab === tab ? "#0A0A0F" : "transparent",
                  color: activeTab === tab ? "#FEFCF8" : "#78716c",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "Overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  label: "Total Users",
                  value: users.length,
                  icon: Users,
                  color: "#E8FF47",
                  sub: `${users.filter((u) => u.role === "admin").length} admins`,
                },
                { label: "Companies", value: companies.length, icon: Building2, color: "#FF6B35", sub: `${seasons.length} seasons` },
                { label: "Groups", value: groups.length, icon: Hash, color: "#4ECDC4", sub: "active teams" },
                { label: "Messages", value: messages.length, icon: MessageSquare, color: "#a78bfa", sub: "total sent" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="card flex items-center gap-4"
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ background: stat.color }}
                  >
                    <stat.icon size={20} className="text-[#0A0A0F]" />
                  </div>
                  <div>
                    <p
                      style={{ fontFamily: "'Clash Display', sans-serif" }}
                      className="font-bold text-3xl text-[#0A0A0F]"
                    >
                      {stat.value}
                    </p>
                    <p className="text-xs font-semibold text-[#0A0A0F]">{stat.label}</p>
                    <p className="text-xs text-stone-400">{stat.sub}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="card p-0 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DDD4]">
                <h3
                  style={{ fontFamily: "'Clash Display', sans-serif" }}
                  className="font-semibold text-[#0A0A0F]"
                >
                  Hackathon Seasons
                </h3>
                <SeasonModal onSave={fetchAll} />
              </div>

              {seasons.length === 0 ? (
                <div className="text-center py-12 text-stone-400">
                  <Calendar size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No seasons yet. Create one!</p>
                </div>
              ) : (
                <div className="divide-y divide-[#E2DDD4]">
                  {seasons.map((s) => (
                    <div key={s.id} className="flex items-center justify-between px-6 py-4">
                      <div>
                        <p className="font-semibold text-[#0A0A0F]">{s.name}</p>
                        <p className="text-xs text-stone-400">
                          {s.year} · {s.start_date || "TBD"} → {s.end_date || "TBD"}
                        </p>
                        {s.description && <p className="text-xs text-stone-500 mt-1 max-w-md">{s.description}</p>}
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold ${statusColor[s.status]}`}>{s.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {blockedUsers.length > 0 && (
              <div className="card p-0 overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2DDD4]">
                  <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
                    Blocked Users ({blockedUsers.length})
                  </h3>
                </div>
                <div className="divide-y divide-[#E2DDD4]">
                  {blockedUsers.map((b) => (
                    <div key={b.id} className="flex items-center justify-between px-6 py-3">
                      <div>
                        <p className="font-semibold text-sm text-[#0A0A0F]">{b.profile?.full_name}</p>
                        <p className="text-xs text-stone-400">
                          {b.profile?.email} · Blocked by {b.blocker?.full_name}
                        </p>
                        {b.reason && <p className="text-xs text-stone-500">Reason: {b.reason}</p>}
                      </div>
                      <button
                        onClick={() => unblockUser(b.user_id)}
                        className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1"
                      >
                        <CheckCircle size={12} /> Unblock
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "Users" && (
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DDD4]">
              <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
                All Users ({filteredUsers.length})
              </h3>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search users..."
                  className="pl-8 pr-4 py-2 text-sm border border-[#E2DDD4] rounded-xl bg-[#FDF8F0] outline-none focus:border-[#0A0A0F] w-56 max-w-[60vw]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E2DDD4]">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-12 text-stone-400">No users found</div>
              ) : (
                filteredUsers.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-[#FDF8F0] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-[#0A0A0F] rounded-full flex items-center justify-center shrink-0 overflow-hidden">
                        {u.avatar_url ? (
                          <img src={u.avatar_url} className="w-full h-full object-cover" alt="" />
                        ) : (
                          <span className="text-[#FEFCF8] font-semibold">{u.full_name?.[0]?.toUpperCase() || "?"}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-sm text-[#0A0A0F] truncate">{u.full_name || "No name"}</p>
                          {isBlocked(u.id) && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Blocked</span>}
                        </div>
                        <p className="text-xs text-stone-400 truncate">{u.email}</p>
                        <p className="text-xs text-stone-300">
                          Joined {formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          u.role === "admin" ? "bg-[#E8FF47] text-[#0A0A0F]" : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {u.role}
                      </span>

                      <select
                        value={u.role}
                        onChange={(e) => setUserRole(u.id, e.target.value)}
                        className="text-xs border border-[#E2DDD4] rounded-lg px-2 py-1.5 bg-white outline-none"
                      >
                        <option value="participant">Participant</option>
                        <option value="admin">Admin</option>
                      </select>

                      {isBlocked(u.id) ? (
                        <button
                          onClick={() => unblockUser(u.id)}
                          className="p-1.5 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 transition-colors"
                          title="Unblock"
                        >
                          <CheckCircle size={14} />
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            const reason = prompt("Block reason (optional):");
                            if (reason !== null) blockUser(u.id, reason);
                          }}
                          className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                          title="Block user"
                        >
                          <Ban size={14} />
                        </button>
                      )}

                      <button
                        onClick={() => {
                          if (confirm(`Delete ${u.full_name}? This cannot be undone.`)) deleteUser(u.id);
                        }}
                        className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                        title="Delete user"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "Groups" && (
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DDD4]">
              <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
                Groups ({groups.length})
              </h3>
              <GroupModal seasons={seasons} companies={companies} onSave={fetchAll} />
            </div>
            <div className="divide-y divide-[#E2DDD4]">
              {groups.length === 0 ? (
                <div className="text-center py-12 text-stone-400">
                  <Hash size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No groups yet</p>
                </div>
              ) : (
                groups.map((g) => (
                  <GroupRow key={g.id} group={g} users={users} onSave={fetchAll} messages={messages} />
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "Companies" && (
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DDD4]">
              <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
                Companies ({companies.length})
              </h3>
              <CompanyModal seasons={seasons} onSave={fetchAll} />
            </div>
            <div className="divide-y divide-[#E2DDD4]">
              {companies.length === 0 ? (
                <div className="text-center py-12 text-stone-400">
                  <Building2 size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No companies yet</p>
                </div>
              ) : (
                companies.map((c) => (
                  <div key={c.id} className="px-6 py-4 hover:bg-[#FDF8F0] transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[#0A0A0F]">{c.name}</p>
                        <p className="text-xs text-stone-400 mt-0.5">
                          {c.seasons?.name} · {c.industry || "No industry"}
                        </p>
                        {c.problem_statement && (
                          <p className="text-sm text-stone-600 mt-2 leading-relaxed">{c.problem_statement}</p>
                        )}
                      </div>
                      <button
                        onClick={async () => {
                          if (confirm(`Delete company "${c.name}"?`)) {
                            await supabase.from("companies").delete().eq("id", c.id);
                            fetchAll();
                          }
                        }}
                        className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors shrink-0"
                        title="Delete company"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "Messages" && (
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DDD4]">
              <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
                All Messages ({filteredMessages.length})
              </h3>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search messages..."
                  className="pl-8 pr-4 py-2 text-sm border border-[#E2DDD4] rounded-xl bg-[#FDF8F0] outline-none focus:border-[#0A0A0F] w-56 max-w-[60vw]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E2DDD4] max-h-112 overflow-y-auto md:max-h-128">
              {filteredMessages.length === 0 ? (
                <div className="text-center py-12 text-stone-400">
                  <MessageSquare size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No messages found</p>
                </div>
              ) : (
                filteredMessages.map((m) => (
                  <div key={m.id} className="px-6 py-4 hover:bg-[#FDF8F0] transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 bg-[#0A0A0F] rounded-full flex items-center justify-center shrink-0">
                          <span className="text-[#FEFCF8] text-xs font-semibold">
                            {m.sender?.full_name?.[0]?.toUpperCase() || "?"}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-sm text-[#0A0A0F]">{m.sender?.full_name || "Unknown"}</p>
                            <span className="text-xs text-stone-400">in</span>
                            <span className="text-xs font-medium bg-[#FAF0DC] text-[#0A0A0F] px-2 py-0.5 rounded-full">
                              {m.groups?.name || "Unknown Group"}
                            </span>
                            <span className="text-xs text-stone-400 flex items-center gap-1">
                              <Clock size={10} />
                              {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                            </span>
                          </div>

                          {m.message_type === "text" && <p className="text-sm text-stone-700 mt-1 wrap-break-word">{m.content}</p>}
                          {m.message_type === "image" && (
                            <div className="mt-2">
                              <img src={m.file_url} alt="" className="w-32 h-24 object-cover rounded-lg" />
                            </div>
                          )}
                          {m.message_type === "voice" && (
                            <div className="mt-1 flex items-center gap-2 text-xs text-stone-500">🎤 Voice note</div>
                          )}
                          {(m.message_type === "link" || m.message_type === "video_link") && (
                            <a
                              href={m.content}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-500 underline mt-1 block break-all"
                            >
                              {m.content}
                            </a>
                          )}
                          {m.message_type === "file" && <p className="text-xs text-stone-500 mt-1">📎 {m.file_name}</p>}

                          {m.message_reads?.length > 0 ? (
                            <div className="mt-2 flex items-center gap-1 flex-wrap">
                              <Eye size={11} className="text-stone-400" />
                              <span className="text-xs text-stone-400">Seen by:</span>
                              {m.message_reads.map((r, i) => (
                                <span key={i} className="text-xs bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                                  {r.profiles?.full_name || "Unknown"}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-stone-300 mt-1 flex items-center gap-1">
                              <Eye size={10} /> Not seen yet
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (confirm("Delete this message?")) deleteMessage(m.id);
                        }}
                        className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors shrink-0"
                        title="Delete message"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "Applications" && (
          <div className="card p-0 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2DDD4]">
              <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
                Applications · {applications.filter((a) => a.status === "pending").length} pending
              </h3>
            </div>

            <div className="divide-y divide-[#E2DDD4]">
              {applications.length === 0 ? (
                <div className="text-center py-12 text-stone-400">No applications yet</div>
              ) : (
                applications.map((a) => (
                  <div key={a.id} className="px-6 py-5 hover:bg-[#FDF8F0] transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <p className="font-semibold text-[#0A0A0F]">{a.team_name}</p>
                          <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${statusColor[a.status]}`}>{a.status}</span>
                        </div>
                        <p className="text-sm text-stone-500">
                          <User size={12} className="inline mr-1" />
                          {a.leader_name} · {a.leader_email}
                          {a.leader_phone && ` · ${a.leader_phone}`}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-stone-400">
                          <span>👥 {a.team_size} members</span>
                          {a.preferred_company_type && <span>🏢 {a.preferred_company_type}</span>}
                          {a.seasons?.name && <span>📅 {a.seasons.name}</span>}
                        </div>

                        {a.skills?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {a.skills.map((s) => (
                              <span key={s} className="text-xs bg-[#FAF0DC] text-[#0A0A0F] px-2 py-0.5 rounded-full">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}

                        {a.motivation && <p className="text-sm text-stone-600 mt-2 leading-relaxed">{a.motivation}</p>}

                        <div className="flex gap-3 mt-2 flex-wrap">
                          {a.github_url && (
                            <a href={a.github_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 underline">
                              GitHub
                            </a>
                          )}
                          {a.portfolio_url && (
                            <a href={a.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 underline">
                              Portfolio
                            </a>
                          )}
                        </div>
                      </div>

                      {a.status === "pending" && (
                        <div className="flex flex-col gap-2 shrink-0">
                          <button
                            onClick={() => updateApplicationStatus(a.id, "accepted")}
                            className="text-xs bg-green-600 text-white px-4 py-2 rounded-xl hover:bg-green-700 transition-colors flex items-center gap-1"
                          >
                            <CheckCircle size={12} /> Accept
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(a.id, "rejected")}
                            className="text-xs bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 transition-colors flex items-center gap-1"
                          >
                            <X size={12} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "Broadcast" && (
          <BroadcastPanel groups={groups} onBroadcast={broadcastToAll} />
        )}
      </div>
    </div>
  );
}

function SeasonModal({ onSave }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    year: "",
    start_date: "",
    end_date: "",
    status: "upcoming",
    description: "",
  });
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!form.name) {
      toast.error("Season name required");
      return;
    }
    setLoading(true);
    const seasonData = {
      name: form.name,
      year: form.year,
      start_date: form.start_date,
      end_date: form.end_date,
      status: form.status,
      description: form.description,
    };
    const { error } = await supabase.from("seasons").insert(seasonData);
    if (error) toast.error(error.message);
    else {
      toast.success("Season created!");
      setOpen(false);
      setForm({
        name: "",
        year: "",
        start_date: "",
        end_date: "",
        status: "upcoming",
        description: "",
      });
      onSave();
    }
    setLoading(false);
  }

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
        <Plus size={16} /> New Season
      </button>
    );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
      >
        <h3
          style={{ fontFamily: "'Clash Display', sans-serif" }}
          className="font-bold text-xl mb-4 text-[#0A0A0F]"
        >
          Create Season
        </h3>
        <div className="space-y-3">
          <input className="input-base" placeholder="Season name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="input-base" type="number" placeholder="Year" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input-base" type="date" placeholder="Start date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} />
            <input className="input-base" type="date" placeholder="End date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} />
          </div>
          <select className="input-base" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
            <option value="upcoming">Upcoming</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <textarea className="input-base" rows={3} placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={handleSave} disabled={loading} className="btn-primary flex-1">
            {loading ? "Saving..." : "Create Season"}
          </button>
          <button onClick={() => setOpen(false)} className="flex-1 border border-[#E2DDD4] rounded-xl py-2 hover:bg-[#FDF8F0] transition-colors">
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function CompanyModal({ seasons, onSave }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", season_id: "", industry: "", problem_statement: "" });
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!form.name) { toast.error("Company name required"); return; }
    setLoading(true);
    const { error } = await supabase.from("companies").insert(form);
    if (error) toast.error(error.message);
    else { toast.success("Company added!"); setOpen(false); onSave(); }
    setLoading(false);
  }

  if (!open) return (
    <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
      <Plus size={16} /> Add Company
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-bold text-xl mb-4 text-[#0A0A0F]">
          Add Company
        </h3>
        <div className="space-y-3">
          <input className="input-base" placeholder="Company name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select className="input-base" value={form.season_id} onChange={e => setForm({ ...form, season_id: e.target.value })}>
            <option value="">Select season</option>
            {seasons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input className="input-base" placeholder="Industry (e.g. FinTech)" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} />
          <textarea className="input-base" rows={3} placeholder="Problem statement" value={form.problem_statement} onChange={e => setForm({ ...form, problem_statement: e.target.value })} />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={handleSave} disabled={loading} className="btn-primary flex-1">
            {loading ? "Saving..." : "Add Company"}
          </button>
          <button onClick={() => setOpen(false)} className="flex-1 border border-[#E2DDD4] rounded-xl py-2 hover:bg-[#FDF8F0] transition-colors">Cancel</button>
        </div>
      </motion.div>
    </div>
  );
}

function GroupModal({ seasons, companies, onSave }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", season_id: "", company_id: "", description: "" });
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!form.name) { toast.error("Group name required"); return; }
    setLoading(true);
    const { error } = await supabase.from("groups").insert(form);
    if (error) toast.error(error.message);
    else { toast.success("Group created!"); setOpen(false); onSave(); }
    setLoading(false);
  }

  if (!open) return (
    <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
      <Plus size={16} /> New Group
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-bold text-xl mb-4 text-[#0A0A0F]">
          Create Group
        </h3>
        <div className="space-y-3">
          <input className="input-base" placeholder="Group / Team name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <select className="input-base" value={form.season_id} onChange={e => setForm({ ...form, season_id: e.target.value })}>
            <option value="">Select season</option>
            {seasons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select className="input-base" value={form.company_id} onChange={e => setForm({ ...form, company_id: e.target.value })}>
            <option value="">Select company (optional)</option>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <textarea className="input-base" rows={2} placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={handleSave} disabled={loading} className="btn-primary flex-1">
            {loading ? "Saving..." : "Create Group"}
          </button>
          <button onClick={() => setOpen(false)} className="flex-1 border border-[#E2DDD4] rounded-xl py-2 hover:bg-[#FDF8F0] transition-colors">Cancel</button>
        </div>
      </motion.div>
    </div>
  );
}



function AddUserToGroupModal({ groupId, users, onSave }) {
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd() {
    if (!selectedUser) { toast.error("Select a user"); return; }
    setLoading(true);
    const { data: season } = await supabase.from("groups").select("season_id").eq("id", groupId).single();
    const { error } = await supabase.from("group_members").insert({
      group_id: groupId, user_id: selectedUser, season_id: season?.season_id,
    });
    if (error) toast.error(error.message);
    else { toast.success("Member added!"); setOpen(false); onSave(); }
    setLoading(false);
  }

  if (!open) return (
    <button onClick={e => { e.stopPropagation(); setOpen(true); }}
      className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#0A0A0F] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#FAF0DC]">
      <UserPlus size={14} /> Add Member
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-bold text-lg mb-4 text-[#0A0A0F]">
          Add Member
        </h3>
        <select className="input-base mb-4" value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
          <option value="">Select user</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.full_name} ({u.email})</option>)}
        </select>
        <div className="flex gap-3">
          <button onClick={handleAdd} disabled={loading} className="btn-primary flex-1">
            {loading ? "Adding..." : "Add Member"}
          </button>
          <button onClick={() => setOpen(false)} className="flex-1 border border-[#E2DDD4] rounded-xl py-2 hover:bg-[#FDF8F0] transition-colors">
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function BroadcastPanel({ groups, onBroadcast }) {
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("all");
  const [specificGroup, setSpecificGroup] = useState("");
  const [sending, setSending] = useState(false);


  async function handleBroadcast() {
    if (!message.trim()) { toast.error("Write a message first"); return; }
    if (target === "specific" && !specificGroup) { toast.error("Select a group"); return; }
    setSending(true);
    await onBroadcast(message.trim(), target === "specific" ? specificGroup : null);
    setMessage("");
    setSending(false);
  }

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#FF6B35" }}>
          <Megaphone size={18} className="text-white" />
        </div>
        <div>
          <h3 style={{ fontFamily: "'Clash Display', sans-serif" }} className="font-semibold text-[#0A0A0F]">
            Broadcast Message
          </h3>
          <p className="text-xs text-stone-400">Send announcements to groups</p>
        </div>
      </div>
      <div className="space-y-4 max-w-lg">
        <div>
          <label className="block text-sm font-semibold mb-2 text-[#0A0A0F]">Target</label>
          <div className="flex gap-3">
            {["all", "specific"].map(t => (
              <button key={t} onClick={() => setTarget(t)}
                className="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all"
                style={{
                  background: target === t ? "#0A0A0F" : "white",
                  color: target === t ? "#FEFCF8" : "#78716c",
                  borderColor: target === t ? "#0A0A0F" : "#E2DDD4",
                }}>
                {t === "all" ? "All Groups" : "Specific Group"}
              </button>
            ))}
          </div>
        </div>
        {target === "specific" && (
          <select className="input-base" value={specificGroup} onChange={e => setSpecificGroup(e.target.value)}>
            <option value="">Choose group</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        )}
        <div>
          <label className="block text-sm font-semibold mb-2 text-[#0A0A0F]">Message</label>
          <textarea className="input-base" rows={5} placeholder="Write your announcement..."
            value={message} onChange={e => setMessage(e.target.value)} />
        </div>
        <button onClick={handleBroadcast} disabled={sending || !message.trim()}
          className="btn-accent flex items-center justify-center gap-2 w-full"
          style={{ opacity: sending || !message.trim() ? 0.5 : 1 }}>
          <Send size={16} />
          {sending ? "Sending..." : target === "all" ? `Broadcast to All ${groups.length} Groups` : "Send to Group"}
        </button>
      </div>
    </div>
  );
}