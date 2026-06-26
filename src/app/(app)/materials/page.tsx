"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface Material {
  id: string;
  type: string;
  unit: string;
  totalReceived: number;
  totalUsed: number;
  balance: number;
  entries: { id: string; entryType: string; quantity: number; vendorName?: string; entryDate: string }[];
}

interface Project {
  id: string;
  name: string;
}

export default function MaterialsPage() {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [materials, setMaterials] = useState<Material[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    materialId: "",
    entryType: "INCOMING",
    quantity: "",
    vendorName: "",
    vendorPhone: "",
  });

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data: Project[]) => {
        setProjects(data);
        if (data.length > 0) setProjectId(data[0].id);
      });
  }, []);

  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/materials?projectId=${projectId}`)
      .then((r) => r.json())
      .then(setMaterials);
  }, [projectId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        projectId,
        quantity: parseFloat(form.quantity),
      }),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ materialId: "", entryType: "INCOMING", quantity: "", vendorName: "", vendorPhone: "" });
      fetch(`/api/materials?projectId=${projectId}`)
        .then((r) => r.json())
        .then(setMaterials);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("materials.title")}</h1>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>Add Entry</Button>
      </div>

      <Select
        label="Project"
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        options={projects.map((p) => ({ value: p.id, label: p.name }))}
      />

      {showForm && (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Select
              label="Material"
              value={form.materialId}
              onChange={(e) => setForm({ ...form, materialId: e.target.value })}
              options={[
                { value: "", label: "Select..." },
                ...materials.map((m) => ({ value: m.id, label: m.type })),
              ]}
            />
            <Select
              label="Entry Type"
              value={form.entryType}
              onChange={(e) => setForm({ ...form, entryType: e.target.value })}
              options={[
                { value: "INCOMING", label: t("materials.incoming") },
                { value: "USAGE", label: t("materials.usage") },
              ]}
            />
            <Input label={t("materials.quantity")} type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
            <Input label={t("materials.vendor")} value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} />
            <Button type="submit" className="w-full">Save Entry</Button>
          </form>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {materials.map((m) => (
          <Card key={m.id}>
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">{m.type}</h3>
              <Badge variant={m.balance < 10 ? "danger" : "success"}>
                {m.balance} {m.unit}
              </Badge>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-center">
              <div className="rounded-lg bg-emerald-50 p-2">
                <p className="text-slate-500">{t("materials.incoming")}</p>
                <p className="font-semibold">{m.totalReceived}</p>
              </div>
              <div className="rounded-lg bg-orange-50 p-2">
                <p className="text-slate-500">{t("materials.usage")}</p>
                <p className="font-semibold">{m.totalUsed}</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-2">
                <p className="text-slate-500">{t("materials.balance")}</p>
                <p className="font-semibold">{m.balance}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
