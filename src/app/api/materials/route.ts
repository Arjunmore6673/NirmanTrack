import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized, badRequest } from "@/lib/api-utils";
import { z } from "zod";

const entrySchema = z.object({
  materialId: z.string(),
  projectId: z.string(),
  entryType: z.enum(["INCOMING", "USAGE"]),
  quantity: z.number().positive(),
  vendorName: z.string().optional(),
  vendorPhone: z.string().optional(),
  invoiceNo: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const projectId = req.nextUrl.searchParams.get("projectId");
  if (!projectId) return badRequest("projectId required");

  const materials = await prisma.material.findMany({
    where: { projectId, project: { organizationId: user.organizationId } },
    include: {
      entries: { orderBy: { entryDate: "desc" }, take: 10 },
    },
  });

  return NextResponse.json(materials);
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await req.json();
  const parsed = entrySchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.message);

  const { materialId, projectId, entryType, quantity, ...rest } = parsed.data;

  const material = await prisma.material.findFirst({
    where: { id: materialId, projectId, project: { organizationId: user.organizationId } },
  });
  if (!material) {
    return NextResponse.json({ error: "Material not found" }, { status: 404 });
  }

  const entry = await prisma.materialEntry.create({
    data: { materialId, projectId, entryType, quantity, ...rest },
  });

  const updates =
    entryType === "INCOMING"
      ? {
          totalReceived: material.totalReceived + quantity,
          balance: material.balance + quantity,
        }
      : {
          totalUsed: material.totalUsed + quantity,
          balance: material.balance - quantity,
        };

  const updated = await prisma.material.update({
    where: { id: materialId },
    data: updates,
  });

  if (updated.balance < updated.minThreshold) {
    const admins = await prisma.user.findMany({
      where: {
        organizationId: user.organizationId,
        role: { in: ["ADMIN", "SUPERVISOR", "PROJECT_MANAGER"] },
      },
    });
    await prisma.notification.createMany({
      data: admins.map((a) => ({
        userId: a.id,
        type: "MATERIAL_SHORTAGE" as const,
        title: "Material Shortage Alert",
        message: `${material.type} balance low (${updated.balance} ${material.unit}) on project`,
        link: `/materials?projectId=${projectId}`,
      })),
    });
  }

  return NextResponse.json({ entry, material: updated }, { status: 201 });
}
