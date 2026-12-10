import {
  ArrowLeft,
  Building2,
  CalendarDays,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { Link, useLoaderData } from "react-router";
import { AnimatedBar, FadeIn } from "../../component/MotionPrimitives";
import { getAssetUrl } from "../../lib/baseUrl";

function formatDateTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getScoreTheme(score) {
  if (score >= 75) {
    return {
      badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
      bar: "bg-emerald-500",
      label: "High Fit",
    };
  }
  if (score >= 50) {
    return {
      badge: "border-amber-200 bg-amber-50 text-amber-700",
      bar: "bg-amber-500",
      label: "Moderate Fit",
    };
  }
  return {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    bar: "bg-rose-500",
    label: "Low Fit",
  };
}

/**
 * HR-only page displaying all submitted CVs for a specific job opening,
 * sorted from highest AI confidence score (100) to lowest (0).
 * Clicking any candidate entry opens their full PDF CV.
 */
export default function HrJobApplicantsPage() {
  const {
    job,
    totalSubmissions = 0,
    applications = [],
    error: loaderError,
  } = useLoaderData() || {};

  if (loaderError || !job) {
    return (
      <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
        <div className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs">
          <p className="text-sm font-semibold text-red-600">
            {loaderError || "Job opening could not be found."}
          </p>
          <Link
            to="/hr/applications"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            <ArrowLeft size={16} />
            Back to Job Openings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Back Navigation */}
      <div className="mb-5">
        <Link
          to="/hr/applications"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-secondary"
        >
          <ArrowLeft
            size={16}
            className="transition-transform duration-150 group-hover:-translate-x-0.5"
          />
          Back to All Job Openings
        </Link>
      </div>

      {/* Job Summary Banner */}
      <FadeIn>
        <section className="mb-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-gray-800 sm:text-2xl">
                  {job.title}
                </h1>
                {job.role?.title && (
                  <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary capitalize">
                    {job.role.title}
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} className="text-primary" />
                  {job.department}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-primary" />
                  {job.location}
                </span>
                <span>
                  {job.employmentType} · {job.workMode} · {job.experienceLevel}
                </span>
              </div>
            </div>

            <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-bold text-primary">
              <Users size={17} />
              <span>
                {totalSubmissions}{" "}
                {totalSubmissions === 1 ? "Applicant" : "Applicants"}
              </span>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* Candidate CV Submissions (Sorted Highest Score -> Lowest) */}
      {applications.length === 0 ? (
        <FadeIn delay={0.05}>
          <section className="flex flex-col items-center justify-center rounded-2xl border border-gray-200/80 bg-white px-6 py-14 text-center shadow-2xs">
            <div className="mb-3 rounded-2xl bg-primary/10 p-3.5 text-primary">
              <FileText size={26} />
            </div>
            <h2 className="text-base font-bold text-gray-800">
              No CVs submitted yet
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Candidate applications for this opening will appear here sorted by
              AI confidence score.
            </p>
          </section>
        </FadeIn>
      ) : (
        <div className="space-y-4">
          {applications.map((app, index) => {
            const score = app.fitScore ?? 0;
            const theme = getScoreTheme(score);
            const pdfUrl = getAssetUrl(app.cvPath);

            return (
              <motion.div
                key={app._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(index * 0.045, 0.28),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2, transition: { duration: 0.18 } }}
              >
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/45 hover:shadow-md sm:p-6"
                >
                  {/* Top Row: Rank + Applicant Details + AI Confidence Score */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                          #{index + 1}
                        </span>
                        <h2 className="text-base font-bold text-gray-800 transition group-hover:text-primary sm:text-lg">
                          {app.applicantName}
                        </h2>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5 break-all">
                          <Mail size={13} className="shrink-0 text-primary" />
                          {app.applicantEmail}
                        </span>
                        {app.applicantPhone && (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone size={13} className="shrink-0 text-primary" />
                            {app.applicantPhone}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays
                            size={13}
                            className="shrink-0 text-primary"
                          />
                          Submitted {formatDateTime(app.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* AI Confidence Score Badge */}
                    <div
                      className={`inline-flex shrink-0 items-center gap-2 self-start rounded-2xl border px-3.5 py-2 ${theme.badge}`}
                    >
                      <Sparkles size={15} />
                      <div className="text-left">
                        <p className="text-[10px] font-semibold uppercase tracking-wider opacity-80">
                          AI Confidence
                        </p>
                        <p className="text-lg font-extrabold leading-tight">
                          {score}/100{" "}
                          <span className="text-xs font-semibold">
                            ({theme.label})
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Animated Confidence Progress Bar */}
                  <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <AnimatedBar
                      value={score}
                      delay={0.1 + Math.min(index * 0.05, 0.25)}
                      className={`h-full rounded-full ${theme.bar}`}
                    />
                  </div>

                  {/* AI CV Summary */}
                  <div className="mt-4 rounded-xl border border-gray-100 bg-[#f9fbfd] p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      AI CV Summary
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-gray-700">
                      {app.aiEvaluation?.summary ||
                        "No AI summary available for this CV."}
                    </p>

                    {(app.aiEvaluation?.strengths?.length > 0 ||
                      app.aiEvaluation?.gaps?.length > 0) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {app.aiEvaluation?.strengths?.map((item, idx) => (
                          <span
                            key={`s-${idx}`}
                            className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700"
                          >
                            + {item}
                          </span>
                        ))}
                        {app.aiEvaluation?.gaps?.map((item, idx) => (
                          <span
                            key={`g-${idx}`}
                            className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700"
                          >
                            − {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Open Full PDF CTA */}
                  <div className="mt-4 flex items-center justify-end">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 px-3.5 py-2 text-xs font-semibold text-primary transition group-hover:bg-primary group-hover:text-white">
                      <FileText size={14} />
                      <span>Open Full PDF CV</span>
                      <ExternalLink size={13} />
                    </span>
                  </div>
                </a>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
