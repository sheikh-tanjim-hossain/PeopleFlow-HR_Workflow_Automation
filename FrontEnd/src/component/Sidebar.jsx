import { X } from "lucide-react";
import { NavLink } from "react-router";

function SidebarNavLinks({ links, onNavigate }) {
  return (
    <nav className="flex flex-col gap-2">
      {links.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `rounded-lg px-4 py-3 font-medium transition border-b-2 ${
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

export default function Sidebar({
  links = [],
  isMobileOpen = false,
  onCloseMobile,
}) {
  return (
    <>
      {/* Mobile & Tablet Slide-in Left Sidebar */}
      <div
        className={`fixed inset-0 z-50 flex justify-start lg:hidden ${
          isMobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isMobileOpen}
      >
        <div
          className={`fixed inset-0 bg-black/40 transition-opacity duration-300 ${
            isMobileOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={onCloseMobile}
          aria-hidden="true"
        />

        <aside
          className={`relative z-10 flex h-full w-64 max-w-[80vw] flex-col border-r border-gray-200 bg-white p-4 shadow-xl transition-transform duration-300 ease-in-out ${
            isMobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={onCloseMobile}
            className="mb-3 self-end rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100"
            aria-label="Close navigation sidebar"
          >
            <X size={18} />
          </button>

          <SidebarNavLinks links={links} onNavigate={onCloseMobile} />
        </aside>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-gray-400 bg-white p-4 mr-10 mt-8 lg:flex">
        <SidebarNavLinks links={links} />
      </aside>
    </>
  );
}
