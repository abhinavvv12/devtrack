
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/useAuth";
import ProjectForm from "../components/projects/ProjectForm";
import ProjectCard from "../components/projects/ProjectCard";

const initialStats = {
  totalProjects: 0,
  totalTasks: 0,
  totalIssues: 0,
  tasksByStatus: {
    todo: 0,
    inProgress: 0,
    done: 0,
  },
  issuesByStatus: {
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  },
  issuesBySeverity: {
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  },
};

async function getDashboardData() {
  const [statsResponse, projectsResponse] = await Promise.all([
    api.get("/dashboard/stats"),
    api.get("/projects"),
  ]);

  const dashboardData = statsResponse.data;
  const projectData = projectsResponse.data;

  return {
    stats: dashboardData.stats || initialStats,
    recentTasks: dashboardData.recentTasks || [],
    recentIssues: dashboardData.recentIssues || [],
    projects: Array.isArray(projectData.projects)
      ? projectData.projects
      : Array.isArray(projectData)
        ? projectData
        : [],
  };
}

function StatCard({ title, value, subtitle, icon }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className="text-2xl">{icon}</span>
      </div>
      <h2 className="mt-3 text-3xl font-bold">{value}</h2>
      <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

function StatusRow({ label, value, total, color }) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div className="mb-4">
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(initialStats);
  const [projects, setProjects] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);

  const [loading, setLoading] = useState(true);
  const [projectLoading, setProjectLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const applyDashboardData = useCallback((data) => {
    setStats(data.stats);
    setRecentTasks(data.recentTasks);
    setRecentIssues(data.recentIssues);
    setProjects(data.projects);
  }, []);

  const handleLoadError = useCallback(
    (err) => {
      if (err.response?.status === 401) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message || "Unable to load dashboard data."
      );
    },
    [logout, navigate]
  );

  // Initial dashboard load.
  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const data = await getDashboardData();

        if (cancelled) return;

        applyDashboardData(data);
        setError("");
      } catch (err) {
        if (!cancelled) {
          handleLoadError(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [applyDashboardData, handleLoadError]);

  // Reusable refresh for retry and after creating a project.
  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardData();
      applyDashboardData(data);
    } catch (err) {
      handleLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [applyDashboardData, handleLoadError]);

  const handleCreateProject = async (projectData) => {
    try {
      setProjectLoading(true);

      await api.post("/projects", projectData);

      setShowForm(false);
      await fetchDashboard();
    } finally {
      setProjectLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-medium text-indigo-600">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-indigo-600">DevTrack</h1>
            <p className="text-xs text-gray-500">Developer workspace</p>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-gray-600 sm:block">
              Welcome, {user?.name || "Developer"}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-gray-500">
            Track your projects, tasks and issues in one place.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
            <button
              onClick={fetchDashboard}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Projects"
            value={stats.totalProjects}
            subtitle="Projects you're a member of"
            icon="📁"
          />
          <StatCard
            title="Total Tasks"
            value={stats.totalTasks}
            subtitle={`${stats.tasksByStatus.done} completed`}
            icon="✅"
          />
          <StatCard
            title="Total Issues"
            value={stats.totalIssues}
            subtitle={`${stats.issuesByStatus.open} currently open`}
            icon="🐛"
          />
        </div>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">My Projects</h2>
              <p className="mt-1 text-sm text-gray-500">
                Create and manage your development projects.
              </p>
            </div>

            <button
              onClick={() => setShowForm(true)}
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              + Create Project
            </button>
          </div>

          {showForm && (
            <div className="mb-6 rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">Create a new project</h3>
              <ProjectForm
                onCreate={handleCreateProject}
                onCancel={() => setShowForm(false)}
              />
              {projectLoading && (
                <p className="mt-3 text-sm text-indigo-600">
                  Creating project...
                </p>
              )}
            </div>
          )}

          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-white px-6 py-12 text-center">
              <div className="text-4xl">📁</div>
              <h3 className="mt-3 font-semibold text-gray-800">
                No projects yet
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Create your first project to get started.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Create your first project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onOpen={() => navigate(`/projects/${project._id}`)}
                />
              ))}
            </div>
          )}
        </section>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="mb-6 text-lg font-bold">Task Progress</h3>
            <StatusRow
              label="To Do"
              value={stats.tasksByStatus.todo}
              total={stats.totalTasks}
              color="bg-gray-400"
            />
            <StatusRow
              label="In Progress"
              value={stats.tasksByStatus.inProgress}
              total={stats.totalTasks}
              color="bg-blue-500"
            />
            <StatusRow
              label="Completed"
              value={stats.tasksByStatus.done}
              total={stats.totalTasks}
              color="bg-green-500"
            />
          </section>

          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="mb-6 text-lg font-bold">Issue Overview</h3>
            <StatusRow
              label="Open"
              value={stats.issuesByStatus.open}
              total={stats.totalIssues}
              color="bg-red-500"
            />
            <StatusRow
              label="In Progress"
              value={stats.issuesByStatus.inProgress}
              total={stats.totalIssues}
              color="bg-blue-500"
            />
            <StatusRow
              label="Resolved"
              value={stats.issuesByStatus.resolved}
              total={stats.totalIssues}
              color="bg-green-500"
            />
            <StatusRow
              label="Closed"
              value={stats.issuesByStatus.closed}
              total={stats.totalIssues}
              color="bg-gray-400"
            />
          </section>
        </div>

        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold">Issue Severity</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Low", value: stats.issuesBySeverity.low, color: "text-green-600" },
              { label: "Medium", value: stats.issuesBySeverity.medium, color: "text-yellow-600" },
              { label: "High", value: stats.issuesBySeverity.high, color: "text-orange-600" },
              { label: "Critical", value: stats.issuesBySeverity.critical, color: "text-red-600" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-gray-500">{item.label}</p>
                <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold">Recent Tasks</h3>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-gray-500">No tasks yet.</p>
          ) : (
            <div className="space-y-4">
              {recentTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-wrap justify-between gap-3 border-b pb-4 last:border-0"
                >
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-gray-500">
                      {task.project?.name || "Unknown project"} ·{" "}
                      {task.assignedTo?.name || "Unassigned"}
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-bold">Recent Issues</h3>
          {recentIssues.length === 0 ? (
            <p className="text-sm text-gray-500">No issues reported yet.</p>
          ) : (
            <div className="space-y-4">
              {recentIssues.map((issue) => (
                <div
                  key={issue._id}
                  className="flex flex-wrap justify-between gap-3 border-b pb-4 last:border-0"
                >
                  <div>
                    <p className="font-medium">{issue.title}</p>
                    <p className="text-sm text-gray-500">
                      {issue.project?.name || "Unknown project"} · Reported by{" "}
                      {issue.reportedBy?.name || "Unknown"}
                    </p>
                  </div>
                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs text-red-700">
                    {issue.severity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
