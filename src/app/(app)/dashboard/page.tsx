"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StatCard, Card, Badge } from "@/components/ui/card";
import {
  FolderKanban,
  AlertTriangle,
  FileText,
  Clock,
  TrendingUp,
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
import { formatDate } from "@/lib/utils";

interface DashboardData {
  stats: {
    totalProjects: number;
    delayedProjects: number;
    todayReports: number;
    pendingApprovals: number;
    avgCompletion: number;
  };
  projects: { id: string; name: string; status: string; completionPct: number; type: string }[];
  recentReports: {
    id: string;
    reportDate: string;
    progressPct: number;
    status: string;
    project: { name: string };
    submittedBy: { name: string };
  }[];
  productivity: { name: string; reports: number }[];
}

const COLORS = ["#ea580c", "#059669", "#2563eb", "#d97706", "#7c3aed", "#dc2626"];

export default function DashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-slate-500">{t("common.loading")}</p>
      </div>
    );
  }

  const statusCounts = data.projects.reduce(
    (acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("dashboard.title")}</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          title={t("dashboard.totalProjects")}
          value={data.stats.totalProjects}
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          title={t("dashboard.delayedProjects")}
          value={data.stats.delayedProjects}
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          title={t("dashboard.dailyActivity")}
          value={data.stats.todayReports}
          icon={<FileText className="h-5 w-5" />}
        />
        <StatCard
          title={t("dashboard.pendingApprovals")}
          value={data.stats.pendingApprovals}
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          title={t("dashboard.completionRate")}
          value={`${data.stats.avgCompletion}%`}
          icon={<TrendingUp className="h-5 w-5" />}
          className="col-span-2 lg:col-span-1"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-4 font-semibold">Project Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4">
          <h2 className="mb-4 font-semibold">Engineer Productivity (7 days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.productivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="reports" fill="#ea580c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 font-semibold">{t("dashboard.recentActivity")}</h2>
        <div className="space-y-3">
          {data.recentReports.length === 0 ? (
            <p className="text-sm text-slate-500">{t("common.noData")}</p>
          ) : (
            data.recentReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
              >
                <div>
                  <p className="font-medium text-sm">{report.project.name}</p>
                  <p className="text-xs text-slate-500">
                    {report.submittedBy.name} · {formatDate(report.reportDate)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-orange-600">
                    {report.progressPct}%
                  </span>
                  <Badge
                    variant={
                      report.status === "APPROVED"
                        ? "success"
                        : report.status === "REJECTED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {report.status}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold">Projects Overview</h2>
        <div className="space-y-3">
          {data.projects.map((project) => (
            <div key={project.id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{project.name}</span>
                <span className="text-orange-600">{project.completionPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200">
                <div
                  className="h-2 rounded-full bg-orange-600 transition-all"
                  style={{ width: `${project.completionPct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
