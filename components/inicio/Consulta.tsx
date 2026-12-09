"use client";

import { useState, type FormEvent } from "react";
import { heroServices, site, whatsappUrl } from "@/lib/content";

/* ============================================================
   LA CONSULTA
   Las fichas del configurador (WEB, SHP, VID, IDV, AUT) más tres
   campos. Se manda por WhatsApp: se abre el chat del estudio con la
   consulta ya escrita y la persona sólo toca Enviar. Acá no se
   guarda nada.
   ============================================================ */

type Campos = { nombre: string; email: string; mensaje: string };
type Errores = Partial<Record<keyof Campos | "servicios" | "acepta", string>>;

const vacio: Campos = { nombre: "", email: "", mensaje: "" };

function validar(v: Campos, elegidos: string[], acepta: boolean): Errores {
  const e: Errores = {};
  if (!elegidos.length) e.servicios = "Elegí al menos una opción.";
  if (v.nombre.trim().length < 2) e.nombre = "Escribí tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Revisá el correo, parece incompleto.";
  if (v.mensaje.trim().length < 12) e.mensaje = "Contanos un poco más, con una línea alcanza.";
  /* Ley 25.326, art. 5: el consentimiento tiene que ser expreso. Sin
     marcar la casilla no se arma el mensaje. */
  if (!acepta) e.acepta = "Para enviar, marcá que leíste y aceptás la política de privacidad.";
  return e;
}

export function Consulta() {
  const [valores, setValores] = useState<Campos>(vacio);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [acepta, setAcepta] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [listo, setListo] = useState<string | null>(null);

  const set = (k: keyof Campos) => (e: { target: { value: string } }) => {
    setValores((v) => ({ ...v, [k]: e.target.value }));
    if (errores[k]) setErrores((x) => ({ ...x, [k]: undefined }));
  };

  const alternar = (id: string) => {
    setElegidos((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));
    if (errores.servicios) setErrores((x) => ({ ...x, servicios: undefined }));
  };

  function enviar(e: FormEvent) {
    e.preventDefault();
    const hallados = validar(valores, elegidos, acepta);
    setErrores(hallados);
    if (Object.keys(hallados).length) return;

    const lista = heroServices.filter((s) => elegidos.includes(s.id)).map((s) => s.label).join(" + ");
    const texto = [
      `Hola, soy ${valores.nombre.trim()}.`,
      `Me interesa: ${lista}.`,
      "",
      valores.mensaje.trim(),
      "",
      `Mi correo: ${valores.email.trim()}`,
    ].join("\n");
    /* Se abre antes de cualquier espera: el navegador sólo deja abrir
       una pestaña como respuesta directa a un clic. */
    const url = whatsappUrl(texto);
    const w = window.open(url, "_blank");
    if (w) w.opener = null;
    else window.location.href = url;
    setListo(url);
  }

  if (listo) {
    return (
      <div className="consulta consulta-lista" role="status">
        <p className="mono">Mensaje listo</p>
        <h3>Te abrimos WhatsApp con tu consulta escrita.</h3>
        <p>Sólo falta tocar Enviar ahí. ¿No se abrió? <a href={listo} target="_blank" rel="noopener noreferrer">Abrir WhatsApp de nuevo</a>.</p>
        <button
          type="button"
          className="boton"
          onClick={() => {
            setValores(vacio);
            setElegidos([]);
            setAcepta(false);
            setListo(null);
          }}
        >
          <span>Escribir otro mensaje</span>
        </button>
      </div>
    );
  }

  return (
    <form className="consulta" onSubmit={enviar} noValidate>
      <fieldset className={errores.servicios ? "con-error" : undefined}>
        <legend className="mono">¿Qué necesitás? Elegí uno o varios</legend>
        <div className="chips">
          {heroServices.map((s) => {
            const on = elegidos.includes(s.id);
            return (
              <button key={s.id} type="button" className={`chip ${on ? "es-on" : ""}`} aria-pressed={on} onClick={() => alternar(s.id)}>
                <em>{s.code}</em>
                {s.label}
              </button>
            );
          })}
        </div>
        {errores.servicios && <p className="error">{errores.servicios}</p>}
      </fieldset>

      <div className="campos">
        <label className={errores.nombre ? "con-error" : undefined}>
          <span className="mono">Nombre</span>
          <input name="nombre" autoComplete="name" value={valores.nombre} onChange={set("nombre")} aria-invalid={!!errores.nombre} placeholder="Cómo te llamás" />
          {errores.nombre && <span className="error">{errores.nombre}</span>}
        </label>
        <label className={errores.email ? "con-error" : undefined}>
          <span className="mono">Correo</span>
          <input name="email" type="email" autoComplete="email" value={valores.email} onChange={set("email")} aria-invalid={!!errores.email} placeholder="nombre@empresa.com" />
          {errores.email && <span className="error">{errores.email}</span>}
        </label>
      </div>
      <label className={errores.mensaje ? "con-error" : undefined}>
        <span className="mono">Sobre el proyecto</span>
        <textarea name="mensaje" rows={4} value={valores.mensaje} onChange={set("mensaje")} aria-invalid={!!errores.mensaje} placeholder="Qué hace tu negocio, qué tenés hoy y para cuándo lo necesitás." />
        {errores.mensaje && <span className="error">{errores.mensaje}</span>}
      </label>

      <p className="consulta-datos">
        <strong>Tus datos.</strong> {site.name} los usa sólo para responder esta consulta y armar la propuesta. El sitio no
        los guarda: se abre WhatsApp (un servicio de Meta) con tu mensaje escrito y nos llega recién cuando lo enviás. Podés
        pedir acceso, corrección o eliminación escribiendo a <a href={`mailto:${site.email}`}>{site.email}</a>. Más detalles en
        la <a href="/privacidad">política de privacidad</a>.
      </p>
      <label className={`consulta-acepta ${errores.acepta ? "con-error" : ""}`}>
        <input
          type="checkbox"
          name="acepta"
          checked={acepta}
          aria-invalid={!!errores.acepta}
          onChange={(e) => {
            setAcepta(e.target.checked);
            if (errores.acepta) setErrores((x) => ({ ...x, acepta: undefined }));
          }}
        />
        <span>Leí la política de privacidad y acepto que {site.name} use estos datos para responder mi consulta.</span>
      </label>
      {errores.acepta && <p className="error">{errores.acepta}</p>}

      <div className="consulta-pie">
        <p className="mono">Se abre WhatsApp con tu consulta. Acá no guardamos nada.</p>
        <button type="submit" className="boton">
          <span>{elegidos.length ? `Enviar: ${elegidos.length === 1 ? heroServices.find((s) => s.id === elegidos[0])?.label : `${elegidos.length} servicios`}` : "Enviar por WhatsApp"}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          </svg>
        </button>
      </div>
      {!site.whatsapp && <p className="error">Falta el número de WhatsApp en lib/content.ts.</p>}
    </form>
  );
}
