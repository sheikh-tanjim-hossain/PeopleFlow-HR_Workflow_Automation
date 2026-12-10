import { motion } from "motion/react";
import { useContext } from "react";
import { NavLink, useLoaderData, useParams } from "react-router";
import { FadeIn } from "../../component/MotionPrimitives";
import { userContext } from "../../contexProvider";
import { getAssetUrl } from "../../lib/baseUrl";
import dpp from "./../../assets/dpp.jpg";

export default function ProfilePage() {
  const { data } = useLoaderData();
  const { employeeid } = useParams();

  const { user } = useContext(userContext);

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-gray-800">
          Employee Profile
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View employee information and employment details.
        </p>
      </div>

      {/* Profile Header */}
      <FadeIn>
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs">
          <div className="h-28 bg-linear-to-r from-primary via-[#24799e] to-secondary sm:h-36" />

          <div className="px-4 pb-5 sm:px-6 sm:pb-6 md:px-8">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                <motion.img
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  src={data?.img ? getAssetUrl(data.img) : dpp}
                  alt={data?.name}
                  className="h-24 w-24 shrink-0 rounded-2xl border-4 border-white bg-white object-cover shadow-md sm:h-28 sm:w-28"
                />

                <div className="min-w-0 pb-1 sm:pb-3">
                  <h2 className="break-words text-xl font-bold tracking-tight capitalize text-gray-800 sm:text-2xl sm:text-white">
                    {data?.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium capitalize text-gray-500">
                    {data?.role?.title}
                  </p>
                  <p className="mt-1 break-all text-xs text-gray-400">
                    {data?.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pb-1">
                {(user?._id == data?._id || user?.role === "hr") && (
                  <NavLink
                    to={`/profile/edit/${data?._id}`}
                    className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-xs shadow-primary/20 transition hover:bg-secondary active:scale-[0.98]"
                  >
                    Edit Profile
                  </NavLink>
                )}

                {String(user?._id) !== String(data?._id) ? (
                  <NavLink
                    to={`/message/${employeeid}`}
                    className="rounded-xl border border-primary/25 bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5 active:scale-[0.98]"
                  >
                    Send Message
                  </NavLink>
                ) : (
                  <NavLink
                    to="/inbox"
                    className="rounded-xl border border-primary/25 bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/5 active:scale-[0.98]"
                  >
                    Inbox
                  </NavLink>
                )}

                <span
                  className={`rounded-full px-4 py-2 text-xs font-semibold ${
                    data?.isEmployed
                      ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                      : "bg-red-50 text-red-700 ring-1 ring-red-200"
                  }`}
                >
                  {data?.isEmployed ? "Active Employee" : "Not Employed"}
                </span>
              </div>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* Personal Information */}
      <FadeIn delay={0.07}>
        <section className="mt-6 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs md:p-8">
          <div className="mb-7">
            <h3 className="text-lg font-bold text-gray-800">
              Personal Information
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              Basic information about this employee.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Full Name
              </p>
              <p className="mt-2 font-semibold text-gray-700 capitalize">
                {data?.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Email Address
              </p>
              <p className="mt-2 break-all font-semibold text-gray-700">
                {data?.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Age
              </p>
              <p className="mt-2 font-semibold text-gray-700">
                {data?.age ? `${data?.age} Years` : "Not mentioned"}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Designation
              </p>
              <p className="mt-2 font-semibold text-gray-700 capitalize">
                {data?.role?.title}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Employee ID
              </p>
              <p className="mt-2 break-all font-mono text-sm font-semibold text-gray-700">
                {data?._id}
              </p>
            </div>
          </div>
        </section>
      </FadeIn>

      {/* Employment Overview */}
      <FadeIn delay={0.13}>
        <section className="mt-6 rounded-2xl border border-gray-200/80 bg-white p-6 shadow-2xs md:p-8">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-800">
              Employment Overview
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              Current employment information and status.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="rounded-xl border border-primary/10 bg-[#f3f8fc] p-5 transition-colors hover:border-primary/30"
            >
              <p className="text-sm font-medium text-gray-500">
                Employment Status
              </p>
              <p className="mt-3 text-xl font-bold text-primary">
                {data?.isEmployed ? "Employed" : "Not Employed"}
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="rounded-xl border border-primary/10 bg-[#f3f8fc] p-5 transition-colors hover:border-primary/30"
            >
              <p className="text-sm font-medium text-gray-500">
                Current Designation
              </p>
              <p className="mt-3 text-xl font-bold text-primary capitalize">
                {data?.role?.title}
              </p>
            </motion.div>
          </div>
        </section>
      </FadeIn>
    </div>
  );
}
