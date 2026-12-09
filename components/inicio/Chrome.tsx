import Image from "next/image";
import {
  siMercadopago,
  siNextdotjs,
  siReact,
  siShopify,
  siThreedotjs,
  siVercel,
  siWoocommerce,
} from "simple-icons";
import { Firma, Marca, Trazado } from "@/components/inicio/Trazos";
import { Menu } from "@/components/inicio/Menu";
import { legal, paginasLegales, site, whatsappUrl } from "@/lib/content";

/* ============================================================
   EL MARCO DEL SITIO
   Barra, pie en tarjeta y el botón flotante de WhatsApp: los mismos
   en el inicio y en las páginas interiores (trabajos, legales, 404).
   `base` es "" en el inicio (los enlaces son anclas de la misma
   página) y "/" afuera (vuelven al inicio y bajan a la sección).
   ============================================================ */

export const herramientas = [siNextdotjs, siReact, siThreedotjs, siShopify, siWoocommerce, siMercadopago, siVercel];

export function Flecha() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

export function Boton({ href, children, externo, className }: { href: string; children: React.ReactNode; externo?: boolean; className?: string }) {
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

export function Barra({ base = "" }: { base?: "" | "/" }) {
  const inicio = base ? "/" : "#top";
  return (
    <header className="barra" id="barra">
      <a className="logotipo" href={inicio} aria-label={`${site.name}, inicio`}>
        <span className="fina-s">Visual</span>
        <span className="fuerte-s">Solution</span>
      </a>
      <a className="barra-marca" href={inicio} aria-hidden="true" tabIndex={-1}>
        <Marca />
      </a>
      <div className="barra-der">
        <Boton href={`${base}#contacto`} className="es-chico">Hablemos</Boton>
        <Menu base={base} />
      </div>
    </header>
  );
}

export function PieSitio({ base = "" }: { base?: "" | "/" }) {
  return (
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
          <Image src="/inicio/lanzamiento.webp" alt="" fill sizes="30vw" style={{ objectPosition: "60% 50%" }} />
        </div>
        <nav className="pie-nav pie-a" aria-label="Páginas">
          <span className="mono">Páginas</span>
          <a href={base ? "/" : "#top"}>Inicio</a>
          <a href={`${base}#servicios`}>Servicios</a>
          <a href={`${base}#trabajos`}>Trabajos</a>
          <a href={`${base}#proceso`}>Proceso</a>
          <a className="es-azul" href={`${base}#contacto`}>Contacto</a>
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
  );
}

export function WaFlota({ texto }: { texto?: string }) {
  return (
    <a className="wa-flota" id="waFlota" href={whatsappUrl(texto)} target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5.1 5.1 0 0 0 1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" fill="currentColor" />
      </svg>
    </a>
  );
}
