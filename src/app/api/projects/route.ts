import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, unauthorized, badRequest } from "@/lib/api-utils";
import { canManageProjects } from "@/lib/permissions";
import { z } from "zod";

const projectSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2),
  type: z.enum(["ROAD", "BRIDGE", "PIPELINE", "BUILDING", "DRAINAGE", "SMART_CITY"]),
  description: z.string().optional(),
  location: z.string().min(2),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  geoRadiusMeters: z.number().optional(),
  startDate: z.string(),
  endDate: z.string(),
  contractorName: z.string().optional(),
  contractorPhone: z.string().optional(),
  contractorEmail: z.string().optional(),
  budget: z.number().optional(),
  engineerIds: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const assigned = req.nextUrl.searchParams.get("assigned") === "true";

  let projects;
  if (assigned && user.role === "SITE_ENGINEER") {
    projects = await prisma.project.findMany({
      where: {
        organizationId: user.organizationId,
        assignments: { some: { userId: user.id } },
      },
      include: { _count: { select: { reports: true } } },
      orderBy: { updatedAt: "desc" },
    });
  } else {
    projects = await prisma.project.findMany({
      where: { organizationId: user.organizationId },
      include: {
        _count: { select: { reports: true, assignments: true } },
        assignments: { include: { user: { select: { id: true, name: true, role: true } } } },
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (!canManageProjects(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.message);

  const { engineerIds, ...data } = parsed.data;

  const project = await prisma.project.create({
    data: {
      ...data,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      organizationId: user.organizationId,
      assignments: engineerIds?.length
        ? { create: engineerIds.map((userId) => ({ userId })) }
        : undefined,
    },
  });

  const materialTypes = ["CEMENT", "STEEL", "SAND", "GRAVEL", "CONCRETE", "PIPES", "FUEL", "MACHINERY"] as const;
  const units: Record<string, string> = {
    CEMENT: "bags", STEEL: "MT", SAND: "cum", GRAVEL: "cum",
    CONCRETE: "cum", PIPES: "nos", FUEL: "liters", MACHINERY: "hours",
  };

  await prisma.material.createMany({
    data: materialTypes.map((type) => ({
      projectId: project.id,
      type,
      unit: units[type],
    })),
  });

  return NextResponse.json(project, { status: 201 });
}
