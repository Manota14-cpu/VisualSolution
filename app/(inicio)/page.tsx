import Image from "next/image";
import "./inicio.css";
import {
  siMercadopago,
  siNextdotjs,
  siReact,
  siShopify,
  siThreedotjs,
  siVercel,
  siWoocommerce,
} from "simple-icons";
import { Circuito, Firma, Marca, Trazado } from "@/components/inicio/Trazos";
import { Motor } from "@/components/inicio/Motor";
import { Menu } from "@/components/inicio/Menu";
import { Consulta } from "@/components/inicio/Consulta";
import { Reels } from "@/components/inicio/Reels";
import { Logo3D } from "@/components/inicio/Logo3D";
import { capabilities, faqs, legal, paginasLegales, services, site, steps, whatsappUrl, works } from "@/lib/content";

/* ============================================================
   EL INICIO — dirección "Paddock"
   Papel crema, el contorno del VS como pista de fondo, dos voces
   tipográficas (Unbounded gruesa que afirma, ultrafina en azul que
   subraya) y una puesta editorial: collage, archivo oscuro, arco,
   abanico y un pie en tarjeta.

   Todo el marcado sale del servidor y se lee completo sin
   JavaScript. Motor (cliente) suma el movimiento: pantalla de
   carga, scroll con inercia, el hero que se vuelve tarjeta, el
   texto que se tipea, el parallax, el fondo que cambia de color y
   la pista que revela el video bajo el cursor.
   ============================================================ */

const CODIGOS: Record<string, string> = {
  web: "WEB",
  tiendas: "SHP",
  audiovisual: "VID",
  identidad: "IDV",
  automatizacion: "AUT",
};

const herramientas = [siNextdotjs, siReact, siThreedotjs, siShopify, siWoocommerce, siMercadopago, siVercel];

const foto = {
  neweb: "/trabajos/neweb.webp",
  pack: "/trabajos/pack-distribuidora.webp",
  planeta: "/trabajos/recuperar-el-planeta.webp",
  app: "/trabajos/app-visual.webp",
  estudio: "/video/manotacielo-poster.jpg",
};

/* Portadas del archivo: cada trabajo en su propio color, con la captura
   asomando en una ventana de navegador (o como pieza impresa, si es un
   afiche). Un trabajo nuevo sin entrada acá usa la portada base. */
type Portada = { fondo: string; marco: "web" | "afiche"; clara?: boolean };
const portadaBase: Portada = { fondo: "linear-gradient(160deg, #1d2030, #0f1117)", marco: "web" };
const portada: Record<string, Portada> = {
  neweb: { fondo: "radial-gradient(90% 80% at 78% 20%, rgba(255, 128, 40, .55), transparent 60%), radial-gradient(60% 60% at 10% 100%, rgba(80, 60, 255, .35), transparent 70%), #08080c", marco: "web" },
  "pack-distribuidora": { fondo: "radial-gradient(80% 90% at 85% 10%, #2f8a5a, transparent 65%), linear-gradient(160deg, #134a30, #0b2a1c)", marco: "web" },
  "recuperar-el-planeta": { fondo: "linear-gradient(180deg, #7fb2e0 0%, #bcd6ee 55%, #eef3f8 100%)", marco: "web", clara: true },
  "app-visual": { fondo: "radial-gradient(70% 70% at 30% 20%, #5b72ff, transparent 70%), #2238e0", marco: "afiche" },
};

/* Fotos propias de cada sección (generadas para el sitio). */
const escena = {
  web: "/inicio/web.webp",
  camara: "/inicio/camara.webp",
  estudio: "/inicio/estudio.webp",
  interfaz: "/inicio/interfaz.webp",
  producto: "/inicio/producto.webp",
  rodaje: "/inicio/rodaje.webp",
  equipo: "/inicio/equipo.webp",
  lanzamiento: "/inicio/lanzamiento.webp",
  microfono: "/inicio/microfono.webp",
  camara3d: "/inicio/camara-3d.webp",
  cursor: "/inicio/cursor.webp",
};

/* El manifiesto, palabra por palabra. Las marcadas van en la voz fina
   y azul; el resto se enciende con el scroll. */
