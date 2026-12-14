
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  Search,
  Users,
  LoaderCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowLeft,
  CalendarDays,
  
} from "lucide-react";

import api from "../api/axios";
import ProjectForm from "../components/ProjectForm";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/projects");

      setProjects(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchProjects();
    }, 0);

    return () => clearTimeout(timeout);
  }, [fetchProjects]);

  const filteredProjects = projects.filter((project) =>
    `${project.title} ${project.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleCreate = async (formData) => {
    await api.post("/projects", formData);

    setShowForm(false);
    await fetchProjects();
  };

  const handleUpdate = async (formData) => {
    await api.put(`/projects/${editingProject._id}`, formData);

    setEditingProject(null);
    await fetchProjects();
  };

  const handleDelete = async (projectId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/projects/${projectId}`);
      await fetchProjects();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete project."
      );
    }
  };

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
        <Link
  to="/"
  className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
>
  <ArrowLeft size={18} />
  Back to Dashboard
</Link>
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              My Projects
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and track all your team projects.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <Plus size={18} />
            New Project
          </button>
        </div>

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-500"
            />
          </div>

          <p className="text-sm font-medium text-slate-500">
            {filteredProjects.length} projects found
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => {
              const savedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
              );

              const ownerId =
                typeof project.owner === "string"
                  ? project.owner
                  : project.owner?._id;

              const isOwner = ownerId === savedUser._id;

              return (
                <div
                  key={project._id}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
                      <FolderKanban size={23} />
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      Active
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-800">
                    {project.title}
                  </h2>

                  <p className="mt-2 min-h-10 text-sm text-slate-500">
                    {project.description || "No description provided."}
                  </p>

                  <div className="my-5 flex items-center gap-5 border-y border-slate-100 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Users size={17} />
                      {project.members?.length || 0} Members
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays size={17} />
                      {project.createdAt
                        ? new Date(project.createdAt).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <Link
                      to={`/projects/${project._id}`}
                      className="flex items-center gap-2 text-sm font-bold text-teal-600 hover:text-teal-700"
                    >
                      Open Project
                      <ArrowUpRight size={16} />
                    </Link>

                    {isOwner && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditingProject(project)}
                          className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(project._id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center">
            <FolderKanban
              size={42}
              className="mx-auto mb-4 text-slate-300"
            />
            <h3 className="text-lg font-bold text-slate-700">
              No projects found
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Create a project or try a different search.
            </p>
          </div>
        )}
      </div>

      {showForm && (
        <ProjectForm
          onClose={() => setShowForm(false)}
          onSubmit={handleCreate}
        />
      )}

      {editingProject && (
        <ProjectForm
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}

export default Projects;
