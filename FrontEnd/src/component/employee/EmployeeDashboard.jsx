import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  FileText,
  FolderKanban,
  MapPin,
  MoreHorizontal,
  UserRound,
  Users,
} from "lucide-react";
import { useRouteLoaderData } from "react-router";

const projects = [
  {
    name: "PeopleFlow HR Platform",
    description: "Building the employee management module.",
    category: "Web Development",
    progress: 75,
    deadline: "Dec 10, 2026",
    members: ["TH", "SA", "RH", "NJ"],
    status: "In Progress",
  },
  {
    name: "Employee Portal Redesign",
    description: "Improving the employee dashboard experience.",
    category: "UI/UX Design",
    progress: 45,
    deadline: "Dec 18, 2026",
    members: ["TH", "SA", "MK"],
    status: "In Progress",
  },
  {
    name: "Internal API Integration",
    description: "Integrating internal services and APIs.",
    category: "Backend Development",
    progress: 90,
    deadline: "Nov 30, 2026",
    members: ["TH", "RH"],
    status: "Almost Complete",
  },
];

const schedules = [
  {
    title: "Daily Team Standup",
    time: "09:30 AM - 10:00 AM",
    location: "Google Meet",
    type: "Meeting",
  },
  {
    title: "Project Progress Discussion",
    time: "11:00 AM - 12:00 PM",
    location: "Conference Room A",
    type: "Meeting",
  },
  {
    title: "UI Review Session",
    time: "02:30 PM - 03:30 PM",
    location: "Google Meet",
    type: "Review",
  },
  {
    title: "Task Planning",
    time: "04:00 PM - 04:30 PM",
    location: "Team Workspace",
    type: "Planning",
  },
];

const teamMembers = [
  {
    name: "Sarah Ahmed",
    role: "Team Lead",
    initials: "SA",
    department: "UI/UX Designer",
    online: true,
  },
  {
    name: "Rahim Hasan",
    role: "Member",
    initials: "RH",
    department: "Frontend Developer",
    online: true,
  },
  {
    name: "Nusrat Jahan",
    role: "Member",
    initials: "NJ",
    department: "Backend Developer",
    online: false,
  },
  {
    name: "Mahmud Karim",
    role: "Member",
    initials: "MK",
    department: "Product Designer",
    online: true,
  },
];

const tasks = [
  { title: "Complete dashboard UI", done: true },
  { title: "Review API integration", done: true },
  { title: "Update project documentation", done: false },
];

