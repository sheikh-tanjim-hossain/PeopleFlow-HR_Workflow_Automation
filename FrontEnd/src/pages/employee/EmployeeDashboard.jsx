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
  Pencil,
  Plus,
  Users,
  UsersRound,
  Video,
} from "lucide-react";
import { motion } from "motion/react";
import { Link, useLoaderData, useRouteLoaderData } from "react-router";
import {
  AnimatedBar,
  FadeIn,
  StaggerItem,
  StaggerList,
} from "../../component/MotionPrimitives";
import { formatShortDate, formatTimeTo12Hour } from "../../utils/scheduleUtils";

const LEAVE_BADGE = {
  Pending: "bg-amber-50 text-amber-600",
  Approved: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-rose-50 text-rose-600",
};

function formatLeaveRange(start, end) {
  if (!start) return "—";
  return !end || start === end
    ? formatShortDate(start)
    : `${formatShortDate(start)} - ${formatShortDate(end)}`;
}

/*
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
*/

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
    <StaggerItem hoverLift>
      <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/25 hover:shadow-md">
        <div className="inline-flex rounded-xl bg-primary/10 p-3 text-primary">
          <Icon size={21} />
        </div>

        <p className="mt-5 text-sm font-medium text-slate-500">{item.title}</p>

        <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-800">
          {item.value}
        </h3>

        <p className="mt-2 text-xs text-slate-400">{item.description}</p>
      </div>
    </StaggerItem>
  );
}

