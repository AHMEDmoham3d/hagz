import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";

export function useGroupChat(groupId) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const channelRef = useRef(null);

  useEffect(() => {
    if (!groupId) return;
    fetchMessages();
    subscribeToMessages();

    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [groupId]);

  async function fetchMessages() {
    setLoading(true);
    const { data, error } = await supabase
      .from("messages")
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url),
        reply_to:messages!messages_reply_to_id_fkey(id, content, sender:profiles!messages_sender_id_fkey(full_name))
      `)
      .eq("group_id", groupId)
      .order("created_at", { ascending: true })
      .limit(100);

    if (!error) setMessages(data || []);
    setLoading(false);
  }

  function subscribeToMessages() {
    channelRef.current = supabase
      .channel(`group:${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `group_id=eq.${groupId}`,
        },
        async (payload) => {
          // Fetch full message with joins
          const { data } = await supabase
            .from("messages")
            .select(`
              *,
              sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url),
              reply_to:messages!messages_reply_to_id_fkey(id, content, sender:profiles!messages_sender_id_fkey(full_name))
            `)
            .eq("id", payload.new.id)
            .single();

          if (data) {
            setMessages((prev) => [...prev, data]);
          }
        }
      )
      .subscribe();
  }

  const sendMessage = useCallback(
    async ({ content, type = "text", fileUrl = null, fileName = null, replyToId = null }) => {
      if (!user || !groupId) return;
      setSending(true);
      try {
        const { error } = await supabase.from("messages").insert({
          group_id: groupId,
          sender_id: user.id,
          content,
          message_type: type,
          file_url: fileUrl,
          file_name: fileName,
          reply_to_id: replyToId,
        });
        if (error) throw error;
      } finally {
        setSending(false);
      }
    },
    [user, groupId]
  );

  return { messages, loading, sending, sendMessage, refetch: fetchMessages };
}

export function useDirectMessages(otherUserId) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const channelRef = useRef(null);

  useEffect(() => {
    if (!otherUserId || !user) return;
    fetchDMs();
    subscribeToDMs();
    markAsRead();

    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [otherUserId, user]);

  async function fetchDMs() {
    setLoading(true);
    const { data } = await supabase
      .from("direct_messages")
      .select(`
        *,
        sender:profiles!direct_messages_sender_id_fkey(id, full_name, avatar_url)
      `)
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true });

    setMessages(data || []);
    setLoading(false);
  }

  function subscribeToDMs() {
    channelRef.current = supabase
      .channel(`dm:${[user.id, otherUserId].sort().join("-")}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "direct_messages",
        },
        async (payload) => {
          const msg = payload.new;
          if (
            (msg.sender_id === user.id && msg.receiver_id === otherUserId) ||
            (msg.sender_id === otherUserId && msg.receiver_id === user.id)
          ) {
            const { data } = await supabase
              .from("direct_messages")
              .select(`*, sender:profiles!direct_messages_sender_id_fkey(id, full_name, avatar_url)`)
              .eq("id", msg.id)
              .single();
            if (data) setMessages((prev) => [...prev, data]);
          }
        }
      )
      .subscribe();
  }

  async function markAsRead() {
    await supabase
      .from("direct_messages")
      .update({ is_read: true })
      .eq("sender_id", otherUserId)
      .eq("receiver_id", user.id)
      .eq("is_read", false);
  }

  async function sendDM({ content, type = "text", fileUrl = null }) {
    const { error } = await supabase.from("direct_messages").insert({
      sender_id: user.id,
      receiver_id: otherUserId,
      content,
      message_type: type,
      file_url: fileUrl,
    });
    if (error) throw error;
  }

  return { messages, loading, sendDM };
}