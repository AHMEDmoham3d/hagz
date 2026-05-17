import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";

export function useNotifications() {
  const { user, profile } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const channelRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    fetchUnread();
    subscribeToNotifications();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [user]);

  async function fetchUnread() {
    const { data, count } = await supabase
      .from("notifications")
      .select("*, messages(content, sender_id, profiles!messages_sender_id_fkey(full_name))", { count: "exact" })
      .eq("user_id", user.id)
      .eq("is_read", false)
      .order("created_at", { ascending: false })
      .limit(20);

    setNotifications(data || []);
    setUnreadCount(count || 0);
  }

  function subscribeToNotifications() {
    channelRef.current = supabase
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setUnreadCount((c) => c + 1);
          setNotifications((prev) => [payload.new, ...prev]);
          triggerBrowserNotification(payload.new);
        }
      )
      .subscribe();
  }

  function triggerBrowserNotification(notif) {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("HackBridge — New Message", {
        body: "You have a new message in your group",
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag: `notif-${notif.id}`,
        renotify: true,
      });
    }
  }

  async function markAllRead() {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  async function requestPermission() {
    if ("Notification" in window) {
      const perm = await Notification.requestPermission();
      return perm === "granted";
    }
    return false;
  }

  return { unreadCount, notifications, markAllRead, requestPermission, refetch: fetchUnread };
}