import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Search,
  FolderKanban,
  Mail,
  LoaderCircle,
  AlertCircle,
  UserRound,
  ArrowLeft,
} from "lucide-react";

import api from "../api/axios";

function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/projects/team");

      setMembers(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load team members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchMembers();
    }, 0);

    return () => clearTimeout(timeout);
  }, [fetchMembers]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const searchText = search.toLowerCase();

      return (
        member.name?.toLowerCase().includes(searchText) ||
        member.email?.toLowerCase().includes(searchText)
      );
    });
  }, [members, search]);

  const getInitials = (name) => {
    return (
      name
        ?.split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "U"
    );
  };

  const avatarColors = [
    "bg-teal-100 text-teal-700",
    "bg-purple-100 text-purple-700",
    "bg-blue-100 text-blue-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
  ];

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
            Team Members
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Connect with people working on your projects.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Members</p>
              <Users className="text-teal-600" size={22} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800">
              {members.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm text-slate-500">Team Projects</p>
              <FolderKanban className="text-purple-600" size={22} />
            </div>
            <h2 className="text-3xl font-bold text-slate-800">
              {new Set(
                members.flatMap((member) =>
                  member.projects.map((project) => project._id)
                )
              ).size}
            </h2>
          </div>
        </div>

        <div className="mb-6">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {filteredMembers.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredMembers.map((member, index) => (
              <div
                key={member._id}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mb-5 flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold ${
                      avatarColors[index % avatarColors.length]
                    }`}
                  >
                    {getInitials(member.name)}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-slate-800">
                      {member.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500">
                      <Mail size={13} />
                      {member.email}
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                      <FolderKanban size={16} />
                      Projects
                    </span>

                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                      {member.projects.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {member.projects.map((project) => (
                      <div
                        key={project._id}
                        className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"
                      >
                        <UserRound size={14} className="text-teal-600" />
                        <span className="truncate">{project.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center">
            <Users
              size={42}
              className="mx-auto mb-4 text-slate-300"
            />
            <h3 className="text-lg font-bold text-slate-700">
              No team members found
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Try another search or add members to your projects.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Team;
