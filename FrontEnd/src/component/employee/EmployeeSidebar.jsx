import Sidebar from "../Sidebar";

const employeeLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/vacancies", label: "Vacancies" },
];

export default function EmployeeSidebar() {
  return <Sidebar links={employeeLinks} />;
}
