import { X } from "lucide-react";
import { useContext } from "react";
import { NavLink } from "react-router";
import { sidebarContext } from "../contexProvider";

function SidebarNavLinks({ links, onNavigate }) {
  return (
    <nav className="flex flex-col gap-2">
      {links.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `whitespace-nowrap rounded-lg px-4 py-3 font-medium transition border-b-2 ${
              isActive
                ? "bg-primary text-white"
                : "text-gray-600 hover:bg-gray-100 hover:text-primary"
            }`
          }
        >
          {item.label}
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
        className={`fixed inset-0 z-50 flex justify-start lg:hidden ${
          isMobileSidebarOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isMobileSidebarOpen}
      >
        <div
          className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${
            isMobileSidebarOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />

        <aside
          className={`relative z-10 flex h-full w-64 max-w-[80vw] flex-col border-r border-gray-200 bg-white p-4 shadow-xl transition-transform duration-300 ease-in-out ${
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={closeMobileSidebar}
            className="mb-3 self-end rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100"
            aria-label="Close navigation sidebar"
          >
            <X size={18} />
          </button>

          <SidebarNavLinks links={links} onNavigate={closeMobileSidebar} />
        </aside>
      </div>

      {/* Desktop Collapsible Left Sidebar */}
      <aside
        aria-hidden={!isDesktopSidebarOpen}
        className={`hidden h-full shrink-0 flex-col overflow-hidden bg-white transition-all duration-300 ease-in-out lg:flex ${
          isDesktopSidebarOpen
            ? "mt-8 mr-10 w-64 border-r border-gray-400 p-4 opacity-100"
            : "mt-8 mr-0 w-0 border-r-0 p-0 opacity-0"
        }`}
      >
        <div className="w-56">
          <SidebarNavLinks links={links} />
        </div>
      </aside>
    </>
  );
}
