import Image from "next/image";
import { Boton, Flecha } from "@/components/inicio/Chrome";
import { Marca } from "@/components/inicio/Trazos";
import { etiquetaEnlace, whatsappUrl, works, type Work } from "@/lib/content";
import { portadaDe } from "@/lib/portadas";

/* ============================================================
   EL CASO, con el diseño nuevo
   Cabecera en las dos voces, la portada del archivo a lo ancho,
   la fila de datos, los capítulos numerados, un panel oscuro para
   consultar y los otros trabajos para seguir recorriendo.
   ============================================================ */

const dos = (n: number) => String(n).padStart(2, "0");

export const consultaPorTrabajo = (w: Work) => `Hola, vi el trabajo "${w.title}" en su web y quiero algo así para mi negocio.`;

function PortadaGrande({ work, n }: { work: Work; n: number }) {
  const pt = portadaDe(work.id);
  return (
    <div
      className={`portada caso-portada es-${pt.marco}${pt.clara ? " es-clara" : ""}`}
      style={{ ["--fondo" as string]: pt.fondo } as React.CSSProperties}
    >
      <span className="portada-n mono">{dos(n)}</span>
      <span className="portada-tipo mono">{work.kind}</span>
      {work.preview ? (
        <span className="ventana">
          {pt.marco === "web" && (
            <span className="ventana-barra" aria-hidden="true">
              <i />
              <i />
              <i />
              <b>{work.url ? new URL(work.url).hostname : work.title}</b>
            </span>
          )}
          <span className="ventana-pantalla" style={work.previewEntera ? { background: work.previewEntera.fondo } : undefined}>
            <Image
              src={work.preview}
              alt={work.alt}
              fill
              priority
              sizes="(max-width: 760px) 100vw, 1300px"
              style={{
                objectFit: work.previewEntera && pt.marco === "web" ? "contain" : "cover",
                objectPosition: pt.marco === "web" ? "50% 0%" : work.previewPosition ?? "50% 50%",
              }}
            />
          </span>
        </span>
      ) : (
        <span className="caso-plancha fuerte" aria-hidden="true">{work.title}</span>
      )}
    </div>
  );
}

