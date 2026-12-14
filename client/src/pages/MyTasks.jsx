
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckSquare,
  Search,
  CalendarDays,
  FolderKanban,
  LoaderCircle,
  AlertCircle,
  Clock3,
  CheckCircle2,
  Circle,
  ArrowLeft,
} from "lucide-react";

import api from "../api/axios";

function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/tasks");
      setTasks(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your tasks."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 0);

    return () => clearTimeout(timeout);
  }, [fetchTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update task status."
      );
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const getStatusStyle = (status) => {
    switch (status) {
      case "done":
        return "bg-green-50 text-green-700";
      case "inProgress":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-50 text-red-600";
      case "medium":
        return "bg-orange-50 text-orange-600";
      default:
        return "bg-green-50 text-green-700";
    }
  };

  const completedCount = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const pendingCount = tasks.filter(
    (task) => task.status !== "done"
  ).length;

  const overdueCount = tasks.filter(
    (task) =>
      task.dueDate &&
      new Date(task.dueDate) < new Date() &&
      task.status !== "done"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="animate-spin text-teal-600" size={36} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Back to Dashboard */}
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage all tasks assigned to you.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Tasks</p>
              <CheckSquare className="text-teal-600" size={21} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800">
              {tasks.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Completed</p>
              <CheckCircle2 className="text-green-600" size={21} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800">
              {completedCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Overdue</p>
              <Clock3 className="text-red-500" size={21} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800">
              {overdueCount}
            </h2>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search your tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="all">All Status</option>
            <option value="todo">To Do</option>
            <option value="inProgress">In Progress</option>
            <option value="done">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <div
                key={task._id}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}
                      >
                        {task.status === "inProgress"
                          ? "In Progress"
                          : task.status === "done"
                            ? "Completed"
                            : "To Do"}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority || "Low"} Priority
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800">
                      {task.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {task.description || "No description provided."}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <FolderKanban size={15} />
                        {task.project?.title || "Project"}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={15} />
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "No due date"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task._id, e.target.value)
                      }
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                    >
                      <option value="todo">To Do</option>
                      <option value="inProgress">In Progress</option>
                      <option value="done">Completed</option>
                    </select>

                    <Link
                      to={`/projects/${task.project?._id}`}
                      className="flex items-center justify-center gap-2 rounded-lg bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100"
                    >
                      <FolderKanban size={15} />
                      Open Project
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center">
              <Circle
                size={42}
                className="mx-auto mb-4 text-slate-300"
              />
              <h3 className="text-lg font-bold text-slate-700">
                No tasks found
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Try changing your filters or ask your project owner to assign a task to you.
              </p>
            </div>
          )}
        </div>

        <p className="mt-5 text-sm text-slate-500">
          Showing {filteredTasks.length} of {tasks.length} tasks · {pendingCount} pending
        </p>
      </div>
    </div>
  );
}

export default MyTasks;
