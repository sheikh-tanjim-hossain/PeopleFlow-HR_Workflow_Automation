import { ArrowLeft, Send } from "lucide-react";
import { motion } from "motion/react";
import { useContext, useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
  useLoaderData,
  useParams,
  useRouteLoaderData,
} from "react-router";
import dpp from "../../assets/dpp.jpg";
import { socketContext } from "../../contexProvider";
import api from "../../lib/axios";
import { getAssetUrl } from "../../lib/baseUrl";

function formatMessageTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessagePage() {
  const { employeeid } = useParams();
  const { user: loggedInUser } = useRouteLoaderData("loggedIn") || {};
  const {
    participant,
    messages: initialMessages = [],
    totalUnreadCount,
    error: loaderError,
  } = useLoaderData() || {};
  const { socket, setUnreadCount } = useContext(socketContext);

  const [liveState, setLiveState] = useState({
    employeeid,
    messages: [],
    markedReadByOther: false,
  });
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const messagesEndRef = useRef(null);

  const currentUserId = loggedInUser?._id ? String(loggedInUser._id) : "";

  const liveMessages =
    liveState.employeeid === employeeid ? liveState.messages : [];
  const markedReadByOther =
    liveState.employeeid === employeeid ? liveState.markedReadByOther : false;

  const messagesMap = new Map();
  for (const msg of [...initialMessages, ...liveMessages]) {
    messagesMap.set(String(msg._id), msg);
  }
  const messages = Array.from(messagesMap.values()).map((msg) =>
    markedReadByOther &&
    String(msg.sender?._id || msg.sender) === currentUserId
      ? { ...msg, isRead: true }
      : msg,
  );

  useEffect(() => {
    if (typeof totalUnreadCount === "number") {
      setUnreadCount(totalUnreadCount);
    }
  }, [totalUnreadCount, setUnreadCount]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, employeeid]);

  useEffect(() => {
    if (!socket || !currentUserId || !employeeid) return;

    const handleReceive = (incoming) => {
      const senderId = String(incoming.sender?._id || incoming.sender);
      const receiverId = String(incoming.receiver?._id || incoming.receiver);

      const belongsToConversation =
        (senderId === currentUserId && receiverId === employeeid) ||
        (senderId === employeeid && receiverId === currentUserId);

      if (!belongsToConversation) return;

      setLiveState((prev) => {
        const prevMessages =
          prev.employeeid === employeeid ? prev.messages : [];
        if (prevMessages.some((m) => String(m._id) === String(incoming._id))) {
          return prev;
        }
        return {
          employeeid,
          markedReadByOther:
            prev.employeeid === employeeid ? prev.markedReadByOther : false,
          messages: [...prevMessages, incoming],
        };
      });

      if (senderId === employeeid) {
        socket.emit("message:markRead", { senderId: employeeid });
      }
    };

    const handleRead = ({ byUserId }) => {
      if (String(byUserId) !== String(employeeid)) return;
      setLiveState((prev) => ({
        employeeid,
        messages: prev.employeeid === employeeid ? prev.messages : [],
        markedReadByOther: true,
      }));
    };

    socket.on("message:receive", handleReceive);
    socket.on("message:read", handleRead);

    return () => {
      socket.off("message:receive", handleReceive);
      socket.off("message:read", handleRead);
    };
  }, [socket, currentUserId, employeeid]);

  if (currentUserId && String(employeeid) === currentUserId) {
    return <Navigate to="/inbox" replace />;
  }

  const handleSendMessage = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

    setIsSending(true);
    setSendError("");

    const appendMessage = (savedMessage) => {
      if (!savedMessage) return;
      setLiveState((prev) => {
        const prevMessages =
          prev.employeeid === employeeid ? prev.messages : [];
        if (
          prevMessages.some((m) => String(m._id) === String(savedMessage._id))
        ) {
          return prev;
        }
        return {
          employeeid,
          markedReadByOther:
            prev.employeeid === employeeid ? prev.markedReadByOther : false,
          messages: [...prevMessages, savedMessage],
        };
      });
    };

    if (socket?.connected) {
      socket.emit(
        "message:send",
        { receiverId: employeeid, content },
        (ack) => {
          setIsSending(false);
          if (ack?.success) {
            appendMessage(ack.data);
            setDraft("");
          } else {
            setSendError(ack?.error || "Failed to send message.");
          }
        },
      );
      return;
    }

    try {
      const response = await api.post(`/messages/send/${employeeid}`, {
        content,
      });
      appendMessage(response.data?.data);
      setDraft("");
    } catch (error) {
      setSendError(
        error.response?.data?.message || "Failed to send message.",
      );
    } finally {
      setIsSending(false);
    }
  };

  if (loaderError || !participant) {
    return (
      <div className="min-h-full bg-[#f3f8fc] p-5 md:p-8">
        <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-2xs">
          <p className="text-sm font-semibold text-red-600">
            {loaderError || "Conversation unavailable."}
          </p>
          <Link
            to="/inbox"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            <ArrowLeft size={16} />
            Back to Inbox
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] min-h-[420px] flex-col bg-[#f3f8fc] p-3 sm:p-4 md:p-6 xl:h-[calc(100dvh-4rem)]">
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
        {/* Conversation Header */}
        <header className="flex items-center justify-between gap-3 border-b border-gray-100 px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              to="/inbox"
              className="shrink-0 rounded-xl border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
              title="Back to Inbox"
              aria-label="Back to Inbox"
            >
              <ArrowLeft size={18} />
            </Link>

            <Link
              to={`/profile/${participant._id}`}
              className="group flex min-w-0 items-center gap-2.5 sm:gap-3"
            >
              <img
                src={participant.img ? getAssetUrl(participant.img) : dpp}
                alt={participant.name}
                className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover transition-transform duration-150 group-hover:scale-[1.03] sm:h-11 sm:w-11"
              />

              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-gray-800 capitalize transition-colors group-hover:text-primary sm:text-base">
                  {participant.name}
                </h1>
                <p className="truncate text-xs text-gray-500 capitalize">
                  {participant.role?.title}
                  {participant.email ? ` · ${participant.email}` : ""}
                </p>
              </div>
            </Link>
          </div>

          <Link
            to={`/profile/${participant._id}`}
            className="shrink-0 rounded-xl border border-primary/25 px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/5 sm:px-3.5 sm:py-2"
          >
            View Profile
          </Link>
        </header>

        {/* Messages List */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#f9fbfd] p-3.5 sm:p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold text-gray-600">
                No messages yet
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Send a message below to start chatting with {participant.name}.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine =
                String(msg.sender?._id || msg.sender) === currentUserId;

              return (
                <motion.div
                  key={msg._id}
                  initial={{ opacity: 0, y: 6, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm shadow-2xs sm:max-w-[75%] sm:px-4 sm:py-2.5 ${
                      isMine
                        ? "rounded-br-sm bg-primary text-white"
                        : "rounded-bl-sm border border-gray-200 bg-white text-gray-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {msg.content}
                    </p>
                    <div
                      className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${
                        isMine ? "text-white/75" : "text-gray-400"
                      }`}
                    >
                      <span>{formatMessageTime(msg.createdAt)}</span>
                      {isMine && <span>{msg.isRead ? "· Seen" : "· Sent"}</span>}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Send Message Input */}
        <form
          onSubmit={handleSendMessage}
          className="border-t border-gray-100 bg-white p-3 sm:p-4"
        >
          {sendError && (
            <p className="mb-2 text-xs text-red-500">{sendError}</p>
          )}

          <div className="flex items-center gap-2 sm:gap-3">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${participant.name}...`}
              maxLength={5000}
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 sm:px-4 sm:py-3"
            />

            <motion.button
              type="submit"
              whileTap={{ scale: 0.95 }}
              disabled={!draft.trim() || isSending}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-sm font-semibold text-white shadow-xs shadow-primary/20 transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:py-3"
            >
              <Send size={16} />
              <span className="hidden sm:inline">
                {isSending ? "Sending..." : "Send"}
              </span>
            </motion.button>
          </div>
        </form>
      </div>
    </div>
  );
}
