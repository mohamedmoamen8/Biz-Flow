import { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  GoogleMap,
  InfoWindow,
  Marker,
  MarkerClustererF,
  useJsApiLoader,
} from "@react-google-maps/api";
import { Input } from "@/components/ui/input";
import type { CompetitorPoint } from "@/lib/api";

const LIBRARIES: ("places")[] = ["places"];
const DEFAULT_CENTER = { lat: 30.0444, lng: 31.2357 };

export function competitorPointKey(c: CompetitorPoint): string {
  return c.placeId || `${c.name}-${c.location.lat}-${c.location.lng}`;
}

type SelectedPoint = {
  lat: number;
  lng: number;
  placeId: string | null;
  label: string;
};

type AnalysisMapProps = {
  selected: SelectedPoint | null;
  competitors: CompetitorPoint[];
  searchValue: string;
  zoom?: number;
  labels?: {
    searchPlaceholder?: string;
    selectedLocation?: string;
    rating?: string;
    reviews?: string;
    /** Heading above the competitor list (shown when there are markers). */
    competitorListTitle?: string;
  };
  onSearchChange: (value: string) => void;
  onSelect: (next: SelectedPoint) => void;
};

const infoStyle = {
  color: "#0f172a",
  backgroundColor: "#ffffff",
  fontSize: "12px",
  lineHeight: 1.4,
  padding: "2px",
} as const;

export default function AnalysisMap({
  selected,
  competitors,
  searchValue,
  zoom = 13,
  labels,
  onSearchChange,
  onSelect,
}: AnalysisMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    libraries: LIBRARIES,
  });
  const [ac, setAc] = useState<google.maps.places.Autocomplete | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  /** When set (from list click), map centers on this competitor and its info window opens. */
  const [recenterKey, setRecenterKey] = useState<string | null>(null);

  const selectedId = "__selected__";
  const points = useMemo(() => competitors.filter((c) => c.location?.lat && c.location?.lng), [competitors]);

  const focusedCompetitor = useMemo(
    () => (recenterKey ? points.find((c) => competitorPointKey(c) === recenterKey) : null),
    [points, recenterKey]
  );

  useEffect(() => {
    if (recenterKey && !points.some((c) => competitorPointKey(c) === recenterKey)) {
      setRecenterKey(null);
    }
  }, [points, recenterKey]);

  const center = focusedCompetitor
    ? { lat: focusedCompetitor.location.lat, lng: focusedCompetitor.location.lng }
    : selected
      ? { lat: selected.lat, lng: selected.lng }
      : DEFAULT_CENTER;

  const mapZoom = focusedCompetitor ? 16 : selected ? Math.max(zoom, 14) : zoom;

  if (!apiKey) {
    return <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">Set `VITE_GOOGLE_MAPS_API_KEY` to enable map features.</div>;
  }
  if (loadError) {
    return <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">Failed to load Google Maps.</div>;
  }
  if (!isLoaded) {
    return <div className="h-[320px] animate-pulse rounded-xl border border-white/10 bg-white/5" />;
  }

  return (
    <div className="space-y-3">
      <Autocomplete
        onLoad={(instance) => setAc(instance)}
        onPlaceChanged={() => {
          if (!ac) return;
          const place = ac.getPlace();
          const lat = place.geometry?.location?.lat();
          const lng = place.geometry?.location?.lng();
          if (lat == null || lng == null) return;
          setRecenterKey(null);
          setActiveId(null);
          onSelect({
            lat,
            lng,
            placeId: place.place_id ?? null,
            label: place.formatted_address || place.name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          });
        }}
      >
        <Input
          placeholder={labels?.searchPlaceholder || "Search location..."}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </Autocomplete>

      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "320px", borderRadius: "14px" }}
        center={center}
        zoom={mapZoom}
        onClick={(e) => {
          const lat = e.latLng?.lat();
          const lng = e.latLng?.lng();
          if (lat == null || lng == null) return;
          setRecenterKey(null);
          onSelect({
            lat,
            lng,
            placeId: null,
            label: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          });
        }}
        options={{
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: false,
        }}
      >
        {selected ? (
          <Marker
            position={{ lat: selected.lat, lng: selected.lng }}
            onClick={() => {
              setRecenterKey(null);
              setActiveId(selectedId);
            }}
            icon={{ url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png" }}
          />
        ) : null}

        <MarkerClustererF>
          {(clusterer) => (
            <>
              {points.map((c) => {
                const ck = competitorPointKey(c);
                return (
                  <Marker
                    key={ck}
                    clusterer={clusterer}
                    position={c.location}
                    onClick={() => {
                      setRecenterKey(null);
                      setActiveId(ck);
                    }}
                    icon={{ url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png" }}
                  />
                );
              })}
            </>
          )}
        </MarkerClustererF>

        {activeId === selectedId && selected ? (
          <InfoWindow position={{ lat: selected.lat, lng: selected.lng }} onCloseClick={() => setActiveId(null)}>
            <div style={infoStyle}>
              <p style={{ fontWeight: 600 }}>{labels?.selectedLocation || "Selected location"}</p>
              <p>{selected.label}</p>
            </div>
          </InfoWindow>
        ) : null}

        {points
          .filter((c) => competitorPointKey(c) === activeId)
          .map((c) => (
            <InfoWindow
              key={competitorPointKey(c)}
              position={c.location}
              onCloseClick={() => setActiveId(null)}
            >
              <div style={infoStyle}>
                <p style={{ fontWeight: 600 }}>{c.name}</p>
                <p>{labels?.rating || "Rating"}: {c.rating || 0}</p>
                <p>{labels?.reviews || "Reviews"}: {c.user_ratings_total || 0}</p>
              </div>
            </InfoWindow>
          ))}
      </GoogleMap>

      {points.length > 0 ? (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            {labels?.competitorListTitle || "Detected competitors"}
          </p>
          <ul className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-zinc-950/40 p-1">
            {points.map((c) => {
              const ck = competitorPointKey(c);
              const isActive = activeId === ck;
              return (
                <li key={ck}>
                  <button
                    type="button"
                    onClick={() => {
                      setRecenterKey(ck);
                      setActiveId(ck);
                    }}
                    className={`flex w-full flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left text-sm transition-colors min-h-[44px] justify-center ${
                      isActive
                        ? "border border-blue-500/50 bg-blue-500/15 text-white"
                        : "border border-transparent text-zinc-200 hover:bg-white/10"
                    }`}
                  >
                    <span className="font-medium leading-tight">{c.name}</span>
                    <span className="text-xs text-zinc-500">
                      {(labels?.rating || "Rating")}: {c.rating ?? 0} · {(labels?.reviews || "Reviews")}: {c.user_ratings_total ?? 0}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
