import Sidebar from "../Sidebar";

const employeeLinks = [{ to: "/dashboard", label: "Dashboard" }];

export default function EmployeeSidebar({ isMobileOpen = false, onCloseMobile }) {
  return (
    <Sidebar
      links={employeeLinks}
      isMobileOpen={isMobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
