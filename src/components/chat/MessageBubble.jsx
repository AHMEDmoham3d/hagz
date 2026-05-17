import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reply, Download, ExternalLink, Mic } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "../../contexts/AuthContext";

export default function MessageBubble({ message, onReply }) {
  const { user } = useAuth();
  const isMine = message.sender_id === user?.id;
  const [showActions, setShowActions] = useState(false);

  const timeAgo = formatDistanceToNow(new Date(message.created_at), { addSuffix: true });

  function renderContent() {
    switch (message.message_type) {
      case "image":
        return (
          <div className="overflow-hidden rounded-xl max-w-xs">
            <img
              src={message.file_url}
              alt="shared image"
              className="w-full object-cover hover:scale-105 transition-transform duration-300"
            />
            {message.content && (
              <p className={`mt-2 text-sm ${isMine ? "text-cream-200" : "text-ink-700"}`}>
                {message.content}
              </p>
            )}
          </div>
        );

      case "voice":
        return (
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl min-w-[200px]\r\n                          ${isMine ? "bg-ink-700" : "bg-stone-200"}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0\r\n                            ${isMine ? "bg-accent-primary" : "bg-ink-900"}`}
            >
              <Mic size={14} className={isMine ? "text-ink-900" : "text-cream-50"} />
            </div>
            <div className="flex-1">
              <audio controls src={message.file_url} className="w-full h-8" style={{ minWidth: 160 }} />
            </div>
          </div>
        );

      case "video_link":
        return (
          <a
            href={message.content}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border\r\n                       hover:opacity-80 transition-opacity\r\n                       ${isMine ? "border-ink-600 text-accent-primary" : "border-border text-accent-secondary"}`}
          >
            <ExternalLink size={14} />
            <span className="text-sm underline break-all">{message.content}</span>
          </a>
        );

      case "file":
        return (
          <a
            href={message.file_url}
            download={message.file_name}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border\r\n                       hover:opacity-80 transition-opacity\r\n                       ${isMine ? "border-ink-600" : "border-border"}`}
          >
            <div className="w-8 h-8 bg-accent-primary rounded-lg flex items-center justify-center">
              <Download size={14} className="text-ink-900" />
            </div>
            <div>
              <p className="text-sm font-medium">{message.file_name || "File"}</p>
              <p className="text-xs opacity-60">Click to download</p>
            </div>
          </a>
        );

      default: {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const parts = message.content?.split(urlRegex) || [];

        return (
          <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
            {parts.map((part, i) => {
              const isUrl = typeof part === "string" && urlRegex.test(part);
              urlRegex.lastIndex = 0;

              if (isUrl) {
                return (
                  <a
                    key={i}
                    href={part}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline opacity-80 hover:opacity-100"
                  >
                    {part}
                  </a>
                );
              }

              return <span key={i}>{part}</span>;
            })}
          </p>
        );
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`flex items-end gap-2 mb-4 group ${isMine ? "flex-row-reverse" : "flex-row"}`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      {!isMine && (
        <div className="w-7 h-7 bg-ink-900 rounded-full flex-shrink-0 flex items-center justify-center mb-1">
          {message.sender?.avatar_url ? (
            <img
              src={message.sender.avatar_url}
              className="w-full h-full rounded-full object-cover"
              alt=""
            />
          ) : (
            <span className="text-cream-50 text-xs font-semibold">
              {message.sender?.full_name?.[0]?.toUpperCase() || "?"}
            </span>
          )}
        </div>
      )}

      <div className={`flex flex-col max-w-[70%] ${isMine ? "items-end" : "items-start"}`}>
        {/* Sender name */}
        {!isMine && (
          <p className="text-xs font-semibold text-stone-500 mb-1 ml-1">
            {message.sender?.full_name}
          </p>
        )}

        {/* Reply preview */}
        {message.reply_to && (
          <div
            className={`mb-1 px-3 py-1.5 rounded-lg text-xs border-l-2 border-accent-primary\r\n                          ${isMine ? "bg-ink-700 text-cream-200" : "bg-stone-100 text-stone-500"}`}
          >
            <span className="font-semibold">{message.reply_to.sender?.full_name}: </span>
            {message.reply_to.content?.slice(0, 60)}...
          </div>
        )}

        {/* Message content */}
        <div className={`relative px-4 py-2.5 ${isMine ? "msg-sent" : "msg-received"}`}>{renderContent()}</div>

        {/* Time */}
        <p className="text-xs text-stone-400 mt-1 mx-1">{timeAgo}</p>
      </div>

      {/* Action button */}
      <AnimatePresence>
        {showActions && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => onReply(message)}
            className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 transition-colors mb-6"
          >
            <Reply size={14} className="text-stone-600" />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

