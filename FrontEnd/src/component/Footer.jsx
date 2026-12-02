export default function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-gray-200 bg-[#f3f8fc] px-4 py-4 sm:px-6 sm:py-5">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1.5 text-center sm:flex-row sm:gap-3 sm:text-left">
        <p className="text-sm font-semibold text-primary">PeopleFlow</p>

        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} PeopleFlow. All rights reserved.
        </p>

        <p className="hidden text-xs text-gray-500 sm:block">
          Simplifying workforce management.
        </p>
      </div>
    </footer>
  );
}
