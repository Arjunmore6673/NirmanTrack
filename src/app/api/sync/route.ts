import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized } from "@/lib/api-utils";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const reports = await req.json();
  if (!Array.isArray(reports)) {
    return NextResponse.json({ error: "Expected array of reports" }, { status: 400 });
  }

  const synced = [];

  for (const report of reports) {
    const project = await prisma.project.findFirst({
      where: { id: report.projectId, organizationId: user.organizationId },
    });
    if (!project) continue;

    const created = await prisma.dailyReport.create({
      data: {
        projectId: report.projectId,
        submittedById: user.id,
        reportDate: new Date(report.reportDate),
        siteLocation: report.siteLocation,
        workCategory: report.workCategory,
        progressPct: report.progressPct,
        quantityCompleted: report.quantityCompleted,
        weatherCondition: report.weatherCondition,
        delayReason: report.delayReason,
        notes: report.notes,
        latitude: report.latitude,
        longitude: report.longitude,
        deviceInfo: report.deviceInfo,
        capturedAt: new Date(report.capturedAt),
        isOfflineSync: true,
        photos: report.photos?.length
          ? {
              create: report.photos.map((p: { dataUrl: string; caption?: string; capturedAt: string }) => ({
                url: p.dataUrl,
                caption: p.caption,
                capturedAt: new Date(p.capturedAt),
                latitude: report.latitude,
                longitude: report.longitude,
              })),
            }
          : undefined,
      },
    });
    synced.push(created.id);
  }

  return NextResponse.json({ synced, count: synced.length });
}
