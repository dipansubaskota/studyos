import { useState } from "react";
import { useCurrentDate } from "../hooks/useCurrentDate";
import {
  Clock,
  Timer,
  Flame,
  Target,
  TrendingUp,
  GraduationCap,
  Lightbulb,
  BarChart3,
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
} from "recharts";

import {
  getTotalStudyMinutes,
  formatStudyTime,
  getStudyStreak,
  filterSessions,
  getDailyActivity,
  getAverageSession,
  getBestStudyDay,
} from "../lib/analytics";

import type { AnalyticsPeriod } from "../lib/analytics";
import type { Assignment } from "../types/assignment";
import type { StudySession } from "../types/session";
import type { Semester, GradeScale } from "../types/gpa";

import { defaultGradeScale, calculateGPA, calculateCGPA } from "../lib/gpa";

import { useLocalStorage } from "../hooks/useLocalStorage";

type AnalyticsProps = {
  darkMode: boolean;
  assignments: Assignment[];
  sessions: StudySession[];
};

export default function Analytics({
  darkMode,
  assignments,
  sessions,
}: AnalyticsProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>("7");

  const [semesters] = useLocalStorage<Semester[]>("studyos-semesters", []);

  const [gradeScale] = useLocalStorage<GradeScale>(
    "studyos-grade-scale",
    defaultGradeScale,
  );

  const filteredSessions = filterSessions(sessions, period);

  const totalMinutes = getTotalStudyMinutes(filteredSessions);

  const averageSession = getAverageSession(filteredSessions);

  const streak = getStudyStreak(sessions);

  const bestDay = getBestStudyDay(filteredSessions);

  const now = useCurrentDate();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  const completed = assignments.filter((task) => task.completed).length;

  const overdue = assignments.filter(
    (task) => !task.completed && task.dueDate < today,
  ).length;

  const pending = assignments.filter(
    (task) => !task.completed && task.dueDate >= today,
  ).length;

  const completionRate = assignments.length
    ? Math.round((completed / assignments.length) * 100)
    : 0;

  const activity = getDailyActivity(filteredSessions, period === "7" ? 7 : 30);

  const assignmentData = [
    {
      name: "Completed",
      value: completed,
      color: "#6366f1",
    },
    {
      name: "Pending",
      value: pending,
      color: "#f59e0b",
    },
    {
      name: "Overdue",
      value: overdue,
      color: "#ef4444",
    },
  ];

  const cumulative = calculateCGPA(semesters, gradeScale);

  const academicData = semesters.map((semester) => ({
    name: semester.name,
    gpa: Number(calculateGPA(semester.courses, gradeScale).gpa.toFixed(2)),
  }));

  const maxGrade = Math.max(1, ...Object.values(gradeScale));

  const cardStyle = darkMode
    ? "border-zinc-800 bg-zinc-900/50"
    : "border-zinc-200 bg-white";

  const gridColor = darkMode ? "#27272a" : "#e4e4e7";

  const tooltipStyle = {
    backgroundColor: darkMode ? "#18181b" : "#ffffff",
    border: `1px solid ${gridColor}`,
    borderRadius: "10px",
    color: darkMode ? "#fafafa" : "#18181b",
  };

  const stats = [
    {
      label: "Total study time",
      value: formatStudyTime(totalMinutes),
      icon: Clock,
    },
    {
      label: "Focus sessions",
      value: filteredSessions.length,
      icon: Timer,
    },
    {
      label: "Completion rate",
      value: `${completionRate}%`,
      icon: Target,
    },
    {
      label: "Study streak",
      value: `${streak} ${streak === 1 ? "day" : "days"}`,
      icon: Flame,
    },
  ];

  const insights: string[] = [];

  if (filteredSessions.length === 0) {
    insights.push(
      "Complete a focus session to start tracking your study habits.",
    );
  } else {
    insights.push(
      `Your average focus session lasts ${averageSession} minutes.`,
    );
  }

  if (overdue > 0) {
    insights.push(
      `You have ${overdue} overdue assignment(s). Prioritize these tasks.`,
    );
  }

  if (streak >= 3) {
    insights.push(
      `You have maintained a ${streak}-day study streak. Keep it going!`,
    );
  }

  if (completionRate === 100 && assignments.length > 0) {
    insights.push("Excellent work! All your assignments are completed.");
  }

  if (bestDay) {
    insights.push(
      `Your most productive day in this period was ${bestDay.date}, with ${formatStudyTime(bestDay.minutes)} of study time.`,
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Performance overview</h2>

        <div className="flex flex-wrap gap-1 rounded-lg bg-zinc-500/10 p-1">
          {(
            [
              ["7", "7 days"],
              ["30", "30 days"],
              ["all", "All time"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setPeriod(value)}
              className={`rounded-md px-3 py-2 text-xs font-medium ${
                period === value ? "bg-indigo-600 text-white" : "text-zinc-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className={`rounded-xl border p-5 ${cardStyle}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-zinc-500">{label}</p>

              <Icon size={20} className="text-indigo-500" />
            </div>

            <h3 className="mt-4 text-3xl font-bold">{value}</h3>

            <p className="mt-2 text-xs text-zinc-500">
              {label === "Completion rate"
                ? "All assignments"
                : label === "Study streak"
                  ? "Current streak"
                  : "Selected period"}
            </p>
          </div>
        ))}
      </div>

      <section className={`rounded-xl border p-5 ${cardStyle}`}>
        <div className="flex items-center gap-2">
          <BarChart3 size={20} className="text-indigo-500" />

          <h2 className="text-lg font-semibold">Study activity</h2>
        </div>

        <p className="mt-2 text-sm text-zinc-500">
          {period === "7"
            ? "Study minutes over the last 7 days"
            : "Study minutes over the last 30 days"}
        </p>

        <div className="mt-6 h-72 min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activity}>
              <CartesianGrid
                stroke={gridColor}
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                minTickGap={20}
              />

              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={40}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#818cf8" }}
                itemStyle={{
                  color: darkMode ? "#fafafa" : "#18181b",
                }}
                cursor={{ fill: "#6366f110" }}
              />

              <Bar
                dataKey="minutes"
                name="Study minutes"
                fill="#6366f1"
                radius={[5, 5, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={`rounded-xl border p-5 ${cardStyle}`}>
          <h2 className="text-lg font-semibold">Assignment performance</h2>

          {assignments.length === 0 ? (
            <p className="py-16 text-center text-sm text-zinc-500">
              Add assignments to see your performance.
            </p>
          ) : (
            <>
              <div className="relative mt-4 h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={assignmentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {assignmentData.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold">{completionRate}%</span>

                  <span className="text-xs text-zinc-500">Completed</span>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {assignmentData.map((item) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor: item.color,
                      }}
                    />

                    <span className="flex-1 text-sm text-zinc-500">
                      {item.name}
                    </span>

                    <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className={`rounded-xl border p-5 ${cardStyle}`}>
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-500" />

            <h2 className="text-lg font-semibold">Focus statistics</h2>
          </div>

          <div className="mt-6 space-y-4">
            {[
              {
                label: "Average session",
                value: `${averageSession} min`,
              },
              {
                label: "Completed focus sessions",
                value: filteredSessions.length,
              },
              {
                label: "Best daily study time",
                value: bestDay ? formatStudyTime(bestDay.minutes) : "0m",
              },
              {
                label: "Most productive date",
                value: bestDay?.date || "No data yet",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-zinc-500/5 p-4"
              >
                <span className="text-sm text-zinc-500">{item.label}</span>

                <span className="font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={`rounded-xl border p-5 ${cardStyle}`}>
        <div className="flex items-center gap-2">
          <GraduationCap size={22} className="text-indigo-500" />

          <h2 className="text-lg font-semibold">Academic performance</h2>
        </div>

        {cumulative.totalCredits === 0 ? (
          <p className="py-12 text-center text-sm text-zinc-500">
            Add courses in the GPA Calculator to see your academic performance.
          </p>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap gap-8">
              <div>
                <p className="text-sm text-zinc-500">Cumulative GPA</p>

                <p className="mt-2 text-3xl font-bold text-indigo-500">
                  {cumulative.gpa.toFixed(2)}
                </p>
              </div>

              <div>
                <p className="text-sm text-zinc-500">Total credits</p>

                <p className="mt-2 text-3xl font-bold">
                  {cumulative.totalCredits}
                </p>
              </div>
            </div>

            <div className="mt-6 h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={academicData}>
                  <CartesianGrid
                    stroke={gridColor}
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="name" stroke="#71717a" fontSize={11} />

                  <YAxis
                    domain={[0, maxGrade]}
                    stroke="#71717a"
                    fontSize={11}
                  />

                  <Tooltip contentStyle={tooltipStyle} />

                  <Bar
                    dataKey="gpa"
                    name="Semester GPA"
                    fill="#6366f1"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>

      <section className={`rounded-xl border p-5 ${cardStyle}`}>
        <div className="flex items-center gap-2">
          <Lightbulb size={21} className="text-amber-500" />

          <h2 className="text-lg font-semibold">Productivity insights</h2>
        </div>

        <div className="mt-5 space-y-3">
          {insights.map((insight, index) => (
            <div
              key={index}
              className="rounded-lg border border-indigo-500/10 bg-indigo-500/5 p-4 text-sm"
            >
              {insight}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
