import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Upload,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useParams,
  useSubmit,
} from "react-router";
import { FadeIn } from "../../component/MotionPrimitives";

const MAX_CV_SIZE = 5 * 1024 * 1024;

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
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Public page showing full vacancy description and PDF CV submission (/vacancies/:jobId).
 * Candidates only receive a confirmation popup upon submission (AI scores remain HR-only).
 */
export default function VacancyDetailsPage() {
  const { jobId } = useParams();
  const { job, error: loaderError } = useLoaderData() || {};
  const actionData = useActionData();
  const navigation = useNavigation();
  const submit = useSubmit();

  const isSubmitting = navigation.state === "submitting";
  const [dismissedSubmissionId, setDismissedSubmissionId] = useState(null);

  const latestSubmissionId = actionData?.success
    ? String(actionData.result?.applicationId || "submitted")
    : null;
  const showSuccessPopup =
    Boolean(latestSubmissionId) &&
    dismissedSubmissionId !== latestSubmissionId;

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      applicantName: "",
      applicantEmail: "",
      applicantPhone: "",
      coverNote: "",
    },
  });

  const cvFiles = useWatch({ control, name: "cv" });
  const selectedCv = cvFiles?.[0];

  useEffect(() => {
    if (actionData?.success) {
      reset();
    }
  }, [actionData, reset]);

  const onSubmit = (values) => {
    const formData = new FormData();
    formData.append("applicantName", values.applicantName.trim());
    formData.append("applicantEmail", values.applicantEmail.trim());
    if (values.applicantPhone?.trim()) {
      formData.append("applicantPhone", values.applicantPhone.trim());
    }
    if (values.coverNote?.trim()) {
      formData.append("coverNote", values.coverNote.trim());
    }
    if (values.cv?.[0]) {
      formData.append("cv", values.cv[0]);
    }

    submit(formData, {
      method: "post",
      action: `/vacancies/${jobId}`,
      encType: "multipart/form-data",
    });
  };

  if (loaderError || !job) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-8">
          <h1 className="text-xl font-bold text-gray-800">
            Vacancy Unavailable
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {loaderError || "This job opening could not be found."}
          </p>
          <Link
            to="/vacancies"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
          >
            <ArrowLeft size={16} />
            Back to All Vacancies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] bg-[#f3f8fc] p-4 sm:p-6 lg:p-8">
      {/* Submission Success Popup Modal */}
      <AnimatePresence>
        {showSuccessPopup && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-success-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
              onClick={() => setDismissedSubmissionId(latestSubmissionId)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={() => setDismissedSubmissionId(latestSubmissionId)}
                className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close popup"
              >
                <X size={18} />
              </button>

              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.06, type: "spring", stiffness: 360, damping: 22 }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"
              >
                <CheckCircle2 size={30} />
              </motion.div>

              <h2
                id="cv-success-title"
                className="mt-4 text-xl font-bold text-gray-800"
              >
                CV Submitted Successfully
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Thank you for applying for{" "}
                <span className="font-semibold text-gray-700">{job.title}</span>.
                Our HR team has received your CV and will review your application.
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setDismissedSubmissionId(latestSubmissionId)}
                className="mt-6 w-full rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary"
              >
                Done
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-5xl space-y-6">
        {/* Back Link */}
        <div>
          <Link
            to="/vacancies"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-secondary"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            Back to All Vacancies
          </Link>
        </div>

        {/* Hero / Header Card */}
        <FadeIn>
          <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
            <div className="bg-linear-to-r from-primary via-[#24799e] to-secondary p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                {job.role?.title && (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold capitalize">
                    {job.role.title}
                  </span>
                )}
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                  {job.employmentType} · {job.workMode}
                </span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                  {job.experienceLevel}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                {job.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/90 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={15} />
                  {job.department}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users size={15} />
                  {job.vacancies}{" "}
                  {job.vacancies === 1 ? "Vacancy" : "Vacancies"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wallet size={15} />
                  {formatSalary(job.salaryRange)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={15} />
                  Apply by {formatDate(job.applicationDeadline)}
                </span>
              </div>
            </div>

            {/* Full Description Body */}
            <div className="space-y-7 p-5 sm:p-8">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  About the Role
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-gray-600">
                  {job.description}
                </p>
              </div>

              {job.responsibilities?.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Responsibilities
                  </h2>
                  <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600">
                    {job.responsibilities.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.requirements?.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Requirements &amp; Qualifications
                  </h2>
                  <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600">
                    {job.requirements.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.benefits?.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Benefits &amp; Perks
                  </h2>
                  <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600">
                    {job.benefits.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        </FadeIn>

        {/* Application & CV Upload Form */}
        <FadeIn delay={0.08}>
          <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs sm:p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                  <BriefcaseBusiness size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Apply for this Vacancy
                  </h2>
                  <p className="text-xs text-gray-400">
                    Upload a text-readable PDF CV to submit your application to
                    our HR team.
                  </p>
                </div>
              </div>
            </div>

            {actionData?.error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {actionData.error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                {/* Applicant Name */}
                <div>
                  <label
                    htmlFor="applicantName"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Full Name
                  </label>
                  <input
                    id="applicantName"
                    type="text"
                    {...register("applicantName", {
                      required: "Full name is required",
                      validate: (v) =>
                        v.trim().length >= 2 ||
                        "Name must be at least 2 characters",
                    })}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    placeholder="Enter your full name"
                  />
                  {errors.applicantName && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.applicantName.message}
                    </p>
                  )}
                </div>

                {/* Applicant Email */}
                <div>
                  <label
                    htmlFor="applicantEmail"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Email Address
                  </label>
                  <input
                    id="applicantEmail"
                    type="email"
                    {...register("applicantEmail", {
                      required: "Email address is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Please enter a valid email address",
                      },
                    })}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    placeholder="you@example.com"
                  />
                  {errors.applicantEmail && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.applicantEmail.message}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="applicantPhone"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Phone Number (optional)
                  </label>
                  <input
                    id="applicantPhone"
                    type="tel"
                    {...register("applicantPhone")}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    placeholder="+880 1XXX-XXXXXX"
                  />
                </div>

                {/* PDF CV Upload */}
                <div className="min-w-0">
                  <label
                    htmlFor="cv"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Upload CV (Readable PDF)
                  </label>

                  <input
                    id="cv"
                    type="file"
                    accept="application/pdf,.pdf"
                    {...register("cv", {
                      required: "Please upload your CV in PDF format",
                      validate: {
                        fileType: (files) => {
                          const file = files?.[0];
                          if (!file)
                            return "Please upload your CV in PDF format";
                          const isPdf =
                            file.type === "application/pdf" ||
                            file.name.toLowerCase().endsWith(".pdf");
                          return isPdf || "Only PDF (.pdf) files are allowed";
                        },
                        fileSize: (files) =>
                          !files?.[0] ||
                          files[0].size <= MAX_CV_SIZE ||
                          "CV PDF must be smaller than 5MB",
                      },
                    })}
                    className="block w-full rounded-xl border border-gray-200 bg-[#f9fbfd] p-2 text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-primary hover:file:bg-primary/20"
                  />

                  {selectedCv && !errors.cv && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-primary">
                      <FileText size={13} />
                      <span className="truncate">{selectedCv.name}</span>
                    </p>
                  )}

                  {errors.cv && (
                    <p className="mt-1 text-xs text-red-500">
                      {errors.cv.message}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-gray-400">
                    Text-selectable PDF only · Max 5MB
                  </p>
                </div>

                {/* Cover Note */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="coverNote"
                    className="mb-2 block text-sm font-semibold text-gray-600"
                  >
                    Cover Note (optional)
                  </label>
                  <textarea
                    id="coverNote"
                    rows={3}
                    maxLength={2000}
                    {...register("coverNote")}
                    className="w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                    placeholder="Briefly share why you're excited about this role..."
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.98 }}
                  disabled={!isValid || isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Clock size={16} className="animate-spin" />
                      <span>Submitting CV...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={16} />
                      <span>Submit CV</span>
                    </>
                  )}
                </motion.button>
              </div>
            </form>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
