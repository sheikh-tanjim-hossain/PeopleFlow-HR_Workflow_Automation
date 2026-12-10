import {
  ArrowRight,
  Building2,
  Crown,
  Mail,
  Search,
  Users,
  UsersRound,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Link,
  Navigate,
  useLoaderData,
  useRouteLoaderData,
} from "react-router";
import dpp from "../../assets/dpp.jpg";
import { getAssetUrl } from "../../lib/baseUrl";

/**
 * Non-HR Employee page showing all teams the user belongs to and their team members (/my-team).
 * Clicking any team member navigates directly to that member's profile.
 */
export default function MyTeamPage() {
  const { user: loggedInUser } = useRouteLoaderData("loggedIn") || {};
  const { teams = [], error: loaderError } = useLoaderData() || {};
  const [searchTerm, setSearchTerm] = useState("");

  if (loggedInUser?.role === "hr") {
    return <Navigate to="/hr/teams" replace />;
  }

  const currentUserId = loggedInUser?._id ? String(loggedInUser._id) : "";
  const query = searchTerm.trim().toLowerCase();

  return (
    <div className="min-h-full bg-[#f3f8fc] p-4 sm:p-5 md:p-8">
      {/* Page Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-800">
            My Team
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View your team details and click any colleague to visit their
            profile.
          </p>
        </div>

        {teams.length > 0 && (
          <div className="relative w-full sm:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search team members..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>
        )}
      </div>

      {loaderError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loaderError}
        </div>
      )}

      {teams.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-2xl border border-gray-200/80 bg-white px-6 py-14 text-center shadow-2xs">
          <div className="mb-3 rounded-2xl bg-primary/10 p-3.5 text-primary">
            <UsersRound size={26} />
          </div>
          <h2 className="text-base font-bold text-gray-800">
            No team assigned yet
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Once HR assigns you to a team, your team members will appear here.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {teams.map((teamItem, index) => {
            const members = teamItem.team || [];
            const leadId = teamItem.teamLead?._id
              ? String(teamItem.teamLead._id)
              : null;

            const filteredMembers = members.filter((member) => {
              if (!query) return true;
              const text = [member.name, member.email, member.role?.title]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
              return text.includes(query);
            });

            return (
              <motion.section
                key={teamItem._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(index * 0.05, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs"
              >
                {/* Team Header */}
                <div className="border-b border-gray-100 bg-linear-to-r from-primary via-[#24799e] to-secondary p-5 text-white sm:p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium">
                          <Building2 size={13} />
                          {teamItem.department}
                        </span>
                        {teamItem.teamLead?.name && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium capitalize">
                            <Crown size={13} className="text-amber-300" />
                            Lead: {teamItem.teamLead.name}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-2.5 text-xl font-bold tracking-tight sm:text-2xl">
                        {teamItem.name}
                      </h2>

                      {teamItem.description && (
                        <p className="mt-1.5 text-xs leading-5 text-white/85 sm:text-sm">
                          {teamItem.description}
                        </p>
                      )}
                    </div>

                    <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold">
                      <Users size={15} />
                      <span>
                        {members.length}{" "}
                        {members.length === 1 ? "Member" : "Members"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clickable Team Members List */}
                {filteredMembers.length === 0 ? (
                  <div className="px-6 py-8 text-center text-sm text-gray-400">
                    No members in this team match your search.
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {filteredMembers.map((member) => {
                      const memberId = String(member._id);
                      const isMe = memberId === currentUserId;
                      const isLead = leadId && memberId === leadId;

                      return (
                        <Link
                          key={memberId}
                          to={`/profile/${memberId}`}
                          className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#f3f8fc] sm:px-6"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <img
                              src={member.img ? getAssetUrl(member.img) : dpp}
                              alt={member.name}
                              className="h-11 w-11 shrink-0 rounded-full border border-gray-200 object-cover transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12"
                            />

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <h3 className="truncate text-sm font-bold text-gray-800 capitalize transition group-hover:text-primary sm:text-base">
                                  {member.name}
                                </h3>

                                {isMe && (
                                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                    You
                                  </span>
                                )}

                                {isLead && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                                    <Crown size={11} />
                                    Team Lead
                                  </span>
                                )}
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
                                <span className="font-medium text-primary capitalize">
                                  {member.role?.title || "Employee"}
                                </span>
                                {member.email && (
                                  <span className="inline-flex items-center gap-1 truncate text-gray-400">
                                    <Mail size={12} className="shrink-0" />
                                    <span className="truncate">
                                      {member.email}
                                    </span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary transition group-hover:translate-x-0.5">
                            <span className="hidden sm:inline">
                              View Profile
                            </span>
                            <ArrowRight size={15} />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </motion.section>
            );
          })}
        </div>
      )}
    </div>
  );
}
