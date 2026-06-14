"use client";

import { GoogleMap, MarkerF, useJsApiLoader } from "@react-google-maps/api";
import { Bar } from "@/lib/types";

const SEOUL_CENTER = { lat: 37.5326, lng: 126.99 };

const MAP_CONTAINER_STYLE = {
  width: "100%",
  height: "100%",
};

interface Props {
  bars: Bar[];
  selectedBarId: string | null;
  onSelectBar: (bar: Bar) => void;
}

export default function MapView({ bars, selectedBarId, onSelectBar }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    id: "honssulbar-google-map",
  });

  if (!apiKey) {
    return <MapPlaceholder bars={bars} selectedBarId={selectedBarId} onSelectBar={onSelectBar} />;
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-neutral-400">
        지도를 불러오는 중...
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={MAP_CONTAINER_STYLE}
      center={SEOUL_CENTER}
      zoom={12}
      options={{
        disableDefaultUI: true,
        zoomControl: true,
        styles: DARK_MAP_STYLE,
      }}
    >
      {bars.map((bar) => (
        <MarkerF
          key={bar.id}
          position={{ lat: bar.lat, lng: bar.lng }}
          onClick={() => onSelectBar(bar)}
          icon={{
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: selectedBarId === bar.id ? 10 : 7,
            fillColor: "#fbbf24",
            fillOpacity: 1,
            strokeColor: "#1f1f1f",
            strokeWeight: 2,
          }}
        />
      ))}
    </GoogleMap>
  );
}

/** Shown when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set yet. */
function MapPlaceholder({ bars, selectedBarId, onSelectBar }: Props) {
  return (
    <div className="flex h-full flex-col bg-neutral-950 p-4">
      <div className="mb-3 rounded-lg border border-dashed border-neutral-700 p-3 text-center text-xs text-neutral-400">
        Google Maps API 키가 설정되지 않았습니다. .env.local에
        NEXT_PUBLIC_GOOGLE_MAPS_API_KEY를 추가하면 실제 지도가 표시됩니다.
        <br />
        지금은 혼술바 목록으로 표시됩니다.
      </div>
      <ul className="flex-1 space-y-2 overflow-y-auto">
        {bars.map((bar) => (
          <li key={bar.id}>
            <button
              onClick={() => onSelectBar(bar)}
              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                selectedBarId === bar.id
                  ? "border-amber-400 bg-neutral-900"
                  : "border-neutral-800 bg-neutral-900/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-white">{bar.name}</span>
                <span className="text-xs text-neutral-500">{bar.area}</span>
              </div>
              <div className="mt-1 text-xs text-neutral-400">
                위도 {bar.lat.toFixed(4)} · 경도 {bar.lng.toFixed(4)}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DARK_MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#212121" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#212121" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#383838" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#2c2c2c" }] },
];