const manifiesto: [string, boolean?][] = [
  ["Donde"], ["la"], ["idea", true], ["toca"], ["la"], ["máquina.", true],
  ["Diseñamos,"], ["programamos"], ["y"], ["filmamos"], ["para"], ["que"], ["tu"], ["marca"],
  ["se"], ["vea,"], ["se"], ["encuentre"], ["y"], ["venda.", true],
];

/* El collage, en unidades de un lienzo de 1440 de ancho: en pantalla
   grande cada pieza cae donde la puso el diseño, y sp es cuánto se
   adelanta o se atrasa con el scroll. */
type Pieza = { src?: string; tresd?: boolean; objeto?: boolean; cap: string; x: number; y: number; w: number; h: number; sp: number; bn?: boolean; href?: string; pos?: string };
const collage: Pieza[] = [
  { src: escena.microfono, objeto: true, cap: "Sonido directo", x: 16, y: 140, w: 250, h: 300, sp: 0.08, pos: "50% 50%" },
  { src: escena.camara3d, objeto: true, cap: "Cámara de cine", x: 1180, y: 60, w: 244, h: 190, sp: -0.06, pos: "50% 48%" },
  { tresd: true, cap: "Símbolo VS · 3D en vivo", x: 560, y: 330, w: 600, h: 380, sp: 0.03 },
  { src: escena.cursor, objeto: true, cap: "Interfaz", x: 1210, y: 500, w: 190, h: 190, sp: -0.1, pos: "50% 50%" },
  { src: escena.estudio, cap: "El estudio, 2026", x: 144, y: 560, w: 270, h: 200, sp: 0.12, bn: true },
  { src: escena.interfaz, cap: "Detalle de interfaz", x: 60, y: 880, w: 230, h: 290, sp: -0.04, bn: true, pos: "50% 45%" },
  { src: escena.producto, cap: "Foto de producto", x: 330, y: 840, w: 150, h: 190, sp: 0.1, pos: "42% 50%" },
  { src: escena.rodaje, cap: "Detrás de cámara", x: 800, y: 950, w: 330, h: 250, sp: -0.07, pos: "50% 55%" },
];
const u = (n: number) => `calc(${n} * var(--u))`;

function Flecha() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

