import {
  createBrowserRouter,
  Navigate,
  Outlet,
  useRouteLoaderData,
} from "react-router";

import App from "./App";
import GlobalSpinner from "./component/GlobalSpinner";
import ErrorPage from "./pages/ErrorPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/auth/LoginPage";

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
import GetLoggedInUserLoader from "./loader/GetLoggedInUserLoader";
import HomeLoader from "./loader/HomeLoader";
import AddEmployeeLoader from "./loader/hr/AddEmployeeLoader";
import CreateRoleLoader from "./loader/hr/CreateRoleLoader";
import EditProfileLoader from "./loader/profile/EditProfileLoader";
import ProfileLoader from "./loader/profile/ProfileLoader";
import InboxLoader from "./loader/messages/InboxLoader";
import MessageLoader from "./loader/messages/MessageLoader";

// HR pages
import AddEmployeePage from "./pages/hr/AddEmployeePage";
import CreateRolePage from "./pages/hr/CreateRolePage";
import HrDashboardPage from "./pages/hr/HrDashboardPage";

// Messaging pages
import InboxPage from "./pages/messages/InboxPage";
import MessagePage from "./pages/messages/MessagePage";

// Profile pages
import EditProfilePage from "./pages/profile/EditProfilePage";
import MyProfilePage from "./pages/profile/MyProfilePage";
import ProfilePage from "./pages/profile/ProfilePage";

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
                    path: "*",
                    Component: NotFoundPage,
                  },
                ],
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
