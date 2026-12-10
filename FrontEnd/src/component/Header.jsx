import { BriefcaseBusiness, Inbox, LogOut, Menu } from "lucide-react";
import { motion } from "motion/react";
import { useContext } from "react";
import { NavLink, useNavigate } from "react-router";
import {
  sidebarContext,
  socketContext,
  userContext,
} from "../contexProvider";
import api from "../lib/axios";

export default function Header() {
  const { user, setUser } = useContext(userContext);
  const { socket, unreadCount } = useContext(socketContext);
  const {
    isDesktopSidebarOpen,
    isMobileSidebarOpen,
    toggleLeftSidebar,
  } = useContext(sidebarContext);
  const navigate = useNavigate();

  function handleLogout() {
    api
      .post("/auth/logout")
      .then((response) => {
        console.log(response.data);
        if (socket?.connected) {
          socket.disconnect();
        }
        setUser({});
        navigate("/auth/login");
      })
      .catch((err) => {
        console.log(err);
      });
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-center border-b border-white/15 bg-linear-to-r from-primary via-[#24799e] to-secondary px-4 shadow-md shadow-primary/15">
      {user?.name && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={toggleLeftSidebar}
          className="absolute left-3 rounded-xl p-1.5 text-white transition-colors hover:bg-white/15 hover:text-fourth sm:left-4 sm:p-2 lg:ml-2"
          title="Toggle left sidebar"
          aria-label="Toggle left sidebar"
          aria-expanded={isDesktopSidebarOpen || isMobileSidebarOpen}
        >
          <Menu size={24} strokeWidth={2.5} className="sm:h-6 sm:w-6" />
        </motion.button>
      )}

      <NavLink
        to="/"
        className="text-xl font-bold tracking-tight text-white transition-opacity hover:opacity-95 sm:text-2xl md:text-3xl"
      >
        PeopleFlow
      </NavLink>

      <div className="absolute right-3 flex items-center gap-1.5 sm:right-4 sm:gap-2 lg:mr-4">
        {!user?.name ? (
          <NavLink
            to="/vacancies"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-white transition sm:px-3.5 sm:py-2 ${
                isActive
                  ? "bg-white/25 shadow-xs"
                  : "hover:bg-white/15 hover:text-fourth"
              }`
            }
            title="Current Vacancies"
          >
            <BriefcaseBusiness size={18} />
            <span className="hidden md:inline">Vacancies</span>
          </NavLink>
        ) : (
          <>
            <NavLink
              to="/inbox"
              className="relative flex items-center justify-center rounded-xl p-1.5 text-white transition-colors hover:bg-white/15 hover:text-fourth sm:p-2"
              title="Inbox"
              aria-label={`Inbox, ${unreadCount} unread messages`}
            >
              <Inbox
                size={23}
                strokeWidth={2.3}
                className="sm:h-6 sm:w-6"
              />
              <motion.span
                key={unreadCount}
                initial={{ scale: 0.75 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 24 }}
                className={`-ml-1.5 -mt-3 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none shadow-sm ${
                  unreadCount > 0
                    ? "bg-rose-500 text-white"
                    : "bg-white/25 text-white"
                }`}
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </motion.span>
            </NavLink>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleLogout}
              className="rounded-xl p-1.5 text-white transition-colors hover:bg-white/15 hover:text-fourth sm:p-2"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={23} strokeWidth={2.5} className="sm:h-6 sm:w-6" />
            </motion.button>
          </>
        )}
      </div>
    </header>
  );
}