function Boton({ href, children, externo, className }: { href: string; children: React.ReactNode; externo?: boolean; className?: string }) {
  return (
    <a
      className={`boton ${className ?? ""}`}
      href={href}
      {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span>{children}</span>
      <Flecha />
    </a>
  );
}

export default function Inicio() {
  const ticker = [...capabilities, ...capabilities];
  return (
    <div className="vsd" id="vsd">
      {/* Antes de pintar: si ya vio la pantalla de carga en esta sesión, no
          se repite. Es un script en línea porque tiene que correr antes
          del primer cuadro, no después de hidratar. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{var d=document.documentElement;d.classList.add('js');if(sessionStorage.getItem('vsd-carga')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('sin-carga')}catch(e){}",
        }}
      />

      {/* ---------------------------------------------------- carga */}
      <div id="carga" aria-hidden="true">
        <div className="tablillas">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="carga-centro">
          <Circuito />
          <div className="luces">
            {Array.from({ length: 5 }, (_, i) => (
              <b key={i} />
            ))}
          </div>
          <p className="mono">
            Cargando estudio · vuelta <span id="vueltaN">01</span>/03
          </p>
        </div>
      </div>

      {/* ---------------------------------------------------- fondo */}
      <div id="suelo" aria-hidden="true" />
      <div id="topo" aria-hidden="true">
        <Trazado id="t1" style={{ left: "-14vw", top: "14vh", width: "92vw", transform: "rotate(-8deg)" }} />
        <Trazado id="t2" style={{ left: "66vw", top: "62vh", width: "50vw", transform: "rotate(14deg)" }} />
        <Trazado id="t3" style={{ left: "-18vw", top: "-14vh", width: "38vw", transform: "rotate(22deg)" }} />
        <Trazado id="t4" style={{ left: "40vw", top: "140vh", width: "60vw", transform: "rotate(-4deg)" }} />
        <Trazado id="t5" style={{ left: "-20vw", top: "230vh", width: "70vw", transform: "rotate(12deg)" }} />
        <Trazado id="t6" style={{ left: "70vw", top: "300vh", width: "44vw", transform: "rotate(-18deg)" }} />
      </div>

      {/* ---------------------------------------------------- barra */}
      <header className="barra" id="barra">
        <a className="logotipo" href="#top" aria-label={`${site.name}, inicio`}>
          <span className="fina-s">Visual</span>
          <span className="fuerte-s">Solution</span>
        </a>
        <a className="barra-marca" href="#top" aria-hidden="true" tabIndex={-1}>
          <Marca />
        </a>
        <div className="barra-der">
          <Boton href="#contacto" className="es-chico">Hablemos</Boton>
          <Menu />
        </div>
      </header>

      <main id="main">
        {/* ---------------------------------------------------- hero */}
        <section id="top" className="hero" data-tema="claro" data-suelo="#F5F2EB">
          <div className="cartel" aria-hidden="true">
            <div className="cartel-fila f1">
              {ticker.map((c, i) => (
                <span key={i} className="fuerte">{c}<i>✦</i></span>
              ))}
            </div>
            <div className="cartel-fila f2">
              {ticker.map((c, i) => (
                <span key={i} className="fina">{c}<i>✦</i></span>
              ))}
            </div>
          </div>

          <div className="marco" id="marco">
            <div className="arco" id="arco">
              {/* Abajo, el plano: el video en azul de plano técnico. Arriba,
                  un canvas que pinta el video a color sólo donde pasa el
                  cursor. La idea, y debajo del dedo, la máquina. */}
              <video
                id="heroVideo"
                className="arco-video"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                tabIndex={-1}
                poster="/video/manotacielo-poster.jpg"
              >
                <source src="/video/manotacielo.mp4" type="video/mp4" media="(min-width: 768px), (orientation: landscape)" />
                <source src="/video/manotacielo-vertical.mp4" type="video/mp4" />
              </video>
              <div className="arco-plano" aria-hidden="true" />
              <canvas id="heroTrazo" className="arco-trazo" aria-hidden="true" />
              <span className="arco-pista mono" aria-hidden="true">
                Pasá el cursor · la idea se vuelve máquina
              </span>
            </div>

            <a className="ultimo" href={`/trabajos/${works[0].id}`}>
              <span className="mono ultimo-tit">Último trabajo</span>
              <span className="ultimo-caja">
                <Image src={foto.neweb} alt="" width={160} height={100} className="ultimo-img" priority />
                <strong>{works[0].title}</strong>
                <span className="mono">{works[0].kind}</span>
                <i />
                <Marca className="ultimo-marca" />
                <span className="mono">{works[0].year} · En línea</span>
              </span>
            </a>

            <ol className="indice" aria-label="Qué hacemos">
              {["Web", "Tiendas", "Video", "Identidad", "Automatización"].map((x, i) => (
                <li key={x} className={i === 0 ? "es-activo" : undefined}>
                  <span>{x}</span>
                  <em>0{i + 1}</em>
                </li>
              ))}
            </ol>

            <h1 className="hero-bajada">
              <span className="sr-only">{site.name}: </span>
              Estudio de desarrollo web
              <br />y producción audiovisual — AR
            </h1>
            <span className="hero-scroll mono" aria-hidden="true">Scroll ↓</span>
          </div>

          <div className="mensaje" id="mensaje">
            <p className="mono">Visual Solution · Estudio</p>
            <h2 className="tw">
              <span className="fuerte">Donde la </span>
              <span className="fina">idea</span>
              <span className="fuerte"> toca la </span>
              <span className="fina">máquina.</span>
            </h2>
            <Firma className="firma-hero" />
          </div>
        </section>

        {/* ---------------------------------------------------- manifiesto */}
        <section id="manifiesto" className="manifiesto" data-tema="claro" data-suelo="#F5F2EB" aria-label="Manifiesto">
          <span className="emblema"><Marca /></span>
          <p className="mono manifiesto-cap">Estudio · Argentina · Desde la idea</p>
          <p className="manifiesto-texto">
            {manifiesto.map(([w, acento], i) => (
              <span key={i} className={`pal ${acento ? "fina" : "fuerte"}`}>
                {w}{" "}
              </span>
            ))}
          </p>
        </section>

        {/* ---------------------------------------------------- collage */}
        <section id="collage" className="collage" data-tema="claro" data-suelo="#F5F2EB" aria-label="Trabajos recientes">
          <div className="collage-lienzo">
            <blockquote className="cita tw" style={{ left: u(560), top: u(110), width: u(380) }}>
              Mostramos el diseño completo antes de escribir una línea de código.
            </blockquote>
            <Firma className="firma-cita" />
            {collage.map((p, i) => {
              const fig = (
                <>
                  <span className="mono pie">{p.cap}</span>
                  {p.tresd ? (
                    <span className="im es-3d">
                      <Logo3D className="logo3d" />
                    </span>
                  ) : (
                    <span className={p.objeto ? "im es-objeto" : "im"}>
                      <Image
                        src={p.src!}
                        alt=""
                        fill
                        sizes={`${Math.round((p.w / 1440) * 100)}vw`}
                        style={{ objectPosition: p.pos ?? "50% 0%" }}
                        className={p.bn ? "bn" : undefined}
                      />
                    </span>
                  )}
                </>
              );
              const style = { left: u(p.x), top: u(p.y), width: u(p.w), ["--h" as string]: u(p.h) } as React.CSSProperties;
              return p.href ? (
                <a key={i} className="ph" data-sp={p.sp} style={style} href={p.href} aria-label={p.cap}>
                  {fig}
                </a>
              ) : (
                <figure key={i} className="ph" data-sp={p.sp} style={style}>
                  {fig}
                </figure>
              );
            })}
            <blockquote className="cita tw" style={{ left: u(560), top: u(760), width: u(400) }}>
              Un solo equipo para toda tu presencia digital. Sin intermediarios, sin sorpresas.
            </blockquote>
          </div>
        </section>

        {/* ---------------------------------------------------- web / cámara */}
        <section id="web-camara" className="dos" data-tema="claro" data-suelo="#EFEBE3">
          <div className="dos-izq" aria-hidden="true">
            <Image src={escena.web} alt="" fill sizes="40vw" />
          </div>
          <div className="dos-der" aria-hidden="true">
            <Image src={escena.camara} alt="" fill sizes="36vw" />
          </div>
          <div className="dos-cols">
            <div className="col col-izq">
              <h2>
                <span className="fina">En la</span>
                <span className="fuerte">Web</span>
              </h2>
              <p>Sitios, tiendas y apps con código propio, rápidos e indexables.</p>
              <a className="cuadro" href="#trabajos" aria-label="Ver trabajos web">
                <Flecha />
              </a>
            </div>
            <div className="col col-der">
              <h2>
                <span className="fina">En</span>
                <span className="fuerte">Cámara</span>
              </h2>
              <p>Guion, rodaje y edición: piezas para redes, producto e institucional.</p>
              <a className="cuadro" href={site.youtube} target="_blank" rel="noopener noreferrer" aria-label="Ver videos en YouTube">
                <Flecha />
              </a>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- foto a sangre */}
        <section id="nubes" className="nubes" data-tema="oscuro" data-suelo="#0E0F13">
          <div className="nubes-img">
            <video
              id="nubesVideo"
              poster="/video/nubes.webp"
              muted
              loop
              playsInline
              preload="none"
              aria-label="Un camarógrafo filma desde una terraza por encima de las nubes"
            >
              <source src="/video/nubes-1080.mp4" type="video/mp4" media="(min-width: 1100px)" />
              <source src="/video/nubes.mp4" type="video/mp4" />
            </video>
          </div>
          <p className="nubes-txt">
            <span className="fuerte">Trabajamos</span>
            <span className="fina">por encima de las nubes.</span>
          </p>
        </section>

        {/* ---------------------------------------------------- archivo */}
        <section id="trabajos" className="archivo" data-tema="oscuro" data-suelo="#0E0F13">
          <div className="archivo-cab">
            <h2 className="tw">
              <span className="fuerte">Trabajos</span>
              <span className="fina">El archivo completo</span>
            </h2>
            <p>
              Cada proyecto empieza con una charla y termina en línea. Sitios, tiendas, software y piezas
              audiovisuales, con el proceso a la vista.
            </p>
          </div>
          <ul className="archivo-grilla">
            {works.map((w, i) => {
              const pt = portada[w.id] ?? portadaBase;
              return (
                <li key={w.id} className="tarjeta">
                  <a href={`/trabajos/${w.id}`}>
                    <span
                      className={`portada es-${pt.marco}${pt.clara ? " es-clara" : ""}`}
                      style={{ ["--fondo" as string]: pt.fondo } as React.CSSProperties}
                    >
                      <span className="portada-n mono">{String(i + 1).padStart(2, "0")}</span>
                      <span className="portada-tipo mono">{w.kind.split("/")[0].trim()}</span>
                      {w.preview && (
                        <span className="ventana">
                          {pt.marco === "web" && (
                            <span className="ventana-barra" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                              <b>{w.title}</b>
                            </span>
                          )}
                          <span className="ventana-pantalla">
                            <Image
                              src={w.preview}
                              alt={w.alt}
                              fill
                              sizes="(max-width: 760px) 90vw, 26vw"
                              style={{ objectPosition: pt.marco === "web" ? "50% 0%" : w.previewPosition ?? "50% 50%" }}
                            />
                          </span>
                        </span>
                      )}
                    </span>
                    <span className="tarjeta-pie">
                      <span className="tarjeta-nom">{w.title}</span>
                      <em className="tarjeta-ano">{w.year}</em>
                      <span className="tarjeta-tipo mono">{w.kind}</span>
                      <span className="tarjeta-ir" aria-hidden="true"><Flecha /></span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="archivo-cierre">
            <span className="emblema"><Marca /></span>
            <p className="cita-c">Cada diseño, cada lanzamiento, y lo que vino después.</p>
            <Boton href="#contacto">Empezar tu proyecto</Boton>
          </div>
        </section>

        {/* ---------------------------------------------------- servicios */}
        <section id="servicios" className="servicios" data-tema="oscuro" data-suelo="#EFEBE3">
          <div className="servicios-arco" data-tema="claro" aria-hidden="true" />
          <div className="servicios-foto sp" data-tema="claro" data-sp="0.06" aria-hidden="true">
            <Image src={escena.equipo} alt="" fill sizes="30vw" style={{ objectPosition: "38% 50%" }} />
          </div>
          <div className="servicios-cab" data-tema="claro">
            <p className="mono etiqueta"><Marca /> Servicios</p>
            <h2 className="tw">
              <span className="fuerte">Un solo equipo</span>
              <span className="fuerte">completo</span>
              <span className="fina">de punta a punta</span>
            </h2>
            <p>Diseño, código y cámara bajo el mismo techo. Presupuesto cerrado, fecha de entrega fija y todo a tu nombre.</p>
            <Boton href="#contacto">Empezar proyecto</Boton>
          </div>
          <ul className="fichas" data-tema="claro">
            {services.map((s, i) => (
              <li key={s.id} className="ficha">
                <span className="ficha-cod">{CODIGOS[s.id] ?? s.id.slice(0, 3).toUpperCase()}</span>
                <em>0{i + 1}</em>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                {s.tags && <span className="mono">{s.tags.join(" · ")}</span>}
              </li>
            ))}
          </ul>
        </section>

        {/* ---------------------------------------------------- proceso */}
        <section id="proceso" className="proceso" data-tema="claro" data-suelo="#EFEBE3">
          <h2 className="tw">
            <span className="fuerte">Cuatro vueltas.</span>
            <span className="fina">Cero sorpresas.</span>
          </h2>
          <div className="pista">
            <div className="pista-linea" aria-hidden="true">
              <i id="pistaAvance" />
              <b id="pistaPunto" />
            </div>
            <ol>
              {steps.map((s) => (
                <li key={s.n} className="paso">
                  <span className="paso-n">{s.n}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------------------------------------------- herramientas */}
        <section id="stack" className="stack" data-tema="claro" data-suelo="#EFEBE3">
          <div className="stack-cab">
            <h2>
              <span className="fuerte">Herramientas</span>
              <span className="fina barrido" id="barrido">&amp; stack</span>
            </h2>
            <p>Un stack corto y probado: lo que hace que tu sitio cargue rápido y lo puedas editar sin depender de nadie.</p>
          </div>
          <ul className="logos">
            {herramientas.map((h) => (
              <li key={h.slug}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={h.path} />
                </svg>
                <span>{h.title}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------------------------------------------------- redes */}
        <section id="redes" className="redes" data-tema="claro" data-suelo="#EFEBE3">
          <span className="icono-caja" aria-hidden="true">
            <svg viewBox="0 0 12 14"><path d="M1 1.2v11.6L11 7z" fill="currentColor" /></svg>
          </span>
          <h2 className="tw">
            <span className="fuerte">Mirá estos</span>
            <span className="fina">reels</span>
          </h2>
          <p className="redes-bajada">Ideas contadas en segundos. Tocá uno para verlo con sonido.</p>
          <Reels instagram={site.instagram.url} />
          <p className="cita-c">Seguí el día a día del estudio</p>
          <ul className="redes-links">
            <li><a href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={site.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a></li>
            <li><a href={site.youtube} target="_blank" rel="noopener noreferrer">YouTube</a></li>
            <li><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
          </ul>
        </section>

        {/* ---------------------------------------------------- preguntas */}
        <section id="preguntas" className="preguntas" data-tema="claro" data-suelo="#EFEBE3">
          <h2 className="tw">
            <span className="fuerte">Preguntas</span>
            <span className="fina">antes de largar</span>
          </h2>
          <div className="faq">
            {faqs.map((f, i) => (
              <details key={i} name="faq">
                <summary>
                  <em className="mono">0{i + 1}</em>
                  <span>{f.q}</span>
                  <i aria-hidden="true" />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------- contacto */}
        <section id="contacto" className="contacto" data-tema="claro" data-suelo="#EFEBE3">
          <div className="contacto-cab">
            <h2 className="tw">
              <span className="fuerte">Hablemos</span>
              <span className="fina">de tu proyecto</span>
            </h2>
            <p>Contanos qué necesitás y te respondemos con una propuesta concreta: alcance, plazo y precio.</p>
            <dl>
              <div><dt className="mono">WhatsApp</dt><dd><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">{site.whatsappVisible}</a></dd></div>
              <div><dt className="mono">Correo</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
              <div><dt className="mono">Instagram</dt><dd><a href={site.instagram.url} target="_blank" rel="noopener noreferrer">{site.instagram.handle}</a></dd></div>
            </dl>
          </div>
          <Consulta />
        </section>
      </main>

      {/* ---------------------------------------------------- pie */}
      <footer id="pie" className="pie-sitio" data-tema="oscuro" data-suelo="#EFEBE3">
        <svg className="pestana" viewBox="0 0 420 38" aria-hidden="true">
          <path d="M0 38 C 34 38 44 36 64 20 C 84 4 96 0 128 0 H292 C324 0 336 4 356 20 C376 36 386 38 420 38 Z" />
        </svg>
        <div className="panel" id="panel">
          <Trazado id="t7" className="panel-trazo a" />
          <Trazado id="t8" className="panel-trazo b" />
          <Firma className="firma-pie" />
          <h2 className="tw pie-tit">
            <span className="fuerte">De la </span>
            <span className="fina">idea,</span>
            <br />
            <span className="fuerte">al </span>
            <span className="fina">lanzamiento.</span>
          </h2>
          <div className="pie-arco" id="pieArco" aria-hidden="true">
            <Image src={escena.lanzamiento} alt="" fill sizes="30vw" style={{ objectPosition: "60% 50%" }} />
          </div>
          <nav className="pie-nav pie-a" aria-label="Páginas">
            <span className="mono">Páginas</span>
            <a href="#top">Inicio</a>
            <a href="#servicios">Servicios</a>
            <a href="#trabajos">Trabajos</a>
            <a href="#proceso">Proceso</a>
            <a className="es-azul" href="#contacto">Contacto</a>
          </nav>
          <nav className="pie-nav pie-b" aria-label="Redes">
            <span className="mono">Seguinos</span>
            <a href={site.instagram.url} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={site.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href={site.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
            <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </nav>
          <div className="pie-marquesina" aria-hidden="true">
            <div className="pie-mq" id="pieMq">
              {[...herramientas, ...herramientas].map((h, i) => (
                <span key={i}>{h.title}</span>
              ))}
            </div>
          </div>
          <Boton href={whatsappUrl()} externo className="pie-boton">Escribinos</Boton>
        </div>
        <div className="pie-legal">
          <p>© {legal.year} {legal.holder}. {legal.rights}</p>
          <nav aria-label="Legales">
            {paginasLegales.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
            <a href={legal.consumidor.url} target="_blank" rel="noopener noreferrer">{legal.consumidor.leyenda}</a>
          </nav>
          <p>{legal.credit}</p>
        </div>
      </footer>

      <a className="wa-flota" id="waFlota" href={whatsappUrl()} target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5.1 5.1 0 0 0 1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" fill="currentColor" />
        </svg>
      </a>

      <Motor />
    </div>
  );
}
