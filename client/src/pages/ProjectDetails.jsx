
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/useAuth";

import ProjectForm from "../components/projects/ProjectForm";
import TaskForm from "../components/tasks/TaskForm";
import TaskCard from "../components/tasks/TaskCard";
import IssueForm from "../components/issues/IssueForm";
import IssueCard from "../components/issues/IssueCard";

export default function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [issues, setIssues] = useState([]);

  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);

  const [memberEmail, setMemberEmail] = useState("");
  const [memberLoading, setMemberLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch project, tasks and issues after user actions.
  const fetchProjectData = useCallback(async () => {
    try {
      const [projectResponse, taskResponse, issueResponse] =
        await Promise.all([
          api.get(`/projects/${projectId}`),
          api.get(`/projects/${projectId}/tasks`),
          api.get(`/projects/${projectId}/issues`),
        ]);

      setProject(projectResponse.data.project);
      setTasks(taskResponse.data.tasks || []);
      setIssues(issueResponse.data.issues || []);
      setError("");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message || "Unable to load project data."
      );
    }
  }, [projectId, logout, navigate]);

  // Initial project data loading.
  useEffect(() => {
    let cancelled = false;

    const loadProjectData = async () => {
      try {
        const [projectResponse, taskResponse, issueResponse] =
          await Promise.all([
            api.get(`/projects/${projectId}`),
            api.get(`/projects/${projectId}/tasks`),
            api.get(`/projects/${projectId}/issues`),
          ]);

        if (cancelled) return;

        setProject(projectResponse.data.project);
        setTasks(taskResponse.data.tasks || []);
        setIssues(issueResponse.data.issues || []);
        setError("");
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message || "Unable to load project data."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProjectData();

    return () => {
      cancelled = true;
    };
  }, [projectId, logout, navigate]);

  // Add team member.
  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!memberEmail.trim()) {
      setError("Please enter a registered user's email.");
      return;
    }

    try {
      setMemberLoading(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        `/projects/${projectId}/members`,
        { email: memberEmail.trim() }
      );

      setProject((prev) => ({
        ...prev,
        members: response.data.members,
      }));

      setMemberEmail("");
      setSuccess("Team member added successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add team member."
      );
    } finally {
      setMemberLoading(false);
    }
  };

  // Remove team member.
  const handleRemoveMember = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this team member? Their task and issue assignments will be cleared."
    );

    if (!confirmed) return;

    try {
      setMemberLoading(true);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/projects/${projectId}/members/${userId}`
      );

      setProject((prev) => ({
        ...prev,
        members: response.data.members,
      }));

      setSuccess("Team member removed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to remove team member."
      );
    } finally {
      setMemberLoading(false);
    }
  };

  // Create task.
  const handleCreateTask = async (taskData) => {
    await api.post(`/projects/${projectId}/tasks`, taskData);
    setShowTaskForm(false);
    await fetchProjectData();
  };

  // Update task status.
  const handleStatusChange = async (taskId, status) => {
    try {
      setActionLoading(true);
      setError("");

      await api.put(
        `/projects/${projectId}/tasks/${taskId}`,
        { status }
      );

      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update task.");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete task.
  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;

    try {
      setActionLoading(true);
      setError("");

      await api.delete(`/projects/${projectId}/tasks/${taskId}`);

      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete task.");
    } finally {
      setActionLoading(false);
    }
  };

  // Create issue.
  const handleCreateIssue = async (issueData) => {
    await api.post(`/projects/${projectId}/issues`, issueData);
    setShowIssueForm(false);
    await fetchProjectData();
  };

  // Update issue status.
  const handleIssueStatusChange = async (issueId, status) => {
    try {
      setActionLoading(true);
      setError("");

      await api.put(
        `/projects/${projectId}/issues/${issueId}`,
        { status }
      );

      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update issue.");
    } finally {
      setActionLoading(false);
    }
  };

  // Delete issue.
  const handleDeleteIssue = async (issueId) => {
    if (!window.confirm("Delete this issue?")) return;

    try {
      setActionLoading(true);
      setError("");

      await api.delete(`/projects/${projectId}/issues/${issueId}`);

      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete issue.");
    } finally {
      setActionLoading(false);
    }
  };

  // Update project.
  const handleUpdateProject = async (projectData) => {
    try {
      setActionLoading(true);
      setError("");

      const response = await api.put(
        `/projects/${projectId}`,
        projectData
      );

      setProject((prev) => ({
        ...prev,
        ...response.data.project,
      }));

      setShowProjectForm(false);
      setSuccess("Project updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update project."
      );
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Delete project.
  const handleDeleteProject = async () => {
    if (
      !window.confirm(
        "Delete this project and all its tasks and issues? This cannot be undone."
      )
    ) {
      return;
    }

    try {
      await api.delete(`/projects/${projectId}`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete project."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-medium text-indigo-600">
          Loading project...
        </p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <p className="text-red-600">
          {error || "Project not found."}
        </p>

        <button
          onClick={() => navigate("/dashboard")}
          className="mt-4 text-indigo-600 underline"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const ownerId = project.owner?._id || project.owner;

  const isOwner = String(ownerId) === String(currentUserId);

  const members = project.members || [];

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const openIssues = issues.filter(
    (issue) => issue.status === "open"
  ).length;

  const criticalIssues = issues.filter(
    (issue) => issue.severity === "critical"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold text-indigo-600">
            DevTrack
          </h1>

          <button
            onClick={() => navigate("/dashboard")}
            className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
          >
            ← Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {error && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="font-bold"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            <span>{success}</span>
            <button
              onClick={() => setSuccess("")}
              className="font-bold"
              aria-label="Dismiss success message"
            >
              ×
            </button>
          </div>
        )}

        {/* Project information */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="rounded-lg bg-indigo-50 p-3 text-2xl">
                  📁
                </span>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                  {project.status}
                </span>
              </div>

              <h2 className="text-3xl font-bold text-gray-900">
                {project.name}
              </h2>

              <p className="mt-2 max-w-2xl text-gray-500">
                {project.description || "No project description."}
              </p>
            </div>

            {isOwner && (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setShowProjectForm(true)}
                  className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  Edit Project
                </button>

                <button
                  onClick={handleDeleteProject}
                  className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Delete Project
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Edit project form */}
        {showProjectForm && (
          <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="mb-5 text-lg font-bold">
              Edit Project
            </h3>

            <ProjectForm
              project={project}
              onUpdate={handleUpdateProject}
              onCancel={() => setShowProjectForm(false)}
            />
          </section>
        )}

        {/* Team management */}
        <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Project Team
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {members.length} team member
                {members.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* Add member form - owner only */}
          {isOwner && (
            <form
              onSubmit={handleAddMember}
              className="mb-6 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="Enter registered user's email"
                required
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              <button
                type="submit"
                disabled={memberLoading}
                className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {memberLoading ? "Please wait..." : "+ Add Member"}
              </button>
            </form>
          )}

          {/* Member list */}
          {members.length === 0 ? (
            <div className="rounded-lg border border-dashed p-8 text-center text-sm text-gray-500">
              No team members found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {members.map((member) => {
                const memberId = member._id || member.id;
                const isProjectOwner =
                  String(memberId) === String(ownerId);

                return (
                  <div
                    key={memberId}
                    className="flex items-center justify-between gap-3 rounded-lg border p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                        {member.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-800">
                          {member.name}
                        </p>
                        <p className="truncate text-sm text-gray-500">
                          {member.email}
                        </p>

                        {isProjectOwner && (
                          <span className="text-xs font-semibold text-indigo-600">
                            Project Owner
                          </span>
                        )}
                      </div>
                    </div>

                    {isOwner && !isProjectOwner && (
                      <button
                        onClick={() => handleRemoveMember(memberId)}
                        disabled={memberLoading}
                        className="shrink-0 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Overview statistics */}
        <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Total Tasks</p>
            <h3 className="mt-2 text-3xl font-bold">
              {tasks.length}
            </h3>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Completed Tasks</p>
            <h3 className="mt-2 text-3xl font-bold text-green-600">
              {completedTasks}
            </h3>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Open Issues</p>
            <h3 className="mt-2 text-3xl font-bold text-orange-600">
              {openIssues}
            </h3>
          </div>

          <div className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">Critical Issues</p>
            <h3 className="mt-2 text-3xl font-bold text-red-600">
              {criticalIssues}
            </h3>
          </div>
        </section>

        {/* Task management */}
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Project Tasks
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Create, update and manage your tasks.
              </p>
            </div>

            <button
              onClick={() => setShowTaskForm(true)}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              + Add Task
            </button>
          </div>

          {showTaskForm && (
            <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">
                Create a new task
              </h3>

              <TaskForm
                onCreate={handleCreateTask}
                onCancel={() => setShowTaskForm(false)}
              />
            </div>
          )}

          {tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white px-6 py-12 text-center">
              <h3 className="font-semibold text-gray-800">
                No tasks yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Add your first task to this project.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </section>

        {/* Issue management */}
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Issue Tracking
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Report bugs and track their resolution.
              </p>
            </div>

            <button
              onClick={() => setShowIssueForm(true)}
              className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              + Report Issue
            </button>
          </div>

          {showIssueForm && (
            <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">
                Report a new issue
              </h3>

              <IssueForm
                onCreate={handleCreateIssue}
                onCancel={() => setShowIssueForm(false)}
              />
            </div>
          )}

          {issues.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white px-6 py-12 text-center">
              <div className="text-4xl">🐛</div>
              <h3 className="mt-3 font-semibold text-gray-800">
                No issues reported
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Report your first bug or issue.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {issues.map((issue) => (
                <IssueCard
                  key={issue._id}
                  issue={issue}
                  onStatusChange={handleIssueStatusChange}
                  onDelete={handleDeleteIssue}
                />
              ))}
            </div>
          )}
        </section>

        {actionLoading && (
          <p className="mt-6 text-sm text-indigo-600">
            Updating data...
          </p>
        )}
      </main>
    </div>
  );
}
