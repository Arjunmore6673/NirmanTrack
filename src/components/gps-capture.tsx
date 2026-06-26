"use client";

import { useEffect, useState, useRef } from "react";
import { MapPin, Camera, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/utils";

interface GPSData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
}

interface CapturedPhoto {
  dataUrl: string;
  capturedAt: string;
  latitude?: number;
  longitude?: number;
}

interface GPSCaptureProps {
  projectLat?: number;
  projectLon?: number;
  geoRadiusMeters?: number;
  onGPSReady: (gps: GPSData) => void;
  onPhotosChange: (photos: CapturedPhoto[]) => void;
}

export function GPSCapture({
  projectLat,
  projectLon,
  geoRadiusMeters = 500,
  onGPSReady,
  onPhotosChange,
}: GPSCaptureProps) {
  const [gps, setGps] = useState<GPSData | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [withinSite, setWithinSite] = useState<boolean | null>(null);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError("GPS not supported on this device");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const data: GPSData = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: new Date().toISOString(),
        };
        setGps(data);
        onGPSReady(data);

        if (projectLat && projectLon) {
          const dist = haversine(data.latitude, data.longitude, projectLat, projectLon);
          setWithinSite(dist <= geoRadiusMeters);
        } else {
          setWithinSite(true);
        }
        setLoading(false);
      },
      (err) => {
        setGpsError(err.message);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, [projectLat, projectLon, geoRadiusMeters, onGPSReady]);

  async function handleCapture(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const captureTime = new Date(file.lastModified);
    const now = new Date();
    const ageMinutes = (now.getTime() - captureTime.getTime()) / 60000;

    if (ageMinutes > 2) {
      alert("Only live camera captures allowed. Please take a new photo.");
      e.target.value = "";
      return;
    }

    try {
      const compressed = await compressImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        const newPhoto: CapturedPhoto = {
          dataUrl: reader.result as string,
          capturedAt: new Date().toISOString(),
          latitude: gps?.latitude,
          longitude: gps?.longitude,
        };
        const updated = [...photos, newPhoto];
        setPhotos(updated);
        onPhotosChange(updated);
      };
      reader.readAsDataURL(compressed);
    } catch {
      alert("Failed to process photo");
    }
    e.target.value = "";
  }

  function removePhoto(index: number) {
    const updated = photos.filter((_, i) => i !== index);
    setPhotos(updated);
    onPhotosChange(updated);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border-2 border-slate-200 p-4">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="h-5 w-5 text-orange-600" />
          <span className="font-medium">GPS Verification</span>
        </div>

        {loading && <p className="text-sm text-slate-500">Acquiring GPS signal...</p>}

        {gpsError && (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertTriangle className="h-4 w-4" />
            {gpsError}
          </div>
        )}

        {gps && (
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-slate-500">Coordinates:</span>{" "}
              {gps.latitude.toFixed(6)}, {gps.longitude.toFixed(6)}
            </p>
            <p>
              <span className="text-slate-500">Accuracy:</span> ±{Math.round(gps.accuracy)}m
            </p>
            <p>
              <span className="text-slate-500">Time:</span>{" "}
              {new Date(gps.timestamp).toLocaleString("en-IN")}
            </p>
            {withinSite !== null && (
              <div
                className={`flex items-center gap-2 mt-2 font-medium ${
                  withinSite ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {withinSite ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> On-site verified
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4" /> Off-site — outside project radius
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="rounded-xl border-2 border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-orange-600" />
            <span className="font-medium">Site Photos</span>
          </div>
          <span className="text-xs text-slate-500">Live camera only</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleCapture}
        />

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera className="h-4 w-4" />
          Capture Photo
        </Button>

        {photos.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {photos.map((photo, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden">
                <img src={photo.dataUrl} alt={`Site photo ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute top-1 right-1 rounded-full bg-red-600 px-1.5 text-xs text-white"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
