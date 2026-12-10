import { Mail, Search } from "lucide-react";
import { motion } from "motion/react";
import { useContext, useEffect, useState } from "react";
import { Link, useLoaderData, useRouteLoaderData } from "react-router";
import dpp from "../../assets/dpp.jpg";
import { FadeIn } from "../../component/MotionPrimitives";
import { socketContext } from "../../contexProvider";
import { getAssetUrl } from "../../lib/baseUrl";

function formatTimestamp(dateStr) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InboxPage() {
  const {
    conversations: initialConversations = [],
    totalUnreadCount,
    error: loaderError,
  } = useLoaderData() || {};
  const { user: currentUser, allEmployee = [] } =
    useRouteLoaderData("home") || {};
  const { socket, setUnreadCount } = useContext(socketContext);

  const [liveUpdates, setLiveUpdates] = useState({
    base: initialConversations,
    entries: {},
    readIds: {},
  });
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (typeof totalUnreadCount === "number") {
      setUnreadCount(totalUnreadCount);
    }
  }, [totalUnreadCount, setUnreadCount]);

  useEffect(() => {
    if (!socket || !currentUser?._id) return;

    const currentUserId = String(currentUser._id);

    const handleReceiveMessage = (message) => {
      const senderId = String(message.sender?._id || message.sender);
      const receiverId = String(message.receiver?._id || message.receiver);
      const isIncoming = receiverId === currentUserId;
      const otherParticipant = isIncoming ? message.sender : message.receiver;
      const otherId = String(otherParticipant?._id || otherParticipant);

      if (!otherParticipant || otherId === currentUserId) return;

      setLiveUpdates((prev) => {
        const baseMatches = prev.base === initialConversations;
        const currentEntries = baseMatches ? prev.entries : {};
        const prevEntry = currentEntries[otherId];
        const baseEntry = initialConversations.find(
          (item) => String(item.participant?._id) === otherId,
        );
        const currentUnread =
          prevEntry?.unreadCount ?? baseEntry?.unreadCount ?? 0;

        return {
          base: initialConversations,
          readIds: baseMatches ? prev.readIds : {},
          entries: {
            ...currentEntries,
            [otherId]: {
              participant: otherParticipant,
              lastMessage: {
                _id: message._id,
                content: message.content,
                sender: senderId,
                receiver: receiverId,
                isRead: message.isRead,
                createdAt: message.createdAt,
              },
              unreadCount: isIncoming ? currentUnread + 1 : currentUnread,
            },
          },
        };
      });
    };

    const handleRead = ({ byUserId }) => {
      setLiveUpdates((prev) => {
        const baseMatches = prev.base === initialConversations;
        return {
          base: initialConversations,
          entries: baseMatches ? prev.entries : {},
          readIds: {
            ...(baseMatches ? prev.readIds : {}),
            [String(byUserId)]: true,
          },
        };
      });
    };

    socket.on("message:receive", handleReceiveMessage);
    socket.on("message:read", handleRead);

    return () => {
      socket.off("message:receive", handleReceiveMessage);
      socket.off("message:read", handleRead);
    };
  }, [socket, currentUser?._id, initialConversations]);

  const activeEntries =
    liveUpdates.base === initialConversations ? liveUpdates.entries : {};
  const activeReadIds =
    liveUpdates.base === initialConversations ? liveUpdates.readIds : {};

  const mergedByParticipant = new Map(
    initialConversations.map((item) => [
      String(item.participant?._id),
      item,
    ]),
  );
  for (const [id, entry] of Object.entries(activeEntries)) {
    mergedByParticipant.set(id, entry);
  }

  const conversations = Array.from(mergedByParticipant.values())
    .map((item) => {
      const pid = String(item.participant?._id);
      if (activeReadIds[pid]) {
        return {
          ...item,
          lastMessage: { ...item.lastMessage, isRead: true },
        };
      }
      return item;
    })
    .sort(
      (a, b) =>
        new Date(b.lastMessage?.createdAt || 0) -
        new Date(a.lastMessage?.createdAt || 0),
    );

  const currentUserId = currentUser?._id ? String(currentUser._id) : "";
  const query = searchTerm.trim().toLowerCase();

  const filteredConversations = conversations.filter((item) => {
    if (!query) return true;
    const name = item.participant?.name?.toLowerCase() || "";
    const role = item.participant?.role?.title?.toLowerCase() || "";
    return name.includes(query) || role.includes(query);
  });

  const existingPartnerIds = new Set(
    conversations.map((item) => String(item.participant?._id)),
  );

  const otherEmployees = allEmployee.filter((emp) => {
    const empId = String(emp._id);
    if (empId === currentUserId) return false;
    if (!query) return !existingPartnerIds.has(empId);
    const name = emp.name?.toLowerCase() || "";
    const role = emp.role?.title?.toLowerCase() || "";
    return name.includes(query) || role.includes(query);
  });

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-800">
            Inbox
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Your private conversations across PeopleFlow.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search people or roles..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>
      </div>

      {loaderError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loaderError}
        </div>
      )}

      {/* Conversations */}
      <FadeIn>
        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="text-base font-bold text-gray-800">Messages</h2>
          </div>

          {filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-3 rounded-2xl bg-primary/10 p-3 text-primary">
                <Mail size={24} />
              </div>
              <p className="text-sm font-semibold text-gray-700">
                No conversations yet
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Select a colleague below to start messaging.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredConversations.map(
                ({ participant, lastMessage, unreadCount }, index) => {
                  const isSentByMe =
                    String(lastMessage?.sender) === currentUserId;

                  return (
                    <motion.div
                      key={participant._id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(index * 0.03, 0.2),
                      }}
                    >
                      <Link
                        to={`/message/${participant._id}`}
                        className="group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#f3f8fc] sm:gap-4 sm:px-6 sm:py-4"
                      >
                        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                          <img
                            src={
                              participant.img
                                ? getAssetUrl(participant.img)
                                : dpp
                            }
                            alt={participant.name}
                            className="h-11 w-11 shrink-0 rounded-full border border-gray-200 object-cover transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12"
                          />

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              <h3 className="truncate text-sm font-bold text-gray-800 capitalize transition-colors group-hover:text-primary">
                                {participant.name}
                              </h3>
                              {participant.role?.title && (
                                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary capitalize">
                                  {participant.role.title}
                                </span>
                              )}
                            </div>

                            <p
                              className={`mt-1 truncate text-xs ${
                                unreadCount > 0
                                  ? "font-semibold text-gray-800"
                                  : "text-gray-500"
                              }`}
                            >
                              {isSentByMe ? "You: " : ""}
                              {lastMessage?.content}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <span className="text-[11px] text-gray-400">
                            {formatTimestamp(lastMessage?.createdAt)}
                          </span>

                          {unreadCount > 0 && (
                            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                      </Link>
                    </motion.div>
                  );
                },
              )}
            </div>
          )}
        </section>
      </FadeIn>

      {/* Start a new conversation */}
      {otherEmployees.length > 0 && (
        <FadeIn delay={0.07}>
          <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
            <div className="border-b border-gray-100 px-6 py-4">
              <h2 className="text-base font-bold text-gray-800">
                Start a Conversation
              </h2>
              <p className="mt-0.5 text-xs text-gray-400">
                Message any employee or HR team member directly.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {otherEmployees.map((emp) => (
                <motion.div
                  key={emp._id}
                  whileHover={{ y: -2, transition: { duration: 0.16 } }}
                >
                  <Link
                    to={`/message/${emp._id}`}
                    className="group flex items-center gap-3 rounded-xl border border-gray-200 bg-[#f9fbfd] p-3 transition-all duration-150 hover:border-primary/40 hover:bg-white hover:shadow-xs"
                  >
                    <img
                      src={emp.img ? getAssetUrl(emp.img) : dpp}
                      alt={emp.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover transition-transform duration-150 group-hover:scale-[1.03]"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-800 capitalize transition-colors group-hover:text-primary">
                        {emp.name}
                      </p>
                      <p className="truncate text-xs text-gray-500 capitalize">
                        {emp.role?.title}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        </FadeIn>
      )}
    </div>
  );
}
