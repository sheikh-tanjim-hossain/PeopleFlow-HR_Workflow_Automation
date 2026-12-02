import { isRouteErrorResponse, Link, useRouteError } from "react-router";

function ErrorPage() {
  const error = useRouteError();

  let title = "Something went wrong";
  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText}`;
    message = error.data?.message || error.statusText;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f3f8fc] px-6 text-center">
      <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">{title}</h1>

      <p className="mt-3 text-gray-500">{message}</p>

      <Link to="/" className="mt-6 rounded-lg bg-primary px-5 py-3 text-white">
        Go Home
      </Link>
    </div>
  );
}

export default ErrorPage;
