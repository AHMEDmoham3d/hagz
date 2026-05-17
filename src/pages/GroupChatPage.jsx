import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import ChatWindow from "../components/chat/ChatWindow";
import Navbar from "../components/layout/Navbar";
import toast from "react-hot-toast";

export default function GroupChatPage() {
  const { groupId } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [authorized, setAuthorized] = useState(null);

  useEffect(() => {
    checkAccess();
  }, [groupId, user]);

  async function checkAccess() {
    if (!user) return;

    // Admin has access to all
    if (isAdmin) {
      const { data } = await supabase
        .from("groups")
        .select("*, companies(name, logo_url), seasons(name, status)")
        .eq("id", groupId)
        .single();
      setGroup(data);
      setAuthorized(true);
      return;
    }

    // Check membership
    const { data: membership, error } = await supabase
      .from("group_members")
      .select("*, groups(id, name, companies(name), seasons(name, status))")
      .eq("group_id", groupId)
      .eq("user_id", user.id)
      .single();

    if (error || !membership) {
      toast.error("You don't have access to this group");
      navigate("/dashboard");
      return;
    }

    // Check if season is active
    if (membership.groups?.seasons?.status !== "active") {
      toast.error("This group's season is not active");
      navigate("/dashboard");
      return;
    }

    setGroup(membership.groups);
    setAuthorized(true);
  }

  if (authorized === null) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-ink-900 border-t-accent-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col" style={{ height: "calc(100vh - 65px)" }}>
        <ChatWindow
          groupId={groupId}
          groupName={group?.name}
          companyName={group?.companies?.name}
        />
      </div>
    </div>
  );
}