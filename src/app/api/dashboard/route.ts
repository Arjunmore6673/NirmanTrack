import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized } from "@/lib/api-utils";
import { startOfDay, subDays } from "date-fns";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const orgId = user.organizationId;
  const today = startOfDay(new Date());
  const weekAgo = subDays(today, 7);

  const [
    totalProjects,
    delayedProjects,
    todayReports,
    pendingApprovals,
    projects,
    recentReports,
    materialAlerts,
    engineerStats,
  ] = await Promise.all([
    prisma.project.count({ where: { organizationId: orgId } }),
    prisma.project.count({ where: { organizationId: orgId, status: "DELAYED" } }),
    prisma.dailyReport.count({
      where: { project: { organizationId: orgId }, reportDate: { gte: today } },
    }),
    prisma.dailyReport.count({
      where: { project: { organizationId: orgId }, status: "SUBMITTED" },
    }),
    prisma.project.findMany({
      where: { organizationId: orgId },
      select: {
        id: true, name: true, code: true, type: true, status: true,
        completionPct: true, location: true, latitude: true, longitude: true,
        startDate: true, endDate: true,
      },
    }),
    prisma.dailyReport.findMany({
      where: { project: { organizationId: orgId }, reportDate: { gte: weekAgo } },
      include: {
        project: { select: { name: true } },
        submittedBy: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.material.findMany({
      where: { project: { organizationId: orgId } },
      include: { project: { select: { name: true } } },
    }).then((materials) =>
      materials.filter((m) => m.balance < m.minThreshold && m.minThreshold > 0).slice(0, 5)
    ),
    prisma.dailyReport.groupBy({
      by: ["submittedById"],
      where: { project: { organizationId: orgId }, reportDate: { gte: weekAgo } },
      _count: { id: true },
    }),
  ]);

  const avgCompletion =
    projects.length > 0
      ? projects.reduce((sum, p) => sum + p.completionPct, 0) / projects.length
      : 0;

  const weeklyProgress = await prisma.dailyReport.groupBy({
    by: ["reportDate"],
    where: { project: { organizationId: orgId }, reportDate: { gte: weekAgo } },
    _avg: { progressPct: true },
    _count: { id: true },
  });

  const engineerIds = engineerStats.map((e) => e.submittedById);
  const engineers = engineerIds.length
    ? await prisma.user.findMany({
        where: { id: { in: engineerIds } },
        select: { id: true, name: true },
      })
    : [];

  const productivity = engineerStats.map((stat) => ({
    name: engineers.find((e) => e.id === stat.submittedById)?.name || "Unknown",
    reports: stat._count.id,
  }));

  const lowStockMaterials = await prisma.material.findMany({
    where: { project: { organizationId: orgId } },
    include: { project: { select: { name: true } } },
  }).then((materials) =>
    materials.filter((m) => m.balance < m.minThreshold && m.minThreshold > 0)
  );

  return NextResponse.json({
    stats: {
      totalProjects,
      delayedProjects,
      todayReports,
      pendingApprovals,
      avgCompletion: Math.round(avgCompletion),
    },
    projects,
    recentReports,
    weeklyProgress,
    productivity,
    materialAlerts: lowStockMaterials,
  });
}
