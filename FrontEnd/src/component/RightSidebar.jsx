import { ChevronRight, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useLoaderData } from "react-router";
import { getAssetUrl } from "../lib/baseUrl";
import dpp from "./../assets/dpp.jpg";

function RightSidebarContent({ user, allEmployee, onNavigate }) {
  return (
    <>
      {/* Profile */}
      <Link
        to="/profile"
        onClick={onNavigate}
        className="group flex flex-col items-center border-b border-slate-100 px-4 py-6 transition-colors hover:bg-slate-50/70"
      >
        <div className="relative">
          <img
            src={user?.img ? getAssetUrl(user.img) : dpp}
            alt="Profile"
            className="h-20 w-20 rounded-full border-4 border-secondary/20 object-cover shadow-xs transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <span className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
        </div>

        <h2 className="mt-3 text-base font-bold capitalize text-slate-800 transition-colors group-hover:text-primary">
          {user?.name}
        </h2>

        <p className="mt-0.5 text-xs font-medium tracking-wider text-slate-400 uppercase">
          {user?.role?.title}
        </p>
      </Link>

      {/* Members Heading */}
      <div className="border-b border-slate-100 px-5 py-3.5">
        <h3 className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-500 uppercase">
          <span>All Members</span>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
            {allEmployee.length}
          </span>
        </h3>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="flex flex-col gap-1.5">
          {allEmployee.map((emp) => (
            <Link
              to={`/profile/${emp?._id}`}
              key={emp?._id}
              onClick={onNavigate}
              className="group flex items-center gap-3 rounded-xl p-2 transition-all duration-150 hover:translate-x-0.5 hover:bg-[#f3f8fc]"
            >
              <img
                src={emp?.img ? getAssetUrl(emp.img) : dpp}
                alt={emp?.name}
                className="h-10 w-10 shrink-0 rounded-full border border-slate-200/80 object-cover transition-transform duration-150 group-hover:scale-[1.03]"
              />

              <div className="min-w-0">
                <h4 className="truncate text-sm font-semibold capitalize text-slate-700 transition-colors group-hover:text-primary">
                  {emp?.name}
                </h4>

                <p className="truncate text-xs capitalize text-slate-400">
                  {emp?.role?.title}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export default function RightSidebar({ isMobileOpen = false, onCloseMobile }) {
  const { user, allEmployee = [] } = useLoaderData() || {};

  const [isOpen, setIsOpen] = useState(true);

  return (
    <>
      {/* Mobile & Tablet Slide-in Right Sidebar */}
      <div
        className={`fixed inset-0 z-50 flex justify-end xl:hidden ${
          isMobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!isMobileOpen}
      >
        <div
          className={`fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity duration-300 ${
            isMobileOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={onCloseMobile}
          aria-hidden="true"
        />

        <aside
          className={`relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l border-slate-200/80 bg-white shadow-2xl transition-transform duration-300 ease-out ${
            isMobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={onCloseMobile}
            className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close all members sidebar"
          >
            <X size={18} />
          </button>

          <RightSidebarContent
            user={user}
            allEmployee={allEmployee}
            onNavigate={onCloseMobile}
          />
        </aside>
      </div>

      {/* Desktop Right Sidebar */}
      <div
        className={`relative hidden h-screen shrink-0 transition-all duration-300 ease-out xl:block ${
          isOpen ? "w-72" : "w-0"
        }`}
      >
        <aside
          className={`absolute right-0 top-0 flex h-full w-72 flex-col border-l border-slate-200/80 bg-white/95 transition-transform duration-300 ease-out ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <RightSidebarContent user={user} allEmployee={allEmployee} />
        </aside>

        {/* Collapse Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Collapse members sidebar" : "Expand members sidebar"}
          className="absolute -left-5 bottom-6 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/25 transition-colors hover:bg-secondary"
        >
          <ChevronRight
            size={18}
            className={`transition-transform duration-300 ${
              isOpen ? "rotate-0" : "rotate-180"
            }`}
          />
        </motion.button>
      </div>
    </>
  );
}
