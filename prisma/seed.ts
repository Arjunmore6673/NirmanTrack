import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding NirmanTrack database...");

  const org = await prisma.organization.upsert({
    where: { id: "demo-org" },
    update: {},
    create: {
      id: "demo-org",
      name: "Demo Infrastructure Corp",
      subscriptionTier: "MEDIUM",
      maxProjects: 15,
      maxUsers: 25,
    },
  });

  const password = await bcrypt.hash("admin123", 10);
  const engineerPass = await bcrypt.hash("engineer123", 10);
  const supervisorPass = await bcrypt.hash("supervisor123", 10);
  const contractorPass = await bcrypt.hash("contractor123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@nirmantrack.in" },
    update: {},
    create: {
      email: "admin@nirmantrack.in",
      password,
      name: "Admin User",
      phone: "+91 9876543210",
      role: "ADMIN",
      organizationId: org.id,
    },
  });

  const engineer = await prisma.user.upsert({
    where: { email: "engineer@nirmantrack.in" },
    update: {},
    create: {
      email: "engineer@nirmantrack.in",
      password: engineerPass,
      name: "Rajesh Kumar",
      phone: "+91 9876543211",
      role: "SITE_ENGINEER",
      organizationId: org.id,
    },
  });

  const supervisor = await prisma.user.upsert({
    where: { email: "supervisor@nirmantrack.in" },
    update: {},
    create: {
      email: "supervisor@nirmantrack.in",
      password: supervisorPass,
      name: "Priya Sharma",
      phone: "+91 9876543212",
      role: "SUPERVISOR",
      organizationId: org.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "contractor@nirmantrack.in" },
    update: {},
    create: {
      email: "contractor@nirmantrack.in",
      password: contractorPass,
      name: "ABC Infra Ltd",
      phone: "+91 9876543213",
      role: "CONTRACTOR",
      organizationId: org.id,
    },
  });

  const projects = [
    {
      name: "NH-48 Highway Expansion",
      code: "PWD-RD-2024-001",
      type: "ROAD" as const,
      status: "IN_PROGRESS" as const,
      location: "Pune-Solapur Highway, MH",
      latitude: 18.5204,
      longitude: 73.8567,
      startDate: new Date("2024-06-01"),
      endDate: new Date("2025-12-31"),
      completionPct: 45,
      contractorName: "L&T Construction",
      contractorPhone: "+91 9876500001",
      budget: 85000000,
    },
    {
      name: "Mula River Bridge",
      code: "PWD-BR-2024-002",
      type: "BRIDGE" as const,
      status: "IN_PROGRESS" as const,
      location: "Pune, Maharashtra",
      latitude: 18.5314,
      longitude: 73.8446,
      startDate: new Date("2024-08-01"),
      endDate: new Date("2025-06-30"),
      completionPct: 62,
      contractorName: "HCC Ltd",
      contractorPhone: "+91 9876500002",
      budget: 42000000,
    },
    {
      name: "Smart City Drainage Phase 2",
      code: "SC-DR-2024-003",
      type: "DRAINAGE" as const,
      status: "DELAYED" as const,
      location: "Nashik Smart City",
      latitude: 19.9975,
      longitude: 73.7898,
      startDate: new Date("2024-03-01"),
      endDate: new Date("2024-12-31"),
      completionPct: 38,
      contractorName: "NCC Limited",
      contractorPhone: "+91 9876500003",
      budget: 28000000,
    },
    {
      name: "Water Pipeline Network",
      code: "PWD-PL-2024-004",
      type: "PIPELINE" as const,
      status: "IN_PROGRESS" as const,
      location: "Aurangabad, MH",
      latitude: 19.8762,
      longitude: 75.3433,
      startDate: new Date("2024-09-01"),
      endDate: new Date("2025-08-31"),
      completionPct: 28,
      contractorName: "IVRCL Ltd",
      contractorPhone: "+91 9876500004",
      budget: 15000000,
    },
  ];

  for (const p of projects) {
    const project = await prisma.project.upsert({
      where: { code: p.code },
      update: { completionPct: p.completionPct, status: p.status },
      create: { ...p, organizationId: org.id },
    });

    await prisma.projectAssignment.upsert({
      where: { projectId_userId: { projectId: project.id, userId: engineer.id } },
      update: {},
      create: { projectId: project.id, userId: engineer.id },
    });

    const materialTypes = [
      { type: "CEMENT" as const, unit: "bags", received: 5000, used: 3200 },
      { type: "STEEL" as const, unit: "MT", received: 450, used: 280 },
      { type: "SAND" as const, unit: "cum", received: 2000, used: 1400 },
      { type: "GRAVEL" as const, unit: "cum", received: 1500, used: 900 },
      { type: "CONCRETE" as const, unit: "cum", received: 800, used: 550 },
      { type: "PIPES" as const, unit: "nos", received: 200, used: 120 },
      { type: "FUEL" as const, unit: "liters", received: 10000, used: 7500 },
      { type: "MACHINERY" as const, unit: "hours", received: 500, used: 380 },
    ];

    for (const m of materialTypes) {
      await prisma.material.upsert({
        where: { projectId_type: { projectId: project.id, type: m.type } },
        update: {
          totalReceived: m.received,
          totalUsed: m.used,
          balance: m.received - m.used,
        },
        create: {
          projectId: project.id,
          type: m.type,
          unit: m.unit,
          totalReceived: m.received,
          totalUsed: m.used,
          balance: m.received - m.used,
          minThreshold: m.received * 0.1,
        },
      });
    }
  }

  const firstProject = await prisma.project.findFirst({ where: { code: "PWD-RD-2024-001" } });
  if (firstProject) {
    const existingReport = await prisma.dailyReport.findFirst({
      where: { projectId: firstProject.id, submittedById: engineer.id },
    });

    if (!existingReport) {
      await prisma.dailyReport.create({
        data: {
          projectId: firstProject.id,
          submittedById: engineer.id,
          reportDate: new Date(),
          siteLocation: firstProject.location,
          workCategory: "Earthwork",
          progressPct: 45,
          quantityCompleted: "120 cum",
          weatherCondition: "Clear",
          notes: "Earthwork progressing as per schedule. No delays.",
          latitude: 18.5204,
          longitude: 73.8567,
          deviceInfo: "Demo Device",
          capturedAt: new Date(),
          status: "SUBMITTED",
        },
      });

      await prisma.dailyReport.create({
        data: {
          projectId: firstProject.id,
          submittedById: engineer.id,
          reportDate: new Date(Date.now() - 86400000),
          siteLocation: firstProject.location,
          workCategory: "Foundation",
          progressPct: 42,
          quantityCompleted: "80 cum",
          weatherCondition: "Cloudy",
          notes: "Foundation work completed for section A.",
          latitude: 18.5204,
          longitude: 73.8567,
          deviceInfo: "Demo Device",
          capturedAt: new Date(Date.now() - 86400000),
          status: "APPROVED",
          approvedById: supervisor.id,
          approvedAt: new Date(),
        },
      });
    }
  }

  await prisma.notification.create({
    data: {
      userId: supervisor.id,
      type: "APPROVAL_PENDING",
      title: "New Report Submitted",
      message: "Rajesh Kumar submitted a daily report for NH-48 Highway Expansion",
      link: "/approvals",
    },
  });

  console.log("Seed completed!");
  console.log("Demo accounts:");
  console.log("  admin@nirmantrack.in / admin123");
  console.log("  engineer@nirmantrack.in / engineer123");
  console.log("  supervisor@nirmantrack.in / supervisor123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
