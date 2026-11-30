import { useEffect, useRef, useState } from "react";

/** El valor se presenta y copia sin normalizar, truncar ni regenerar. */
export function InvitationCode({ code }: { code?: string | null }) {
  const [message, setMessage] = useState("");
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return (
    <div className="atlas-invitation-code-block">
      <label htmlFor="atlas-trip-invitation-code">Código del viaje</label>
      <div className="atlas-invitation-code-row">
        <input
          id="atlas-trip-invitation-code"
          readOnly
          value={code ?? ""}
          spellCheck={false}
          autoCapitalize="off"
          aria-describedby={message ? "atlas-code-copy-status" : undefined}
        />
        <button
          type="button"
          className="atlas-account-link"
          disabled={!code}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code!);
              if (alive.current) setMessage("Código copiado");
            } catch {
              if (alive.current)
                setMessage(
                  "No se pudo copiar. Selecciona el código y cópialo manualmente.",
                );
            }
          }}
        >
          Copiar código
        </button>
      </div>
      {message && (
        <p id="atlas-code-copy-status" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
