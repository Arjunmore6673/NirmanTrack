"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { MapPin } from "lucide-react";

interface Photo {
  id: string;
  url: string;
  caption?: string;
  capturedAt: string;
  latitude?: number;
  longitude?: number;
  report: {
    project: { name: string };
    submittedBy: { name: string };
    reportDate: string;
  };
}

export default function PhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then((reports) => {
        const allPhotos: Photo[] = [];
        reports.forEach((report: { photos?: Photo[]; project: { name: string }; submittedBy: { name: string }; reportDate: string }) => {
          report.photos?.forEach((photo) => {
            allPhotos.push({
              ...photo,
              report: {
                project: report.project,
                submittedBy: report.submittedBy,
                reportDate: report.reportDate,
              },
            });
          });
        });
        setPhotos(allPhotos);
      });
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Site Photo Gallery</h1>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo) => (
          <Card key={photo.id} className="overflow-hidden p-0">
            <div className="aspect-square relative">
              <img src={photo.url} alt={photo.caption || "Site photo"} className="h-full w-full object-cover" />
            </div>
            <div className="p-2 space-y-1">
              <p className="text-xs font-medium truncate">{photo.report.project.name}</p>
              <p className="text-xs text-slate-500">{formatDate(photo.report.reportDate)}</p>
              {photo.latitude && (
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {photo.latitude.toFixed(4)}, {photo.longitude?.toFixed(4)}
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {photos.length === 0 && (
        <p className="text-center text-slate-500 py-10">No photos yet</p>
      )}
    </div>
  );
}
