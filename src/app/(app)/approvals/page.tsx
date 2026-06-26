"use client";

import { useEffect, useState } from "react";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Report {
  id: string;
  reportDate: string;
  workCategory: string;
  progressPct: number;
  siteLocation: string;
  notes?: string;
  project: { name: string };
  submittedBy: { name: string };
}

export default function ApprovalsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState<string | null>(null);

  function loadReports() {
    fetch("/api/reports?status=SUBMITTED")
      .then((r) => r.json())
      .then(setReports);
  }

  useEffect(() => { loadReports(); }, []);

  async function handleAction(id: string, action: "approve" | "reject") {
    setLoading(id);
    let rejectionReason;
    if (action === "reject") {
      rejectionReason = prompt("Rejection reason:");
      if (!rejectionReason) { setLoading(null); return; }
    }

    await fetch(`/api/reports/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, rejectionReason }),
    });

    loadReports();
    setLoading(null);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Pending Approvals</h1>

      {reports.map((report) => (
        <Card key={report.id}>
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold">{report.project.name}</h3>
              <p className="text-xs text-slate-500">
                {report.submittedBy.name} · {formatDate(report.reportDate)}
              </p>
            </div>
            <Badge variant="warning">PENDING</Badge>
          </div>

          <div className="mt-2 text-sm space-y-1">
            <p><span className="text-slate-500">Category:</span> {report.workCategory}</p>
            <p><span className="text-slate-500">Progress:</span> {report.progressPct}%</p>
            <p><span className="text-slate-500">Location:</span> {report.siteLocation}</p>
            {report.notes && <p><span className="text-slate-500">Notes:</span> {report.notes}</p>}
          </div>

          <div className="mt-4 flex gap-2">
            <Button
              variant="success"
              size="sm"
              className="flex-1"
              disabled={loading === report.id}
              onClick={() => handleAction(report.id, "approve")}
            >
              <Check className="h-4 w-4" /> Approve
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="flex-1"
              disabled={loading === report.id}
              onClick={() => handleAction(report.id, "reject")}
            >
              <X className="h-4 w-4" /> Reject
            </Button>
          </div>
        </Card>
      ))}

      {reports.length === 0 && (
        <p className="text-center text-slate-500 py-10">No pending approvals</p>
      )}
    </div>
  );
}