function Avatar({ initials, size = "md" }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary ${
        size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm"
      }`}
    >
      {initials}
    </div>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="font-semibold text-slate-800">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>

      {action}
    </div>
  );
}

export default function EmployeeDashboard() {
  const { user: homeUser } = useRouteLoaderData("home") || {};
  const { user: authUser } = useRouteLoaderData("loggedIn") || {};
  const employeeName = (homeUser?.name || authUser?.name || "Employee").trim();

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });

  return (
    <main className="min-h-screen bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Welcome Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-slate-500">{today}</p>

            <h1 className="mt-1 text-2xl font-bold capitalize text-slate-800">
              Welcome back, {employeeName}!
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Here's what's happening with your work today.
            </p>
          </div>
        </header>

        {/* Employee Information */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-primary to-secondary p-6 text-white sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold">
              TH
            </div>

            <div>
              <h2 className="text-xl font-bold">Tanjim Hossain</h2>
              <p className="mt-1 text-sm text-white/80">Software Engineer</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/75">
                <span>Engineering</span>
                <span>·</span>
                <span>Employee ID: PF-1024</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 text-sm">
            <CheckCircle2 size={18} />
            <span>Active Employee</span>
          </div>
        </section>

        {/* Overview Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <FolderKanban size={22} />
              </div>
              <ArrowUpRight size={19} className="text-slate-400" />
            </div>

            <p className="mt-5 text-sm text-slate-500">Active Projects</p>
            <h3 className="mt-1 text-3xl font-bold text-slate-800">3</h3>
            <p className="mt-2 text-xs text-slate-400">
              Projects you're working on
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <CalendarDays size={22} />
              </div>
              <ArrowUpRight size={19} className="text-slate-400" />
            </div>

            <p className="mt-5 text-sm text-slate-500">Today's Schedule</p>
            <h3 className="mt-1 text-3xl font-bold text-slate-800">4</h3>
            <p className="mt-2 text-xs text-slate-400">
              Meetings and activities
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <Users size={22} />
              </div>
              <ArrowUpRight size={19} className="text-slate-400" />
            </div>

            <p className="mt-5 text-sm text-slate-500">My Team</p>
            <h3 className="mt-1 text-3xl font-bold text-slate-800">5</h3>
            <p className="mt-2 text-xs text-slate-400">Members in your team</p>
          </div>
        </section>

        {/* Today's Schedule */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <SectionHeader
            title="Today's Schedule"
            subtitle="Your meetings and activities for today."
            action={
              <button className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">
                <CalendarDays size={16} />
                <span className="hidden sm:inline">Calendar</span>
              </button>
            }
          />

          <div className="mt-6 space-y-4">
            {schedules.map((schedule, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-primary/30 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3 sm:min-w-40">
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <Clock size={19} />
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

                <button className="text-slate-400 hover:text-primary">
                  <MoreHorizontal size={20} />
                </button>
              </div>
            ))}
          </div>

          <button className="mt-5 flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View Full Schedule
            <ChevronRight size={16} />
          </button>
        </section>

        {/* Projects */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <SectionHeader
            title="My Projects"
            subtitle="Projects you're currently working on."
            action={
              <button className="text-sm font-medium text-primary hover:underline">
                View All
              </button>
            }
          />

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {projects.map((project) => (
              <div
                key={project.name}
                className="rounded-xl border border-slate-200 p-5 transition hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <BriefcaseBusiness size={20} />
                  </div>

                  <button className="text-slate-400 hover:text-primary">
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  {project.name}
                </h3>

                <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">
                  {project.description}
                </p>

                <span className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                  {project.category}
                </span>

                {/* Progress */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Project Progress</span>
                    <span className="font-semibold text-primary">
                      {project.progress}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Deadline</p>
                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {project.deadline}
                    </p>
                  </div>

                  <div className="flex -space-x-2">
                    {project.members.map((member) => (
                      <div
                        key={member}
                        className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-primary/10 text-[9px] font-semibold text-primary"
                      >
                        {member}
                      </div>
                    ))}
                  </div>
                </div>

                <button className="mt-4 flex w-full items-center justify-center gap-1 rounded-lg bg-primary/5 py-2.5 text-xs font-semibold text-primary transition hover:bg-primary/10">
                  View Project
                  <ChevronRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Team and Tasks */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* My Team */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <SectionHeader
              title="My Team"
              subtitle="Meet the people you work with."
              action={
                <button className="text-sm font-medium text-primary hover:underline">
                  View All
                </button>
              }
            />

            <div className="mt-5 divide-y divide-slate-100">
              {teamMembers.map((member) => (
                <div
                  key={member.name}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar initials={member.initials} />

                      <span
                        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                          member.online ? "bg-emerald-500" : "bg-slate-300"
                        }`}
                      />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {member.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {member.department}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl bg-[#f3f8fc] p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Engineering Team
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Team Lead: Sarah Ahmed
                  </p>
                </div>

                <Users size={22} className="text-primary" />
              </div>
            </div>
          </div>

          {/* My Tasks */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <SectionHeader title="My Tasks" subtitle="Your recent tasks." />

            <div className="mt-5 space-y-4">
              {tasks.map((task) => (
                <div key={task.title} className="flex items-start gap-3">
                  {task.done ? (
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-emerald-500"
                    />
                  ) : (
                    <Circle
                      size={19}
                      className="mt-0.5 shrink-0 text-slate-300"
                    />
                  )}

                  <p
                    className={`text-sm ${
                      task.done
                        ? "text-slate-400 line-through"
                        : "font-medium text-slate-700"
                    }`}
                  >
                    {task.title}
                  </p>
                </div>
              ))}
            </div>

            <button className="mt-6 flex w-full items-center justify-center gap-1 rounded-xl bg-primary/5 py-3 text-sm font-semibold text-primary hover:bg-primary/10">
              View All Tasks
              <ChevronRight size={16} />
            </button>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <SectionHeader
            title="Quick Actions"
            subtitle="Frequently used options."
          />

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                title: "Apply for Leave",
                description: "Submit a leave request",
                icon: CalendarPlus,
              },
              {
                title: "My Documents",
                description: "Access your documents",
                icon: FileText,
              },
              {
                title: "Edit Profile",
                description: "Update your information",
                icon: UserRound,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.title}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-primary/40 hover:bg-primary/5"
                >
                  <div className="rounded-lg bg-primary/10 p-3 text-primary">
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-700">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>

                  <ChevronRight size={17} className="ml-auto text-slate-400" />
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
