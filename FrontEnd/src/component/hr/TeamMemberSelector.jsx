import { Check, Search } from "lucide-react";
import { useState } from "react";
import dpp from "../../assets/dpp.jpg";
import { getAssetUrl } from "../../lib/baseUrl";

/**
 * Reusable searchable multi-select employee picker for creating and editing teams.
 */
export default function TeamMemberSelector({
  employees = [],
  selectedIds = [],
  onChange,
  error,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const query = searchTerm.trim().toLowerCase();

  const selectedSet = new Set((selectedIds || []).map(String));

  const filteredEmployees = employees.filter((emp) => {
    if (!query) return true;
    const text = [emp.name, emp.email, emp.role?.title]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return text.includes(query);
  });

  const toggleMember = (empId) => {
    const idStr = String(empId);
    const next = selectedSet.has(idStr)
      ? selectedIds.filter((id) => String(id) !== idStr)
      : [...selectedIds, idStr];
    onChange(next);
  };

  return (
    <div>
      <div className="mb-3 flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-gray-600">
            Select Team Members
          </span>
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
            {selectedSet.size} Selected
          </span>
          {selectedSet.size > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-xs font-semibold text-gray-400 transition hover:text-rose-600"
            >
              Clear
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter employees..."
            className="w-full rounded-lg border border-gray-200 bg-[#f9fbfd] py-2 pl-9 pr-3 text-xs text-gray-700 outline-none transition focus:border-primary focus:bg-white"
          />
        </div>
      </div>

      {filteredEmployees.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-[#f9fbfd] p-6 text-center text-xs text-gray-400">
          No employees match your filter.
        </div>
      ) : (
        <div className="grid max-h-80 grid-cols-1 gap-2.5 overflow-y-auto rounded-xl border border-gray-200 bg-[#f9fbfd] p-3 sm:grid-cols-2">
          {filteredEmployees.map((emp) => {
            const empId = String(emp._id);
            const isSelected = selectedSet.has(empId);

            return (
              <button
                key={empId}
                type="button"
                onClick={() => toggleMember(empId)}
                className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 text-left transition ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                    : "border-gray-200 bg-white hover:border-primary/35"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={emp.img ? getAssetUrl(emp.img) : dpp}
                    alt={emp.name}
                    className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-gray-800 capitalize sm:text-sm">
                      {emp.name}
                    </p>
                    <p className="truncate text-[11px] text-gray-500 capitalize">
                      {emp.role?.title || "Employee"}
                      {emp.email ? ` · ${emp.email}` : ""}
                    </p>
                  </div>
                </div>

                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    isSelected
                      ? "border-primary bg-primary text-white"
                      : "border-gray-300 bg-white text-transparent"
                  }`}
                >
                  <Check size={13} strokeWidth={3} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
