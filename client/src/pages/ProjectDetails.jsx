
import { useEffect, useState, useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  FolderKanban,
  Users,
  Plus,
  Search,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Pencil,
  Trash2,
  ClipboardList,
  MessageCircle,
  Send,
  ChevronDown,
  ChevronUp,
  UserPlus,
  X,
} from "lucide-react";

import api from "../api/axios";
import { initials, colorFor } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";

const columns = [
  { id: "todo", title: "To Do", color: "bg-slate-500" },
  { id: "in-progress", title: "In Progress", color: "bg-blue-500" },
  { id: "done", title: "Completed", color: "bg-emerald-500" },
];

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-red-50 text-red-700",
};

const formatDate = (date) => {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatCommentDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

const isOverdue = (date, status) => {
  if (!date || status === "done") return false;

  const due = new Date(date);

  if (Number.isNaN(due.getTime())) return false;

  due.setHours(23, 59, 59, 999);

  return due < new Date();
};

function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [taskLoading, setTaskLoading] = useState(true);

  const [error, setError] = useState("");
  const [taskError, setTaskError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState("none");

  // Team management states
  const [memberEmail, setMemberEmail] = useState("");
  const [memberSaving, setMemberSaving] = useState(false);
  const [memberError, setMemberError] = useState("");
  const [memberSuccess, setMemberSuccess] = useState("");
  const [removingMemberId, setRemovingMemberId] = useState(null);

  // Comment states
  const [openCommentsTaskId, setOpenCommentsTaskId] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [commentSaving, setCommentSaving] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [commentActionSaving, setCommentActionSaving] = useState(false);

  // Load project tasks
  const loadTasks = useCallback(async () => {
    try {
      const response = await api.get(`/projects/${id}/tasks`);
      setTasks(response.data);
      setTaskError("");
    } catch (err) {
      setTaskError(
        err.response?.data?.message ||
          "Could not load project tasks."
      );
    } finally {
      setTaskLoading(false);
    }
  }, [id]);

  // Initial loading
  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const [projectRes, tasksRes] = await Promise.all([
          api.get(`/projects/${id}`),
          api.get(`/projects/${id}/tasks`),
        ]);

        if (cancelled) return;

        setProject(projectRes.data);
        setTasks(tasksRes.data);
        setError("");
        setTaskError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err.response?.data?.message ||
            "Could not load project details."
        );

        setTaskError(
          err.response?.data?.message ||
            "Could not load project tasks."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
          setTaskLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Add team member
  const addMember = async (e) => {
    e.preventDefault();

    const email = memberEmail.trim().toLowerCase();

    if (!email) {
      setMemberError("Please enter an email address.");
      return;
    }

    try {
      setMemberSaving(true);
      setMemberError("");
      setMemberSuccess("");

      const response = await api.post(`/projects/${id}/members`, {
        email,
      });

      setProject(response.data);
      setMemberEmail("");
      setMemberSuccess("Team member added successfully!");
    } catch (err) {
      setMemberError(
        err.response?.data?.message ||
          "Could not add this team member."
      );
    } finally {
      setMemberSaving(false);
    }
  };

  // Remove team member
  const removeMember = async (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${member.name} from this project?`
    );

    if (!confirmed) return;

    try {
      setRemovingMemberId(member._id);
      setMemberError("");
      setMemberSuccess("");

      const response = await api.delete(
        `/projects/${id}/members/${member._id}`
      );

      setProject(response.data.project);
      setMemberSuccess(`${member.name} was removed from the project.`);
    } catch (err) {
      setMemberError(
        err.response?.data?.message ||
          "Could not remove this team member."
      );
    } finally {
      setRemovingMemberId(null);
    }
  };

  // Create task
  const createTask = async (values) => {
    await api.post(`/projects/${id}/tasks`, values);

    setShowForm(false);
    await loadTasks();
  };

  // Update task
  const updateTask = async (values) => {
    await api.put(`/tasks/${editingTask._id}`, values);

    setEditingTask(null);
    await loadTasks();
  };

  // Delete task
  const deleteTask = async (task) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    try {
      setTaskError("");
      await api.delete(`/tasks/${task._id}`);
      await loadTasks();
    } catch (err) {
      setTaskError(
        err.response?.data?.message ||
          "Could not delete this task."
      );
    }
  };

  // Change task status
  const changeStatus = async (task, newStatus) => {
    try {
      setTaskError("");

      await api.put(`/tasks/${task._id}`, {
        status: newStatus,
      });

      await loadTasks();
    } catch (err) {
      setTaskError(
        err.response?.data?.message ||
          "Could not update task status."
      );
    }
  };

  // Add comment to task
  const addComment = async (e, task) => {
    e.preventDefault();

    if (!commentText.trim()) {
      setCommentError("Please write a comment first.");
      return;
    }

    try {
      setCommentSaving(true);
      setCommentError("");

      const response = await api.post(
        `/tasks/${task._id}/comments`,
        {
          text: commentText.trim(),
        }
      );

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item._id === task._id ? response.data : item
        )
      );

      setCommentText("");
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
          "Could not add comment. Please try again."
      );
    } finally {
      setCommentSaving(false);
    }
  };

  // Edit your own comment
  const updateComment = async (task, commentId) => {
    if (!editingCommentText.trim()) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    try {
      setCommentActionSaving(true);
      setCommentError("");

      const response = await api.put(
        `/tasks/${task._id}/comments/${commentId}`,
        { text: editingCommentText.trim() }
      );

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item._id === task._id ? response.data : item
        )
      );

      setEditingCommentId(null);
      setEditingCommentText("");
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
          "Could not update comment."
      );
    } finally {
      setCommentActionSaving(false);
    }
  };

  // Delete your own comment
  const deleteComment = async (task, commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setCommentActionSaving(true);
      setCommentError("");

      const response = await api.delete(
        `/tasks/${task._id}/comments/${commentId}`
      );

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item._id === task._id ? response.data : item
        )
      );

      if (editingCommentId === commentId) {
        setEditingCommentId(null);
        setEditingCommentText("");
      }
    } catch (err) {
      setCommentError(
        err.response?.data?.message ||
          "Could not delete comment."
      );
    } finally {
      setCommentActionSaving(false);
    }
  };

  // Search, filter and sort tasks
  const filteredTasks = tasks
    .filter((task) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (task.title || "").toLowerCase().includes(searchText) ||
        (task.description || "").toLowerCase().includes(searchText);

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      const matchesStatus =
        statusFilter === "all" ||
        task.status === statusFilter;

      const matchesOverdue =
        !overdueOnly || isOverdue(task.dueDate, task.status);

      return (
        matchesSearch &&
        matchesPriority &&
        matchesStatus &&
        matchesOverdue
      );
    })
    .sort((a, b) => {
      if (sortOrder === "none") return 0;

      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();

      return sortOrder === "earliest"
        ? dateA - dateB
        : dateB - dateA;
    });

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setPriorityFilter("all");
    setStatusFilter("all");
    setOverdueOnly(false);
    setSortOrder("none");
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <LoaderCircle
            size={36}
            className="mx-auto animate-spin text-teal-600"
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading project...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle
            size={40}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Project unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "We couldn't find this project."}
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const members = project.members || [];

  const ownerId =
    typeof project.owner === "object"
      ? project.owner?._id
      : project.owner;

  const isOwner = ownerId === user?._id;

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "done"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in-progress"
  ).length;

  const overdueTasks = tasks.filter(
    (task) => isOverdue(task.dueDate, task.status)
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
          >
            <ArrowLeft size={19} />
            Back to Dashboard
          </Link>

          <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
            {isOwner ? "Project Owner" : "Project Member"}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] space-y-7 px-5 py-8 sm:px-8">
        {/* Project information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  background: `${colorFor(project._id)}18`,
                  color: colorFor(project._id),
                }}
              >
                <FolderKanban size={28} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Project Workspace
                </p>

                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {project.title}
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {project.description ||
                    "No project description added yet."}
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700"
            >
              <Plus size={19} />
              Add Task
            </button>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Tasks",
              value: totalTasks,
              icon: ClipboardList,
              style: "bg-blue-50 text-blue-600",
            },
            {
              label: "In Progress",
              value: inProgressTasks,
              icon: Clock3,
              style: "bg-amber-50 text-amber-600",
            },
            {
              label: "Completed",
              value: completedTasks,
              icon: CheckCircle2,
              style: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Overdue",
              value: overdueTasks,
              icon: AlertCircle,
              style: "bg-red-50 text-red-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    {item.label}
                  </span>

                  <div className={`rounded-xl p-2.5 ${item.style}`}>
                    <Icon size={20} />
                  </div>
                </div>

                <p className="mt-3 text-3xl font-extrabold text-slate-900">
                  {item.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Project Team */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Project Team
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage the people working on this project.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2 text-teal-700">
              <Users size={19} />
              <span className="text-sm font-bold">
                {members.length}
              </span>
            </div>
          </div>

          {/* Add Member - Owner Only */}
          {isOwner && (
            <form
              onSubmit={addMember}
              className="mb-5 rounded-xl border border-teal-100 bg-teal-50/50 p-4"
            >
              <label
                htmlFor="memberEmail"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Add a team member
              </label>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="memberEmail"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => {
                    setMemberEmail(e.target.value);
                    setMemberError("");
                    setMemberSuccess("");
                  }}
                  placeholder="Enter registered user's email"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                />

                <button
                  type="submit"
                  disabled={memberSaving || !memberEmail.trim()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {memberSaving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <UserPlus size={17} />
                  )}

                  {memberSaving ? "Adding..." : "Add Member"}
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                The user must already have a TeamSync account.
              </p>
            </form>
          )}

          {/* Member messages */}
          {memberError && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle size={17} />
              {memberError}
            </div>
          )}

          {memberSuccess && (
            <div
              role="status"
              className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
            >
              {memberSuccess}
            </div>
          )}

          {/* Members list */}
          {members.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
              No team members added yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {members.map((member) => {
                const memberIsOwner =
                  member._id === ownerId;

                return (
                  <div
                    key={member._id}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-slate-200"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{
                          background: colorFor(member._id),
                        }}
                      >
                        {initials(member.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-800">
                          {member.name || "Team Member"}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                          {member.email || "No email"}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            memberIsOwner
                              ? "bg-teal-50 text-teal-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {memberIsOwner ? "Owner" : "Member"}
                        </span>
                      </div>
                    </div>

                    {/* Remove button - Owner cannot be removed */}
                    {isOwner && !memberIsOwner && (
                      <button
                        type="button"
                        onClick={() => removeMember(member)}
                        disabled={removingMemberId === member._id}
                        title={`Remove ${member.name}`}
                        aria-label={`Remove ${member.name} from project`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {removingMemberId === member._id ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <X size={18} />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Task board */}
        <section>
          <div className="mb-5">
            <div className="mb-4">
              <h2 className="text-xl font-extrabold text-slate-900">
                Task Board
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Organize your project work and track progress.
              </p>
            </div>

            {/* Search and filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 sm:w-48"
                />
              </div>

              {/* Priority Filter */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by priority"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              >
                <option value="all">All Priorities</option>
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              >
                <option value="all">All Status</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Completed</option>
              </select>

              {/* Sort by Due Date */}
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort tasks by due date"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal-500"
              >
                <option value="none">Default Order</option>
                <option value="earliest">Earliest Due Date</option>
                <option value="latest">Latest Due Date</option>
              </select>

              {/* Overdue Filter */}
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={overdueOnly}
                  onChange={(e) => setOverdueOnly(e.target.checked)}
                  className="h-4 w-4 accent-red-500"
                />
                <span>Overdue Only</span>
              </label>

              {/* Reset Filters */}
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-teal-500 hover:text-teal-700"
              >
                Reset Filters
              </button>
            </div>

            {/* Filtered task count */}
            <div className="mt-4">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-800">
                  {filteredTasks.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-800">
                  {tasks.length}
                </span>{" "}
                tasks
              </p>
            </div>
          </div>

          {taskError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {taskError}
            </div>
          )}

          {/* Kanban columns */}
          {taskLoading ? (
            <div className="flex min-h-60 items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <div className="text-center">
                <LoaderCircle
                  size={32}
                  className="mx-auto animate-spin text-teal-600"
                />

                <p className="mt-3 text-sm text-slate-500">
                  Loading tasks...
                </p>
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-5 lg:grid-cols-3">
              {columns.map((column) => {
                const columnTasks = filteredTasks.filter(
                  (task) => task.status === column.id
                );

                return (
                  <div
                    key={column.id}
                    className="min-h-72 rounded-2xl border border-slate-200 bg-slate-100/70 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${column.color}`}
                        />

                        <h3 className="text-sm font-bold text-slate-800">
                          {column.title}
                        </h3>

                        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-500">
                          {columnTasks.length}
                        </span>
                      </div>

                      {column.id === "todo" && (
                        <button
                          onClick={() => setShowForm(true)}
                          title="Add task"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-teal-700"
                        >
                          <Plus size={18} />
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      {columnTasks.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-4 py-8 text-center">
                          <ClipboardList
                            size={24}
                            className="mx-auto text-slate-300"
                          />

                          <p className="mt-2 text-xs text-slate-400">
                            No tasks here yet
                          </p>
                        </div>
                      ) : (
                        columnTasks.map((task) => {
                          const comments = task.comments || [];
                          const commentsOpen =
                            openCommentsTaskId === task._id;

                          return (
                            <article
                              key={task._id}
                              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="text-sm font-bold leading-5 text-slate-800">
                                  {task.title}
                                </h4>

                                <div className="flex shrink-0 gap-1">
                                  <button
                                    onClick={() => setEditingTask(task)}
                                    title="Edit task"
                                    aria-label={`Edit ${task.title}`}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                                  >
                                    <Pencil size={15} />
                                  </button>

                                  <button
                                    onClick={() => deleteTask(task)}
                                    title="Delete task"
                                    aria-label={`Delete ${task.title}`}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>

                              {task.description && (
                                <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">
                                  {task.description}
                                </p>
                              )}

                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                                    priorityStyles[task.priority] ||
                                    priorityStyles.medium
                                  }`}
                                >
                                  {task.priority || "medium"}
                                </span>

                                {isOverdue(task.dueDate, task.status) && (
                                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-600">
                                    Overdue
                                  </span>
                                )}
                              </div>

                              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
                                  <CalendarDays size={14} />

                                  <span className="truncate">
                                    {formatDate(task.dueDate)}
                                  </span>
                                </div>

                                {task.assignedTo ? (
                                  <div
                                    title={task.assignedTo.name}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                    style={{
                                      background: colorFor(
                                        task.assignedTo._id
                                      ),
                                    }}
                                  >
                                    {initials(task.assignedTo.name)}
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-400">
                                    Unassigned
                                  </span>
                                )}
                              </div>

                              {/* Change task status */}
                              <div className="mt-3">
                                <label
                                  htmlFor={`status-${task._id}`}
                                  className="sr-only"
                                >
                                  Change task status
                                </label>

                                <select
                                  id={`status-${task._id}`}
                                  value={task.status}
                                  onChange={(e) =>
                                    changeStatus(task, e.target.value)
                                  }
                                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 outline-none focus:border-teal-500"
                                >
                                  <option value="todo">
                                    Move to To Do
                                  </option>

                                  <option value="in-progress">
                                    Move to In Progress
                                  </option>

                                  <option value="done">
                                    Move to Completed
                                  </option>
                                </select>
                              </div>

                              {/* Comments toggle */}
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenCommentsTaskId(
                                    commentsOpen ? null : task._id
                                  );
                                  setCommentText("");
                                  setCommentError("");
                                  setEditingCommentId(null);
                                  setEditingCommentText("");
                                }}
                                className="mt-4 flex w-full items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500 transition hover:text-teal-700"
                              >
                                <span className="flex items-center gap-2">
                                  <MessageCircle size={16} />
                                  Comments ({comments.length})
                                </span>

                                {commentsOpen ? (
                                  <ChevronUp size={16} />
                                ) : (
                                  <ChevronDown size={16} />
                                )}
                              </button>

                              {/* Comments section */}
                              {commentsOpen && (
                                <div className="mt-3 space-y-4">
                                  <div className="max-h-52 space-y-3 overflow-y-auto">
                                    {comments.length === 0 ? (
                                      <div className="rounded-lg bg-slate-50 px-3 py-5 text-center">
                                        <MessageCircle
                                          size={22}
                                          className="mx-auto text-slate-300"
                                        />

                                        <p className="mt-2 text-xs text-slate-400">
                                          No comments yet. Start the conversation!
                                        </p>
                                      </div>
                                    ) : (
                                      comments.map((comment) => {
                                        const isMyComment =
                                          String(comment.user?._id) ===
                                          String(user?._id);

                                        const isEditing =
                                          editingCommentId === comment._id;

                                        return (
                                          <div
                                            key={comment._id}
                                            className="flex items-start gap-2"
                                          >
                                            <div
                                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                              style={{
                                                background: colorFor(
                                                  comment.user?._id || "user"
                                                ),
                                              }}
                                            >
                                              {initials(
                                                comment.user?.name || "User"
                                              )}
                                            </div>

                                            <div className="min-w-0 flex-1 rounded-xl bg-slate-50 p-3">
                                              <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                  <p className="text-xs font-bold text-slate-800">
                                                    {comment.user?.name || "Team Member"}
                                                  </p>

                                                  <span className="text-[10px] text-slate-400">
                                                    {formatCommentDate(comment.createdAt)}
                                                  </span>
                                                </div>

                                                {isMyComment && !isEditing && (
                                                  <div className="flex items-center gap-1">
                                                    <button
                                                      type="button"
                                                      onClick={() => {
                                                        setEditingCommentId(comment._id);
                                                        setEditingCommentText(comment.text);
                                                        setCommentError("");
                                                      }}
                                                      title="Edit comment"
                                                      aria-label="Edit comment"
                                                      className="rounded-lg p-1.5 text-slate-400 hover:bg-teal-100 hover:text-teal-700"
                                                    >
                                                      <Pencil size={14} />
                                                    </button>

                                                    <button
                                                      type="button"
                                                      onClick={() =>
                                                        deleteComment(task, comment._id)
                                                      }
                                                      disabled={commentActionSaving}
                                                      title="Delete comment"
                                                      aria-label="Delete comment"
                                                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                                                    >
                                                      <Trash2 size={14} />
                                                    </button>
                                                  </div>
                                                )}
                                              </div>

                                              {isEditing ? (
                                                <div className="mt-3 space-y-2">
                                                  <textarea
                                                    value={editingCommentText}
                                                    onChange={(e) =>
                                                      setEditingCommentText(e.target.value)
                                                    }
                                                    rows={3}
                                                    maxLength={1000}
                                                    disabled={commentActionSaving}
                                                    className="w-full resize-none rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none focus:border-teal-500 disabled:opacity-60"
                                                  />

                                                  <div className="flex items-center justify-between gap-2">
                                                    <span className="text-[10px] text-slate-400">
                                                      {editingCommentText.length}/1000
                                                    </span>

                                                    <div className="flex gap-2">
                                                      <button
                                                        type="button"
                                                        onClick={() => {
                                                          setEditingCommentId(null);
                                                          setEditingCommentText("");
                                                          setCommentError("");
                                                        }}
                                                        disabled={commentActionSaving}
                                                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white disabled:opacity-50"
                                                      >
                                                        Cancel
                                                      </button>

                                                      <button
                                                        type="button"
                                                        onClick={() =>
                                                          updateComment(task, comment._id)
                                                        }
                                                        disabled={
                                                          commentActionSaving ||
                                                          !editingCommentText.trim()
                                                        }
                                                        className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                                                      >
                                                        {commentActionSaving
                                                          ? "Saving..."
                                                          : "Save"}
                                                      </button>
                                                    </div>
                                                  </div>
                                                </div>
                                              ) : (
                                                <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
                                                  {comment.text}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>

                                  {commentError && (
                                    <p
                                      role="alert"
                                      className="rounded-lg bg-red-50 p-2 text-xs text-red-600"
                                    >
                                      {commentError}
                                    </p>
                                  )}

                                  <form
                                    onSubmit={(e) => addComment(e, task)}
                                    className="flex items-end gap-2"
                                  >
                                    <textarea
                                      value={commentText}
                                      onChange={(e) => {
                                        setCommentText(e.target.value);
                                        setCommentError("");
                                      }}
                                      placeholder="Write a comment..."
                                      rows={2}
                                      maxLength={1000}
                                      disabled={commentSaving}
                                      className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 disabled:opacity-60"
                                    />

                                    <button
                                      type="submit"
                                      disabled={
                                        commentSaving || !commentText.trim()
                                      }
                                      aria-label="Send comment"
                                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      {commentSaving ? (
                                        <LoaderCircle
                                          size={17}
                                          className="animate-spin"
                                        />
                                      ) : (
                                        <Send size={17} />
                                      )}
                                    </button>
                                  </form>

                                  <p className="text-right text-[10px] text-slate-400">
                                    {commentText.length}/1000 characters
                                  </p>
                                </div>
                              )}
                            </article>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Create task */}
      {showForm && (
        <TaskForm
          members={members}
          onSave={createTask}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Edit task */}
      {editingTask && (
        <TaskForm
          initial={editingTask}
          members={members}
          onSave={updateTask}
          onCancel={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}

export default ProjectDetails;
  