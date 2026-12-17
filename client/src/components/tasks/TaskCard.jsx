
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

export default function TaskCard({ task, onStatusChange, onDelete }) {
  const { projectId } = useParams();

  const [members, setMembers] = useState([]);
  const [assignedTo, setAssignedTo] = useState(
    task.assignedTo?._id || task.assignedTo || ""
  );
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [error, setError] = useState("");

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

  // Fetch project members
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await api.get(`/projects/${projectId}`);

        setMembers(response.data.project.members || []);
      } catch (err) {
        setError("Unable to load team members.");
      }
    };

    fetchMembers();
  }, [projectId]);

  // Keep assignment in sync with refreshed task data
  useEffect(() => {
    setAssignedTo(task.assignedTo?._id || task.assignedTo || "");
  }, [task.assignedTo]);

  // Change task assignment
  const handleAssignmentChange = async (e) => {
    const newAssigneeId = e.target.value;

    try {
      setAssignmentLoading(true);
      setError("");

      await api.put(
        `/projects/${projectId}/tasks/${task._id}`,
        {
          assignedTo: newAssigneeId || null,
        }
      );

      setAssignedTo(newAssigneeId);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update task assignment."
      );
    } finally {
      setAssignmentLoading(false);
    }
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

      {/* Task assignment */}
      <div className="mt-4 border-t border-gray-100 pt-4">
        <label
          htmlFor={`assignee-${task._id}`}
          className="mb-2 block text-xs font-semibold text-gray-600"
        >
          Assigned To
        </label>

        <select
          id={`assignee-${task._id}`}
          value={assignedTo}
          onChange={handleAssignmentChange}
          disabled={assignmentLoading}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 disabled:opacity-60"
        >
          <option value="">Unassigned</option>

          {members.map((member) => (
            <option key={member._id} value={member._id}>
              {member.name} ({member.email})
            </option>
          ))}
        </select>

        {assignmentLoading && (
          <p className="mt-2 text-xs text-indigo-600">
            Updating assignment...
          </p>
        )}

        {error && (
          <p className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
