import Dexie, { type EntityTable } from "dexie";

export interface OfflineReport {
  id: string;
  projectId: string;
  reportDate: string;
  siteLocation: string;
  workCategory: string;
  progressPct: number;
  quantityCompleted?: string;
  weatherCondition?: string;
  delayReason?: string;
  notes?: string;
  latitude: number;
  longitude: number;
  deviceInfo?: string;
  capturedAt: string;
  photos: { dataUrl: string; caption?: string; capturedAt: string }[];
  synced: boolean;
  createdAt: string;
}

export interface CachedProject {
  id: string;
  name: string;
  code: string;
  type: string;
  location: string;
  latitude?: number;
  longitude?: number;
  geoRadiusMeters: number;
  completionPct: number;
  cachedAt: string;
}

class NirmanTrackDB extends Dexie {
  offlineReports!: EntityTable<OfflineReport, "id">;
  cachedProjects!: EntityTable<CachedProject, "id">;

  constructor() {
    super("NirmanTrackDB");
    this.version(1).stores({
      offlineReports: "id, projectId, synced, createdAt",
      cachedProjects: "id, cachedAt",
    });
  }
}

export const offlineDb =
  typeof window !== "undefined" ? new NirmanTrackDB() : (null as unknown as NirmanTrackDB);

export async function saveOfflineReport(report: Omit<OfflineReport, "id" | "synced" | "createdAt">) {
  const id = crypto.randomUUID();
  await offlineDb.offlineReports.add({
    ...report,
    id,
    synced: false,
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function getPendingReports() {
  return offlineDb.offlineReports.where("synced").equals(0).toArray();
}

export async function markReportSynced(id: string) {
  await offlineDb.offlineReports.update(id, { synced: true });
}

export async function cacheProjects(projects: CachedProject[]) {
  await offlineDb.cachedProjects.clear();
  await offlineDb.cachedProjects.bulkAdd(projects);
}

export async function getCachedProjects() {
  return offlineDb.cachedProjects.toArray();
}
