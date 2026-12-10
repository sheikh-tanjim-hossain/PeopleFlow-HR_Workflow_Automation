import { Navigate, Outlet, useRouteLoaderData } from "react-router";

/**
 * Frontend authorization guard for schedule routes.
 * Authorizes any authenticated employee (both HR and non-HR roles).
 */
export default function ScheduleAuthGuard() {
  const data = useRouteLoaderData("loggedIn");
  const user = data?.user;

  if (!user?._id || !user?.role) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet context={{ authorizedUser: user }} />;
}
