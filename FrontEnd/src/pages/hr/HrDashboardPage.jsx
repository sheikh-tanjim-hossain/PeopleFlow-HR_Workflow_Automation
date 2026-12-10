import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  BriefcaseBusiness,
  FileText,
  Inbox,
  MapPin,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Users,
  UsersRound,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useSubmit,
} from "react-router";
import dpp from "../../assets/dpp.jpg";
import { FadeIn, StaggerItem, StaggerList } from "../../component/MotionPrimitives";
import { getAssetUrl } from "../../lib/baseUrl";
import {
  formatShortDate,
  formatTimeTo12Hour,
} from "../../utils/scheduleUtils";

const LEAVE_FILTER_TABS = ["All", "Pending", "Approved", "Rejected"];

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatLeaveDates(startDate, endDate) {
  if (!startDate) return "—";
  if (!endDate || startDate === endDate) {
    return formatShortDate(startDate);
  }
  return `${formatShortDate(startDate)} - ${formatShortDate(endDate)}`;
}

function StatCard({ item }) {
  const Icon = item.icon;

  return (
    <StaggerItem hoverLift>
      <div className="h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/25 hover:shadow-md">
        <div className="inline-flex rounded-xl bg-primary/10 p-3 text-primary">
          <Icon size={22} />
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

function ApplicantAvatar({ applicant }) {
  if (applicant?.img) {
    return (
      <img
        src={getAssetUrl(applicant.img)}
        alt={applicant.name || "Employee"}
        onError={(e) => {
          e.currentTarget.src = dpp;
        }}
        className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
      />
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
      {getInitials(applicant?.name)}
    </div>
  );
}

export default function HRDashboard() {
  const {
    stats: dashboardStats = {},
    todaySchedules = [],
    leaveRequests = [],
    pendingLeavesCount = 0,
    approvedLeavesCount = 0,
    rejectedLeavesCount = 0,
  } = useLoaderData() || {};
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();

  const [leaveFilter, setLeaveFilter] = useState("All");
  const [showLeaveSearch, setShowLeaveSearch] = useState(false);
  const [leaveSearch, setLeaveSearch] = useState("");
  const [showAllLeaves, setShowAllLeaves] = useState(false);
  const [processingLeaveId, setProcessingLeaveId] = useState(null);

  const isSubmitting = navigation.state === "submitting";

  const {
    totalEmployees = 0,
    totalRoles = 0,
    totalTeams = 0,
    activeTeams = 0,
    totalVacancies = 0,
    openVacancies = 0,
    totalApplications = 0,
  } = dashboardStats;

  const fmt = (n) => Number(n).toLocaleString();

  const stats = [
    {
      title: "Total Employees",
      value: fmt(totalEmployees),
      description: `${fmt(totalRoles)} ${totalRoles === 1 ? "role" : "roles"} defined`,
      icon: Users,
    },
    {
      title: "Total Teams",
      value: fmt(totalTeams),
      description: `${fmt(activeTeams)} active ${
        Number(activeTeams) === 1 ? "team" : "teams"
      }`,
      icon: UsersRound,
    },
    {
      title: "Job Openings",
      value: fmt(totalVacancies),
      description: `${fmt(openVacancies)} currently open`,
      icon: BriefcaseBusiness,
    },
    {
      title: "CV Applications",
      value: fmt(totalApplications),
      description: "Received across all openings",
      icon: Inbox,
    },
    {
      title: "Pending Leaves",
      value: fmt(pendingLeavesCount),
      description: `${fmt(approvedLeavesCount)} approved · ${fmt(rejectedLeavesCount)} rejected`,
      icon: ShieldCheck,
    },
  ];

  const handleLeaveDecision = (leaveId, decision) => {
    setProcessingLeaveId(leaveId);
    submit(
      { leaveId, status: decision },
      {
        method: "patch",
        encType: "application/json",
      },
    );
  };

  const query = leaveSearch.trim().toLowerCase();
  const filteredLeaveRequests = leaveRequests.filter((item) => {
    if (leaveFilter !== "All" && item.status !== leaveFilter) {
      return false;
    }
    if (!query) return true;

    const searchable = [
      item.applicant?.name,
      item.department,
      item.applicant?.role?.title,
      item.leaveType,
      item.reason,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchable.includes(query);
  });

  const visibleLeaveRequests = showAllLeaves
    ? filteredLeaveRequests
    : filteredLeaveRequests.slice(0, 5);

  return (
    <main className="min-h-screen bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800">
              HR Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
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

        {/* Today's Schedule */}
        <FadeIn delay={0.08}>
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-slate-800">Today's Schedule</h2>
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
                    {/* Time */}
                    <div className="flex min-w-0 items-center gap-3 sm:min-w-40">
                      <div className="rounded-lg bg-primary/10 p-3 text-primary">
                        {schedule.type === "Interview" ? (
                          <Users size={19} />
                        ) : (
                          <Video size={19} />
                        )}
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

                    {/* Details */}
                    <div className="flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          schedule.status === "Cancelled"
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

                    {/* Type & Status */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                        {schedule.type}
                      </span>

                      {schedule.status && schedule.status !== "Scheduled" && (
                        <span
                          className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                            schedule.status === "Completed"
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
          </section>
        </FadeIn>

        {/* Dynamic Leave Requests */}
        <FadeIn delay={0.14}>
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-slate-800">
                    Leave Requests
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review and manage employee leave applications.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600">
                    {pendingLeavesCount} Pending
                  </span>

                  <button
                    type="button"
                    onClick={() => setShowLeaveSearch((prev) => !prev)}
                    aria-label="Search leave requests"
                    className={`rounded-lg border p-2 transition ${
                      showLeaveSearch
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Search size={17} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="inline-flex w-fit flex-wrap rounded-xl border border-slate-200 bg-[#f9fbfd] p-1">
                  {LEAVE_FILTER_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setLeaveFilter(tab)}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        leaveFilter === tab
                          ? "bg-primary text-white shadow-2xs"
                          : "text-slate-600 hover:text-primary"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {showLeaveSearch && (
                  <div className="relative w-full sm:w-64">
                    <Search
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={leaveSearch}
                      onChange={(e) => setLeaveSearch(e.target.value)}
                      placeholder="Search employee, type..."
                      className="w-full rounded-xl border border-slate-200 bg-[#f9fbfd] py-1.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-primary focus:bg-white"
                    />
                  </div>
                )}
              </div>

              <AnimatePresence>
                {actionData?.error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                  >
                    {actionData.error}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {visibleLeaveRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="mb-3 rounded-2xl bg-primary/10 p-3.5 text-primary">
                  <FileText size={24} />
                </div>
                <p className="text-sm font-semibold text-slate-700">
                  {leaveRequests.length === 0
                    ? "No leave requests submitted yet"
                    : "No matching leave requests"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {leaveRequests.length === 0
                    ? "When employees apply for leave, their applications will appear here for approval."
                    : "Try switching status tabs or clearing your search query."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {visibleLeaveRequests.map((request) => {
                  const applicant = request.applicant || {};
                  const isBusy =
                    isSubmitting &&
                    String(processingLeaveId) === String(request._id);

                  return (
                    <div
                      key={request._id}
                      className="flex flex-col justify-between gap-4 px-5 py-5 transition-colors hover:bg-slate-50/60 lg:flex-row lg:items-center sm:px-6"
                    >
                      {/* Employee */}
                      <div className="flex min-w-0 items-center gap-3 lg:w-56">
                        <ApplicantAvatar applicant={applicant} />

                        <div className="min-w-0">
                          {applicant._id ? (
                            <Link
                              to={`/profile/${applicant._id}`}
                              className="block truncate text-sm font-semibold capitalize text-slate-800 transition hover:text-primary"
                            >
                              {applicant.name || "Unknown Employee"}
                            </Link>
                          ) : (
                            <p className="truncate text-sm font-semibold capitalize text-slate-800">
                              {applicant.name || "Unknown Employee"}
                            </p>
                          )}
                          <p className="mt-0.5 truncate text-xs capitalize text-slate-500">
                            {request.department ||
                              applicant.role?.title ||
                              "Employee"}
                          </p>
                        </div>
                      </div>

                      {/* Leave details & reason */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-slate-700">
                            {request.leaveType}
                          </p>
                          <span className="text-xs text-slate-400">•</span>
                          <p className="text-xs font-medium text-slate-500">
                            {formatLeaveDates(
                              request.startDate,
                              request.endDate,
                            )}
                          </p>
                        </div>
                        {request.reason && (
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                            {request.reason}
                          </p>
                        )}
                      </div>

                      {/* Duration */}
                      <div className="shrink-0 lg:w-24">
                        <p className="text-sm font-medium text-slate-700">
                          {request.totalDays}{" "}
                          {request.totalDays === 1 ? "day" : "days"}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Duration
                        </p>
                      </div>

                      {/* HR Actions / Status Badge */}
                      <div className="flex shrink-0 items-center gap-2 lg:justify-end lg:min-w-44">
                        {request.status === "Pending" ? (
                          <>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              disabled={isBusy}
                              onClick={() =>
                                handleLeaveDecision(request._id, "Rejected")
                              }
                              className="flex items-center gap-1.5 rounded-lg border border-rose-100 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <X size={14} />
                              Reject
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              disabled={isBusy}
                              onClick={() =>
                                handleLeaveDecision(request._id, "Approved")
                              }
                              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Check size={14} />
                              Approve
                            </motion.button>
                          </>
                        ) : request.status === "Approved" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={14} />
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                            <XCircle size={14} />
                            Rejected
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filteredLeaveRequests.length > 5 && (
              <div className="border-t border-slate-100 p-4 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllLeaves((prev) => !prev)}
                  className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  {showAllLeaves
                    ? "Show Fewer Leave Requests"
                    : `View All Leave Requests (${filteredLeaveRequests.length})`}
                  <ChevronRight
                    size={16}
                    className={`transition-transform duration-150 ${
                      showAllLeaves
                        ? "-rotate-90"
                        : "group-hover:translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            )}
          </section>
        </FadeIn>
      </div>
    </main>
  );
}
