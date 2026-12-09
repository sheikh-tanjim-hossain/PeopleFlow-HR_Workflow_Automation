import { Users } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { Outlet, useLoaderData } from "react-router";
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

  useEffect(() => {
    setUser(authUser || {});
  }, [authUser, setUser]);

  if (!authUser?._id) {
    return <Outlet />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col xl:flex-row">
      {/* Mobile & Tablet All Members Sidebar Trigger */}
      <div className="flex items-center justify-end border-b border-gray-200 bg-white px-4 py-2 xl:hidden">
        <button
          type="button"
          onClick={() => setIsRightOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100"
          aria-label="Open all members sidebar"
        >
          <Users size={16} className="text-primary" />
          <span>All Members</span>
        </button>
      </div>

      {authUser.role === "hr" ? <HrSidebar /> : <EmployeeSidebar />}

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>

      <RightSidebar
        isMobileOpen={isRightOpen}
        onCloseMobile={() => setIsRightOpen(false)}
      />
    </div>
  );
}
