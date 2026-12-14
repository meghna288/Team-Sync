
import { useEffect, useMemo, useState } from "react";
import {
  Menu,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateKey) {
  if (!dateKey) return "";

  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Calendar() {
  const today = new Date();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(getDateKey(today));

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);

      try {
        const projectsRes = await api.get("/projects");
        const projects = projectsRes.data;

        const taskResponses = await Promise.all(
          projects.map((project) =>
            api.get(`/projects/${project._id}/tasks`)
          )
        );

        const allTasks = taskResponses.flatMap((response, index) =>
          response.data.map((task) => ({
            ...task,
            projectTitle: projects[index].title,
          }))
        );

        setTasks(allTasks);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Could not load calendar tasks."
        );
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const monthLabel = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7;

    const startDate = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + index);

      return {
        date,
        key: getDateKey(date),
        isCurrentMonth: date.getMonth() === month,
      };
    });
  }, [currentDate]);

  const tasksByDate = useMemo(() => {
    return tasks.reduce((groups, task) => {
      if (!task.dueDate) return groups;

      const dateKey = String(task.dueDate).slice(0, 10);

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }

      groups[dateKey].push(task);

      return groups;
    }, {});
  }, [tasks]);

  const selectedTasks = tasksByDate[selectedDate] || [];

  const overdueCount = tasks.filter((task) => {
    if (!task.dueDate || task.status === "done") return false;

    return String(task.dueDate).slice(0, 10) < getDateKey(today);
  }).length;

  const upcomingCount = tasks.filter((task) => {
    if (!task.dueDate || task.status === "done") return false;

    const dueDate = String(task.dueDate).slice(0, 10);

    return dueDate >= getDateKey(today);
  }).length;

  const completedCount = tasks.filter(
    (task) => task.status === "done" && task.dueDate
  ).length;

  const changeMonth = (amount) => {
    setCurrentDate(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + amount,
          1
        )
    );
  };

  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(getDateKey(today));
  };

  const getStatusStyle = (status) => {
    if (status === "done") {
      return "bg-emerald-100 text-emerald-700";
    }

    if (status === "in-progress") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="min-h-screen lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Workspace
              </p>
              <p className="text-sm font-bold text-slate-800">
                Calendar
              </p>
            </div>
          </div>

          <button
            onClick={goToToday}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Today
          </button>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8 lg:px-10">
          {/* Page heading */}
          <section>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-teal-700">
              <CalendarDays size={17} />
              Plan your work
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Task Calendar
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View deadlines and keep your projects on track.
            </p>
          </section>

          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Upcoming Tasks
                </span>
                <Clock3 className="text-blue-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {upcomingCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Overdue Tasks
                </span>
                <AlertCircle className="text-red-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {overdueCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  Completed Tasks
                </span>
                <CheckCircle2 className="text-emerald-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {completedCount}
              </p>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Calendar */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:px-7">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {monthLabel}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Select a date to view its tasks.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <ChevronLeft size={19} />
                </button>

                <button
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-slate-500">
                <LoaderCircle className="animate-spin text-teal-600" />
                Loading calendar...
              </div>
            ) : (
              <div className="p-3 sm:p-6">
                <div className="grid grid-cols-7">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => (
                      <div
                        key={day}
                        className="py-3 text-center text-xs font-bold text-slate-400"
                      >
                        {day}
                      </div>
                    )
                  )}

                  {calendarDays.map((day) => {
                    const dayTasks = tasksByDate[day.key] || [];
                    const isToday = day.key === getDateKey(today);
                    const isSelected = day.key === selectedDate;

                    return (
                      <button
                        key={day.key}
                        onClick={() => setSelectedDate(day.key)}
                        className={`min-h-24 border border-slate-100 p-1.5 text-left transition sm:min-h-28 sm:p-2 ${
                          !day.isCurrentMonth
                            ? "bg-slate-50/70"
                            : "bg-white hover:bg-teal-50/50"
                        } ${
                          isSelected
                            ? "ring-2 ring-inset ring-teal-500"
                            : ""
                        }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                            isToday
                              ? "bg-teal-600 text-white"
                              : day.isCurrentMonth
                                ? "text-slate-700"
                                : "text-slate-300"
                          }`}
                        >
                          {day.date.getDate()}
                        </span>

                        <div className="mt-2 space-y-1">
                          {dayTasks.slice(0, 2).map((task) => (
                            <div
                              key={task._id}
                              title={task.title}
                              className={`truncate rounded px-1 py-1 text-[9px] font-semibold sm:text-[10px] ${getStatusStyle(
                                task.status
                              )}`}
                            >
                              {task.title}
                            </div>
                          ))}

                          {dayTasks.length > 2 && (
                            <p className="px-1 text-[9px] font-bold text-slate-400">
                              +{dayTasks.length - 2} more
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Selected date tasks */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Selected Date
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                {formatDate(selectedDate)}
              </h2>
            </div>

            {loading ? (
              <p className="text-sm text-slate-500">
                Loading tasks...
              </p>
            ) : selectedTasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <CalendarDays
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />
                <h3 className="font-bold text-slate-700">
                  No tasks for this date
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Select another date to view scheduled tasks.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedTasks.map((task) => (
                  <div
                    key={task._id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-bold text-slate-800">
                        {task.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Project: {task.projectTitle}
                      </p>
                      {task.assignedTo?.name && (
                        <p className="mt-1 text-xs text-slate-500">
                          Assigned to: {task.assignedTo.name}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                          task.status
                        )}`}
                      >
                        {task.status === "in-progress"
                          ? "In Progress"
                          : task.status === "done"
                            ? "Completed"
                            : "To Do"}
                      </span>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-600">
                        {task.priority || "Medium"} Priority
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Calendar;
