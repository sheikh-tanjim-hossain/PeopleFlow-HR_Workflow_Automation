import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  useActionData,
  useLoaderData,
  useNavigate,
  useNavigation,
  useSubmit,
} from "react-router";

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const EXPERIENCE_LEVELS = ["Entry-level", "Mid-level", "Senior", "Lead"];
const JOB_STATUSES = ["Open", "Draft"];

function toLineArray(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * HR-only page for posting a new job opening (/hr/postVacancy).
 */
export default function PostVacancyPage() {
  const { roles = [], error: loaderError } = useLoaderData() || {};
  const actionData = useActionData();

  const navigate = useNavigate();
  const navigation = useNavigation();
  const submit = useSubmit();

  const isSubmitting = navigation.state === "submitting";
  const todayStr = new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      title: "",
      role: "",
      department: "",
      location: "",
      employmentType: "Full-time",
      workMode: "On-site",
      experienceLevel: "Mid-level",
      vacancies: 1,
      salaryMin: "",
      salaryMax: "",
      currency: "BDT",
      applicationDeadline: "",
      status: "Open",
      description: "",
      responsibilities: "",
      requirements: "",
      benefits: "",
    },
  });

  const salaryMin = useWatch({ control, name: "salaryMin" });

  useEffect(() => {
    if (actionData?.success) {
      reset();
    }
  }, [actionData, reset]);

  const onSubmit = (values) => {
    const payload = {
      title: values.title.trim(),
      role: values.role,
      department: values.department.trim(),
      location: values.location.trim(),
      employmentType: values.employmentType,
      workMode: values.workMode,
      experienceLevel: values.experienceLevel,
      vacancies: Number(values.vacancies),
      salaryRange: {
        min: values.salaryMin === "" ? null : Number(values.salaryMin),
        max: values.salaryMax === "" ? null : Number(values.salaryMax),
        currency: values.currency.trim().toUpperCase() || "BDT",
      },
      applicationDeadline: values.applicationDeadline,
      status: values.status,
      description: values.description.trim(),
      responsibilities: toLineArray(values.responsibilities),
      requirements: toLineArray(values.requirements),
      benefits: toLineArray(values.benefits),
    };

    submit(payload, {
      method: "post",
      action: "/hr/postVacancy",
      encType: "application/json",
    });
  };

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-gray-800">
          Post a Vacancy
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Publish a new job opening with role and applicant details.
        </p>
      </div>

      {actionData?.success && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {actionData.message}
        </div>
      )}

      {(actionData?.error || loaderError) && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionData?.error || loaderError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Job Overview */}
        <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800">Job Overview</h2>
            <p className="mt-1 text-sm text-gray-400">
              Basic details about the position and target role.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Job Title
              </label>

              <input
                id="title"
                type="text"
                {...register("title", {
                  required: "Job title is required",
                  validate: (value) =>
                    value.trim().length >= 3 ||
                    "Job title must be at least 3 characters",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="e.g. Senior Frontend Engineer"
              />

              {errors.title && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.title.message}
                </p>
              )}
            </div>

            {/* Role */}
            <div>
              <label
                htmlFor="role"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Role
              </label>

              <select
                id="role"
                {...register("role", {
                  required: "Role is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              >
                <option value="">Select a role</option>
                {roles.map((role) => (
                  <option key={role._id} value={role._id}>
                    {role.title}
                  </option>
                ))}
              </select>

              {errors.role && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Department */}
            <div>
              <label
                htmlFor="department"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Department
              </label>

              <input
                id="department"
                type="text"
                {...register("department", {
                  required: "Department is required",
                  validate: (value) =>
                    Boolean(value.trim()) || "Department is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="e.g. Engineering"
              />

              {errors.department && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.department.message}
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Location
              </label>

              <input
                id="location"
                type="text"
                {...register("location", {
                  required: "Location is required",
                  validate: (value) =>
                    Boolean(value.trim()) || "Location is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="e.g. Dhaka, Bangladesh"
              />

              {errors.location && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.location.message}
                </p>
              )}
            </div>

            {/* Employment Type */}
            <div>
              <label
                htmlFor="employmentType"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Employment Type
              </label>

              <select
                id="employmentType"
                {...register("employmentType", {
                  required: "Employment type is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Work Mode */}
            <div>
              <label
                htmlFor="workMode"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Work Mode
              </label>

              <select
                id="workMode"
                {...register("workMode", {
                  required: "Work mode is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              >
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Level */}
            <div>
              <label
                htmlFor="experienceLevel"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Experience Level
              </label>

              <select
                id="experienceLevel"
                {...register("experienceLevel", {
                  required: "Experience level is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              >
                {EXPERIENCE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            {/* Vacancies */}
            <div>
              <label
                htmlFor="vacancies"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Number of Vacancies
              </label>

              <input
                id="vacancies"
                type="number"
                min={1}
                {...register("vacancies", {
                  required: "Vacancies count is required",
                  min: {
                    value: 1,
                    message: "Vacancies must be at least 1",
                  },
                  validate: (value) =>
                    Number.isInteger(Number(value)) ||
                    "Vacancies must be a whole number",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              />

              {errors.vacancies && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.vacancies.message}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Compensation & Timeline */}
        <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800">
              Compensation &amp; Timeline
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Optional salary range, application deadline, and visibility.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Minimum Salary */}
            <div>
              <label
                htmlFor="salaryMin"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Minimum Salary
              </label>

              <input
                id="salaryMin"
                type="number"
                min={0}
                {...register("salaryMin", {
                  min: {
                    value: 0,
                    message: "Salary cannot be negative",
                  },
                  deps: ["salaryMax"],
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="e.g. 50000"
              />

              {errors.salaryMin && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.salaryMin.message}
                </p>
              )}
            </div>

            {/* Maximum Salary */}
            <div>
              <label
                htmlFor="salaryMax"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Maximum Salary
              </label>

              <input
                id="salaryMax"
                type="number"
                min={0}
                {...register("salaryMax", {
                  min: {
                    value: 0,
                    message: "Salary cannot be negative",
                  },
                  validate: (value) => {
                    if (value === "" || salaryMin === "") return true;
                    return (
                      Number(value) >= Number(salaryMin) ||
                      "Maximum salary must be at least minimum salary"
                    );
                  },
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="e.g. 80000"
              />

              {errors.salaryMax && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.salaryMax.message}
                </p>
              )}
            </div>

            {/* Currency */}
            <div>
              <label
                htmlFor="currency"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Currency
              </label>

              <input
                id="currency"
                type="text"
                maxLength={10}
                {...register("currency")}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm uppercase text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="BDT"
              />
            </div>

            {/* Application Deadline */}
            <div>
              <label
                htmlFor="applicationDeadline"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Application Deadline
              </label>

              <input
                id="applicationDeadline"
                type="date"
                min={todayStr}
                {...register("applicationDeadline", {
                  required: "Application deadline is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              />

              {errors.applicationDeadline && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.applicationDeadline.message}
                </p>
              )}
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
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
              >
                {JOB_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Job Details */}
        <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm sm:p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-800">Job Details</h2>
            <p className="mt-1 text-sm text-gray-400">
              Provide complete information for prospective applicants.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Job Description
              </label>

              <textarea
                id="description"
                rows={4}
                {...register("description", {
                  required: "Job description is required",
                  validate: (value) =>
                    value.trim().length >= 20 ||
                    "Job description must be at least 20 characters",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder="Summarize the role, team context, and impact..."
              />

              {errors.description && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Responsibilities */}
            <div>
              <label
                htmlFor="responsibilities"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Responsibilities (one per line)
              </label>

              <textarea
                id="responsibilities"
                rows={4}
                {...register("responsibilities", {
                  required: "At least one responsibility is required",
                  validate: (value) =>
                    toLineArray(value).length > 0 ||
                    "At least one responsibility is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder={"Build and maintain web applications\nCollaborate with product and design teams"}
              />

              {errors.responsibilities && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.responsibilities.message}
                </p>
              )}
            </div>

            {/* Requirements */}
            <div>
              <label
                htmlFor="requirements"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Requirements (one per line)
              </label>

              <textarea
                id="requirements"
                rows={4}
                {...register("requirements", {
                  required: "At least one requirement is required",
                  validate: (value) =>
                    toLineArray(value).length > 0 ||
                    "At least one requirement is required",
                })}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder={"3+ years experience with React and Node.js\nStrong understanding of REST APIs"}
              />

              {errors.requirements && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.requirements.message}
                </p>
              )}
            </div>

            {/* Benefits */}
            <div>
              <label
                htmlFor="benefits"
                className="mb-2 block text-sm font-semibold text-gray-600"
              >
                Benefits (optional, one per line)
              </label>

              <textarea
                id="benefits"
                rows={3}
                {...register("benefits")}
                className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white"
                placeholder={"Health insurance\nFlexible working hours"}
              />
            </div>
          </div>
        </section>

        {/* Form Actions */}
        <div className="flex flex-col-reverse items-stretch justify-end gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:p-5">
          <button
            type="button"
            onClick={() => navigate("/hr/dashboard")}
            className="w-full rounded-lg border border-gray-200 bg-white px-6 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="w-full rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting ? "Publishing..." : "Post Vacancy"}
          </button>
        </div>
      </form>
    </div>
  );
}
