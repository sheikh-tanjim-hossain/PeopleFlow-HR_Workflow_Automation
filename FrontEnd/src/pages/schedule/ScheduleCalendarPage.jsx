import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useRouteLoaderData,
  useSearchParams,
  useSubmit,
} from "react-router";
import { FadeIn } from "../../component/MotionPrimitives";
import {
  SCHEDULE_STATUSES,
  SCHEDULE_TYPES,
  buildCalendarMonthMatrix,
  formatDateToYMD,
  formatReadableDate,
  formatTimeRange,
  isValidYMD,
  normalizeTimeHHMM,
  parseYMDToLocalDate,
  shiftDateYMD,
} from "../../utils/scheduleUtils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_BADGE_STYLES = {
  Scheduled: "bg-primary/10 text-primary",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-rose-50 text-rose-600",
};

/**
 * Daily Schedule & Calendar View (/schedule/calendar).
 * Defaults to today's schedules and allows changing the date via calendar grid, date input, or day arrows.
 */
export default function ScheduleCalendarPage() {
  const { user: loggedInUser } = useRouteLoaderData("loggedIn") || {};
  const {
    selectedDate,
    schedules = [],
    monthSchedules = [],
    error: loaderError,
  } = useLoaderData() || {};
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();
  const [, setSearchParams] = useSearchParams();

  const todayYMD = formatDateToYMD();
  const activeDate = isValidYMD(selectedDate) ? selectedDate : todayYMD;
  const activeDateObj = parseYMDToLocalDate(activeDate);
  const currentUserId = loggedInUser?._id ? String(loggedInUser._id) : "";

  const [calendarCursor, setCalendarCursor] = useState(() => ({
    year: activeDateObj.getFullYear(),
    monthIndex: activeDateObj.getMonth(),
  }));

  const currentActionToken = actionData?.success
    ? String(actionData.actionAt)
    : "initial";
  const [editState, setEditState] = useState({ id: null, token: "initial" });

  const activeEditId =
    editState.id && editState.token === currentActionToken ? editState.id : null;
  const editingSchedule =
    schedules.find(
      (item) =>
        String(item._id) === String(activeEditId) &&
        String(item.employee?._id || item.employee) === currentUserId,
    ) || null;

  const isSubmitting = navigation.state === "submitting";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      title: "",
      date: activeDate,
      startTime: "09:30",
      endTime: "10:30",
      type: "Meeting",
      status: "Scheduled",
      location: "Office",
      description: "",
    },
  });

  const navigateToDate = (nextYMD) => {
    if (!isValidYMD(nextYMD)) return;
    const d = parseYMDToLocalDate(nextYMD);
    setCalendarCursor({ year: d.getFullYear(), monthIndex: d.getMonth() });
    setEditState({ id: null, token: currentActionToken });
    setSearchParams({ date: nextYMD });
  };

  const handleShiftMonth = (delta) => {
    const shifted = new Date(
      calendarCursor.year,
      calendarCursor.monthIndex + delta,
      1,
    );
    const nextYear = shifted.getFullYear();
    const nextMonthIndex = shifted.getMonth();
    const nextMonthYMD = `${nextYear}-${String(nextMonthIndex + 1).padStart(2, "0")}-01`;
    setCalendarCursor({ year: nextYear, monthIndex: nextMonthIndex });
    setSearchParams({ date: nextMonthYMD });
  };

  const handleOpenEdit = (item) => {
    if (String(item.employee?._id || item.employee) !== currentUserId) return;
    reset({
      title: item.title || "",
      date: item.date || activeDate,
      startTime: item.startTime || "09:30",
      endTime: item.endTime || "10:30",
      type: item.type || "Meeting",
      status: item.status || "Scheduled",
      location: item.location || "Office",
      description: item.description || "",
    });
    setEditState({ id: item._id, token: currentActionToken });
  };

  const handleCloseEdit = () => {
    setEditState({ id: null, token: currentActionToken });
  };

  const onSaveEdit = (values) => {
    if (!editingSchedule) return;
    submit(
      {
        scheduleId: editingSchedule._id,
        title: values.title.trim(),
        date: values.date,
        startTime: normalizeTimeHHMM(values.startTime),
        endTime: normalizeTimeHHMM(values.endTime),
        type: values.type,
        status: values.status,
        location: values.location.trim() || "Office",
        description: values.description.trim(),
      },
      {
        method: "patch",
        encType: "application/json",
      },
    );
  };

  const handleToggleComplete = (item) => {
    if (String(item.employee?._id || item.employee) !== currentUserId) return;
    const nextStatus = item.status === "Completed" ? "Scheduled" : "Completed";
    submit(
      { scheduleId: item._id, status: nextStatus },
      {
        method: "patch",
        encType: "application/json",
      },
    );
  };

  const handleDelete = (item) => {
    if (String(item.employee?._id || item.employee) !== currentUserId) return;
    submit(
      { scheduleId: item._id },
      {
        method: "delete",
        encType: "application/json",
      },
    );
  };

  const { monthLabel, days: calendarDays } = buildCalendarMonthMatrix(
    calendarCursor.year,
    calendarCursor.monthIndex,
  );

  const monthCountByDate = monthSchedules.reduce((acc, item) => {
    acc[item.date] = (acc[item.date] || 0) + 1;
    return acc;
  }, {});

  const isTodaySelected = activeDate === todayYMD;
  const completedCount = schedules.filter((s) => s.status === "Completed").length;
  const scheduledCount = schedules.filter((s) => s.status === "Scheduled").length;

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Link
              to="/schedule"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft size={14} />
              Manage All Schedules
            </Link>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-gray-800">
            Schedule Calendar
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View your schedule for today or pick any date on the calendar.
          </p>
        </div>

        <Link
          to={`/schedule?date=${activeDate}`}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition hover:bg-secondary"
        >
          <Plus size={17} />
          Add Schedule for Day
        </Link>
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {actionData?.success && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            role="status"
            className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {actionData.message}
          </motion.div>
        )}
      </AnimatePresence>

      {(actionData?.error || loaderError) && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionData?.error || loaderError}
        </div>
      )}

      {/* Main Two-Column Calendar + Day Schedule Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Calendar & Date Controls */}
        <FadeIn className="lg:col-span-5 xl:col-span-4">
          <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs">
            {/* Direct Date Input & Quick Day Navigation */}
            <div className="mb-5 space-y-3 border-b border-gray-100 pb-5">
              <label
                htmlFor="calendar-date-picker"
                className="block text-xs font-bold tracking-wider text-gray-500 uppercase"
              >
                Jump to Date
              </label>

              <input
                id="calendar-date-picker"
                type="date"
                value={activeDate}
                onChange={(e) => navigateToDate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
              />

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => navigateToDate(shiftDateYMD(activeDate, -1))}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-gray-200 px-2.5 py-2 text-xs font-semibold text-gray-600 transition hover:border-primary/40 hover:text-primary"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>

                <button
                  type="button"
                  onClick={() => navigateToDate(todayYMD)}
                  className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    isTodaySelected
                      ? "bg-primary/10 text-primary"
                      : "bg-primary text-white hover:bg-secondary"
                  }`}
                >
                  Today
                </button>

                <button
                  type="button"
                  onClick={() => navigateToDate(shiftDateYMD(activeDate, 1))}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-gray-200 px-2.5 py-2 text-xs font-semibold text-gray-600 transition hover:border-primary/40 hover:text-primary"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Monthly Calendar Grid */}
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-gray-800">{monthLabel}</h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleShiftMonth(-1)}
                  aria-label="Previous month"
                  className="rounded-lg border border-gray-200 p-1.5 text-gray-600 transition hover:border-primary/40 hover:text-primary"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleShiftMonth(1)}
                  aria-label="Next month"
                  className="rounded-lg border border-gray-200 p-1.5 text-gray-600 transition hover:border-primary/40 hover:text-primary"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-gray-400">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-1.5">
                  {day}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                const isSelected = cell.ymd === activeDate;
                const isToday = cell.ymd === todayYMD;
                const hasItems = Boolean(monthCountByDate[cell.ymd]);

                return (
                  <button
                    key={cell.ymd}
                    type="button"
                    onClick={() => navigateToDate(cell.ymd)}
                    className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-xs font-semibold transition ${
                      isSelected
                        ? "bg-primary text-white shadow-sm shadow-primary/25"
                        : isToday
                          ? "border border-primary/40 bg-primary/10 text-primary"
                          : cell.isCurrentMonth
                            ? "text-gray-700 hover:bg-slate-100"
                            : "text-gray-300 hover:bg-slate-50"
                    }`}
                  >
                    <span>{cell.dayNumber}</span>
                    {hasItems && (
                      <span
                        className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-white" : "bg-primary"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </FadeIn>

        {/* Right: Schedules for Selected Day + Inline Edit Form */}
        <FadeIn delay={0.06} className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* Inline Edit Panel when editing a schedule from the calendar */}
          {editingSchedule && (
            <section className="rounded-2xl border border-primary/30 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-gray-800">
                    Edit Schedule
                  </h2>
                  <p className="text-xs text-gray-500">
                    Editing &ldquo;{editingSchedule.title}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseEdit}
                  className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close edit form"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSaveEdit)} noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cal-edit-title"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Title
                    </label>
                    <input
                      id="cal-edit-title"
                      type="text"
                      {...register("title", {
                        required: "Title is required",
                        validate: (v) =>
                          v.trim().length >= 2 ||
                          "Title must be at least 2 characters",
                      })}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    />
                    {errors.title && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.title.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cal-edit-date"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Date
                    </label>
                    <input
                      id="cal-edit-date"
                      type="date"
                      {...register("date", {
                        required: "Date is required",
                        validate: (v) => isValidYMD(v) || "Invalid date",
                      })}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cal-edit-location"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Location
                    </label>
                    <input
                      id="cal-edit-location"
                      type="text"
                      {...register("location")}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cal-edit-start"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Start Time
                    </label>
                    <input
                      id="cal-edit-start"
                      type="time"
                      {...register("startTime", {
                        required: "Start time is required",
                        deps: ["endTime"],
                      })}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cal-edit-end"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      End Time
                    </label>
                    <input
                      id="cal-edit-end"
                      type="time"
                      {...register("endTime", {
                        required: "End time is required",
                        validate: (val, formValues) => {
                          const start = normalizeTimeHHMM(formValues.startTime);
                          const end = normalizeTimeHHMM(val);
                          return (
                            !start ||
                            end > start ||
                            "End time must be after start time"
                          );
                        },
                      })}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    />
                    {errors.endTime && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.endTime.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cal-edit-type"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Type
                    </label>
                    <select
                      id="cal-edit-type"
                      {...register("type")}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    >
                      {SCHEDULE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="cal-edit-status"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Status
                    </label>
                    <select
                      id="cal-edit-status"
                      {...register("status")}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    >
                      {SCHEDULE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cal-edit-desc"
                      className="mb-1.5 block text-xs font-semibold text-gray-600"
                    >
                      Notes
                    </label>
                    <textarea
                      id="cal-edit-desc"
                      rows={2}
                      {...register("description")}
                      className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:bg-white"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseEdit}
                    className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-white transition hover:bg-secondary disabled:opacity-50"
                  >
                    {isSubmitting ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Day Schedules Card */}
          <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-800">
                    {isTodaySelected
                      ? "Today's Schedule"
                      : "Schedule for Selected Day"}
                  </h2>
                  {isTodaySelected && (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Today
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {formatReadableDate(activeDate)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                  {schedules.length} Total
                </span>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                  {scheduledCount} Scheduled
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                  {completedCount} Completed
                </span>
              </div>
            </div>

            {schedules.length === 0 ? (
              <div className="py-14 text-center">
                <div className="mx-auto mb-3 inline-flex rounded-2xl bg-primary/10 p-3.5 text-primary">
                  <CalendarDays size={26} />
                </div>
                <h3 className="text-sm font-bold text-gray-800">
                  No schedules for this day
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  You have no scheduled activities on{" "}
                  {formatReadableDate(activeDate)}.
                </p>
                <Link
                  to={`/schedule?date=${activeDate}`}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-secondary"
                >
                  <Plus size={15} />
                  Add Schedule for This Date
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-3.5">
                {schedules.map((item) => {
                  const isOwner =
                    String(item.employee?._id || item.employee) ===
                    currentUserId;
                  const statusBadge =
                    STATUS_BADGE_STYLES[item.status] ||
                    STATUS_BADGE_STYLES.Scheduled;

                  return (
                    <div
                      key={item._id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/40 p-4 transition-all duration-150 hover:border-primary/30 hover:bg-white hover:shadow-2xs sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                        <div className="flex min-w-0 items-center gap-3 sm:min-w-44">
                          <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                            <Clock size={18} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-700">
                              {formatTimeRange(item.startTime, item.endTime)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {item.type}
                            </p>
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              item.status === "Cancelled"
                                ? "text-slate-400 line-through"
                                : "text-slate-800"
                            }`}
                          >
                            {item.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} />
                              {item.location || "Office"}
                            </span>
                            {item.description && (
                              <span className="text-slate-400">
                                {item.description}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge}`}
                        >
                          {item.status}
                        </span>

                        {isOwner && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleComplete(item)}
                              title={
                                item.status === "Completed"
                                  ? "Mark as Scheduled"
                                  : "Mark as Completed"
                              }
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-emerald-300 hover:text-emerald-600"
                            >
                              {item.status === "Completed" ? (
                                <RotateCcw size={15} />
                              ) : (
                                <CheckCircle2 size={15} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-primary/40 hover:text-primary"
                            >
                              <Pencil size={13} />
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => handleDelete(item)}
                              title="Delete schedule"
                              className="rounded-lg border border-rose-100 bg-white p-1.5 text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
