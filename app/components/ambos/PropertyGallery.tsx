"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { api, apiFetch, toList } from "@/app/lib/apiFetch";
import { API_ROUTES } from "@/app/lib/endpoints";
import { findStreetView, streetViewEmbedUrl } from "@/app/components/ui/PropertyMap";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
// HEIC queda fuera: los navegadores (salvo Safari) no lo pueden mostrar.
const VIEWABLE = ["image/jpeg", "image/png", "image/webp"];

interface Props {
  loanRequestId: string;
  property: { addressLine1?: string; city?: string; state?: string; postalCode?: string };
  isEs: boolean;
}

interface Photo {
  id: string;
  name: string;
  url: string;
}

// Street View de Google + fotos que subió el Deudor, compartida por ambos roles.
export default function PropertyGallery({ loanRequestId, property, isEs }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [index, setIndex] = useState(0);
  // undefined = buscando; null = sin Street View (se muestra el mapa).
  const [streetView, setStreetView] = useState<{ query: string; url: string | null }>();

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    // El contenido exige el token, así que no sirve un <img src> directo: se baja como blob.
    (async () => {
      try {
        const docs = toList<{ id: string; originalFileName: string; mimeType: string }>(
          await api(API_ROUTES.documents.byLoanRequest(loanRequestId)),
        ).filter((d) => VIEWABLE.includes(d.mimeType)).reverse(); // el back lista las más nuevas primero
        const loaded = await Promise.all(
          docs.map(async (d) => {
            const res = await apiFetch(API_ROUTES.documents.content(d.id));
            if (!res.ok) return null;
            const blob = await res.blob();
            if (cancelled) return null;
            const url = URL.createObjectURL(blob);
            urls.push(url);
            return { id: d.id, name: d.originalFileName, url };
          }),
        );
        if (cancelled) return;
        setPhotos(loaded.filter((p) => p !== null));
        setStatus(loaded.some((p) => p === null) ? "error" : "ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [loanRequestId]);

  // Sin dirección (oculta para este Lender) el mapa solo muestra la zona.
  const exact = !!property.addressLine1;
  const query = [property.addressLine1, property.city, [property.state, property.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ");

  // Street View solo con la dirección exacta: con la zona mostraría una casa ajena.
  useEffect(() => {
    if (!KEY || !exact) return;
    let cancelled = false;
    findStreetView(query)
      .then((sv) => !cancelled && setStreetView({ query, url: sv && streetViewEmbedUrl(sv) }))
      .catch(() => !cancelled && setStreetView({ query, url: null }));
    return () => { cancelled = true; };
  }, [query, exact]);

  const found = streetView?.query === query ? streetView : undefined;
  const searching = !!KEY && exact && !found;
  const mapUrl = `https://www.google.com/maps/embed/v1/place?key=${KEY}&q=${encodeURIComponent(query)}&zoom=${exact ? 17 : 12}`;

  const total = photos.length + 1; // la vista 0 es la ubicación
  const photo = index > 0 ? photos[index - 1] : undefined;
  const move = (step: number) => setIndex((i) => (i + step + total) % total);
  const mapLabel = found?.url ? "Street View" : isEs ? "Ubicación" : "Location";
  const arrow = "absolute top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-rule bg-surface/90 text-ink shadow-sm hover:bg-surface";

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="relative h-[320px] overflow-hidden rounded-lg border border-rule bg-surface-2">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- blob local, next/image no aplica
          <img src={photo.url} alt={photo.name} className="h-full w-full object-contain" />
        ) : searching ? (
          <div className="flex h-full items-center justify-center text-[13px] text-ink-3">
            {isEs ? "Buscando Street View..." : "Looking for Street View..."}
          </div>
        ) : KEY && query ? (
          <iframe
            title={mapLabel}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={found?.url ?? mapUrl}
            className="h-full w-full border-0"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center text-[13px] text-ink-3">
            {isEs ? "Mapa no disponible." : "Map unavailable."}
          </div>
        )}
        {total > 1 && (
          <>
            <button type="button" onClick={() => move(-1)} aria-label={isEs ? "Anterior" : "Previous"} className={`${arrow} left-2`}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => move(1)} aria-label={isEs ? "Siguiente" : "Next"} className={`${arrow} right-2`}>
              <ChevronRight size={18} />
            </button>
            <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
          {[null, ...photos].map((p, i) => (
            <button
              key={p?.id ?? "map"}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={p?.name ?? mapLabel}
              aria-current={i === index}
              className={`flex h-[58px] w-[76px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border-2 bg-surface-2 p-0 ${i === index ? "border-accent" : "border-transparent"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p ? <img src={p.url} alt="" className="h-full w-full object-cover" /> : <MapPin size={20} className="text-accent" />}
            </button>
          ))}
        </div>
      )}

      <p className="m-0 mt-2 text-[11px] text-ink-3" role="status">
        {found && !found.url && (isEs ? "Google no tiene Street View de esta dirección; se muestra el mapa. " : "Google has no Street View for this address; showing the map. ")}
        {!exact && (isEs ? "Ubicación aproximada: la dirección está oculta. " : "Approximate location: the address is hidden. ")}
        {status === "loading" && (isEs ? "Cargando fotos..." : "Loading photos...")}
        {status === "error" && (isEs ? "No se pudieron cargar las fotos." : "Photos could not be loaded.")}
        {status === "ready" && photos.length === 0 && (isEs ? "El prestatario no ha subido fotos." : "The borrower hasn't uploaded photos.")}
      </p>
    </div>
  );
}
