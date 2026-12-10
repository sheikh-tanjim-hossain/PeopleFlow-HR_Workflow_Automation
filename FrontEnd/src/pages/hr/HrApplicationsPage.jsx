import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  FileText,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useLoaderData } from "react-router";
import { StaggerItem, StaggerList } from "../../component/MotionPrimitives";

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * HR-only page listing all job openings and their total CV submissions (/hr/applications).
 */
export default function HrApplicationsPage() {
  const {
    totalJobs = 0,
    totalApplicants = 0,
    jobs = [],
    error: loaderError,
  } = useLoaderData() || {};

  const [searchTerm, setSearchTerm] = useState("");
  const query = searchTerm.trim().toLowerCase();

  const filteredJobs = jobs.filter((job) => {
    if (!query) return true;
    const text = [job.title, job.role?.title, job.department, job.location]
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
            Job Applications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Select a job opening to review AI-scored candidate CVs.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search job openings..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>
      </div>

      {/* Overview Stats */}
      <StaggerList className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StaggerItem hoverLift>
          <div className="flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/25 hover:shadow-md">
            <div className="rounded-xl bg-primary/10 p-3.5 text-primary">
              <BriefcaseBusiness size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Total Job Openings
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-800">
                {totalJobs}
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem hoverLift>
          <div className="flex items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/25 hover:shadow-md">
            <div className="rounded-xl bg-primary/10 p-3.5 text-primary">
              <Users size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Total Applicants
              </p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {totalApplicants}
              </p>
            </div>
          </div>
        </StaggerItem>
      </StaggerList>

      {loaderError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loaderError}
        </div>
      )}

      {/* Job Openings List */}
      {filteredJobs.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-gray-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <div className="mb-3 rounded-2xl bg-primary/10 p-3.5 text-primary">
            <FileText size={26} />
          </div>
          <h2 className="text-base font-bold text-gray-800">
            No job openings found
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Post a vacancy first to start receiving candidate CVs.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job, index) => {
            const count = job.applicationCount ?? 0;

            return (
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
                  to={`/hr/applications/${job._id}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-md sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-gray-800 transition group-hover:text-primary sm:text-lg">
                        {job.title}
                      </h2>
                      {job.role?.title && (
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary capitalize">
                          {job.role.title}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          job.status === "Open"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 size={13} className="text-primary" />
                        {job.department}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={13} className="text-primary" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} className="text-primary" />
                        Deadline: {formatDate(job.applicationDeadline)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                        count > 0
                          ? "bg-primary/10 text-primary"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <FileText size={14} />
                      {count} {count === 1 ? "Submission" : "Submissions"}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition group-hover:translate-x-0.5">
                      <span>View CVs</span>
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
