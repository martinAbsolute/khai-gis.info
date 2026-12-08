"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

/**
 * OpenStreetMap-based vector map (OpenFreeMap tiles, no API key) with a
 * department marker. MapLibre is loaded lazily so it never blocks the page.
 */
export function LocationMap({
  lat,
  lng,
  label,
  popup,
}: {
  lat: number;
  lng: number;
  label: string;
  popup: string;
}) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    import("maplibre-gl").then((maplibregl) => {
      if (disposed || !container.current) return;
      // Copied there by scripts/copy-maplibre-worker.mjs (postinstall)
      maplibregl.setWorkerUrl(
        `/vendor/maplibre-gl-worker.mjs?v=${maplibregl.getVersion()}`,
      );
      const map = new maplibregl.Map({
        container: container.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [lng, lat],
        zoom: 14,
        attributionControl: { compact: true },
        cooperativeGestures: true,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

      const pin = document.createElement("div");
      pin.className =
        "size-5 rounded-full border-[3px] border-white bg-[var(--brand)] shadow-[0_0_0_6px_color-mix(in_oklch,var(--brand)_30%,transparent)]";
      new maplibregl.Marker({ element: pin })
        .setLngLat([lng, lat])
        .setPopup(new maplibregl.Popup({ offset: 16, closeButton: false }).setText(popup))
        .addTo(map);

      cleanup = () => map.remove();
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [lat, lng, popup]);

  return (
    <div
      ref={container}
      role="region"
      aria-label={label}
      className="h-full min-h-80 w-full bg-[linear-gradient(135deg,var(--color-muted),var(--color-secondary))]"
    />
  );
}
