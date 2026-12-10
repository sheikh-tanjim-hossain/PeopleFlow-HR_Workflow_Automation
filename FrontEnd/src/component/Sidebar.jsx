import { X } from "lucide-react";
import { motion } from "motion/react";
import { useContext } from "react";
import { NavLink } from "react-router";
import { sidebarContext } from "../contexProvider";

function SidebarNavLinks({ links, onNavigate, pillLayoutId }) {
  return (
    <nav className="flex flex-col gap-1.5">
      {links.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group relative whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              isActive
                ? "text-white"
                : "text-slate-600 hover:bg-slate-100/85 hover:text-primary"
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId={pillLayoutId}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-primary shadow-sm shadow-primary/20"
                />
              )}
              <span className="relative z-10 inline-block transition-transform duration-150 group-hover:translate-x-0.5">
                {item.label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Sidebar({ links = [] }) {
  const {
    isDesktopSidebarOpen,
    isMobileSidebarOpen,
    closeMobileSidebar,
  } = useContext(sidebarContext);

  return (
    <>
      {/* Mobile & Tablet Slide-in Left Sidebar */}
      <div
        className={`fixed inset-0 z-50 flex justify-start xl:hidden ${
          isMobileSidebarOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isMobileSidebarOpen}
      >
        <div
          className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity duration-300 ${
            isMobileSidebarOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />

        <aside
          className={`relative z-10 flex h-full w-64 max-w-[80vw] flex-col border-r border-slate-200/80 bg-white p-4 shadow-2xl transition-transform duration-300 ease-out ${
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={closeMobileSidebar}
            className="mb-3 self-end rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close navigation sidebar"
          >
            <X size={18} />
          </button>

          <SidebarNavLinks
            links={links}
            onNavigate={closeMobileSidebar}
            pillLayoutId="mobileSidebarActivePill"
          />
        </aside>
      </div>

      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-hidden={!isDesktopSidebarOpen}
        className={`hidden shrink-0 flex-col overflow-hidden bg-white/90 backdrop-blur-xs transition-all duration-300 ease-out xl:flex ${
          isDesktopSidebarOpen
            ? "w-64 border-r border-slate-200/80 px-4 py-6 opacity-100"
            : "w-0 border-r-0 p-0 opacity-0"
        }`}
      >
        <div className="w-56">
          <SidebarNavLinks
            links={links}
            pillLayoutId="desktopSidebarActivePill"
          />
        </div>
      </aside>
    </>
  );
}
