import Sidebar from "../Sidebar";

const hrLinks = [
  { to: "/hr/dashboard", label: "Dashboard" },
  { to: "/schedule", label: "Schedule" },
  { to: "/hr/addEmployee", label: "Add Employee" },
  { to: "/hr/createRole", label: "Create Role" },
  { to: "/hr/teams", label: "Create Team" },
  { to: "/hr/postVacancy", label: "Post Vacancy" },
  { to: "/hr/applications", label: "See Applications" },
  { to: "/vacancies", label: "Vacancies" },
];

export default function HrSidebar() {
  return <Sidebar links={hrLinks} />;
}
