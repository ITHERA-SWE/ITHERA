import { useMemo, useRef, useState } from "react";
import type { ItineraryDay } from "../../services/groups";
import type { Group } from "../../types/groups";
import { EditorialDialog } from "../collaboration/EditorialDialog";
import { EditorialLoading } from "../ui/EditorialLoading";
import { useNetworkMonitor } from "../../hooks/useNetworkMonitor";
import {
  calendarLabel,
  itineraryDate,
  validCoordinates,
} from "./itinerary-data";
import "./itinerary-map.css";

function RouteFrame({ src, online }: { src: string; online: boolean }) {
  const [loaded, setLoaded] = useState(false),
    [failed, setFailed] = useState(false),
    [attempt, setAttempt] = useState(0);
  const retry = () => {
    setLoaded(false);
    setFailed(false);
    setAttempt((v) => v + 1);
  };
  return (
    <div className="atlas-itinerary-map-frame">
      {!online ? (
        <p role="status">
          Sin conexión. Las actividades y direcciones siguen disponibles.
        </p>
      ) : failed ? (
        <div role="alert">
          <p>
            No se pudo abrir el mapa. Puedes consultar las direcciones o
            reintentar.
          </p>
          <button className="atlas-text-link" onClick={retry}>
            Reintentar mapa
          </button>
        </div>
      ) : (
        <>
          {!loaded && (
            <EditorialLoading
              label="Abriendo el mapa del itinerario…"
              hint={false}
            />
          )}
          <iframe
            key={attempt}
            title="Mapa del viaje"
            src={src}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            referrerPolicy="no-referrer-when-downgrade"
          />
        </>
      )}
      {online && !failed && (
        <button
          className="atlas-text-link atlas-map-manual-error"
          onClick={() => setFailed(true)}
        >
          No puedo ver el mapa
        </button>
      )}
      {online && loaded && (
        <button className="atlas-text-link atlas-map-retry" onClick={retry}>
          Recargar mapa
        </button>
      )}
    </div>
  );
}
export function ItineraryMap({
  days,
  group,
  onBack,
  onDay,
}: {
  days: ItineraryDay[];
  group: Group | null;
  onBack: () => void;
  onDay: (day: number) => void;
}) {
  const online = useNetworkMonitor();
  const [dayFilter, setDayFilter] = useState<number | "all">("all"),
    [selectedId, setSelectedId] = useState<string | null>(null);
  const tabs = useRef(new Map<string, HTMLButtonElement>());
  const activities = useMemo(
    () =>
      days.flatMap((day) =>
        day.activities.map((activity) => ({
          ...activity,
          dayNumber: day.dayNumber,
          dayDate: day.date,
        })),
      ),
    [days],
  );
  const filtered = activities.filter(
    (a) => dayFilter === "all" || a.dayNumber === dayFilter,
  );
  const points = filtered.filter(validCoordinates);
  const selected = filtered.find((a) => String(a.id) === selectedId);
  const hub =
    group?.punto_partida_tipo === "hotel_reservado" &&
    group.punto_partida_latitud != null &&
    group.punto_partida_longitud != null
      ? {
          latitude: Number(group.punto_partida_latitud),
          longitude: Number(group.punto_partida_longitud),
        }
      : group?.destino_latitud != null && group.destino_longitud != null
        ? {
            latitude: Number(group.destino_latitud),
            longitude: Number(group.destino_longitud),
          }
        : null;
  const origin = hub && validCoordinates(hub) ? hub : points[0];
  const ordered = [...points].sort(
    (a, b) =>
      a.dayNumber - b.dayNumber ||
      (Date.parse(a.startsAt || "") || Infinity) -
        (Date.parse(b.startsAt || "") || Infinity),
  );
  const routePoints = ordered
    .map((a) => `${a.latitude},${a.longitude}`)
    .filter((value, i, all) => i === 0 || all[i - 1] !== value);
  const params =
    origin && routePoints.length
      ? new URLSearchParams({
          saddr: `${origin.latitude},${origin.longitude}`,
          daddr: routePoints.join(" to:"),
          dirflg: "d",
          hl: "es",
        })
      : null;
  const src = params
    ? `https://maps.google.com/maps?${params}&output=embed`
    : null;
  const choices: {
    id: number | "all";
    label: string;
    date?: string;
    count: number;
  }[] = [
    { id: "all", label: "Todos los días", count: activities.length },
    ...days.map((d) => ({
      id: d.dayNumber,
      label: `Día ${d.dayNumber}`,
      date:
        calendarLabel(itineraryDate(group?.fecha_inicio, d.dayNumber), true) ||
        d.date,
      count: d.activities.length,
    })),
  ];
  return (
    <section className="atlas-itinerary-map" aria-label="Mapa del itinerario">
      <header>
        <div>
          <p className="atlas-eyebrow">ITINERARIO / EN EL MAPA</p>
          <h1>El viaje, lugar por lugar.</h1>
          <p>
            {group?.nombre} ·{" "}
            {group?.destino_formatted_address ||
              group?.destino ||
              "Consulta las ubicaciones guardadas en tu itinerario."}
          </p>
        </div>
        <button className="atlas-button" onClick={onBack}>
          Volver al itinerario
        </button>
      </header>
      <div
        className="atlas-map-days"
        role="tablist"
        aria-label="Días del mapa"
        onKeyDown={(e) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
            return;
          e.preventDefault();
          const current = choices.findIndex((c) => c.id === dayFilter);
          const next =
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? choices.length - 1
                : (current +
                    (e.key === "ArrowRight" ? 1 : -1) +
                    choices.length) %
                  choices.length;
          setDayFilter(choices[next].id);
          setSelectedId(null);
          tabs.current.get(String(choices[next].id))?.focus();
          tabs.current
            .get(String(choices[next].id))
            ?.scrollIntoView({ block: "nearest", inline: "nearest" });
        }}
      >
        {choices.map((c) => (
          <button
            key={c.id}
            ref={(node) => {
              if (node) tabs.current.set(String(c.id), node);
              else tabs.current.delete(String(c.id));
            }}
            id={`atlas-map-tab-${c.id}`}
            role="tab"
            aria-selected={dayFilter === c.id}
            aria-controls="atlas-map-day-panel"
            tabIndex={dayFilter === c.id ? 0 : -1}
            onClick={() => {
              setDayFilter(c.id);
              setSelectedId(null);
            }}
          >
            <span>{c.label}</span>
            {c.date && <strong>{c.date}</strong>}
            <small>
              {c.count} {c.count === 1 ? "actividad" : "actividades"}
            </small>
          </button>
        ))}
      </div>
      <div
        id="atlas-map-day-panel"
        role="tabpanel"
        aria-labelledby={`atlas-map-tab-${dayFilter}`}
        className="atlas-map-layout"
      >
        <div className="atlas-map-canvas">
          <div className="atlas-map-caption">
            <p className="atlas-eyebrow">PUNTO DE PARTIDA</p>
            <h2>
              {group?.punto_partida_tipo === "hotel_reservado"
                ? group.punto_partida_direccion || "Hospedaje del viaje"
                : group?.destino || "Primera ubicación disponible"}
            </h2>
            <p>
              {points.length} de {filtered.length} actividades con coordenadas ·
              recorrido de referencia de Google Maps
            </p>
          </div>
          {src ? (
            <RouteFrame key={src} src={src} online={online} />
          ) : (
            <div className="atlas-map-no-points">
              <h2>
                {filtered.length
                  ? "Faltan coordenadas para este día."
                  : "Un día por planear."}
              </h2>
              <p>
                {filtered.length
                  ? "Las direcciones guardadas permanecen en la lista. No se han generado marcadores ni rutas de sustitución."
                  : "Agrega actividades desde el itinerario para comenzar a explorar el plan."}
              </p>
              <button className="atlas-text-link" onClick={onBack}>
                Consultar itinerario
              </button>
            </div>
          )}
        </div>
        <aside aria-label="Actividades en el mapa">
          <div className="atlas-map-list-heading">
            <h2>Las paradas del plan.</h2>
            <p>Selecciona una actividad para consultar sus detalles.</p>
          </div>
          <ol>
            {filtered.map((a, i) => (
              <li key={a.id}>
                <button
                  className="atlas-map-stop"
                  onClick={() => setSelectedId(String(a.id))}
                  aria-pressed={selectedId === String(a.id)}
                >
                  <span className="atlas-map-stop-number">{i + 1}</span>
                  <span>
                    <small>
                      Día {a.dayNumber} · {a.time || "Hora por definir"}
                    </small>
                    <strong>{a.title}</strong>
                    <span>{a.location || "Dirección no disponible"}</span>
                    {!validCoordinates(a) && <em>Sin coordenadas</em>}
                    {a.routeDistanceText && (
                      <em>
                        {a.routeDistanceText}
                        {a.routeDurationText ? ` · ${a.routeDurationText}` : ""}
                      </em>
                    )}
                  </span>
                  <span aria-hidden="true">↗</span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
      {selected && (
        <EditorialDialog
          title={selected?.title || "Actividad del itinerario"}
          onClose={() => setSelectedId(null)}
        >
          {selected && (
            <div className="atlas-map-detail">
              <p>
                Día {selected.dayNumber} · {selected.dayDate} ·{" "}
                {selected.time || "Hora por definir"}
              </p>
              <p>{selected.location || "Dirección no disponible"}</p>
              {selected.description && <p>{selected.description}</p>}
              {(selected.routeDistanceText || selected.routeDurationText) && (
                <p>
                  Trayecto recibido:{" "}
                  {[selected.routeDistanceText, selected.routeDurationText]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              <div className="atlas-collab-dialog-actions">
                <button
                  className="atlas-button"
                  onClick={() => onDay(selected.dayNumber)}
                >
                  Ver este día en el itinerario
                </button>
                {validCoordinates(selected) && (
                  <a
                    className="atlas-button"
                    href={`https://www.google.com/maps/search/?api=1&query=${selected.latitude},${selected.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Abrir en Google Maps
                  </a>
                )}
                {origin && validCoordinates(selected) && (
                  <a
                    className="atlas-text-link"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${selected.latitude},${selected.longitude}&travelmode=driving`}
                  >
                    Ver ruta desde el punto de partida
                  </a>
                )}
              </div>
            </div>
          )}
        </EditorialDialog>
      )}
    </section>
  );
}