export default function EmployeeDashboard() {
  const { user: homeUser } = useRouteLoaderData("home") || {};
  const { user: authUser } = useRouteLoaderData("loggedIn") || {};
  const {
    employee,
    stats: s = {},
    todaySchedules = [],
    recentLeaves = [],
  } = useLoaderData() || {};
  const employeeName = (
    employee?.name ||
    homeUser?.name ||
    authUser?.name ||
    "Employee"
  ).trim();
  const leave = s.leaveSummary || {};

  const stats = [
    {
      title: "Team Members",
      value: String(s.totalTeamMembers ?? 0),
      description: s.primaryTeamName
        ? `${s.primaryTeamName}${s.totalTeams > 1 ? ` +${s.totalTeams - 1} more` : ""}`
        : "Not assigned to a team yet",
      icon: UsersRound,
    },
    {
      title: "Today's Schedule",
      value: String(s.todaySchedulesCount ?? 0),
      description: `${s.thisWeekSchedulesCount ?? 0} scheduled this week`,
      icon: CalendarDays,
    },
    {
      title: "Leave Requests",
      value: String(leave.pending ?? 0),
      description: `Pending · ${leave.approved ?? 0} approved (${leave.approvedDays ?? 0} days)`,
      icon: FolderKanban,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight capitalize text-slate-800">
              Welcome back, {employeeName}!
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
        </header>

        {/* Statistics */}
        <StaggerList className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((item) => (
            <StatCard key={item.title} item={item} />
          ))}
        </StaggerList>

        {/* Schedule + Team */}
        <FadeIn delay={0.08}>
          <section className="grid grid-cols-1 gap-6 ">
            {/* Today's Schedule */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-2">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-slate-800">
                    Today's Schedule
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your meetings and activities for today.
                  </p>
                </div>

                <Link
                  to="/schedule/calendar"
                  className="flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-primary/30 hover:bg-slate-50 hover:text-primary"
                >
                  <CalendarDays size={17} />
                  View Calendar
                </Link>
              </div>

              {todaySchedules.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    No schedules added for today yet.
                  </p>
                  <Link
                    to="/schedule"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-secondary"
                  >
                    <Plus size={15} />
                    Add Schedule
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-3.5">
                  {todaySchedules.map((schedule) => (
                    <div
                      key={schedule._id}
                      className="flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50/40 p-4 transition-all duration-150 hover:border-primary/30 hover:bg-white hover:shadow-2xs sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-3 sm:min-w-36">
                        <div className="rounded-lg bg-primary/10 p-3 text-primary">
                          <Video size={19} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {formatTimeTo12Hour(schedule.startTime)}
                          </p>
                          <p className="text-xs text-slate-400">
                            {formatTimeTo12Hour(schedule.endTime)}
                          </p>
                        </div>
                      </div>

                      <div className="flex-1">
                        <p
                          className={`text-sm font-semibold ${schedule.status === "Cancelled"
                            ? "text-slate-400 line-through"
                            : "text-slate-800"
                            }`}
                        >
                          {schedule.title}
                        </p>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin size={13} />
                          {schedule.location || "Office"}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                          {schedule.type}
                        </span>

                        {schedule.status && schedule.status !== "Scheduled" && (
                          <span
                            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${schedule.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                              }`}
                          >
                            {schedule.status}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/schedule?edit=${schedule._id}`}
                        title="Edit schedule"
                        className="self-start rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-primary sm:self-auto"
                      >
                        <Pencil size={17} />
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              <Link
                to="/schedule"
                className="group mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View all schedules
                <ChevronRight
                  size={16}
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
            </div>



          </section>
        </FadeIn>

        {/* Recent Leave Requests */}
        <FadeIn delay={0.12}>
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-800">Recent Leave Requests</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your latest leave applications and their status.
                </p>
              </div>
              <Link
                to="/leave-request"
                className="flex items-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-primary/30 hover:bg-slate-50 hover:text-primary"
              >
                <Plus size={16} />
                Apply
              </Link>
            </div>

            {recentLeaves.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-8 text-center text-sm font-medium text-slate-600">
                You haven't submitted any leave requests yet.
              </div>
            ) : (
              <div className="mt-5 divide-y divide-slate-100">
                {recentLeaves.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {item.leaveType}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatLeaveRange(item.startDate, item.endDate)} ·{" "}
                        {item.totalDays} {item.totalDays === 1 ? "day" : "days"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${LEAVE_BADGE[item.status] || "bg-slate-100 text-slate-600"}`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </FadeIn>

        {/* Current Projects */}
        {/* <FadeIn delay={0.14}>
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
            <div className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h2 className="font-semibold text-slate-800">My Projects</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Projects currently assigned to you.
                </p>
              </div>

              <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                {projects.filter((p) => p.status === "In Progress").length}{" "}
                Active Projects
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 pt-0 sm:grid-cols-2 sm:p-6 sm:pt-0 lg:grid-cols-3">
              {projects.map((project, index) => (
                <motion.div
                  key={project.name}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="rounded-xl border border-slate-200/90 p-5 transition-colors hover:border-primary/30 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                      <FolderKanban size={21} />
                    </div>

                    <button
                      type="button"
                      className="text-slate-400 transition hover:text-primary"
                    >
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
                    <AnimatedBar
                      value={project.progress}
                      delay={0.12 + index * 0.06}
                      className={`h-full rounded-full ${project.color}`}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${project.status === "Completed"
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

                  <button
                    type="button"
                    className="mt-5 flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-600 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                  >
                    View Project
                    <ArrowUpRight size={14} />
                  </button>
                </motion.div>
              ))}
            </div>
          </section>
        </FadeIn> */}

        {/* My Responsibilities */}
        {/* <FadeIn delay={0.18}>
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div>
              <h2 className="font-semibold text-slate-800">
                My Responsibilities
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                A quick overview of your current work.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:bg-slate-50">
                <div className="rounded-lg bg-emerald-100 p-2.5 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">12</p>
                  <p className="text-xs text-slate-500">Completed Tasks</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:bg-slate-50">
                <div className="rounded-lg bg-amber-100 p-2.5 text-amber-600">
                  <Circle size={20} />
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800">5</p>
                  <p className="text-xs text-slate-500">Pending Tasks</p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:bg-slate-50">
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
        </FadeIn>  */}

      </div>
    </main>
  );
}
