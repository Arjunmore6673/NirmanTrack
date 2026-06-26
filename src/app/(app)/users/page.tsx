"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/card";
import { USER_ROLES } from "@/lib/constants";

const demoUsers = [
  { name: "Admin User", email: "admin@nirmantrack.in", role: "ADMIN" },
  { name: "Rajesh Kumar", email: "engineer@nirmantrack.in", role: "SITE_ENGINEER" },
  { name: "Priya Sharma", email: "supervisor@nirmantrack.in", role: "SUPERVISOR" },
  { name: "ABC Infra Ltd", email: "contractor@nirmantrack.in", role: "CONTRACTOR" },
];

export default function UsersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">User Management</h1>
      <p className="text-sm text-slate-500">Manage team members and role assignments</p>

      <div className="space-y-3">
        {demoUsers.map((user) => (
          <Card key={user.email}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm">{user.name}</h3>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <Badge variant="info">
                {USER_ROLES[user.role as keyof typeof USER_ROLES]}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
