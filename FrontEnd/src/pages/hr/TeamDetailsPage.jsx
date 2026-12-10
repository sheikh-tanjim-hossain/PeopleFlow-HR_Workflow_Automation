import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Crown,
  Mail,
  Pencil,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useParams,
  useSubmit,
} from "react-router";
import dpp from "../../assets/dpp.jpg";
import TeamMemberSelector from "../../component/hr/TeamMemberSelector";
import { getAssetUrl } from "../../lib/baseUrl";

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * HR-only page showing full team information & members, with inline team/member editing (/hr/teams/:teamId).
 */
export default function TeamDetailsPage() {
  const { teamId } = useParams();
  const { team, employees = [], error: loaderError } = useLoaderData() || {};
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();

  const isSubmitting = navigation.state === "submitting";
  const [editToken, setEditToken] = useState(null);

  const currentActionToken = actionData?.updatedAt || "initial";
  const isEditing = editToken !== null && editToken === currentActionToken;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      name: team?.name || "",
      department: team?.department || "",
      teamLead: team?.teamLead?._id || "",
      status: team?.status || "Active",
      description: team?.description || "",
      team: (team?.team || []).map((m) => String(m._id || m)),
    },
  });

  if (loaderError || !team) {
    return (
      <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs">
          <p className="text-sm font-semibold text-red-600">
            {loaderError || "Team not found."}
          </p>
          <Link
            to="/hr/teams"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            <ArrowLeft size={16} />
            Back to Teams
          </Link>
        </div>
      </div>
    );
  }

  const startEditing = () => {
    reset({
      name: team.name || "",
      department: team.department || "",
      teamLead: team.teamLead?._id ? String(team.teamLead._id) : "",
      status: team.status || "Active",
      description: team.description || "",
      team: (team.team || []).map((m) => String(m._id || m)),
    });
    setEditToken(currentActionToken);
  };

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
        method: "patch",
        action: `/hr/teams/${teamId}`,
        encType: "application/json",
      },
    );
  };

  const members = team.team || [];
  const leadId = team.teamLead?._id ? String(team.teamLead._id) : null;

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Back Link */}
      <div className="mb-5">
        <Link
          to="/hr/teams"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-secondary"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-150 group-hover:-translate-x-0.5"
          />
          Back to All Teams
        </Link>
      </div>

      <AnimatePresence>
        {actionData?.success && !isEditing && (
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

      {actionData?.error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionData.error}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {isEditing ? (
          /* Edit Team & Members Form */
          <motion.form
            key="edit-team"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6 md:p-8">
              <div className="mb-6">
                <h1 className="text-xl font-bold text-gray-800 sm:text-2xl">
                  Edit Team
                </h1>
                <p className="mt-1 text-sm text-gray-400">
                  Update team details, lead assignment, and member roster.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-name"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Team Name
                  </label>
                  <input
                    id="edit-name"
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
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-department"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Department
                  </label>
                  <input
                    id="edit-department"
                    type="text"
                    {...register("department", {
                      required: "Department is required",
                      validate: (v) =>
                        Boolean(v.trim()) || "Department is required",
                    })}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  />
                  {errors.department && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.department.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-teamLead"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Team Lead (optional)
                  </label>
                  <select
                    id="edit-teamLead"
                    {...register("teamLead")}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  >
                    <option value="">No team lead</option>
                    {employees.map((emp) => (
                      <option key={emp._id} value={emp._id}>
                        {emp.name} ({emp.role?.title || "Employee"})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-status"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Status
                  </label>
                  <select
                    id="edit-status"
                    {...register("status")}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  >
                    <option value="Active">Active</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="edit-description"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Description (optional)
                  </label>
                  <textarea
                    id="edit-description"
                    rows={3}
                    maxLength={1000}
                    {...register("description")}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                  />
                </div>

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

            <div className="flex flex-col-reverse items-stretch justify-end gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setEditToken(null)}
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
                {isSubmitting ? "Saving..." : "Save Changes"}
              </motion.button>
            </div>
          </motion.form>
        ) : (
          /* Team Details View */
          <motion.div
            key="view-team"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* Team Overview Card */}
            <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
              <div className="bg-linear-to-r from-primary via-[#24799e] to-secondary p-6 text-white sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                        {team.status}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                        <Building2 size={13} />
                        {team.department}
                      </span>
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                      {team.name}
                    </h1>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/85 sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={15} />
                        {members.length}{" "}
                        {members.length === 1 ? "Team Member" : "Team Members"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={15} />
                        Created {formatDate(team.createdAt)}
                      </span>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={startEditing}
                    className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-primary shadow-sm transition hover:bg-white/90 sm:text-sm"
                  >
                    <Pencil size={15} />
                    <span>Edit Team</span>
                  </motion.button>
                </div>
              </div>

              <div className="space-y-6 p-5 sm:p-8">
                {/* Description */}
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                    About This Team
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-600">
                    {team.description ||
                      "No description has been added for this team yet."}
                  </p>
                </div>

                {/* Team Lead */}
                {team.teamLead && (
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400">
                      Team Lead
                    </h2>
                    <Link
                      to={`/profile/${team.teamLead._id}`}
                      className="mt-2.5 inline-flex items-center gap-3.5 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 transition hover:border-amber-300 hover:bg-amber-50"
                    >
                      <img
                        src={
                          team.teamLead.img
                            ? getAssetUrl(team.teamLead.img)
                            : dpp
                        }
                        alt={team.teamLead.name}
                        className="h-12 w-12 rounded-full border border-amber-200 object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-gray-800 capitalize">
                            {team.teamLead.name}
                          </p>
                          <Crown size={14} className="text-amber-500" />
                        </div>
                        <p className="text-xs text-gray-500 capitalize">
                          {team.teamLead.role?.title || "Team Lead"}
                          {team.teamLead.email
                            ? ` · ${team.teamLead.email}`
                            : ""}
                        </p>
                      </div>
                    </Link>
                  </div>
                )}
              </div>
            </section>

            {/* Team Members Roster */}
            <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Team Members
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-400">
                    Click any member to view their employee profile.
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  {members.length}{" "}
                  {members.length === 1 ? "Member" : "Members"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((member, index) => {
                  const isLead = leadId && String(member._id) === leadId;

                  return (
                    <motion.div
                      key={member._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: Math.min(index * 0.035, 0.22),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ y: -2, transition: { duration: 0.16 } }}
                    >
                      <Link
                        to={`/profile/${member._id}`}
                        className="group flex h-full items-center gap-3.5 rounded-2xl border border-gray-200 bg-[#f9fbfd] p-4 transition-all duration-200 hover:border-primary/40 hover:bg-white hover:shadow-sm"
                      >
                        <img
                          src={member.img ? getAssetUrl(member.img) : dpp}
                          alt={member.name}
                          className="h-12 w-12 shrink-0 rounded-full border border-gray-200 object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate text-sm font-bold text-gray-800 capitalize transition group-hover:text-primary">
                              {member.name}
                            </h3>
                            {isLead && (
                              <span
                                title="Team Lead"
                                className="inline-flex shrink-0 items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700"
                              >
                                Lead
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 truncate text-xs font-medium text-primary capitalize">
                            {member.role?.title || "Employee"}
                          </p>

                          {member.email && (
                            <p className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-[11px] text-gray-400">
                              <Mail size={11} className="shrink-0" />
                              <span className="truncate">{member.email}</span>
                            </p>
                          )}
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
