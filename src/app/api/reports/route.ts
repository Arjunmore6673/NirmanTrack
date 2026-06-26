import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized } from "@/lib/api-utils";
import { getDistanceMeters } from "@/lib/utils";
import { z } from "zod";

const reportSchema = z.object({
  projectId: z.string(),
  siteLocation: z.string(),
  workCategory: z.string(),
  progressPct: z.number().min(0).max(100),
  quantityCompleted: z.string().optional(),
  weatherCondition: z.string().optional(),
  delayReason: z.string().optional(),
  notes: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  capturedAt: z.string(),
  deviceInfo: z.string().optional(),
  photos: z.array(z.object({
    dataUrl: z.string(),
    caption: z.string().optional(),
    capturedAt: z.string(),
  })).optional(),
  isOfflineSync: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const projectId = req.nextUrl.searchParams.get("projectId");
  const status = req.nextUrl.searchParams.get("status");

  const where: Record<string, unknown> = {
    project: { organizationId: user.organizationId },
  };

  if (projectId) where.projectId = projectId;
  if (status) where.status = status;
  if (user.role === "SITE_ENGINEER") where.submittedById = user.id;

  const reports = await prisma.dailyReport.findMany({
    where,
    include: {
      project: { select: { name: true, code: true } },
      submittedBy: { select: { name: true } },
      photos: true,
      _count: { select: { photos: true } },
    },
    orderBy: { reportDate: "desc" },
    take: 100,
  });

  return NextResponse.json(reports);
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await req.json();
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const data = parsed.data;

  const project = await prisma.project.findFirst({
    where: { id: data.projectId, organizationId: user.organizationId },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (project.latitude && project.longitude) {
    const distance = getDistanceMeters(
      data.latitude, data.longitude,
      project.latitude, project.longitude
    );
    if (distance > project.geoRadiusMeters) {
      return NextResponse.json(
        { error: `Off-site submission detected (${Math.round(distance)}m from project site)` },
        { status: 400 }
      );
    }
  }

  const captureAge = Date.now() - new Date(data.capturedAt).getTime();
  if (captureAge > 30 * 60 * 1000) {
    return NextResponse.json({ error: "Stale GPS data — please refresh location" }, { status: 400 });
  }

  const report = await prisma.dailyReport.create({
    data: {
      projectId: data.projectId,
      submittedById: user.id,
      reportDate: new Date(),
      siteLocation: data.siteLocation,
      workCategory: data.workCategory,
      progressPct: data.progressPct,
      quantityCompleted: data.quantityCompleted,
      weatherCondition: data.weatherCondition,
      delayReason: data.delayReason,
      notes: data.notes,
      latitude: data.latitude,
      longitude: data.longitude,
      deviceInfo: data.deviceInfo,
      capturedAt: new Date(data.capturedAt),
      isOfflineSync: data.isOfflineSync ?? false,
      photos: data.photos?.length
        ? {
            create: data.photos.map((p) => ({
              url: p.dataUrl,
              caption: p.caption,
              capturedAt: new Date(p.capturedAt),
              latitude: data.latitude,
              longitude: data.longitude,
            })),
          }
        : undefined,
    },
    include: { photos: true },
  });

  await prisma.project.update({
    where: { id: data.projectId },
    data: { completionPct: data.progressPct },
  });

  const supervisors = await prisma.user.findMany({
    where: {
      organizationId: user.organizationId,
      role: { in: ["SUPERVISOR", "PROJECT_MANAGER", "ADMIN"] },
    },
  });

  await prisma.notification.createMany({
    data: supervisors.map((s) => ({
      userId: s.id,
      type: "APPROVAL_PENDING" as const,
      title: "New Report Submitted",
      message: `${user.name} submitted a daily report for ${project.name}`,
      link: `/approvals`,
    })),
  });

  return NextResponse.json(report, { status: 201 });
}
