"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MapPin } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useSession } from "next-auth/react";

interface Project {
  id: string;
  name: string;
  code: string;
  type: string;
  status: string;
  location: string;
  completionPct: number;
  startDate: string;
  endDate: string;
  contractorName?: string;
  _count?: { reports: number };
}

export default function ProjectsPage() {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const [projects, setProjects] = useState<Project[]>([]);
  const canCreate = ["ADMIN", "PROJECT_MANAGER", "MUNICIPAL_OFFICER"].includes(
    session?.user?.role || ""
  );

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then(setProjects);
  }, []);

  const statusVariant = (status: string) => {
    const map: Record<string, "success" | "warning" | "danger" | "info" | "default"> = {
      COMPLETED: "success",
      IN_PROGRESS: "info",
      DELAYED: "danger",
      ON_HOLD: "warning",
      PLANNING: "default",
    };
    return map[status] || "default";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("projects.title")}</h1>
        {canCreate && (
          <Link href="/projects/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              {t("projects.new")}
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-3">
        {projects.map((project) => (
          <Card key={project.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{project.name}</h3>
                  <Badge variant={statusVariant(project.status)}>{project.status.replace("_", " ")}</Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{project.code} · {project.type.replace("_", " ")}</p>
              </div>
              <span className="text-lg font-bold text-orange-600">{project.completionPct}%</span>
            </div>

            <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3 w-3" />
              {project.location}
            </div>

            <div className="mt-3 h-2 rounded-full bg-slate-200">
              <div
                className="h-2 rounded-full bg-orange-600"
                style={{ width: `${project.completionPct}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>{formatDate(project.startDate)} — {formatDate(project.endDate)}</span>
              {project._count && <span>{project._count.reports} reports</span>}
            </div>

            {project.contractorName && (
              <p className="mt-1 text-xs text-slate-500">Contractor: {project.contractorName}</p>
            )}
          </Card>
        ))}

        {projects.length === 0 && (
          <p className="text-center text-slate-500 py-10">{t("common.noData")}</p>
        )}
      </div>
    </div>
  );
}
