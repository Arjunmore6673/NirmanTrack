"use client";

import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useSession } from "next-auth/react";
import { USER_ROLES } from "@/lib/constants";

export default function SettingsPage() {
  const { t } = useTranslation();
  const { data: session } = useSession();

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">{t("nav.settings")}</h1>

      <Card>
        <h2 className="font-semibold mb-3">Profile</h2>
        <div className="space-y-2 text-sm">
          <p><span className="text-slate-500">Name:</span> {session?.user?.name}</p>
          <p><span className="text-slate-500">Email:</span> {session?.user?.email}</p>
          <p><span className="text-slate-500">Role:</span> {USER_ROLES[session?.user?.role as keyof typeof USER_ROLES]}</p>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Language</h2>
        <LanguageSwitcher />
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Notifications</h2>
        <div className="space-y-2 text-sm text-slate-600">
          <p>Push notifications: Configure in mobile app</p>
          <p>WhatsApp alerts: Integration ready (configure API key)</p>
          <p>Email alerts: SMTP configuration required</p>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-3">Offline Mode</h2>
        <p className="text-sm text-slate-600">
          Reports and project data are cached locally. Data syncs automatically when internet is available.
        </p>
      </Card>
    </div>
  );
}
