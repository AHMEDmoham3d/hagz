import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useDirectMessages } from "../hooks/useRealtime";
import MessageBubble from "../components/chat/MessageBubble";
import MessageInput from "../components/chat/MessageInput";
import Navbar from "../components/layout/Navbar";

export default function DMPage() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { messages, loading, sendDM } = useDirectMessages(userId);
  const [otherUser, setOtherUser] = useState(null);

  useEffect(() => {
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()
      .then(({ data }) => setOtherUser(data));
  }, [userId]);

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col" style={{ height: "calc(100vh - 65px)" }}>
        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-border bg-white">
          <div className="w-10 h-10 bg-ink-900 rounded-full flex items-center justify-center">
            {otherUser?.avatar_url ? (
              <img src={otherUser.avatar_url} className="w-full h-full rounded-full object-cover" alt="" />
            ) : (
              <span className="text-cream-50 font-semibold">
                {otherUser?.full_name?.[0]?.toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="font-display font-semibold text-ink-900">{otherUser?.full_name}</p>
            <p className="text-xs text-stone-400">Direct Message</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {loading ? (
            <div className="flex justify-center pt-12">
              <div className="w-6 h-6 border-2 border-ink-900 border-t-accent-primary rounded-full animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-display font-medium text-ink-900 mb-1">No messages yet</p>
              <p className="text-sm text-stone-400">Send a message to start the conversation.</p>
            </div>
          ) : (
            messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} onReply={() => {}} />
            ))
          )}
        </div>

        <MessageInput
          onSend={({ content, type, fileUrl }) =>
            sendDM({ content, type, fileUrl })
          }
          replyTo={null}
          onCancelReply={() => {}}
          disabled={false}
        />
      </div>
    </div>
  );
}