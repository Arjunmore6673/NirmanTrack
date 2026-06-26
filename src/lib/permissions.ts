import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";

export async function requireAuth(allowedRoles?: UserRole[]) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    redirect("/dashboard");
  }
  return session;
}

export function canApproveReports(role: UserRole) {
  return ["ADMIN", "SUPERVISOR", "PROJECT_MANAGER", "MUNICIPAL_OFFICER"].includes(role);
}

export function canManageProjects(role: UserRole) {
  return ["ADMIN", "PROJECT_MANAGER", "MUNICIPAL_OFFICER"].includes(role);
}

export function canManageUsers(role: UserRole) {
  return role === "ADMIN";
}
