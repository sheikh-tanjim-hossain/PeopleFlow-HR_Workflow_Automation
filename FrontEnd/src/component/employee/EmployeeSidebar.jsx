import Sidebar from "../Sidebar";

const employeeLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/schedule", label: "Schedule" },
  { to: "/my-team", label: "My Team" },
  { to: "/leave-request", label: "Leave Request" },
  { to: "/vacancies", label: "Vacancies" },
];

export default function EmployeeSidebar() {
  return <Sidebar links={employeeLinks} />;
}
