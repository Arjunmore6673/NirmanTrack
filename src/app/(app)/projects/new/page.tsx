"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PROJECT_TYPES } from "@/lib/constants";

export default function NewProjectPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    type: "ROAD",
    description: "",
    location: "",
    latitude: "",
    longitude: "",
    startDate: "",
    endDate: "",
    contractorName: "",
    contractorPhone: "",
    budget: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        latitude: form.latitude ? parseFloat(form.latitude) : undefined,
        longitude: form.longitude ? parseFloat(form.longitude) : undefined,
        budget: form.budget ? parseFloat(form.budget) : undefined,
      }),
    });

    if (res.ok) router.push("/projects");
    else {
      const err = await res.json();
      alert(err.error || "Failed to create project");
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">New Project</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Project Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input label="Project Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="e.g. PWD-RD-2024-001" />
        <Select
          label="Project Type"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          options={PROJECT_TYPES.map((t) => ({ value: t.value, label: t.label }))}
        />
        <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Latitude" type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
          <Input label="Longitude" type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
          <Input label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
        </div>
        <Input label="Contractor Name" value={form.contractorName} onChange={(e) => setForm({ ...form, contractorName: e.target.value })} />
        <Input label="Contractor Phone" value={form.contractorPhone} onChange={(e) => setForm({ ...form, contractorPhone: e.target.value })} />
        <Input label="Budget (₹)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating..." : "Create Project"}
        </Button>
      </form>
    </div>
  );
}
