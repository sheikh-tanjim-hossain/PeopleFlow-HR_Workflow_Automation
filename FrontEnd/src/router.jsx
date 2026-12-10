import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useRouteLoaderData,
} from "react-router";

import App from "./App";
import GlobalSpinner from "./component/GlobalSpinner";
import LoginPage from "./pages/auth/LoginPage";
import ErrorPage from "./pages/ErrorPage";
import NotFoundPage from "./pages/NotFoundPage";

// Route guards
import AuthenticatedRoutes from "./pages/auth/AuthenticatedRoutes";
import HrAuthPage from "./pages/hr/HrAuthPage";

// Layouts
import HomePage from "./pages/HomePage";

// Actions and loaders
import loginAction from "./action/auth/loging.action";
import EditProfileAction from "./action/EditProfile.action";
import AddEmployeeAction from "./action/hr/AddEmployee.action";
import CreateRoleAction from "./action/hr/CreateRole.action";
import CreateTeamAction from "./action/hr/CreateTeam.action";
import EditTeamAction from "./action/hr/EditTeam.action";
import HrLeaveDecisionAction from "./action/hr/HrLeaveDecision.action";
import PostVacancyAction from "./action/hr/PostVacancy.action";
import LeaveRequestAction from "./action/employee/LeaveRequest.action";
import ApplyVacancyAction from "./action/job/ApplyVacancy.action";
import ScheduleAction from "./action/schedule/Schedule.action";
import GetLoggedInUserLoader from "./loader/GetLoggedInUserLoader";
import HomeLoader from "./loader/HomeLoader";
import EmployeeDashboardLoader from "./loader/employee/EmployeeDashboardLoader";
import LeaveRequestLoader from "./loader/employee/LeaveRequestLoader";
import MyTeamLoader from "./loader/employee/MyTeamLoader";
import AddEmployeeLoader from "./loader/hr/AddEmployeeLoader";
import CreateRoleLoader from "./loader/hr/CreateRoleLoader";
import CreateTeamLoader from "./loader/hr/CreateTeamLoader";
import HrApplicationsLoader from "./loader/hr/HrApplicationsLoader";
import HrDashboardLoader from "./loader/hr/HrDashboardLoader";
import HrJobApplicantsLoader from "./loader/hr/HrJobApplicantsLoader";
import PostVacancyLoader from "./loader/hr/PostVacancyLoader";
import TeamDetailsLoader from "./loader/hr/TeamDetailsLoader";
import AllVacanciesLoader from "./loader/job/AllVacanciesLoader";
import PublicVacanciesLayoutLoader from "./loader/job/PublicVacanciesLayoutLoader";
import VacancyDetailsLoader from "./loader/job/VacancyDetailsLoader";
import InboxLoader from "./loader/messages/InboxLoader";
import MessageLoader from "./loader/messages/MessageLoader";
import EditProfileLoader from "./loader/profile/EditProfileLoader";
import ProfileLoader from "./loader/profile/ProfileLoader";
import ScheduleCalendarLoader from "./loader/schedule/ScheduleCalendarLoader";
import ScheduleLoader from "./loader/schedule/ScheduleLoader";

// HR pages
import AddEmployeePage from "./pages/hr/AddEmployeePage";
import CreateRolePage from "./pages/hr/CreateRolePage";
import CreateTeamPage from "./pages/hr/CreateTeamPage";
import HrApplicationsPage from "./pages/hr/HrApplicationsPage";
import HrDashboardPage from "./pages/hr/HrDashboardPage";
import HrJobApplicantsPage from "./pages/hr/HrJobApplicantsPage";
import PostVacancyPage from "./pages/hr/PostVacancyPage";
import TeamDetailsPage from "./pages/hr/TeamDetailsPage";

// Public Job pages
import AllVacanciesPage from "./pages/job/AllVacanciesPage";
import PublicVacanciesLayout from "./pages/job/PublicVacanciesLayout";
import VacancyDetailsPage from "./pages/job/VacancyDetailsPage";

// Messaging pages
import InboxPage from "./pages/messages/InboxPage";
import MessagePage from "./pages/messages/MessagePage";

// Employee & Profile pages
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import LeaveRequestPage from "./pages/employee/LeaveRequestPage";
import MyTeamPage from "./pages/employee/MyTeamPage";
import EditProfilePage from "./pages/profile/EditProfilePage";
import MyProfilePage from "./pages/profile/MyProfilePage";
import ProfilePage from "./pages/profile/ProfilePage";
import ScheduleAuthGuard from "./pages/schedule/ScheduleAuthGuard";
import ScheduleCalendarPage from "./pages/schedule/ScheduleCalendarPage";
import SchedulePage from "./pages/schedule/SchedulePage";

