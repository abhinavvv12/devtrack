
export default function IssueCard({ issue, onStatusChange, onDelete }) {
  const severityStyles = {
    low: "bg-green-100 text-green-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-orange-100 text-orange-700",
    critical: "bg-red-100 text-red-700",
  };

  const statusStyles = {
    open: "bg-red-50 text-red-700",
    "in-progress": "bg-blue-50 text-blue-700",
    resolved: "bg-green-50 text-green-700",
    closed: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="text-base font-bold text-gray-900">
            {issue.title}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {issue.description}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            severityStyles[issue.severity] || severityStyles.medium
          }`}
        >
          {issue.severity}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <div className="space-y-2">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
              statusStyles[issue.status] || statusStyles.open
            }`}
          >
            {issue.status === "in-progress"
              ? "In Progress"
              : issue.status}
          </span>

          <p className="text-xs text-gray-500">
            Reported by: {issue.reportedBy?.name || "Unknown"}
          </p>

          <p className="text-xs text-gray-500">
            Assigned to: {issue.assignedTo?.name || "Unassigned"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={issue.status}
            onChange={(e) =>
              onStatusChange(issue._id, e.target.value)
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            aria-label={`Change status for ${issue.title}`}
          >
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <button
            onClick={() => onDelete(issue._id)}
            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
