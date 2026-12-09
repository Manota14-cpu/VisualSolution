"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pausarScroll } from "@/components/inicio/Motor";

/* Los reels del estudio. En el abanico cada carta pasa un tramo corto en
   loop, mudo y liviano, sólo mientras la sección está a la vista. Al
   tocar una se abre el reel completo con sonido; las flechas (o ← →)
   pasan al siguiente y Escape cierra. Con movimiento reducido las cartas
   quedan quietas en su portada. */

const REELS = [
  { n: 1, tema: "Contenido", titulo: "Lo que la IA no puede copiar", dur: "0:40" },
  { n: 2, tema: "Diseño", titulo: "El primer cuadro es diseño", dur: "0:20" },
  { n: 3, tema: "Storytelling", titulo: "Una idea simple", dur: "0:31" },
  { n: 4, tema: "Edición", titulo: "Un edit pro es criterio", dur: "1:00" },
];

const ruta = (n: number, sufijo = "") => `/video/reels/reel-${n}${sufijo}`;

export function Reels({ instagram }: { instagram: string }) {
  const [abierto, setAbierto] = useState<number | null>(null);
  const abanico = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const reproductor = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const antes = useRef<number | null>(null);

  const cartas = () => [...(abanico.current?.querySelectorAll("video") ?? [])];
  const pasar = (play: boolean) =>
    cartas().forEach((v) => (play ? v.play().catch(() => {}) : v.pause()));

  /* los loops corren sólo con la sección en pantalla */
  useEffect(() => {
    const el = abanico.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (antes.current === null) pasar(e.isIntersecting);
      },
      { rootMargin: "100px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* abrir y cerrar el reproductor */
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    const eraAbierto = antes.current !== null;
    antes.current = abierto;
    if (abierto !== null) {
      if (!d.open) d.showModal();
      if (!eraAbierto) {
        pausarScroll(true);
        pasar(false);
      }
      reproductor.current?.play().catch(() => {});
    } else if (eraAbierto) {
      if (d.open) d.close();
      pausarScroll(false);
      if (visible.current) pasar(true);
    }
  }, [abierto]);

  const cerrar = useCallback(() => setAbierto(null), []);
  const mover = useCallback(
    (paso: number) => setAbierto((a) => (a === null ? a : (a + paso + REELS.length) % REELS.length)),
    [],
  );

  const reel = abierto !== null ? REELS[abierto] : null;

  return (
    <>
      <div className="abanico" id="abanico" ref={abanico}>
        {REELS.map((r, i) => (
          <button
            key={r.n}
            type="button"
            className="fc"
            onClick={() => setAbierto(i)}
            aria-label={`Ver el reel «${r.titulo}» con sonido`}
          >
            <video
              src={ruta(r.n, "-loop.mp4")}
              poster={ruta(r.n, ".webp")}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
            />
            <span className="fc-dur mono">{r.dur}</span>
            <span className="fc-play" aria-hidden="true">
              <svg viewBox="0 0 12 14"><path d="M1 1.2v11.6L11 7z" /></svg>
            </span>
            <span className="fc-pie">
              <em className="mono">{r.tema}</em>
              <b>{r.titulo}</b>
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogo}
        className="reel-dialogo"
        aria-label={reel ? `Reel: ${reel.titulo}` : "Reel"}
        data-lenis-prevent
        onClose={cerrar}
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") mover(1);
          if (e.key === "ArrowLeft") mover(-1);
        }}
      >
        {reel && (
          <div className="reel-caja">
            <video
              key={reel.n}
              ref={reproductor}
              className="reel-video"
              src={ruta(reel.n, ".mp4")}
              poster={ruta(reel.n, ".webp")}
              controls
              autoPlay
              playsInline
            />
            <div className="reel-info">
              <span className="mono">
                0{reel.n} / 0{REELS.length} · {reel.tema}
              </span>
              <h3>{reel.titulo}</h3>
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                Más reels en Instagram ↗
              </a>
            </div>
            <button type="button" className="reel-boton reel-cerrar" onClick={cerrar} aria-label="Cerrar">
              <svg viewBox="0 0 14 14"><path d="M1 1l12 12M13 1L1 13" /></svg>
            </button>
            <button type="button" className="reel-boton reel-ant" onClick={() => mover(-1)} aria-label="Reel anterior">
              <svg viewBox="0 0 14 14"><path d="M9 1L3 7l6 6" /></svg>
            </button>
            <button type="button" className="reel-boton reel-sig" onClick={() => mover(1)} aria-label="Reel siguiente">
              <svg viewBox="0 0 14 14"><path d="M5 1l6 6-6 6" /></svg>
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
