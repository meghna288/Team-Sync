
import NotificationBell from "../components/NotificationBell";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  Plus,
  Search,
  FolderKanban,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ArrowUpRight,
  FolderOpen,
  Sparkles,
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ProjectForm from "../components/ProjectForm";
import { initials, colorFor, greeting } from "../utils/helpers";

function Dashboard() {
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      try {
        const [projectsRes, statsRes] = await Promise.all([
          api.get("/projects"),
          api.get("/dashboard"),
        ]);

        setProjects(projectsRes.data);
        setStats(statsRes.data.tasks);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load your projects"
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [reload]);

  const refresh = () => setReload((n) => n + 1);

  const createProject = async (values) => {
    await api.post("/projects", values);
    setShowForm(false);
    refresh();
  };

  const updateProject = async (values) => {
    await api.put(`/projects/${editing._id}`, values);
    setEditing(null);
    refresh();
  };

  const deleteProject = async (project) => {
    const ok = window.confirm(
      `Delete "${project.title}" and all its tasks? This cannot be undone.`
    );

    if (!ok) return;

    try {
      await api.delete(`/projects/${project._id}`);
      refresh();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not delete the project"
      );
    }
  };

  const isOwner = (project) =>
    project.owner?._id === user?._id;

  const search = query.trim().toLowerCase();

  const visible = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search) ||
      (p.description || "").toLowerCase().includes(search)
  );

  const statItems = [
    {
      label: "Total Tasks",
      value: stats?.total ?? 0,
      icon: FolderKanban,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "To Do",
      value: stats?.todo ?? 0,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "In Progress",
      value: stats?.inProgress ?? 0,
      icon: AlertCircle,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Completed",
      value: stats?.done ?? 0,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Overdue",
      value: stats?.overdue ?? 0,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen min-w-0 lg:pl-72">
        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-3 backdrop-blur-xl sm:h-20 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-400">
                Workspace
              </p>
              <p className="truncate text-sm font-bold text-slate-800">
                Overview
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <NotificationBell />

            <div className="hidden text-right sm:block">
              <p className="max-w-36 truncate text-sm font-bold text-slate-800">
                {user?.name}
              </p>
              <p className="text-xs text-slate-400">Team member</p>
            </div>

            <div
              className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white sm:h-10 sm:w-10"
              style={{ background: colorFor(user?._id || "user") }}
            >
              {initials(user?.name)}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 overflow-hidden px-4 py-6 sm:space-y-8 sm:px-8 sm:py-8 lg:px-10">

          {/* Welcome section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-teal-700">
                <Sparkles size={17} />
                Your workspace at a glance
              </div>

              <h1 className="break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {greeting()}, {user?.name?.split(" ")[0]}!
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Here's what's happening with your projects today.
              </p>
            </div>

            <button
              onClick={() => setShowForm(true)}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition hover:-translate-y-0.5 hover:bg-teal-700 sm:w-auto"
            >
              <Plus size={19} />
              New Project
            </button>
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Task overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track your team's progress.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-5">
              {statItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-500">
                        {item.label}
                      </span>

                      <div className={`shrink-0 rounded-xl p-2.5 ${item.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>

                    <p className="mt-4 text-3xl font-extrabold text-slate-900">
                      {item.value}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Tasks in workspace
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Projects */}
          <section className="min-w-0">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Your Projects
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage and organize your work.
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects..."
                  aria-label="Search projects"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-52 animate-pulse rounded-2xl bg-slate-200"
                  />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                  <FolderOpen size={30} />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  No projects yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                  Start by creating your first project and bring your team together.
                </p>

                <button
                  onClick={() => setShowForm(true)}
                  className="mt-6 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700"
                >
                  Create your first project
                </button>
              </div>
            ) : visible.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
                <Search className="mx-auto mb-3 text-slate-400" size={28} />

                <h3 className="font-bold text-slate-800">
                  No matching projects
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Try another search term.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((project) => {
                  const owner = isOwner(project);
                  const members = project.members || [];
                  const extra = members.length - 3;

                  return (
                    <article
                      key={project._id}
                      className="group flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-slate-200/60"
                    >
                      <div className="mb-5 flex items-start justify-between gap-2">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            background: `${colorFor(project._id)}18`,
                            color: colorFor(project._id),
                          }}
                        >
                          <FolderKanban size={23} />
                        </div>

                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                          {owner ? "Owner" : "Member"}
                        </span>
                      </div>

                      <Link
                        to={`/projects/${project._id}`}
                        className="min-w-0 flex-1"
                      >
                        <h3 className="break-words text-base font-bold text-slate-900 transition group-hover:text-teal-700">
                          {project.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 min-h-10 break-words text-sm leading-5 text-slate-500">
                          {project.description || "No description added yet."}
                        </p>

                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
                          View project
                          <ArrowUpRight size={14} />
                        </span>
                      </Link>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center">
                          {members.slice(0, 3).map((member) => (
                            <div
                              key={member._id}
                              title={member.name}
                              className="-ml-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white first:ml-0"
                              style={{
                                background: colorFor(member._id),
                              }}
                            >
                              {initials(member.name)}
                            </div>
                          ))}

                          {extra > 0 && (
                            <span className="-ml-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-bold text-slate-600">
                              +{extra}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap justify-end gap-2">
                          {owner && (
                            <>
                              <button
                                onClick={() => setEditing(project)}
                                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-teal-50 hover:text-teal-700"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => deleteProject(project)}
                                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {showForm && (
        <ProjectForm
          onSave={createProject}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editing && (
        <ProjectForm
          initial={editing}
          onSave={updateProject}
          onCancel={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default Dashboard;
