import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGroupChat } from "../../hooks/useRealtime";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import { supabase } from "../../lib/supabase";
import { Users, Info, ArrowDown } from "lucide-react";

export default function ChatWindow({ groupId, groupName, companyName }) {
  const { messages, loading, sending, sendMessage } = useGroupChat(groupId);
  const [replyTo, setReplyTo] = useState(null);
  const [members, setMembers] = useState([]);
  const [showMembers, setShowMembers] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const bottomRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchMembers();
  }, [groupId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function fetchMembers() {
    const { data } = await supabase
      .from("group_members")
      .select("*, profiles(id, full_name, avatar_url, role)")
      .eq("group_id", groupId);
    setMembers(data || []);
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleScroll() {
    const el = containerRef.current;
    if (!el) return;
    const fromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(fromBottom > 300);
  }

  return (
    <div className="flex flex-col h-full bg-cream-50">
      {/* Chat header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-white">
        <div>
          <h2 className="font-display font-semibold text-ink-900">{groupName}</h2>
          {companyName && (
            <p className="text-xs text-stone-400 mt-0.5">Working on: {companyName}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-400">{members.length} members</span>
          <button
            onClick={() => setShowMembers(!showMembers)}
            className="p-2 rounded-xl hover:bg-cream-200 transition-colors"
          >
            <Users size={18} className="text-ink-900" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Messages */}
        <div className="flex-1 flex flex-col relative">
          <div
            ref={containerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 py-6 space-y-1"
          >
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-2 border-ink-900 border-t-accent-primary rounded-full animate-spin" />
                  <p className="text-sm text-stone-400">Loading messages...</p>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-16 h-16 bg-cream-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Info size={24} className="text-stone-400" />
                  </div>
                  <p className="font-display font-medium text-ink-900 mb-1">No messages yet</p>
                  <p className="text-sm text-stone-400">Be the first to send a message!</p>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  onReply={setReplyTo}
                />
              ))
            )}
            <div ref={bottomRef} />
          </div>

          {/* Scroll to bottom button */}
          <AnimatePresence>
            {showScrollBtn && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={scrollToBottom}
                className="absolute bottom-20 right-4 w-10 h-10 bg-ink-900 text-cream-50 
                           rounded-full shadow-lg flex items-center justify-center
                           hover:bg-ink-700 transition-colors"
              >
                <ArrowDown size={16} />
              </motion.button>
            )}
          </AnimatePresence>

          <MessageInput
            onSend={sendMessage}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(null)}
            disabled={sending}
          />
        </div>

        {/* Members panel */}
        <AnimatePresence>
          {showMembers && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 240, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l border-border bg-white overflow-hidden"
            >
              <div className="p-4">
                <p className="font-display font-semibold text-sm mb-4">Team Members</p>
                <div className="space-y-3">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-ink-900 rounded-full flex items-center justify-center flex-shrink-0">
                        {m.profiles?.avatar_url ? (
                          <img src={m.profiles.avatar_url} className="w-full h-full rounded-full object-cover" alt="" />
                        ) : (
                          <span className="text-cream-50 text-xs font-semibold">
                            {m.profiles?.full_name?.[0]?.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-ink-900">{m.profiles?.full_name}</p>
                        {m.profiles?.role === "admin" && (
                          <span className="text-xs bg-accent-primary text-ink-900 px-1.5 py-0.5 rounded font-semibold">
                            Admin
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}