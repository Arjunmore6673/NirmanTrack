"use client";

import { SessionProvider } from "next-auth/react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/lib/i18n";
import { useEffect } from "react";
import { getPendingReports, markReportSynced } from "@/lib/offline-db";

function OfflineSyncProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    async function syncOfflineReports() {
      if (!navigator.onLine) return;
      try {
        const pending = await getPendingReports();
        if (pending.length === 0) return;

        const res = await fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(pending),
        });

        if (res.ok) {
          for (const report of pending) {
            await markReportSynced(report.id);
          }
        }
      } catch {
        // sync will retry on next online event
      }
    }

    syncOfflineReports();
    window.addEventListener("online", syncOfflineReports);
    return () => window.removeEventListener("online", syncOfflineReports);
  }, []);

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <I18nextProvider i18n={i18n}>
        <OfflineSyncProvider>{children}</OfflineSyncProvider>
      </I18nextProvider>
    </SessionProvider>
  );
}
