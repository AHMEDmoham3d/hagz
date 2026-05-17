import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Paperclip, Mic, MicOff, Image, Link2, X, CornerUpLeft
} from "lucide-react";
import { supabase, BUCKETS, uploadFile } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";
import toast from "react-hot-toast";

export default function MessageInput({ onSend, replyTo, onCancelReply, disabled }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const handleSend = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed && !uploading) return;
    setText("");
    await onSend({ content: trimmed, type: "text", replyToId: replyTo?.id });
    if (replyTo) onCancelReply();
  }, [text, onSend, replyTo, onCancelReply]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const isImage = file.type.startsWith("image/");
      const bucket = isImage ? BUCKETS.MEDIA : BUCKETS.MEDIA;
      const url = await uploadFile(bucket, path, file);
      await onSend({
        content: file.name,
        type: isImage ? "image" : "file",
        fileUrl: url,
        fileName: file.name,
      });
      toast.success("File sent!");
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: "audio/webm" });
        setUploading(true);
        try {
          const path = `voices/${user.id}/${Date.now()}.webm`;
          const url = await uploadFile(BUCKETS.MEDIA, path, file);
          await onSend({ content: "", type: "voice", fileUrl: url });
          toast.success("Voice note sent!");
        } catch {
          toast.error("Voice upload failed");
        } finally {
          setUploading(false);
        }
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const sendLink = async () => {
    if (!linkUrl.trim()) return;
    await onSend({
      content: linkUrl.trim(),
      type: linkUrl.match(/youtube|vimeo|youtu\.be/i) ? "video_link" : "link",
    });
    setLinkUrl("");
    setShowLinkInput(false);
  };

  return (
    <div className="border-t border-border bg-cream-50 px-4 py-3">
      {/* Reply preview */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-between bg-cream-200 rounded-xl px-3 py-2 mb-2"
          >
            <div className="flex items-center gap-2">
              <CornerUpLeft size={14} className="text-stone-500" />
              <div>
                <p className="text-xs font-semibold text-ink-900">{replyTo.sender?.full_name}</p>
                <p className="text-xs text-stone-500 truncate max-w-xs">
                  {replyTo.content?.slice(0, 80)}
                </p>
              </div>
            </div>
            <button onClick={onCancelReply} className="p-1 hover:bg-cream-50 rounded-lg transition-colors">
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Link input */}
      <AnimatePresence>
        {showLinkInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex gap-2 mb-2"
          >
            <input
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Paste a link or YouTube URL..."
              className="input-base text-sm py-2"
              onKeyDown={(e) => e.key === "Enter" && sendLink()}
              autoFocus
            />
            <button onClick={sendLink} className="btn-primary py-2 px-4 text-sm">
              Send
            </button>
            <button
              onClick={() => setShowLinkInput(false)}
              className="p-2 hover:bg-cream-200 rounded-xl transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main input row */}
      <div className="flex items-end gap-2">
        {/* Attachments */}
        <div className="flex gap-1">
          <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || disabled}
            className="p-2 rounded-xl hover:bg-cream-200 transition-colors text-stone-500 
                       hover:text-ink-900 disabled:opacity-40"
          >
            <Paperclip size={18} />
          </button>
          <button
            onClick={() => setShowLinkInput(!showLinkInput)}
            disabled={disabled}
            className="p-2 rounded-xl hover:bg-cream-200 transition-colors text-stone-500 
                       hover:text-ink-900 disabled:opacity-40"
          >
            <Link2 size={18} />
          </button>
        </div>

        {/* Text area */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? "Recording..." : "Type a message..."}
            disabled={isRecording || uploading || disabled}
            rows={1}
            className="w-full px-4 py-2.5 rounded-2xl border border-border bg-white
                       font-body text-ink-900 placeholder-stone-400 resize-none
                       focus:outline-none focus:ring-2 focus:ring-ink-900 focus:border-transparent
                       transition-all duration-200 leading-relaxed"
            style={{ minHeight: 44, maxHeight: 120 }}
          />
          {uploading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-ink-900 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Voice/Send */}
        {text.trim() ? (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleSend}
            disabled={disabled}
            className="w-10 h-10 bg-ink-900 rounded-2xl flex items-center justify-center 
                       hover:bg-ink-700 transition-colors flex-shrink-0 disabled:opacity-40"
          >
            <Send size={16} className="text-cream-50" />
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.9 }}
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            onTouchStart={startRecording}
            onTouchEnd={stopRecording}
            disabled={disabled}
            className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0
                        transition-all ${isRecording
                          ? "bg-red-500 animate-pulse-soft"
                          : "bg-cream-200 hover:bg-cream-100"
                        }`}
          >
            {isRecording ? (
              <MicOff size={16} className="text-white" />
            ) : (
              <Mic size={16} className="text-ink-900" />
            )}
          </motion.button>
        )}
      </div>
    </div>
  );
}