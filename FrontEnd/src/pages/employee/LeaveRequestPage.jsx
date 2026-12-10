import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Phone,
  Send,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Navigate,
  useActionData,
  useLoaderData,
  useNavigation,
  useRouteLoaderData,
  useSubmit,
} from "react-router";
import { FadeIn, StaggerItem, StaggerList } from "../../component/MotionPrimitives";
import {
  formatDateToYMD,
  formatShortDate,
  isValidYMD,
} from "../../utils/scheduleUtils";

const LEAVE_TYPES = [
  "Casual Leave",
  "Sick Leave",
  "Annual Leave",
  "Emergency Leave",
  "Maternity / Paternity Leave",
  "Unpaid Leave",
  "Other",
];

const STATUS_FILTERS = ["All", "Pending", "Approved", "Rejected"];

const STATUS_STYLES = {
  Pending: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock,
  },
  Approved: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  Rejected: {
    badge: "border-rose-200 bg-rose-50 text-rose-600",
    icon: XCircle,
  },
};

function computeInclusiveDays(startYMD, endYMD) {
  if (!isValidYMD(startYMD) || !isValidYMD(endYMD) || endYMD < startYMD) {
    return 0;
  }
  const [sYear, sMonth, sDay] = startYMD.split("-").map(Number);
  const [eYear, eMonth, eDay] = endYMD.split("-").map(Number);
  const diff = Math.round(
    (Date.UTC(eYear, eMonth - 1, eDay) - Date.UTC(sYear, sMonth - 1, sDay)) /
      (1000 * 60 * 60 * 24),
  );
  return diff + 1;
}

function formatLeaveDateRange(startDate, endDate) {
  if (!startDate) return "";
  if (!endDate || startDate === endDate) {
    return formatShortDate(startDate);
  }
  return `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`;
}

/**
 * Non-HR Employee Leave Request Page (/leave-request).
 * Left / main section: Apply for a new leave request.
 * Right sidebar inside the page: View previous leave requests and their live HR approval status.
 */
