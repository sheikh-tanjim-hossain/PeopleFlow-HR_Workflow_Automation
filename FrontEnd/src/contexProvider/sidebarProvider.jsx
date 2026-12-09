import { useCallback, useState } from "react";
import { sidebarContext } from ".";

export default function SidebarProvider({ children }) {
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleLeftSidebar = useCallback(() => {
    const isDesktop =
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1280px)").matches;

    if (isDesktop) {
      setIsDesktopSidebarOpen((prev) => !prev);
    } else {
      setIsMobileSidebarOpen((prev) => !prev);
    }
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  return (
    <sidebarContext.Provider
      value={{
        isDesktopSidebarOpen,
        isMobileSidebarOpen,
        toggleLeftSidebar,
        closeMobileSidebar,
      }}
    >
      {children}
    </sidebarContext.Provider>
  );
}