const router = createBrowserRouter([
  {
    Component: App,
    HydrateFallback: GlobalSpinner,
    errorElement: ErrorPage,
    children: [
      {
        path: "/auth/login",
        Component: LoginPage,
        action: loginAction,
      },
      {
        loader: PublicVacanciesLayoutLoader,
        Component: PublicVacanciesLayout,
        children: [
          {
            path: "/vacancies",
            loader: AllVacanciesLoader,
            Component: AllVacanciesPage,
          },
          {
            path: "/vacancies/:jobId",
            loader: VacancyDetailsLoader,
            action: ApplyVacancyAction,
            Component: VacancyDetailsPage,
          },
        ],
      },
      {
        id: "loggedIn",
        loader: GetLoggedInUserLoader,
        Component: AuthenticatedRoutes,
        children: [
          {
            index: true,
            Component: () => {
              const { user } = useRouteLoaderData("loggedIn");

              return (
                <Navigate
                  to={user.role === "hr" ? "/hr/dashboard" : "/dashboard"}
                  replace
                />
              );
            },
          },

          {
            id: "home",
            loader: HomeLoader,
            Component: HomePage,
            children: [
              {
                path: "hr",
                Component: HrAuthPage,
                children: [
                  {
                    index: true,
                    element: <Navigate to="/hr/dashboard" replace />,
                  },
                  {
                    path: "dashboard",
                    loader: HrDashboardLoader,
                    action: HrLeaveDecisionAction,
                    Component: HrDashboardPage,
                  },
                  {
                    path: "addEmployee",
                    loader: AddEmployeeLoader,
                    action: AddEmployeeAction,
                    Component: AddEmployeePage,
                  },
                  {
                    path: "createRole",
                    loader: CreateRoleLoader,
                    action: CreateRoleAction,
                    Component: CreateRolePage,
                  },
                  {
                    path: "postVacancy",
                    loader: PostVacancyLoader,
                    action: PostVacancyAction,
                    Component: PostVacancyPage,
                  },
                  {
                    path: "applications",
                    loader: HrApplicationsLoader,
                    Component: HrApplicationsPage,
                  },
                  {
                    path: "applications/:jobId",
                    loader: HrJobApplicantsLoader,
                    Component: HrJobApplicantsPage,
                  },
                  {
                    path: "teams",
                    loader: CreateTeamLoader,
                    action: CreateTeamAction,
                    Component: CreateTeamPage,
                  },
                  {
                    path: "teams/:teamId",
                    loader: TeamDetailsLoader,
                    action: EditTeamAction,
                    Component: TeamDetailsPage,
                  },
                  {
                    path: "*",
                    Component: NotFoundPage,
                  },
                ],
              },
              {
                path: "dashboard",
                loader: EmployeeDashboardLoader,
                Component: EmployeeDashboard,
              },
              {
                Component: ScheduleAuthGuard,
                children: [
                  {
                    path: "schedule",
                    loader: ScheduleLoader,
                    action: ScheduleAction,
                    Component: SchedulePage,
                  },
                  {
                    path: "schedule/calendar",
                    loader: ScheduleCalendarLoader,
                    action: ScheduleAction,
                    Component: ScheduleCalendarPage,
                  },
                ],
              },
              {
                path: "my-team",
                loader: MyTeamLoader,
                Component: MyTeamPage,
              },
              {
                path: "leave-request",
                loader: LeaveRequestLoader,
                action: LeaveRequestAction,
                Component: LeaveRequestPage,
              },
              {
                path: "profile",
                Component: MyProfilePage,
              },
              {
                path: "inbox",
                loader: InboxLoader,
                Component: InboxPage,
              },
              {
                path: "message/:employeeid",
                loader: MessageLoader,
                Component: MessagePage,
              },

              {
                path: "profile/:employeeid",
                loader: ProfileLoader,
                Component: ProfilePage,
              },
              {
                path: "profile/edit/:employeeid",
                Component: () => <Outlet />,

                action: EditProfileAction,
                children: [
                  {
                    index: true,
                    loader: EditProfileLoader,
                    Component: EditProfilePage,
                  },
                ],
              },
            ],
          },
        ],
      },

      {
        path: "*",
        Component: NotFoundPage,
      },
    ],
  },
]);

export default router;