export default function LeaveRequestPage() {
  const { user: loggedInUser } = useRouteLoaderData("loggedIn") || {};
  const {
    summary = { total: 0, pending: 0, approved: 0, rejected: 0 },
    leaveRequests = [],
    error: loaderError,
  } = useLoaderData() || {};
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();

  const [statusFilter, setStatusFilter] = useState("All");
  const todayYMD = formatDateToYMD();
  const isSubmitting = navigation.state === "submitting";

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      leaveType: "Casual Leave",
      startDate: todayYMD,
      endDate: todayYMD,
      emergencyContact: "",
      reason: "",
    },
  });

  const watchedStartDate = useWatch({ control, name: "startDate" });
  const watchedEndDate = useWatch({ control, name: "endDate" });
  const previewDays = computeInclusiveDays(watchedStartDate, watchedEndDate);

  useEffect(() => {
    if (actionData?.success) {
      reset({
        leaveType: "Casual Leave",
        startDate: todayYMD,
        endDate: todayYMD,
        emergencyContact: "",
        reason: "",
      });
    }
  }, [actionData, reset, todayYMD]);

  if (loggedInUser?.role === "hr") {
    return <Navigate to="/hr/dashboard" replace />;
  }

  const onSubmit = (values) => {
    submit(
      {
        leaveType: values.leaveType,
        startDate: values.startDate,
        endDate: values.endDate,
        emergencyContact: values.emergencyContact.trim(),
        reason: values.reason.trim(),
      },
      {
        method: "post",
        encType: "application/json",
      },
    );
  };

  const filteredHistory = leaveRequests.filter((item) =>
    statusFilter === "All" ? true : item.status === statusFilter,
  );

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Heading */}
        <div className="mb-7">
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Leave Request
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Submit a new leave application to HR and track the status of your
            previous requests.
          </p>
        </div>

        {/* Summary Counters */}
        <StaggerList className="mb-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          <StaggerItem hoverLift>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Total Requests
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-800">
                {summary.total}
              </p>
            </div>
          </StaggerItem>

          <StaggerItem hoverLift>
            <div className="rounded-2xl border border-amber-200/70 bg-white p-4 shadow-2xs">
              <p className="text-xs font-semibold tracking-wider text-amber-600 uppercase">
                Pending
              </p>
              <p className="mt-1.5 text-2xl font-bold text-amber-600">
                {summary.pending}
              </p>
            </div>
          </StaggerItem>

          <StaggerItem hoverLift>
            <div className="rounded-2xl border border-emerald-200/70 bg-white p-4 shadow-2xs">
              <p className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
                Approved
              </p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-600">
                {summary.approved}
              </p>
            </div>
          </StaggerItem>

          <StaggerItem hoverLift>
            <div className="rounded-2xl border border-rose-200/70 bg-white p-4 shadow-2xs">
              <p className="text-xs font-semibold tracking-wider text-rose-600 uppercase">
                Rejected
              </p>
              <p className="mt-1.5 text-2xl font-bold text-rose-600">
                {summary.rejected}
              </p>
            </div>
          </StaggerItem>
        </StaggerList>

        {/* Feedback Banners */}
        <AnimatePresence>
          {actionData?.success && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              role="status"
              className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
            >
              {actionData.message}
            </motion.div>
          )}
        </AnimatePresence>

        {(actionData?.error || loaderError) && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {actionData?.error || loaderError}
          </div>
        )}

        {/* Main Content + Page Right Sidebar (Previous Leave Requests & Status) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left / Main Column: Apply for Leave Form */}
          <FadeIn className="lg:col-span-7">
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 md:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">
                      Apply for Leave
                    </h2>
                    <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                      Fill in your leave dates and reason for HR review.
                    </p>
                  </div>

                  {previewDays > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
                      <CalendarDays size={14} />
                      {previewDays} {previewDays === 1 ? "Day" : "Days"}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                  {/* Leave Type */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="leaveType"
                      className="mb-2 block text-sm font-semibold text-slate-600"
                    >
                      Leave Type
                    </label>
                    <select
                      id="leaveType"
                      {...register("leaveType", {
                        required: "Please select a leave type",
                      })}
                      className="w-full rounded-xl border border-slate-200 bg-[#f9fbfd] px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    >
                      {LEAVE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.leaveType && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.leaveType.message}
                      </p>
                    )}
                  </div>

                  {/* Start Date */}
                  <div>
                    <label
                      htmlFor="startDate"
                      className="mb-2 block text-sm font-semibold text-slate-600"
                    >
                      Start Date
                    </label>
                    <input
                      id="startDate"
                      type="date"
                      {...register("startDate", {
                        required: "Start date is required",
                        deps: ["endDate"],
                        validate: (v) =>
                          isValidYMD(v) || "Please enter a valid start date",
                      })}
                      className="w-full rounded-xl border border-slate-200 bg-[#f9fbfd] px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    />
                    {errors.startDate && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.startDate.message}
                      </p>
                    )}
                  </div>

                  {/* End Date */}
                  <div>
                    <label
                      htmlFor="endDate"
                      className="mb-2 block text-sm font-semibold text-slate-600"
                    >
                      End Date
                    </label>
                    <input
                      id="endDate"
                      type="date"
                      {...register("endDate", {
                        required: "End date is required",
                        validate: (v, formValues) => {
                          if (!isValidYMD(v)) {
                            return "Please enter a valid end date";
                          }
                          if (
                            formValues.startDate &&
                            v < formValues.startDate
                          ) {
                            return "End date cannot be earlier than start date";
                          }
                          if (
                            computeInclusiveDays(formValues.startDate, v) > 180
                          ) {
                            return "Leave duration cannot exceed 180 days";
                          }
                          return true;
                        },
                      })}
                      className="w-full rounded-xl border border-slate-200 bg-[#f9fbfd] px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    />
                    {errors.endDate && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.endDate.message}
                      </p>
                    )}
                  </div>

                  {/* Emergency Contact */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="emergencyContact"
                      className="mb-2 block text-sm font-semibold text-slate-600"
                    >
                      Emergency Contact (Optional)
                    </label>
                    <div className="relative">
                      <Phone
                        size={15}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="emergencyContact"
                        type="text"
                        {...register("emergencyContact", {
                          maxLength: {
                            value: 100,
                            message:
                              "Emergency contact cannot exceed 100 characters",
                          },
                        })}
                        placeholder="Phone number or backup contact while away"
                        className="w-full rounded-xl border border-slate-200 bg-[#f9fbfd] py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                      />
                    </div>
                    {errors.emergencyContact && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.emergencyContact.message}
                      </p>
                    )}
                  </div>

                  {/* Reason */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="reason"
                      className="mb-2 block text-sm font-semibold text-slate-600"
                    >
                      Reason for Leave
                    </label>
                    <textarea
                      id="reason"
                      rows={4}
                      {...register("reason", {
                        required: "Please explain the reason for your leave",
                        validate: (v) => {
                          const len = v.trim().length;
                          if (len < 5) {
                            return "Reason must be at least 5 characters";
                          }
                          if (len > 1000) {
                            return "Reason cannot exceed 1000 characters";
                          }
                          return true;
                        },
                      })}
                      placeholder="Briefly describe the reason for your leave and any task handover notes..."
                      className="w-full rounded-xl border border-slate-200 bg-[#f9fbfd] px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    />
                    {errors.reason && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600">
                        {errors.reason.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end border-t border-slate-100 pt-5">
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    <Send size={16} />
                    {isSubmitting
                      ? "Submitting Request..."
                      : "Submit Leave Request"}
                  </motion.button>
                </div>
              </section>
            </form>
          </FadeIn>

          {/* Right Sidebar inside Leave Request Page: Previous Leave Requests & Status */}
          <FadeIn delay={0.08} className="lg:col-span-5">
            <aside
              aria-label="Previous leave requests"
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs"
            >
              <div className="border-b border-slate-100 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-800">
                      Previous Leave Requests
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Your leave history and live approval status.
                    </p>
                  </div>

                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
                    {leaveRequests.length}
                  </span>
                </div>

                {/* Status Filter Pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {STATUS_FILTERS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        statusFilter === tab
                          ? "bg-primary text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="mb-3 rounded-2xl bg-primary/10 p-3 text-primary">
                    <FileText size={22} />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                    {leaveRequests.length === 0
                      ? "No leave requests yet"
                      : `No ${statusFilter.toLowerCase()} requests`}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {leaveRequests.length === 0
                      ? "Your submitted leave applications and their statuses will appear here."
                      : "Switch tabs above to view other leave requests."}
                  </p>
                </div>
              ) : (
                <div className="max-h-[580px] divide-y divide-slate-100 overflow-y-auto">
                  {filteredHistory.map((item) => {
                    const statusConfig =
                      STATUS_STYLES[item.status] || STATUS_STYLES.Pending;
                    const StatusIcon = statusConfig.icon;

                    return (
                      <div
                        key={item._id}
                        className="p-4 transition-colors hover:bg-slate-50/70 sm:p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800">
                              {item.leaveType}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                              <CalendarDays
                                size={13}
                                className="shrink-0 text-primary"
                              />
                              <span>
                                {formatLeaveDateRange(
                                  item.startDate,
                                  item.endDate,
                                )}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="font-semibold text-primary">
                                {item.totalDays}{" "}
                                {item.totalDays === 1 ? "day" : "days"}
                              </span>
                            </p>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${statusConfig.badge}`}
                          >
                            <StatusIcon size={12} />
                            {item.status}
                          </span>
                        </div>

                        <p className="mt-2.5 whitespace-pre-line text-xs leading-5 text-slate-600">
                          {item.reason}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span>
                            Applied{" "}
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </span>

                          {item.reviewedBy?.name && (
                            <span className="capitalize">
                              Reviewed by {item.reviewedBy.name}
                            </span>
                          )}
                        </div>

                        {item.reviewNote && (
                          <div className="mt-2.5 rounded-lg border border-slate-200/80 bg-[#f9fbfd] px-3 py-2 text-xs text-slate-600">
                            <span className="font-semibold text-slate-700">
                              HR Note:
                            </span>{" "}
                            {item.reviewNote}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </aside>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
