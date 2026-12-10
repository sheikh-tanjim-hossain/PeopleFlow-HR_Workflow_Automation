import { Users } from "lucide-react";
import { motion } from "motion/react";
import { useContext, useEffect, useState } from "react";
import { Outlet, useLoaderData, useLocation } from "react-router";
import { PageTransition } from "../../component/MotionPrimitives";
import RightSidebar from "../../component/RightSidebar";
import EmployeeSidebar from "../../component/employee/EmployeeSidebar";
import HrSidebar from "../../component/hr/HrSidebar";
import { userContext } from "../../contexProvider";

/**
 * Adaptive layout for public vacancy pages:
 * - Logged-in users get their role-based left sidebar (with Vacancies) and team right sidebar.
 * - Logged-out visitors get a clean public full-width view with Vacancies in the top navbar.
 */
export default function PublicVacanciesLayout() {
  const { authUser } = useLoaderData() || {};
  const { setUser } = useContext(userContext);
  const [isRightOpen, setIsRightOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setUser(authUser || {});
  }, [authUser, setUser]);

  if (!authUser?._id) {
    return (
      <PageTransition key={location.pathname}>
        <Outlet />
      </PageTransition>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f3f8fc] xl:flex-row">
      {/* Mobile & Tablet All Members Sidebar Trigger */}
      <div className="flex items-center justify-end border-b border-slate-200/80 bg-white/95 px-4 py-2 backdrop-blur-xs xl:hidden">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsRightOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-primary/30 hover:bg-slate-50"
          aria-label="Open all members sidebar"
        >
          <Users size={15} className="text-primary" />
          <span>All Members</span>
        </motion.button>
      </div>

      {authUser.role === "hr" ? <HrSidebar /> : <EmployeeSidebar />}

      <main className="min-w-0 flex-1">
        <PageTransition key={location.pathname} className="min-h-full">
          <Outlet />
        </PageTransition>
      </main>

      <RightSidebar
        isMobileOpen={isRightOpen}
        onCloseMobile={() => setIsRightOpen(false)}
      />
    </div>
  );
}
