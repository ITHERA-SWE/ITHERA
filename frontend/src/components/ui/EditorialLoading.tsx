import { Logo } from "./Logo";
export interface LoadingTrip {
  nombre?: string | null;
  destino?: string | null;
  destino_formatted_address?: string | null;
  destino_photo_url?: string | null;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  memberCount?: number | null;
  maximo_miembros?: number | null;
  presupuesto_total?: number | string | null;
}
export function EditorialLoading({
  label = "Preparando tu atlas de viaje…",
  full = false,
  trip,
  hint = "La primera conexión puede tardar un poco. Puedes esperar mientras se activa el servicio.",
}: {
  label?: string;
  full?: boolean;
  trip?: LoadingTrip | null;
  hint?: string | false;
}) {
  const start = trip?.fecha_inicio ? Date.parse(trip.fecha_inicio) : NaN;
  const end = trip?.fecha_fin ? Date.parse(trip.fecha_fin) : NaN;
  const duration =
    Number.isFinite(start) && Number.isFinite(end) && end >= start
      ? Math.floor((end - start) / 86400000) + 1
      : null;
  const budget =
    trip?.presupuesto_total != null && trip.presupuesto_total !== ""
      ? Number(trip.presupuesto_total)
      : NaN;
  const count = trip?.memberCount;
  return (
    <section
      className={`atlas-loading ${full ? "is-full" : ""} ${trip ? "has-trip" : ""}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {full && <Logo variant="color" height={42} />}
      {trip && (
        <div className="atlas-loading-trip">
          <div className="atlas-loading-destination">
            {trip.destino_photo_url && (
              <img
                src={trip.destino_photo_url}
                alt=""
                onError={(e) => {
                  e.currentTarget.style.visibility = "hidden";
                }}
              />
            )}
            <div>
              <span>ABRIENDO TU ATLAS</span>
              <h2>{trip.nombre || "Preparando el viaje"}</h2>
              <p>
                {trip.destino_formatted_address ||
                  trip.destino ||
                  "Cargando el destino…"}
              </p>
            </div>
          </div>
          <dl>
            {duration != null && (
              <div>
                <dt>Itinerario</dt>
                <dd>
                  {duration} {duration === 1 ? "día" : "días"}
                </dd>
              </div>
            )}
            {typeof count === "number" && Number.isFinite(count) && (
              <div>
                <dt>Participantes</dt>
                <dd>
                  {count}
                  {trip.maximo_miembros != null
                    ? ` / ${trip.maximo_miembros}`
                    : ""}
                </dd>
              </div>
            )}
            {Number.isFinite(budget) && (
              <div>
                <dt>Presupuesto</dt>
                <dd>
                  {new Intl.NumberFormat("es-MX", {
                    style: "currency",
                    currency: "MXN",
                    maximumFractionDigits: 2,
                  }).format(budget)}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}
      <span className="atlas-loading-line" aria-hidden="true" />
      <p>{label}</p>
      {hint && <small>{hint}</small>}
    </section>
  );
}
