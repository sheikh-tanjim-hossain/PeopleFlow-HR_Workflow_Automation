import Sidebar from "../Sidebar";

const hrLinks = [
  { to: "/hr/addEmployee", label: "Add Employee" },
  { to: "/hr/createRole", label: "Create Role" },
];

export default function HrSidebar({ isMobileOpen = false, onCloseMobile }) {
  return (
    <Sidebar
      links={hrLinks}
      isMobileOpen={isMobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
