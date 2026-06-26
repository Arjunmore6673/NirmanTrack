"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { GPSCapture } from "@/components/gps-capture";
import { WORK_CATEGORIES, WEATHER_OPTIONS } from "@/lib/constants";
import { saveOfflineReport } from "@/lib/offline-db";
import { Mic } from "lucide-react";

interface Project {
  id: string;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  geoRadiusMeters: number;
}

export function ReportForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [gps, setGps] = useState<{ latitude: number; longitude: number; timestamp: string } | null>(null);
  const [photos, setPhotos] = useState<{ dataUrl: string; capturedAt: string }[]>([]);
  const [form, setForm] = useState({
    projectId: "",
    siteLocation: "",
    workCategory: "Earthwork",
    progressPct: "",
    quantityCompleted: "",
    weatherCondition: "Clear",
    delayReason: "",
    notes: "",
  });

  useEffect(() => {
    fetch("/api/projects?assigned=true")
      .then((r) => r.json())
      .then(setProjects)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const project = projects.find((p) => p.id === form.projectId);
    setSelectedProject(project || null);
    if (project) {
      setForm((f) => ({ ...f, siteLocation: project.location }));
    }
  }, [form.projectId, projects]);

  const handleGPSReady = useCallback(
    (data: { latitude: number; longitude: number; timestamp: string }) => {
      setGps(data);
    },
    []
  );

  function startVoiceInput(field: "notes" | "delayReason") {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRecognitionClass =
      win.webkitSpeechRecognition || win.SpeechRecognition;
    if (!SpeechRecognitionClass) {
      alert("Voice input not supported on this browser");
      return;
    }
    const recognition = new SpeechRecognitionClass();
    recognition.lang = document.documentElement.lang === "hi" ? "hi-IN" : "en-IN";
    recognition.onresult = (event: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => {
      const text = event.results[0][0].transcript;
      setForm((f) => ({ ...f, [field]: f[field] + " " + text }));
    };
    recognition.start();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!gps) {
      alert("GPS location required");
      return;
    }
    if (!form.projectId) {
      alert("Select a project");
      return;
    }

    setLoading(true);
    const payload = {
      ...form,
      progressPct: parseFloat(form.progressPct),
      latitude: gps.latitude,
      longitude: gps.longitude,
      capturedAt: gps.timestamp,
      deviceInfo: navigator.userAgent,
      photos,
    };

    if (!navigator.onLine) {
      await saveOfflineReport({
        projectId: form.projectId,
        reportDate: new Date().toISOString(),
        siteLocation: form.siteLocation,
        workCategory: form.workCategory,
        progressPct: parseFloat(form.progressPct),
        quantityCompleted: form.quantityCompleted,
        weatherCondition: form.weatherCondition,
        delayReason: form.delayReason,
        notes: form.notes,
        latitude: gps.latitude,
        longitude: gps.longitude,
        deviceInfo: navigator.userAgent,
        capturedAt: gps.timestamp,
        photos,
      });
      alert(t("reports.offlineSaved"));
      router.push("/reports");
      return;
    }

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to submit");
      }
      router.push("/reports");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-lg space-y-5">
      <Select
        label={t("projects.title")}
        id="projectId"
        value={form.projectId}
        onChange={(e) => setForm({ ...form, projectId: e.target.value })}
        options={[
          { value: "", label: "Select project..." },
          ...projects.map((p) => ({ value: p.id, label: p.name })),
        ]}
      />

      <Input
        label={t("reports.siteLocation")}
        id="siteLocation"
        value={form.siteLocation}
        onChange={(e) => setForm({ ...form, siteLocation: e.target.value })}
        required
      />

      <Select
        label={t("reports.workCategory")}
        id="workCategory"
        value={form.workCategory}
        onChange={(e) => setForm({ ...form, workCategory: e.target.value })}
        options={WORK_CATEGORIES.map((c) => ({ value: c, label: c }))}
      />

      <Input
        label={t("reports.progressPct")}
        id="progressPct"
        type="number"
        min="0"
        max="100"
        step="0.1"
        value={form.progressPct}
        onChange={(e) => setForm({ ...form, progressPct: e.target.value })}
        required
      />

      <Input
        label="Quantity Completed"
        id="quantityCompleted"
        placeholder="e.g. 50 cum earthwork"
        value={form.quantityCompleted}
        onChange={(e) => setForm({ ...form, quantityCompleted: e.target.value })}
      />

      <Select
        label={t("reports.weather")}
        id="weather"
        value={form.weatherCondition}
        onChange={(e) => setForm({ ...form, weatherCondition: e.target.value })}
        options={WEATHER_OPTIONS.map((w) => ({ value: w, label: w }))}
      />

      <div className="relative">
        <Input
          label={t("reports.delayReason")}
          id="delayReason"
          value={form.delayReason}
          onChange={(e) => setForm({ ...form, delayReason: e.target.value })}
        />
        <button
          type="button"
          onClick={() => startVoiceInput("delayReason")}
          className="absolute right-3 top-9 text-orange-600"
        >
          <Mic className="h-5 w-5" />
        </button>
      </div>

      <div className="relative">
        <Input
          label={t("reports.notes")}
          id="notes"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        <button
          type="button"
          onClick={() => startVoiceInput("notes")}
          className="absolute right-3 top-9 text-orange-600"
        >
          <Mic className="h-5 w-5" />
        </button>
      </div>

      <GPSCapture
        projectLat={selectedProject?.latitude ?? undefined}
        projectLon={selectedProject?.longitude ?? undefined}
        geoRadiusMeters={selectedProject?.geoRadiusMeters ?? 500}
        onGPSReady={handleGPSReady}
        onPhotosChange={setPhotos}
      />

      <Button type="submit" size="lg" className="w-full" disabled={loading || !gps}>
        {loading ? t("common.loading") : t("reports.submit")}
      </Button>
    </form>
  );
}
