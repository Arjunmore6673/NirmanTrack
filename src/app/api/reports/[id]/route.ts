import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized, forbidden } from "@/lib/api-utils";
import { canApproveReports } from "@/lib/permissions";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (!canApproveReports(user.role)) return forbidden();

  const { id } = await params;
  const { action, rejectionReason } = await req.json();

  const report = await prisma.dailyReport.findFirst({
    where: { id, project: { organizationId: user.organizationId } },
    include: { submittedBy: true, project: true },
  });

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  if (action === "approve") {
    const updated = await prisma.dailyReport.update({
      where: { id },
      data: {
        status: "APPROVED",
        approvedById: user.id,
        approvedAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: report.submittedById,
        type: "REPORT_APPROVED",
        title: "Report Approved",
        message: `Your report for ${report.project.name} has been approved`,
        link: "/reports",
      },
    });

    return NextResponse.json(updated);
  }

  if (action === "reject") {
    const updated = await prisma.dailyReport.update({
      where: { id },
      data: {
        status: "REJECTED",
        rejectionReason,
        approvedById: user.id,
        approvedAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: report.submittedById,
        type: "REPORT_REJECTED",
        title: "Report Rejected",
        message: `Your report for ${report.project.name} was rejected: ${rejectionReason}`,
        link: "/reports",
      },
    });

    return NextResponse.json(updated);
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
