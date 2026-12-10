import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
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
  formatDateToYMD,
  formatShortDate,
  formatTimeRange,
  isValidYMD,
  normalizeTimeHHMM,
} from "../../utils/scheduleUtils";

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

const STATUS_BADGE_STYLES = {
  Scheduled: "bg-primary/10 text-primary",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-rose-50 text-rose-600",
};

/**
 * Employee Schedule Page (/schedule).
 * Accessible to both HR and non-HR employees to add, view, filter, and edit their own schedules.
 */
export default function SchedulePage() {
  const { user: loggedInUser } = useRouteLoaderData("loggedIn") || {};
  const { schedules = [], error: loaderError } = useLoaderData() || {};
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();
  const [searchParams, setSearchParams] = useSearchParams();

  const todayYMD = formatDateToYMD();
  const requestedDate = searchParams.get("date");
  const initialDate = isValidYMD(requestedDate) ? requestedDate : todayYMD;
  const currentUserId = loggedInUser?._id ? String(loggedInUser._id) : "";

  const currentActionToken = actionData?.success
    ? String(actionData.actionAt)
    : "initial";

  const [editState, setEditState] = useState(() => ({
    id: searchParams.get("edit"),
    token: "initial",
  }));
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState(null);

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
    defaultValues: editingSchedule
      ? {
          title: editingSchedule.title || "",
          date: editingSchedule.date || initialDate,
          startTime: editingSchedule.startTime || "09:30",
          endTime: editingSchedule.endTime || "10:30",
          type: editingSchedule.type || "Meeting",
          status: editingSchedule.status || "Scheduled",
          location: editingSchedule.location || "Office",
          description: editingSchedule.description || "",
        }
      : {
          title: "",
          date: initialDate,
          startTime: "09:30",
          endTime: "10:30",
          type: "Meeting",
          status: "Scheduled",
          location: "Office",
          description: "",
        },
  });

  useEffect(() => {
    if (actionData?.success) {
      if (searchParams.has("edit")) {
        const next = new URLSearchParams(searchParams);
        next.delete("edit");
        setSearchParams(next, { replace: true });
      }
      reset({
        title: "",
        date: initialDate,
        startTime: "09:30",
        endTime: "10:30",
        type: "Meeting",
        status: "Scheduled",
        location: "Office",
        description: "",
      });
    }
  }, [actionData, initialDate, reset, searchParams, setSearchParams]);

  const handleStartEdit = (item) => {
    if (String(item.employee?._id || item.employee) !== currentUserId) return;
    reset({
      title: item.title || "",
      date: item.date || todayYMD,
      startTime: item.startTime || "09:30",
      endTime: item.endTime || "10:30",
      type: item.type || "Meeting",
      status: item.status || "Scheduled",
      location: item.location || "Office",
      description: item.description || "",
    });
    setEditState({ id: item._id, token: currentActionToken });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditState({ id: null, token: currentActionToken });
    if (searchParams.has("edit")) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
    reset({
      title: "",
      date: initialDate,
      startTime: "09:30",
      endTime: "10:30",
      type: "Meeting",
      status: "Scheduled",
      location: "Office",
      description: "",
    });
  };

  const onSubmit = (values) => {
    const payload = {
      title: values.title.trim(),
      date: values.date,
      startTime: normalizeTimeHHMM(values.startTime),
      endTime: normalizeTimeHHMM(values.endTime),
      type: values.type,
      status: values.status,
      location: values.location.trim() || "Office",
      description: values.description.trim(),
    };

    if (editingSchedule) {
      submit(
        { scheduleId: editingSchedule._id, ...payload },
        {
          method: "patch",
          encType: "application/json",
        },
      );
    } else {
      submit(payload, {
        method: "post",
        encType: "application/json",
      });
    }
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
    setDeletingId(item._id);
    submit(
      { scheduleId: item._id },
      {
        method: "delete",
        encType: "application/json",
      },
    );
  };

  const query = searchTerm.trim().toLowerCase();
  const filteredSchedules = schedules.filter((item) => {
    if (activeTab === "today" && item.date !== todayYMD) return false;
    if (activeTab === "upcoming" && item.date < todayYMD) return false;
    if (activeTab === "past" && item.date >= todayYMD) return false;

    if (!query) return true;
    const text = [item.title, item.location, item.type, item.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return text.includes(query);
  });

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-800">
            My Schedule
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Add, view, and edit your daily meetings, tasks, and work activities.
          </p>
        </div>

        <Link
          to="/schedule/calendar"
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-primary/40 hover:text-primary"
        >
          <CalendarDays size={17} className="text-primary" />
          View Calendar
        </Link>
      </div>

      {/* Status Banners */}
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

      {/* Add / Edit Schedule Form */}
      <FadeIn>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6 md:p-8">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {editingSchedule ? "Edit Schedule" : "Add New Schedule"}
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  {editingSchedule
                    ? "Update the details of your selected schedule item."
                    : "Plan a meeting, review, task, or personal block on your calendar."}
                </p>
              </div>

              {editingSchedule && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  <X size={15} />
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {/* Title */}
              <div className="sm:col-span-2 lg:col-span-2">
                <label
                  htmlFor="title"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Schedule Title
                </label>
                <input
                  id="title"
                  type="text"
                  {...register("title", {
                    required: "Schedule title is required",
                    validate: (v) => {
                      const len = v.trim().length;
                      if (len < 2)
                        return "Title must be at least 2 characters";
                      if (len > 150)
                        return "Title cannot exceed 150 characters";
                      return true;
                    },
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  placeholder="e.g. Sprint Planning Meeting"
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.title.message}
                  </p>
                )}
              </div>

              {/* Date */}
              <div>
                <label
                  htmlFor="date"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Date
                </label>
                <input
                  id="date"
                  type="date"
                  {...register("date", {
                    required: "Schedule date is required",
                    validate: (v) =>
                      isValidYMD(v) || "Please enter a valid date",
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
                {errors.date && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.date.message}
                  </p>
                )}
              </div>

              {/* Start Time */}
              <div>
                <label
                  htmlFor="startTime"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Start Time
                </label>
                <input
                  id="startTime"
                  type="time"
                  {...register("startTime", {
                    required: "Start time is required",
                    deps: ["endTime"],
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
                {errors.startTime && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.startTime.message}
                  </p>
                )}
              </div>

              {/* End Time */}
              <div>
                <label
                  htmlFor="endTime"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  End Time
                </label>
                <input
                  id="endTime"
                  type="time"
                  {...register("endTime", {
                    required: "End time is required",
                    validate: (value, formValues) => {
                      const start = normalizeTimeHHMM(formValues.startTime);
                      const end = normalizeTimeHHMM(value);
                      return (
                        !start ||
                        end > start ||
                        "End time must be later than start time"
                      );
                    },
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
                {errors.endTime && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.endTime.message}
                  </p>
                )}
              </div>

              {/* Location */}
              <div>
                <label
                  htmlFor="location"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Location / Meeting Link
                </label>
                <input
                  id="location"
                  type="text"
                  {...register("location", {
                    maxLength: {
                      value: 150,
                      message: "Location cannot exceed 150 characters",
                    },
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  placeholder="e.g. Conference Room A / Google Meet"
                />
                {errors.location && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.location.message}
                  </p>
                )}
              </div>

              {/* Type */}
              <div>
                <label
                  htmlFor="type"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Activity Type
                </label>
                <select
                  id="type"
                  {...register("type")}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                >
                  {SCHEDULE_TYPES.map((typeOption) => (
                    <option key={typeOption} value={typeOption}>
                      {typeOption}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Status
                </label>
                <select
                  id="status"
                  {...register("status")}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                >
                  {SCHEDULE_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption}>
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Notes / Agenda (Optional)
                </label>
                <textarea
                  id="description"
                  rows={2}
                  {...register("description", {
                    maxLength: {
                      value: 1000,
                      message: "Description cannot exceed 1000 characters",
                    },
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  placeholder="Add agenda points, attendees, or reminders..."
                />
                {errors.description && (
                  <p className="mt-1.5 text-xs font-medium text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-5">
              {editingSchedule && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />
                {isSubmitting
                  ? editingSchedule
                    ? "Saving Changes..."
                    : "Adding Schedule..."
                  : editingSchedule
                    ? "Save Changes"
                    : "Add Schedule"}
              </motion.button>
            </div>
          </section>
        </form>
      </FadeIn>

      {/* Schedule List */}
      <FadeIn delay={0.08}>
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6 md:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="mr-2 text-lg font-bold text-gray-800">
                All Schedules
              </h2>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                {filteredSchedules.length}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex rounded-xl border border-gray-200 bg-[#f9fbfd] p-1">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      activeTab === tab.id
                        ? "bg-primary text-white shadow-2xs"
                        : "text-gray-600 hover:text-primary"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search schedules..."
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] py-2 pl-9 pr-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>
          </div>

          {filteredSchedules.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-3 inline-flex rounded-2xl bg-primary/10 p-3.5 text-primary">
                <CalendarDays size={24} />
              </div>
              <p className="text-sm font-semibold text-gray-700">
                No schedules found
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {schedules.length === 0
                  ? "Use the form above to add your first schedule item."
                  : "Try switching filter tabs or adjusting your search keyword."}
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {filteredSchedules.map((item) => {
                const isOwner =
                  String(item.employee?._id || item.employee) === currentUserId;
                const isToday = item.date === todayYMD;
                const isItemEditing =
                  editingSchedule &&
                  String(editingSchedule._id) === String(item._id);
                const statusBadge =
                  STATUS_BADGE_STYLES[item.status] ||
                  STATUS_BADGE_STYLES.Scheduled;

                return (
                  <div
                    key={item._id}
                    className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition-all duration-150 sm:flex-row sm:items-center ${
                      isItemEditing
                        ? "border-primary bg-primary/[0.03] ring-2 ring-primary/15"
                        : "border-slate-100 bg-slate-50/50 hover:border-primary/30 hover:bg-white hover:shadow-2xs"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                      {/* Date & Time */}
                      <div className="flex min-w-0 items-center gap-3 sm:min-w-52">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                          <Clock size={18} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-700">
                              {formatShortDate(item.date)}
                            </span>
                            {isToday && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                                Today
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs font-medium text-slate-500">
                            {formatTimeRange(item.startTime, item.endTime)}
                          </p>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-semibold ${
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
                            <span className="truncate text-slate-400">
                              {item.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Badges & Owner Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        {item.type}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge}`}
                      >
                        {item.status}
                      </span>

                      {isOwner && (
                        <div className="ml-1 flex items-center gap-1.5">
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
                            onClick={() => handleStartEdit(item)}
                            title="Edit schedule"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-primary/40 hover:text-primary"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={isSubmitting && deletingId === item._id}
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
  );
}
