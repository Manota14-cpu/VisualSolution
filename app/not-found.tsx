import type { Metadata } from "next";
import "./(inicio)/inicio.css";
import { PaginaInterior } from "@/components/inicio/Interior";
import { Boton, Flecha } from "@/components/inicio/Chrome";
import { Firma, Trazado } from "@/components/inicio/Trazos";

/* ============================================================
   LA 404
   Un enlace roto no puede terminar en la página genérica del
   framework: el mismo marco del sitio, el número a escala de cartel
   sobre la pista del VS y dos salidas —al inicio y a los trabajos,
   que es lo que más se comparte—.
   ============================================================ */

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <PaginaInterior>
      <main id="main" className="nf" data-tema="claro">
        <Trazado id="nf1" className="nf-trazo" />
        <p className="nf-numero fuerte" aria-hidden="true">
          4<span className="fina">0</span>4
        </p>
        <Firma className="nf-firma" />
        <h1>
          <span className="fuerte">Esta página</span>
          <span className="fina">no existe</span>
        </h1>
        <p className="nf-bajada">Puede que el enlace esté roto o que la página se haya movido. Desde acá podés seguir.</p>
        <div className="caso-acciones">
          <Boton href="/">Volver al inicio</Boton>
          <a className="enlace-linea" href="/#trabajos">
            Ver trabajos <Flecha />
          </a>
        </div>
      </main>
    </PaginaInterior>
  );
}
