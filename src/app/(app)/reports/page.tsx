"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Download, MapPin } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Report {
  id: string;
  reportDate: string;
  siteLocation: string;
  workCategory: string;
  progressPct: number;
  status: string;
  latitude: number;
  longitude: number;
  project: { name: string; code: string };
  submittedBy: { name: string };
  _count: { photos: number };
}

export default function ReportsPage() {
  const { t } = useTranslation();
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then(setReports);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("reports.title")}</h1>
        <Link href="/reports/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            {t("reports.new")}
          </Button>
        </Link>
      </div>

      <div className="space-y-3">
        {reports.map((report) => (
          <Card key={report.id}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-sm">{report.project.name}</h3>
                <p className="text-xs text-slate-500">{formatDate(report.reportDate)} · {report.submittedBy.name}</p>
              </div>
              <Badge variant={report.status === "APPROVED" ? "success" : report.status === "REJECTED" ? "danger" : "warning"}>
                {report.status}
              </Badge>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-slate-500">Category:</span> {report.workCategory}</div>
              <div><span className="text-slate-500">Progress:</span> <span className="text-orange-600 font-semibold">{report.progressPct}%</span></div>
              <div className="col-span-2 flex items-center gap-1 text-slate-500">
                <MapPin className="h-3 w-3" />
                {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <a href={`/api/reports/${report.id}/pdf`} download>
                <Button variant="outline" size="sm">
                  <Download className="h-3 w-3" />
                  PDF
                </Button>
              </a>
              {report._count.photos > 0 && (
                <span className="text-xs text-slate-500 self-center">{report._count.photos} photos</span>
              )}
            </div>
          </Card>
        ))}

        {reports.length === 0 && (
          <p className="text-center text-slate-500 py-10">{t("common.noData")}</p>
        )}
      </div>
    </div>
  );
}
