import {
  ArrowRight,
  Building2,
  Crown,
  Search,
  Users,
  UsersRound,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Link,
  useActionData,
  useLoaderData,
  useNavigate,
  useNavigation,
  useSubmit,
} from "react-router";
import dpp from "../../assets/dpp.jpg";
import { FadeIn } from "../../component/MotionPrimitives";
import TeamMemberSelector from "../../component/hr/TeamMemberSelector";
import { getAssetUrl } from "../../lib/baseUrl";

/**
 * HR-only page for creating a new team and browsing all existing teams (/hr/teams).
 */
export default function CreateTeamPage() {
  const {
    teams = [],
    employees = [],
    error: loaderError,
  } = useLoaderData() || {};
  const actionData = useActionData();

  const navigate = useNavigate();
  const navigation = useNavigation();
  const submit = useSubmit();

  const isSubmitting = navigation.state === "submitting";
  const [teamSearch, setTeamSearch] = useState("");

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      name: "",
      department: "",
      teamLead: "",
      status: "Active",
      description: "",
      team: [],
    },
  });

  useEffect(() => {
    if (actionData?.success) {
      reset();
    }
  }, [actionData, reset]);

  const onSubmit = (values) => {
    const memberIds = Array.from(
      new Set(
        [
          ...(values.team || []),
          ...(values.teamLead ? [values.teamLead] : []),
        ].map(String),
      ),
    );

    submit(
      {
        name: values.name.trim(),
        department: values.department.trim(),
        teamLead: values.teamLead || null,
        status: values.status,
        description: values.description.trim(),
        team: memberIds,
      },
      {
        method: "post",
        action: "/hr/teams",
        encType: "application/json",
      },
    );
  };

  const query = teamSearch.trim().toLowerCase();
  const filteredTeams = teams.filter((item) => {
    if (!query) return true;
    const text = [item.name, item.department, item.teamLead?.name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return text.includes(query);
  });

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-gray-800">
          Create &amp; Manage Teams
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Organize employees into teams and click any existing team to view or
          edit its details.
        </p>
      </div>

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

      {/* Create Team Form */}
      <FadeIn>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6 md:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-800">
                Create New Team
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Define the team name, department, optional lead, and select team
                members.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {/* Team Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Team Name
                </label>
                <input
                  id="name"
                  type="text"
                  {...register("name", {
                    required: "Team name is required",
                    validate: (v) => {
                      const len = v.trim().length;
                      if (len < 2)
                        return "Team name must be at least 2 characters";
                      if (len > 100)
                        return "Team name cannot exceed 100 characters";
                      return true;
                    },
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  placeholder="e.g. Frontend Developer Team"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.name.message}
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
                    validate: (v) =>
                      Boolean(v.trim()) || "Department is required",
                  })}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  placeholder="e.g. Engineering, Marketing"
                />
                {errors.department && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.department.message}
                  </p>
                )}
              </div>

              {/* Team Lead */}
              <div>
                <label
                  htmlFor="teamLead"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Team Lead (optional)
                </label>
                <select
                  id="teamLead"
                  {...register("teamLead")}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                >
                  <option value="">Select a team lead</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.role?.title || "Employee"})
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
                  <option value="Active">Active</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              {/* Description */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-gray-600"
                >
                  Description (optional)
                </label>
                <textarea
                  id="description"
                  rows={3}
                  maxLength={1000}
                  {...register("description")}
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  placeholder="Describe this team's mission, scope, or ongoing responsibilities..."
                />
              </div>

              {/* Member Multi-Select */}
              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="team"
                  rules={{
                    validate: (selected) =>
                      (Array.isArray(selected) && selected.length > 0) ||
                      "Please select at least one team member",
                  }}
                  render={({ field }) => (
                    <TeamMemberSelector
                      employees={employees}
                      selectedIds={field.value}
                      onChange={field.onChange}
                      error={errors.team?.message}
                    />
                  )}
                />
              </div>
            </div>
          </section>

          {/* Form Actions */}
          <div className="mb-8 flex flex-col-reverse items-stretch justify-end gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:flex-wrap sm:items-center sm:p-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/hr/dashboard")}
              className="w-full rounded-xl border border-gray-200 bg-white px-6 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 sm:w-auto"
            >
              Cancel
            </motion.button>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={!isValid || isSubmitting}
              className="w-full rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? "Creating..." : "Create Team"}
            </motion.button>
          </div>
        </form>
      </FadeIn>

      {/* Existing Teams Section */}
      <FadeIn delay={0.08}>
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6 md:p-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-bold text-gray-800">
                Existing Teams
              </h2>
              <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                {teams.length} Total
              </span>
            </div>

            {teams.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={teamSearch}
                  onChange={(e) => setTeamSearch(e.target.value)}
                  placeholder="Search teams..."
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] py-2 pl-9 pr-3 text-xs text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
              </div>
            )}
          </div>

          {filteredTeams.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 py-12 text-center">
              <div className="mb-3 rounded-2xl bg-primary/10 p-3 text-primary">
                <UsersRound size={24} />
              </div>
              <p className="text-sm font-semibold text-gray-700">
                {teams.length === 0
                  ? "No teams created yet"
                  : "No matching teams found"}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {teams.length === 0
                  ? "Use the form above to create your first team."
                  : "Try searching by another team name or department."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredTeams.map((teamItem, index) => {
                const members = teamItem.team || [];

                return (
                  <motion.div
                    key={teamItem._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(index * 0.04, 0.24),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -2, transition: { duration: 0.18 } }}
                  >
                    <Link
                      to={`/hr/teams/${teamItem._id}`}
                      className="group flex h-full flex-col justify-between rounded-2xl border border-gray-200 bg-[#f9fbfd] p-5 transition-all duration-200 hover:border-primary/40 hover:bg-white hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-bold text-gray-800 transition group-hover:text-primary">
                            {teamItem.name}
                          </h3>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              teamItem.status === "Active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {teamItem.status}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 size={13} className="text-primary" />
                            {teamItem.department}
                          </span>
                          {teamItem.teamLead?.name && (
                            <span className="inline-flex items-center gap-1.5 capitalize">
                              <Crown size={13} className="text-amber-500" />
                              Lead: {teamItem.teamLead.name}
                            </span>
                          )}
                        </div>

                        {teamItem.description && (
                          <p className="mt-2.5 line-clamp-2 text-xs leading-5 text-gray-500">
                            {teamItem.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-200/70 pt-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex -space-x-2">
                            {members.slice(0, 4).map((member) => (
                              <img
                                key={member._id}
                                src={
                                  member.img ? getAssetUrl(member.img) : dpp
                                }
                                alt={member.name}
                                className="h-7 w-7 rounded-full border-2 border-white object-cover"
                              />
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600">
                            <Users size={13} className="text-primary" />
                            {members.length}{" "}
                            {members.length === 1 ? "Member" : "Members"}
                          </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition group-hover:translate-x-0.5">
                          <span>Details</span>
                          <ArrowRight size={14} />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </FadeIn>
    </div>
  );
}
