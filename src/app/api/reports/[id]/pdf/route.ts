import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized } from "@/lib/api-utils";
import { generateDailyReportPDF } from "@/lib/pdf";
import { formatDate } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { id } = await params;

  const report = await prisma.dailyReport.findFirst({
    where: { id, project: { organizationId: user.organizationId } },
    include: {
      project: true,
      submittedBy: true,
    },
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  const pdf = generateDailyReportPDF({
    projectName: report.project.name,
    projectCode: report.project.code,
    reportDate: formatDate(report.reportDate),
    engineerName: report.submittedBy.name,
    siteLocation: report.siteLocation,
    workCategory: report.workCategory,
    progressPct: report.progressPct,
    weather: report.weatherCondition ?? undefined,
    notes: report.notes ?? undefined,
    latitude: report.latitude,
    longitude: report.longitude,
  });

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="report-${report.id}.pdf"`,
    },
  });
}
