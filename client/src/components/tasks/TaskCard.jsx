
export default function TaskCard({ task, onStatusChange, onDelete }) {
  const priorityStyles = {
    low: "bg-green-100 text-green-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-red-100 text-red-700",
  };

  const statusStyles = {
    todo: "bg-gray-100 text-gray-700",
    "in-progress": "bg-blue-100 text-blue-700",
    done: "bg-green-100 text-green-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-900">
            {task.title}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            {task.description || "No description provided."}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            priorityStyles[task.priority] || priorityStyles.medium
          }`}
        >
          {task.priority}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <div className="space-y-2">
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
              statusStyles[task.status] || statusStyles.todo
            }`}
          >
            {task.status === "in-progress"
              ? "In Progress"
              : task.status === "todo"
                ? "To Do"
                : "Done"}
          </span>

          <p className="text-xs text-gray-500">
            Due:{" "}
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString()
              : "Not set"}
          </p>

          <p className="text-xs text-gray-500">
            Assigned to: {task.assignedTo?.name || "Unassigned"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={task.status}
            onChange={(e) =>
              onStatusChange(task._id, e.target.value)
            }
            className="rounded-lg border border-gray-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            aria-label={`Change status for ${task.title}`}
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>

          <button
            onClick={() => onDelete(task._id)}
            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
