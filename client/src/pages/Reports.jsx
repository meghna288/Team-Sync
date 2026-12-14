
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  FolderKanban,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ListTodo,
  LoaderCircle,
  TrendingUp,
  Target,
  Users,
  ArrowLeft,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import api from "../api/axios";

const STATUS_COLORS = ["#8b5cf6", "#f59e0b", "#10b981"];
const PRIORITY_COLORS = ["#10b981", "#f59e0b", "#ef4444"];

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-slate-800">
        {value ?? 0}
      </h2>
    </div>
  );
}

function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchReports = async () => {
      try {
        const response = await api.get("/reports");

        if (isMounted) {
          setReport(response.data);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load reports. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchReports();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="animate-spin text-purple-600" size={36} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={36} />
          <p className="font-semibold text-slate-800">{error}</p>
        </div>
      </div>
    );
  }

  const statusData = [
    { name: "To Do", value: report?.statusStats?.todo || 0 },
    { name: "In Progress", value: report?.statusStats?.inProgress || 0 },
    { name: "Completed", value: report?.statusStats?.done || 0 },
  ];

  const priorityData = [
    { name: "Low", value: report?.priorityStats?.low || 0 },
    { name: "Medium", value: report?.priorityStats?.medium || 0 },
    { name: "High", value: report?.priorityStats?.high || 0 },
  ];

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

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
              <BarChart3 size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Reports & Analytics
              </h1>
              <p className="text-sm text-slate-500">
                Track your projects and team progress.
              </p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Projects"
            value={report?.totalProjects}
            icon={FolderKanban}
            color="bg-purple-100 text-purple-600"
          />

          <StatCard
            title="Total Tasks"
            value={report?.totalTasks}
            icon={ListTodo}
            color="bg-blue-100 text-blue-600"
          />

          <StatCard
            title="Completed Tasks"
            value={report?.statusStats?.done}
            icon={CheckCircle2}
            color="bg-green-100 text-green-600"
          />

          <StatCard
            title="Pending Tasks"
            value={report?.pending}
            icon={Clock3}
            color="bg-amber-100 text-amber-600"
          />

          <StatCard
            title="Overdue Tasks"
            value={report?.overdue}
            icon={AlertCircle}
            color="bg-red-100 text-red-600"
          />

          <StatCard
            title="Completion Rate"
            value={
              report?.totalTasks
                ? `${Math.round(
                    (report.statusStats.done / report.totalTasks) * 100
                  )}%`
                : "0%"
            }
            icon={Target}
            color="bg-indigo-100 text-indigo-600"
          />
        </div>

        {/* Charts */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Status Chart */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-bold text-slate-800">
              Task Status
            </h2>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={STATUS_COLORS[index]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Priority Chart */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-bold text-slate-800">
              Task Priority
            </h2>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {priorityData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={PRIORITY_COLORS[index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Team Performance */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <Users className="text-purple-600" size={22} />
            <h2 className="text-lg font-bold text-slate-800">
              Team Performance
            </h2>
          </div>

          {report?.teamPerformance?.length > 0 ? (
            <div className="space-y-5">
              {report.teamPerformance.map((member, index) => (
                <div key={`${member.name}-${index}`}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-medium text-slate-700">
                      {member.name}
                    </span>

                    <span className="text-sm font-semibold text-purple-600">
                      {member.completedTasks} completed
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-purple-500"
                      style={{
                        width: `${
                          (member.completedTasks /
                            Math.max(
                              ...report.teamPerformance.map(
                                (item) => item.completedTasks
                              )
                            )) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <TrendingUp
                className="mx-auto mb-3 text-slate-300"
                size={36}
              />
              <p className="font-medium text-slate-600">
                No team performance data yet.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Complete assigned tasks to see team progress here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;
