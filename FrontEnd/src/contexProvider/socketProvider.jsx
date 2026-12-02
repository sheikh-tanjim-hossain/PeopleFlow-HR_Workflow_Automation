import { useCallback, useContext, useEffect, useState } from "react";
import api from "../lib/axios";
import socket from "../lib/socket";
import { socketContext, userContext } from ".";

export default function SocketProvider({ children }) {
  const { user } = useContext(userContext);
  const [unreadCount, setUnreadCount] = useState(0);

  const userId = user?._id ? String(user._id) : null;

  const refreshUnreadCount = useCallback(async () => {
    if (!userId) return;
    try {
      const response = await api.get("/messages/unread-count");
      setUnreadCount(response.data?.data?.unreadCount ?? 0);
    } catch (error) {
      console.error("Failed to fetch unread message count:", error);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      if (socket.connected) {
        socket.disconnect();
      }
      return;
    }

    let isActive = true;

    const loadInitialUnread = async () => {
      try {
        const response = await api.get("/messages/unread-count");
        if (isActive) {
          setUnreadCount(response.data?.data?.unreadCount ?? 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread message count:", error);
      }
    };

    const handleUnreadUpdate = (payload) => {
      if (typeof payload?.unreadCount === "number") {
        setUnreadCount(payload.unreadCount);
      }
    };

    const handleConnect = () => {
      loadInitialUnread();
    };

    socket.on("connect", handleConnect);
    socket.on("message:unreadCount", handleUnreadUpdate);

    if (!socket.connected) {
      socket.connect();
    } else {
      loadInitialUnread();
    }

    return () => {
      isActive = false;
      socket.off("connect", handleConnect);
      socket.off("message:unreadCount", handleUnreadUpdate);
    };
  }, [userId]);

  const effectiveUnreadCount = userId ? unreadCount : 0;

  return (
    <socketContext.Provider
      value={{
        socket,
        unreadCount: effectiveUnreadCount,
        setUnreadCount,
        refreshUnreadCount,
      }}
    >
      {children}
    </socketContext.Provider>
  );
}
