import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  FolderKanban,
  MapPin,
  MoreHorizontal,
  Users,
  UsersRound,
  Video,
} from "lucide-react";

// Mock Data
const employee = {
  name: "Tanjim Hossain",
  role: "Frontend Developer",
  department: "Engineering",
};

const stats = [
  {
    title: "My Projects",
    value: "3",
    description: "2 currently in progress",
    icon: FolderKanban,
  },
  {
    title: "Team Members",
    value: "8",
    description: "In your development team",
    icon: UsersRound,
  },
  {
    title: "Upcoming Meetings",
    value: "4",
    description: "Scheduled this week",
    icon: CalendarDays,
  },
];

const schedules = [
  {
    title: "Daily Standup Meeting",
    time: "09:30 AM - 10:00 AM",
    location: "Google Meet",
    type: "Meeting",
  },
  {
    title: "UI Implementation Discussion",
    time: "11:00 AM - 12:00 PM",
    location: "Conference Room A",
    type: "Discussion",
  },
  {
    title: "Project Alpha Review",
    time: "02:00 PM - 03:00 PM",
    location: "Google Meet",
    type: "Review",
  },
];

const teamMembers = [
  {
    name: "Rakib Hasan",
    initials: "RH",
    role: "Team Lead",
    status: "Online",
  },
  {
    name: "Ayesha Rahman",
    initials: "AR",
    role: "UI/UX Designer",
    status: "Online",
  },
  {
    name: "Mahmud Karim",
    initials: "MK",
    role: "Backend Developer",
    status: "Away",
  },
  {
    name: "Sadia Islam",
    initials: "SI",
    role: "Frontend Developer",
    status: "Online",
  },
];

const projects = [
  {
    name: "PeopleFlow HR Software",
    description: "Building an employee management platform.",
    progress: 75,
    status: "In Progress",
    deadline: "Dec 20, 2026",
    color: "bg-primary",
  },
  {
    name: "E-commerce Dashboard",
    description: "Developing an admin dashboard interface.",
    progress: 45,
    status: "In Progress",
    deadline: "Dec 25, 2026",
    color: "bg-sky-500",
  },
  {
    name: "Portfolio Website",
    description: "Personal portfolio redesign.",
    progress: 100,
    status: "Completed",
    deadline: "Dec 02, 2026",
    color: "bg-emerald-500",
  },
];

function Avatar({ initials, size = "h-10 w-10" }) {
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary`}
    >
      {initials}
    </div>
  );
}

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-sm">
      <div className="inline-flex rounded-xl bg-primary/10 p-3 text-primary">
        <Icon size={21} />
      </div>

      <p className="mt-5 text-sm text-slate-500">{item.title}</p>

      <h3 className="mt-1 text-3xl font-bold text-slate-800">{item.value}</h3>

      <p className="mt-2 text-xs text-slate-400">{item.description}</p>
    </div>
  );
}

export default function EmployeeDashboard() {
  return (
    <main className="min-h-screen bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Welcome back, {employee.name.split(" ")[0]}!
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Here's what's happening with your work today.
            </p>

            <p className="mt-2 text-xs text-slate-400">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <Avatar initials="TH" />

            <div>
              <p className="text-sm font-semibold text-slate-800">
                {employee.name}
              </p>
              <p className="text-xs text-slate-500">{employee.role}</p>
            </div>
          </div>
        </header>

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((item) => (
            <StatCard key={item.title} item={item} />
          ))}
        </section>

        {/* Schedule + Team */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Today's Schedule */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Today's Schedule
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your meetings and activities for today.
                </p>
              </div>

              <button className="flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                <CalendarDays size={17} />
                View Calendar
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {schedules.map((schedule, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-primary/30 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3 sm:min-w-36">
                    <div className="rounded-lg bg-primary/10 p-3 text-primary">
                      <Video size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {schedule.time.split(" - ")[0]}
                      </p>
                      <p className="text-xs text-slate-400">
                        {schedule.time.split(" - ")[1]}
                      </p>
                    </div>
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {schedule.title}
                    </p>

                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin size={13} />
                      {schedule.location}
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                    {schedule.type}
                  </span>

                  <button className="self-start text-slate-400 hover:text-primary sm:self-auto">
                    <MoreHorizontal size={20} />
                  </button>
                </div>
              ))}
            </div>

            <button className="mt-5 flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all schedules
              <ChevronRight size={16} />
            </button>
          </div>

          {/* My Team */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-800">My Team</h2>
                <p className="mt-1 text-sm text-slate-500">Your teammates.</p>
              </div>

              <Users size={20} className="text-primary" />
            </div>

            <div className="mt-6 space-y-5">
              {teamMembers.map((member) => (
                <div key={member.name} className="flex items-center gap-3">
                  <Avatar initials={member.initials} />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {member.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{member.role}</p>
                  </div>

                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      member.status === "Online"
                        ? "bg-emerald-500"
                        : "bg-amber-400"
                    }`}
                    title={member.status}
                  />
                </div>
              ))}
            </div>

            <button className="mt-7 flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View entire team
              <ChevronRight size={16} />
            </button>
          </div>
        </section>

        {/* Current Projects */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="font-semibold text-slate-800">My Projects</h2>
              <p className="mt-1 text-sm text-slate-500">
                Projects currently assigned to you.
              </p>
            </div>

            <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
              {projects.filter((p) => p.status === "In Progress").length} Active
              Projects
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 pt-0 sm:grid-cols-2 lg:grid-cols-3 sm:p-6 sm:pt-0">
            {projects.map((project) => (
              <div
                key={project.name}
                className="rounded-xl border border-slate-200 p-5 transition hover:border-primary/30 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <FolderKanban size={21} />
                  </div>

                  <button className="text-slate-400 hover:text-primary">
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <h3 className="mt-4 text-sm font-semibold text-slate-800">
                  {project.name}
                </h3>

                <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">
                  {project.description}
                </p>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Progress
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    {project.progress}%
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${project.color}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      project.status === "Completed"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {project.status}
                  </span>

                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={13} />
                    {project.deadline}
                  </span>
                </div>

                <button className="mt-5 flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 transition hover:border-primary hover:text-primary">
                  View Project
                  <ArrowUpRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* My Responsibilities */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div>
            <h2 className="font-semibold text-slate-800">
              My Responsibilities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A quick overview of your current work.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <div className="rounded-lg bg-emerald-100 p-2.5 text-emerald-600">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">12</p>
                <p className="text-xs text-slate-500">Completed Tasks</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <div className="rounded-lg bg-amber-100 p-2.5 text-amber-600">
                <Circle size={20} />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">5</p>
                <p className="text-xs text-slate-500">Pending Tasks</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <div className="rounded-lg bg-sky-100 p-2.5 text-sky-600">
                <BriefcaseBusiness size={20} />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-800">2</p>
                <p className="text-xs text-slate-500">Assigned Projects</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
