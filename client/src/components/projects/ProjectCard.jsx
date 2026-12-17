
export default function ProjectCard({ project, onOpen }) {
  const statusStyles = {
    active: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    archived: "bg-gray-100 text-gray-600",
  };

  return (
    <div
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
      role="button"
      tabIndex={0}
      className="cursor-pointer rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-xl">
          📁
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            statusStyles[project.status] || statusStyles.active
          }`}
        >
          {project.status}
        </span>
      </div>

      <h3 className="text-lg font-bold text-gray-900">
        {project.name}
      </h3>

      <p className="mt-2 min-h-12 text-sm text-gray-500">
        {project.description || "No description provided."}
      </p>

      <div className="mt-5 border-t border-gray-100 pt-4">
        <p className="text-xs text-gray-400">
          Created{" "}
          {project.createdAt
            ? new Date(project.createdAt).toLocaleDateString()
            : "Recently"}
        </p>

        <p className="mt-2 text-sm font-medium text-indigo-600">
          View project →
        </p>
      </div>
    </div>
  );
}
