import Link from "next/link";
import { PaginaInterior } from "@/components/inicio/Interior";
import { Marca } from "@/components/inicio/Trazos";
import { legal, paginasLegales, site, whatsappUrl } from "@/lib/content";

/* ============================================================
   LAS PÁGINAS LEGALES
   Privacidad y Términos comparten esta forma. Se escriben en
   lenguaje claro, en la voz del sitio, y abren con un resumen de
   cinco líneas: la mayoría de la gente lee eso y nada más, así que
   lo importante tiene que estar ahí, no enterrado en la sección 9.

   El índice queda fijo al costado en escritorio: son páginas
   largas y la gente entra buscando una cosa puntual. Los números
   de sección son los mismos en el índice y en el texto.
   ============================================================ */

export type SeccionLegal = { id: string; titulo: string; cuerpo: React.ReactNode };

/* Los datos del titular: sólo los que estén cargados en lib/content. */
export function datosDelTitular() {
  return [
    legal.titular && `titular: ${legal.titular}`,
    legal.cuit && `CUIT ${legal.cuit}`,
    legal.domicilio && `domicilio en ${legal.domicilio}`,
  ].filter(Boolean) as string[];
}

/* Los canales de contacto, iguales en las dos páginas. */
export function Canales() {
  return (
    <ul>
      <li>
        Correo: <a href={`mailto:${site.email}`}>{site.email}</a>
      </li>
      <li>
        WhatsApp:{" "}
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
          {site.whatsappVisible}
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
      </li>
      <li>
        Instagram:{" "}
        <a href={site.instagram.url} target="_blank" rel="noopener">
          {site.instagram.handle}
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
      </li>
    </ul>
  );
}

/* El enlace a la Ventanilla Federal Única, con la leyenda exacta que
   pide la Disposición 890/2025. */
export function EnlaceConsumidor({ className = "" }: { className?: string }) {
  return (
    <a className={className} href={legal.consumidor.url} target="_blank" rel="noopener noreferrer">
      {legal.consumidor.leyenda}
      <span className="sr-only"> (sitio del Gobierno nacional, se abre en una pestaña nueva)</span>
    </a>
  );
}

export function LegalPage({
  actual,
  titulo,
  bajada,
  resumen,
  secciones,
}: {
  actual: (typeof paginasLegales)[number]["href"];
  titulo: string;
  bajada: string;
  resumen: string[];
  secciones: SeccionLegal[];
}) {
  const otra = paginasLegales.find((p) => p.href !== actual)!;
  // Las dos voces: la primera palabra afirma, el resto subraya.
  const [primera, ...resto] = titulo.split(" ");
  return (
    <PaginaInterior>
      <main id="main" className="legal">
        <header className="legal-cab" data-tema="claro">
          <nav className="migas mono" aria-label="Ubicación">
            <a href="/">
              <span aria-hidden="true">←</span> Inicio
            </a>
            <span aria-hidden="true">/</span>
            <span>Legal</span>
          </nav>
          <h1>
            <span className="fuerte">{primera}</span>
            <span className="fina">{resto.join(" ")}</span>
          </h1>
          <div className="legal-intro">
            <p className="legal-bajada">{bajada}</p>
            <p className="mono legal-fecha">Última actualización · {legal.actualizado}</p>
          </div>
        </header>

        <aside className="legal-resumen aparece" data-tema="oscuro" aria-labelledby="resumen-titulo">
          <div className="legal-resumen-cab">
            <span className="emblema"><Marca /></span>
            <h2 id="resumen-titulo">
              <span className="fuerte">En pocas</span>
              <span className="fina">palabras</span>
            </h2>
          </div>
          <ol>
            {resumen.map((r, i) => (
              <li key={r}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                {r}
              </li>
            ))}
          </ol>
        </aside>

        <div className="legal-cuerpo" data-tema="claro">
          <nav className="legal-indice" aria-label="Índice">
            <p className="mono">Índice</p>
            <ol>
              {secciones.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>
                    <span className="mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    {s.titulo}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="legal-texto">
            {secciones.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
                <h2 id={`${s.id}-t`}>
                  <span className="legal-n mono" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.titulo}
                </h2>
                {s.cuerpo}
              </section>
            ))}

            <footer className="legal-pie">
              <p>
                También podés leer nuestra <Link href={otra.href}>{otra.label.toLowerCase()}</Link>.
              </p>
              <p>
                <EnlaceConsumidor />
              </p>
              <p className="mono">
                © {legal.year} {legal.holder}. {legal.rights}
              </p>
            </footer>
          </div>
        </div>
      </main>
    </PaginaInterior>
  );
}
