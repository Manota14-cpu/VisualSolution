"use client";

import { useCallback, useEffect, useState } from "react";
import { nav, site, whatsappUrl } from "@/lib/content";
import { pausarScroll } from "@/components/inicio/Motor";

/* El menú a pantalla completa: una plancha oscura con las secciones a
   escala de cartel. Escape lo cierra, el scroll queda quieto mientras
   está abierto y cada enlace lo cierra antes de viajar. En las páginas
   interiores `base` es "/": los enlaces vuelven al inicio. */
export function Menu({ base = "" }: { base?: "" | "/" }) {
  const [abierto, setAbierto] = useState(false);

  const cerrar = useCallback(() => setAbierto(false), []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-abierto", abierto);
    pausarScroll(abierto);
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, cerrar]);

  return (
    <>
      <button
        type="button"
        className="menu-boton"
        aria-expanded={abierto}
        aria-controls="menu"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setAbierto((a) => !a)}
      >
        <i />
        <i />
      </button>
      <div id="menu" className="menu" aria-hidden={!abierto} inert={!abierto}>
        <nav aria-label="Secciones">
          <span className="mono">Secciones</span>
          {nav.map((n, i) => (
            <a key={n.href} href={`${base}${n.href}`} onClick={cerrar} style={{ ["--i" as string]: i } as React.CSSProperties}>
              <em className="mono">0{i + 1}</em>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="menu-pie">
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp · {site.whatsappVisible}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.instagram.url} target="_blank" rel="noopener noreferrer">{site.instagram.handle}</a>
        </div>
      </div>
    </>
  );
}
