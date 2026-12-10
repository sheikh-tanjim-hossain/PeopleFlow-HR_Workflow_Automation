import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Clock,
  MapPin,
  Search,
  Users,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useLoaderData } from "react-router";
import { FadeIn } from "../../component/MotionPrimitives";

const EMPLOYMENT_TYPES = ["All", "Full-time", "Part-time", "Contract", "Internship"];
const WORK_MODES = ["All", "On-site", "Remote", "Hybrid"];

function formatSalary(salaryRange) {
  if (!salaryRange) return "Negotiable";
  const { min, max, currency = "BDT" } = salaryRange;
  const hasMin = typeof min === "number";
  const hasMax = typeof max === "number";

  if (hasMin && hasMax) {
    return `${currency} ${min.toLocaleString()} – ${max.toLocaleString()}`;
  }
  if (hasMin) {
    return `From ${currency} ${min.toLocaleString()}`;
  }
  if (hasMax) {
    return `Up to ${currency} ${max.toLocaleString()}`;
  }
  return "Negotiable";
}

function formatDate(dateStr) {
  if (!dateStr) return "Open until filled";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Public page displaying all current open job vacancies (/vacancies).
 */
export default function AllVacanciesPage() {
  const { jobs = [], error: loaderError } = useLoaderData() || {};

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedMode, setSelectedMode] = useState("All");

  const query = searchTerm.trim().toLowerCase();

  const filteredJobs = jobs.filter((job) => {
    const matchesType =
      selectedType === "All" || job.employmentType === selectedType;
    const matchesMode = selectedMode === "All" || job.workMode === selectedMode;

    if (!matchesType || !matchesMode) return false;
    if (!query) return true;

    const searchable = [
      job.title,
      job.role?.title,
      job.department,
      job.location,
      job.experienceLevel,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchable.includes(query);
  });

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Page Banner / Heading */}
        <FadeIn>
          <section className="mb-6 overflow-hidden rounded-2xl bg-linear-to-r from-primary via-[#24799e] to-secondary p-6 text-white shadow-md shadow-primary/10 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
                  Careers at PeopleFlow
                </span>
                <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                  Current Job Vacancies
                </h1>
                <p className="mt-1.5 text-sm text-white/85">
                  Explore open positions across our teams and find your next role.
                </p>
              </div>

              <div className="w-fit rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold backdrop-blur-xs">
                {jobs.length}{" "}
                {jobs.length === 1 ? "Open Position" : "Open Positions"}
              </div>
            </div>
          </section>
        </FadeIn>

        {/* Search & Filters */}
        <FadeIn delay={0.05}>
          <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative sm:col-span-1">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search title, role, location..."
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  aria-label="Filter by employment type"
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                >
                  {EMPLOYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === "All" ? "All Employment Types" : type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  aria-label="Filter by work mode"
                  className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-3.5 py-2.5 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                >
                  {WORK_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode === "All" ? "All Work Modes" : mode}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>
        </FadeIn>

        {loaderError && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {loaderError}
          </div>
        )}

        {/* Vacancy Cards */}
        {filteredJobs.length === 0 ? (
          <FadeIn>
            <section className="flex flex-col items-center justify-center rounded-2xl border border-gray-200/80 bg-white px-6 py-14 text-center shadow-2xs">
              <div className="mb-3 rounded-2xl bg-primary/10 p-3.5 text-primary">
                <BriefcaseBusiness size={26} />
              </div>
              <h2 className="text-base font-bold text-gray-800">
                No matching vacancies found
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {jobs.length === 0
                  ? "There are currently no open positions. Please check back soon."
                  : "Try adjusting your search or filter criteria."}
              </p>
            </section>
          </FadeIn>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job, index) => (
              <motion.div
                key={job._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.24,
                  delay: Math.min(index * 0.035, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2, transition: { duration: 0.18 } }}
              >
                <Link
                  to={`/vacancies/${job._id}`}
                  className="group block rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:p-6"
                >
                  {/* Top Summary */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-gray-800 transition group-hover:text-primary sm:text-xl">
                          {job.title}
                        </h2>
                        {job.role?.title && (
                          <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary capitalize">
                            {job.role.title}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 size={14} className="text-primary" />
                          {job.department}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={14} className="text-primary" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={14} className="text-primary" />
                          {job.employmentType} · {job.workMode}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} className="text-primary" />
                          {job.vacancies}{" "}
                          {job.vacancies === 1 ? "Vacancy" : "Vacancies"} ·{" "}
                          {job.experienceLevel}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f3f8fc] px-3 py-1.5 text-xs font-semibold text-primary">
                        <Wallet size={14} />
                        {formatSalary(job.salaryRange)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-400">
                        <CalendarDays size={13} />
                        Apply by {formatDate(job.applicationDeadline)}
                      </span>
                    </div>
                  </div>

                  {/* Description Preview */}
                  <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-600">
                    {job.description}
                  </p>

                  {/* View Full Description & Apply */}
                  <div className="mt-4 flex justify-end">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3.5 py-2 text-xs font-semibold text-primary transition group-hover:bg-primary group-hover:text-white">
                      <span>View Vacancy &amp; Apply</span>
                      <ArrowRight
                        size={15}
                        className="transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