function Otro({ work, rotulo }: { work: Work; rotulo: string }) {
  const i = works.indexOf(work);
  const pt = portadaDe(work.id);
  return (
    <a className="otro" href={`/trabajos/${work.id}`}>
      <span className="mono otro-rot">{rotulo}</span>
      <span
        className={`portada es-${pt.marco}${pt.clara ? " es-clara" : ""}`}
        style={{ ["--fondo" as string]: pt.fondo } as React.CSSProperties}
      >
        <span className="portada-n mono">{dos(i + 1)}</span>
        {work.preview && (
          <span className="ventana">
            {pt.marco === "web" && (
              <span className="ventana-barra" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
            <span className="ventana-pantalla">
              <Image
                src={work.preview}
                alt=""
                fill
                sizes="(max-width: 760px) 90vw, 40vw"
                style={{ objectPosition: pt.marco === "web" ? "50% 0%" : work.previewPosition ?? "50% 50%" }}
              />
            </span>
          </span>
        )}
      </span>
      <span className="otro-pie">
        <span className="otro-nom">{work.title}</span>
        <span className="mono">{work.kind}</span>
        <span className="otro-ir" aria-hidden="true"><Flecha /></span>
      </span>
    </a>
  );
}

export function Caso({ work }: { work: Work }) {
  const i = works.indexOf(work);
  const anterior = works[(i - 1 + works.length) % works.length];
  const siguiente = works[(i + 1) % works.length];
  const facts =
    work.facts ?? [
      { label: "Trabajo", value: work.kind },
      { label: "Año", value: work.year },
      { label: "Rubro", value: work.category },
    ];

  return (
    <main id="main" className="caso">
      {/* ---------------------------------------------- cabecera */}
      <header className="caso-cab" data-tema="claro">
        <nav className="migas mono" aria-label="Ubicación">
          <a href="/#trabajos">
            <span aria-hidden="true">←</span> Trabajos
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{dos(i + 1)} · {work.year}</span>
        </nav>
        <h1 className="caso-tit">
          <span className="fuerte">{work.title}</span>
          <span className="fina">{work.kind}</span>
        </h1>
        <div className="caso-intro">
          {work.summary && <p className="caso-bajada">{work.summary}</p>}
          <div className="caso-acciones">
            {work.url && (
              <Boton href={work.url} externo>
                {etiquetaEnlace(work.url)}
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </Boton>
            )}
            <a className="enlace-linea" href={whatsappUrl(consultaPorTrabajo(work))} target="_blank" rel="noopener noreferrer">
              Quiero algo así <Flecha />
            </a>
          </div>
        </div>
      </header>

      <div className="caso-portada-caja aparece" data-tema="oscuro">
        <PortadaGrande work={work} n={i + 1} />
      </div>

      {/* ---------------------------------------------- datos */}
      <section className="caso-datos" data-tema="claro" aria-label="Ficha">
        <dl>
          {facts.map((f) => (
            <div key={f.label} className="aparece">
              <dt className="mono">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
        {work.tech?.length ? (
          <ul className="caso-tech" aria-label="Herramientas">
            {work.tech.map((t) => (
              <li key={t} className="mono">{t}</li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* ---------------------------------------------- capítulos */}
      <section className="caso-capitulos" data-tema="claro" aria-label="El proyecto">
        {work.chapters?.length ? (
          work.chapters.map((c, k) => (
            <article key={c.title} className="capitulo aparece">
              <span className="capitulo-n">{dos(k + 1)}</span>
              <h2 className="fuerte">{c.title}</h2>
              <div className="capitulo-cuerpo">
                <p>{c.body}</p>
                {c.image && (
                  <div className="capitulo-img">
                    <Image src={c.image} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" />
                  </div>
                )}
              </div>
            </article>
          ))
        ) : (
          <article className="capitulo aparece">
            <span className="capitulo-n">01</span>
            <h2 className="fuerte">El detalle</h2>
            <div className="capitulo-cuerpo">
              <p>
                {work.short ?? work.summary} Si querés ver el detalle de este trabajo o algo parecido para tu
                negocio, escribinos y te lo mostramos.
              </p>
            </div>
          </article>
        )}
      </section>

      {work.gallery?.length ? (
        <section className="caso-galeria" data-tema="claro" aria-label="Galería">
          {work.gallery.map((src, k) => (
            <figure key={src} className="aparece">
              <Image src={src} alt={`${work.title}, imagen ${k + 1}`} fill sizes="(max-width: 760px) 80vw, 33vw" />
            </figure>
          ))}
        </section>
      ) : null}

      {/* ---------------------------------------------- consulta */}
      <section className="caso-cta aparece" data-tema="oscuro">
        <span className="emblema"><Marca /></span>
        <h2>
          <span className="fuerte">¿Querés algo así</span>
          <span className="fina">para tu negocio?</span>
        </h2>
        <p>Contanos qué necesitás y te respondemos con una propuesta concreta: alcance, plazo y precio.</p>
        <div className="caso-acciones">
          <Boton href={whatsappUrl(consultaPorTrabajo(work))} externo>Escribinos por WhatsApp</Boton>
          <a className="enlace-linea" href="/#contacto">
            Completar el formulario <Flecha />
          </a>
        </div>
      </section>

      {/* ---------------------------------------------- más trabajos */}
      {works.length > 1 && (
        <nav className="caso-otros" data-tema="claro" aria-label="Más trabajos">
          <h2>
            <span className="fuerte">Más</span>
            <span className="fina">trabajos</span>
          </h2>
          <div className="otros">
            <Otro work={anterior} rotulo="← Anterior" />
            {siguiente !== anterior && <Otro work={siguiente} rotulo="Siguiente →" />}
          </div>
        </nav>
      )}
    </main>
  );
}
