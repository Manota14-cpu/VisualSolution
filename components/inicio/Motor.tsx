"use client";

import { useEffect } from "react";

/* ============================================================
   EL MOTOR DEL INICIO
   Todo el movimiento de la página vive acá, sobre el marcado que
   ya llegó armado del servidor:

   1. Pantalla de carga: un punto da vueltas por el contorno del VS
      mientras se encienden cinco luces; al apagarse, ocho
      tablillas se corren y aparece el hero.
   2. Scroll con inercia (Lenis) sincronizado con ScrollTrigger.
   3. Hero: el video se ve en azul de plano técnico y el cursor
      deja una estela que lo revela a color —la idea, y debajo del
      dedo, la máquina—. Al bajar, el hero queda fijo, se recorta y
      se achica hasta ser una tarjeta; detrás pasan dos cintas de
      texto que aceleran con el scroll y aparece el mensaje con la
      firma del VS dibujándose.
   4. El suelo: el color de fondo se interpola entre secciones y la
      barra cambia a clara u oscura según lo que tenga debajo.
   5. Texto que se tipea con un cursor azul, manifiesto que se
      enciende palabra por palabra, collage con parallax y fotos que
      se descubren, la sección Web/Cámara fija mientras la foto de
      las nubes le pasa por encima, tarjetas que suben, una pista que
      se recorre en el proceso, una palabra que se barre, el abanico
      de redes y el pie con la firma.

   Con movimiento reducido no corre nada de esto: todo queda
   visible y quieto.
   ============================================================ */

type Lenis = { stop: () => void; start: () => void; scrollTo: (t: unknown, o?: unknown) => void; destroy: () => void; on: (e: string, f: (x: { velocity: number; scroll: number }) => void) => void; raf: (t: number) => void; scroll: number };

let lenisRef: Lenis | null = null;

/** El menú lo usa para que la página no se mueva debajo. */
export function pausarScroll(pausa: boolean) {
  if (lenisRef) {
    if (pausa) lenisRef.stop();
    else lenisRef.start();
  }
  document.documentElement.style.overflow = pausa ? "hidden" : "";
}

export function Motor() {
  useEffect(() => {
    let cancelado = false;
    const limpiar: (() => void)[] = [];
    Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")])
      .then(([g, st, l]) => {
        if (cancelado) return;
        arrancar(g.gsap, st.ScrollTrigger, l.default as unknown as new (o: object) => Lenis, limpiar);
      })
      .catch(() => {
        // sin el motor el sitio igual se lee entero
        document.documentElement.classList.add("sin-carga", "quieto");
      });
    return () => {
      cancelado = true;
      limpiar.forEach((f) => f());
    };
  }, []);
  return null;
}

/* ------------------------------------------------------------ util */
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const hexRgb = (h: string) => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/* ------------------------------------------------------------ tipeo */
type Tipeable = HTMLElement & { _chars?: HTMLElement[]; _hecho?: boolean };

function prepararTipeo(el: Tipeable) {
  const recorrer = (nodo: Node) => {
    for (const n of [...nodo.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        (n.textContent ?? "").split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) {
            frag.append(document.createTextNode(w));
            return;
          }
          const palabra = document.createElement("span");
          palabra.className = "pal-t";
          for (const ch of w) {
            const s = document.createElement("span");
            s.className = "ch";
            s.textContent = ch;
            palabra.append(s);
          }
          frag.append(palabra);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !["BR", "svg", "IMG"].includes((n as Element).tagName)) recorrer(n);
    }
  };
  recorrer(el);
  el._chars = $$(".ch", el);
}

/* ------------------------------------------------------------ arranque */
function arrancar(
  gsap: typeof import("gsap").gsap,
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger,
  LenisCtor: new (o: object) => Lenis,
  limpiar: (() => void)[]
) {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phone = matchMedia("(max-width: 760px)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  gsap.registerPlugin(ScrollTrigger);
  const ctx = gsap.context(() => {});
  limpiar.push(() => ctx.revert());

  /* ---------- suelo y tema de la barra (también con movimiento reducido) */
  const suelo = $("#suelo");
  const topo = $("#topo");
  const secciones = $$("[data-suelo]");
  let paradas: [number, number[]][] = [];
  const construirParadas = () => {
    const vh = innerHeight;
    paradas = [];
    let previo = "";
    secciones.forEach((el, i) => {
      const top = el.getBoundingClientRect().top + scrollY;
      const col = el.dataset.suelo as string;
      if (i === 0) paradas.push([0, hexRgb(col)]);
      else if (col !== previo) {
        paradas.push([top - vh * 0.55, hexRgb(previo)]);
        paradas.push([top - vh * 0.05, hexRgb(col)]);
      }
      previo = col;
    });
    paradas.push([1e7, paradas[paradas.length - 1][1]]);
  };
  let temaActual = "";
  const pintarSuelo = (sy: number) => {
    if (!paradas.length || !suelo) return;
    let i = 0;
    while (i < paradas.length - 2 && sy > paradas[i + 1][0]) i++;
    const [y0, c0] = paradas[i];
    const [y1, c1] = paradas[i + 1];
    const t = clamp((sy - y0) / Math.max(1, y1 - y0));
    const c = [0, 1, 2].map((k) => Math.round(lerp(c0[k], c1[k], t)));
    suelo.style.background = `rgb(${c[0]},${c[1]},${c[2]})`;
    const lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    root.style.setProperty("--topo", lum < 0.45 ? "rgba(170,184,255,.12)" : "rgba(14,15,19,.13)");
    if (topo && !reduce) topo.style.transform = `translate3d(0,${sy * 0.12}px,0)`;
    // tema: lo que haya debajo de la barra
    let tema = lum < 0.45 ? "oscuro" : "claro";
    const debajo = document.elementsFromPoint(innerWidth / 2, 36).find((e) => (e as HTMLElement).closest?.("[data-tema]"));
    const sec = (debajo as HTMLElement | undefined)?.closest?.("[data-tema]") as HTMLElement | null;
    if (sec) tema = sec.dataset.tema as string;
    if (sec?.id === "pie" && !(debajo as HTMLElement).closest(".panel")) tema = "claro";
    if (root.classList.contains("menu-abierto")) tema = "oscuro";
    if (tema !== temaActual) {
      temaActual = tema;
      root.dataset.barra = tema;
    }
  };

  /* ---------- tipeo con cursor */
  const tipeables = $$<Tipeable>(".tw");
  tipeables.forEach(prepararTipeo);
  root.classList.add("tw-listo");
  const tipear = (el: Tipeable, dur?: number) => {
    if (el._hecho) return;
    el._hecho = true;
    const chars = el._chars ?? [];
    const n = chars.length;
    if (!n || reduce) {
      el.classList.add("in");
      return;
    }
    const caret = document.createElement("span");
    caret.className = "caret";
    el.append(caret);
    const fs = parseFloat(getComputedStyle(el).fontSize);
    const o = { i: 0 };
    let shown = 0;
    gsap.to(o, {
      i: n,
      duration: dur ?? Math.min(1.5, 0.35 + n * 0.012),
      ease: "power1.inOut",
      onUpdate() {
        const k = Math.floor(o.i);
        for (; shown < k; shown++) chars[shown].style.opacity = "1";
        const c = chars[Math.min(k, n - 1)];
        const a = c.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        const sx = b.width / el.offsetWidth || 1; // por si el padre está escalado
        caret.style.left = (a.left - b.left) / sx + (k >= n ? c.offsetWidth : 0) + "px";
        caret.style.top = (a.top - b.top) / sx + "px";
        caret.style.height = c.offsetHeight + "px";
        caret.style.width = Math.max(8, fs * (fs > 40 ? 0.55 : 1.2)) + "px";
      },
      onComplete() {
        el.classList.add("in");
        gsap.to(caret, { scaleX: 0, transformOrigin: "100% 50%", duration: 0.3, delay: 0.12, ease: "power2.in", onComplete: () => caret.remove() });
      },
    });
  };

  /* ---------- movimiento reducido: todo visible y quieto */
  if (reduce) {
    root.classList.add("quieto", "sin-carga");
    tipeables.forEach((el) => tipear(el));
    const onScroll = () => pintarSuelo(scrollY);
    construirParadas();
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", construirParadas);
    limpiar.push(() => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", construirParadas);
    });
    return;
  }

  /* ---------- scroll con inercia */
  const lenis = new LenisCtor({ lerp: 0.085, smoothWheel: true, syncTouch: false });
  lenisRef = lenis;
  lenis.on("scroll", () => ScrollTrigger.update());
  const latido = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(latido);
  gsap.ticker.lagSmoothing(0);
  const onAncla = (e: MouseEvent) => {
    const a = (e.target as HTMLElement)?.closest?.('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href") as string;
    if (id === "#") return;
    const destino = id === "#top" ? 0 : $(id);
    if (destino === null) return;
    e.preventDefault();
    lenis.scrollTo(destino, { duration: 1.6 });
  };
  document.addEventListener("click", onAncla);
  limpiar.push(() => {
    document.removeEventListener("click", onAncla);
    gsap.ticker.remove(latido);
    lenis.destroy();
    lenisRef = null;
  });

  /* ---------- hero: la estela que revela el video */
  let heroP = 0;
  const estela = iniciarEstela(gsap, coarse, () => heroP);
  limpiar.push(estela.parar);

  ctx.add(() => {
    /* el hero se vuelve tarjeta */
    const marco = $("#marco");
    const escala = phone ? 0.6 : 0.46;
    const firma = $$(".firma-hero path");
    const msg = $<Tipeable>("#mensaje h2");
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: "#top",
        start: "top top",
        end: () => "+=" + innerHeight * 2.2,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (s) => {
          heroP = s.progress;
          if (s.progress > 0.5 && msg) tipear(msg, 0.9);
          root.classList.toggle("paso-hero", s.progress > 0.95);
        },
      },
    });
    tl.fromTo(marco, { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: `inset(${phone ? "12% 4%" : "7% 6%"} round 22px)`, duration: 0.3 }, 0)
      .fromTo(marco, { scale: 1 }, { scale: escala, duration: 0.3, ease: "power1.inOut" }, 0.28)
      .fromTo(marco, { backgroundColor: "#F5F2EB" }, { backgroundColor: "#E6E3DC", duration: 0.25 }, 0)
      .to(".marco .ultimo, .marco .indice, .marco .hero-bajada, .marco .hero-scroll, .arco-pista", { opacity: 0, duration: 0.08 }, 0.02)
      .fromTo(".cartel", { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.06)
      .fromTo("#mensaje", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1 }, 0.5)
      .fromTo(firma, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3 }, 0.58)
      .to({}, { duration: 0.12 });

    /* las dos cintas, en sentidos opuestos; el scroll las apura */
    const t1 = gsap.to(".cartel .f1", { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
    const t2 = gsap.fromTo(".cartel .f2", { xPercent: -50 }, { xPercent: 0, duration: 46, ease: "none", repeat: -1 });
    lenis.on("scroll", (e) => {
      const v = clamp(Math.abs(e.velocity) / 20, 0, 3);
      t1.timeScale(1 + v * 2);
      t2.timeScale(1 + v * 2);
    });

    /* tipeo al entrar en pantalla (el del hero y el del pie van aparte) */
    tipeables.forEach((el) => {
      if (el.closest("#mensaje") || el.closest("#pie")) return;
      ScrollTrigger.create({ trigger: el, start: "top 86%", once: true, onEnter: () => tipear(el) });
    });

    /* manifiesto: se enciende palabra por palabra */
    const palabras = $$(".manifiesto .pal");
    gsap.fromTo(
      palabras,
      { opacity: 0.1 },
      { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: "#manifiesto", start: "top 65%", end: "bottom 55%", scrub: 0.5 } }
    );

    /* collage: cada pieza a su velocidad, y la foto se descubre de abajo */
    $$("#collage [data-sp]").forEach((el) => {
      const sp = parseFloat(el.dataset.sp ?? "0") * (phone ? 0.2 : 1);
      gsap.fromTo(el, { y: () => sp * innerHeight * 1.3 }, { y: () => -sp * innerHeight * 1.3, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    $$("#collage .ph").forEach((el) =>
      gsap.from($(".im", el), { clipPath: "inset(100% 0 0 0)", duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } })
    );
    gsap.fromTo(".firma-cita path", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: ".firma-cita", start: "top 85%", once: true } });

    /* web / cámara: queda fija y la foto de las nubes le pasa por encima */
    if (!phone) ScrollTrigger.create({ trigger: "#web-camara", start: "top top", end: () => "+=" + innerHeight, pin: true, pinSpacing: false });
    gsap.from(".dos .col", { y: 60, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: "#web-camara", start: "top 70%", once: true } });
    gsap.from(".dos-izq", { xPercent: -22, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "#web-camara", start: "top 70%", once: true } });
    gsap.from(".dos-der", { xPercent: 22, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "#web-camara", start: "top 70%", once: true } });
    if (!coarse) {
      const izq = gsap.quickTo(".dos-izq img", "x", { duration: 0.8, ease: "power3" });
      const der = gsap.quickTo(".dos-der img", "x", { duration: 0.8, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        const mx = e.clientX / innerWidth - 0.5;
        izq(mx * 30);
        der(mx * -30);
      };
      addEventListener("pointermove", onMove, { passive: true });
      limpiar.push(() => removeEventListener("pointermove", onMove));
    }
    /* el video de las nubes sólo corre mientras se ve */
    const nubesVideo = document.getElementById("nubesVideo") as HTMLVideoElement | null;
    if (nubesVideo) {
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? nubesVideo.play().catch(() => {}) : nubesVideo.pause()), { rootMargin: "200px 0px" });
      io.observe(nubesVideo);
      limpiar.push(() => io.disconnect());
    }
    gsap.fromTo(".nubes-img video", { yPercent: -8, scale: 1.12 }, { yPercent: 8, scale: 1, ease: "none", scrollTrigger: { trigger: "#nubes", start: "top bottom", end: "bottom top", scrub: true } });
    gsap.from(".nubes-txt > span", { y: 50, opacity: 0, stagger: 0.12, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "#nubes", start: "top 40%", once: true } });

    /* archivo: las tarjetas suben */
    $$("#trabajos .tarjeta").forEach((c) => {
      const st = { trigger: c, start: "top 94%", once: true };
      gsap.from(c, { y: 70, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: st });
      /* la captura entra deslizándose dentro de su portada */
      const v = c.querySelector(".portada:not(.es-afiche) .ventana");
      if (v) gsap.from(v, { yPercent: 35, xPercent: 8, duration: 1.4, delay: 0.15, ease: "expo.out", clearProps: "transform", scrollTrigger: st });
    });

    /* servicios: parallax de la foto y fichas que suben */
    $$("#servicios .sp").forEach((el) => {
      const sp = parseFloat(el.dataset.sp ?? "0") * (phone ? 0.2 : 1);
      gsap.fromTo(el, { y: () => sp * innerHeight * 2 }, { y: () => -sp * innerHeight * 2, ease: "none", scrollTrigger: { trigger: "#servicios", start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.from("#servicios .ficha", { y: 50, opacity: 0, stagger: 0.07, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".fichas", start: "top 90%", once: true } });

    /* proceso: un punto recorre la pista y enciende cada paso */
    const pasos = $$("#proceso .paso");
    gsap.timeline({
      scrollTrigger: {
        trigger: "#proceso .pista",
        start: "top 75%",
        end: "bottom 55%",
        scrub: 0.6,
        onUpdate: (s) => pasos.forEach((p, i) => p.classList.toggle("es-on", s.progress >= i / pasos.length + 0.02)),
      },
    })
      .fromTo("#pistaAvance", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
      .fromTo("#pistaPunto", { left: "0%" }, { left: "100%", ease: "none" }, 0);

    /* herramientas: la palabra se barre y los logos suben */
    gsap.fromTo("#barrido", { clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% -5% -20% 0)", ease: "none", scrollTrigger: { trigger: "#stack", start: "top 80%", end: "top 25%", scrub: 0.6 } });
    gsap.from(".logos li", { y: 30, opacity: 0, stagger: 0.05, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".logos", start: "top 92%", once: true } });

    /* redes: el mazo de reels se abre en abanico */
    const cartas = $$("#abanico .fc");
    const n = cartas.length;
    /* cada carta tapa el borde derecho de la anterior: los títulos, a la izquierda, quedan a la vista */
    cartas.forEach((c, i) => (c.style.zIndex = String(i + 1)));
    const abrir = (p: number) =>
      cartas.forEach((c, i) => {
        const k = (i - (n - 1) / 2) / ((n - 1) / 2);
        const e = easeOut(clamp(p * 1.25));
        const rot = lerp(k * 2, k * 13, e);
        const x = lerp(k * 3, k * (phone ? 25 : 23), e);
        const y = lerp(0, k * k * 4, e);
        c.style.transform = `translate3d(${x}vw, ${y}vh, 0) rotate(${rot}deg)`;
      });
    abrir(0);
    ScrollTrigger.create({ trigger: "#redes", start: "top 70%", end: "bottom 60%", scrub: true, onUpdate: (s) => abrir(s.progress) });

    /* preguntas y contacto */
    gsap.from(".faq details", { y: 30, opacity: 0, stagger: 0.06, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: ".faq", start: "top 88%", once: true } });
    gsap.from(".consulta", { y: 60, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: "#contacto", start: "top 75%", once: true } });

    /* pie: titular tipeado, firma que se dibuja, el arco sube */
    const firmaPie = $$(".firma-pie path");
    ScrollTrigger.create({
      trigger: "#panel",
      start: "top 70%",
      once: true,
      onEnter: () => {
        const tit = $<Tipeable>(".pie-tit");
        if (tit) tipear(tit, 0.9);
        gsap.fromTo(firmaPie, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, delay: 0.5, ease: "power2.inOut" });
        gsap.from("#pieArco", { yPercent: 40, duration: 1.6, ease: "expo.out" });
        gsap.from(".pie-nav a", { y: 24, opacity: 0, stagger: 0.04, duration: 0.8, ease: "expo.out", delay: 0.2 });
      },
    });
    gsap.to("#pieMq", { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
  });

  /* ---------- el suelo sigue al scroll */
  lenis.on("scroll", (e) => pintarSuelo(e.scroll));
  ScrollTrigger.addEventListener("refresh", construirParadas);
  const alCargar = () => ScrollTrigger.refresh();
  addEventListener("load", alCargar);
  limpiar.push(() => {
    removeEventListener("load", alCargar);
    ScrollTrigger.removeEventListener("refresh", construirParadas);
  });
  ScrollTrigger.refresh();
  construirParadas();
  pintarSuelo(scrollY);

  /* ---------- pantalla de carga */
  const carga = $("#carga");
  if (!carga || root.classList.contains("sin-carga")) {
    estela.barrido(0.4);
    return;
  }
  try {
    sessionStorage.setItem("vsd-carga", "1");
  } catch {
    /* modo privado: se ve igual */
  }
  lenis.stop();
  window.scrollTo(0, 0);
  const luces = $$(".luces b", carga);
  const vuelta = $<SVGPathElement>("#vuelta");
  const punto = $<SVGCircleElement>("#punto");
  const vueltaN = $("#vueltaN");
  let encendidas = 0;
  const encender = (k: number) => {
    encendidas = Math.max(encendidas, Math.min(5, k));
    luces.forEach((b, i) => b.classList.toggle("on", i < encendidas));
  };
  const reloj = window.setInterval(() => encender(encendidas + 1), 380);
  const t0 = performance.now();
  let corriendo = true;
  const L = vuelta?.getTotalLength() ?? 0;
  const dar = () => {
    if (!corriendo || !vuelta || !punto) return;
    const el = (performance.now() - t0) / 1000;
    const k = (el / 1.1) % 1;
    const p = vuelta.getPointAtLength(L * k);
    punto.setAttribute("cx", String(p.x));
    punto.setAttribute("cy", String(p.y));
    if (vueltaN) vueltaN.textContent = "0" + Math.min(3, 1 + Math.floor(el / 1.1));
    requestAnimationFrame(dar);
  };
  requestAnimationFrame(dar);

  const video = $<HTMLVideoElement>("#heroVideo");
  const videoListo = new Promise<void>((res) => {
    if (!video || video.readyState >= 2) return res();
    video.addEventListener("loadeddata", () => res(), { once: true });
  });
  Promise.race([Promise.all([document.fonts.ready, videoListo]), new Promise((r) => setTimeout(r, 4500))])
    .then(() => new Promise((r) => setTimeout(r, Math.max(0, 2000 - (performance.now() - t0)))))
    .then(() => {
      window.clearInterval(reloj);
      encender(5);
      const tablillas = $$(".tablillas i", carga);
      gsap
        .timeline({
          onComplete: () => {
            corriendo = false;
            carga.classList.add("fuera");
            lenis.start();
            estela.barrido(0.1);
          },
        })
        .to({}, { duration: 0.3 })
        .add(() => luces.forEach((b) => b.classList.remove("on")))
        .to(".carga-centro", { opacity: 0, y: -10, duration: 0.3, ease: "power2.in" }, "+=0.12")
        .add(() => {
          carga.classList.add("saliendo");
          gsap.fromTo("#arco", { scale: 1.1, yPercent: 3 }, { scale: 1, yPercent: 0, duration: 2, ease: "expo.out", transformOrigin: "50% 100%" });
        }, "-=0.05")
        .to(tablillas, { xPercent: 101, duration: 0.9, ease: "expo.inOut", stagger: { each: 0.045, from: "end" } }, "<");
    });
  limpiar.push(() => {
    window.clearInterval(reloj);
    corriendo = false;
  });
}

/* ------------------------------------------------------------ la estela del hero
   Dos canvas: una máscara donde el cursor pinta manchas suaves que
   se van apagando, y el visible, donde se dibuja el cuadro del video
   a color recortado por esa máscara. Debajo queda el mismo video en
   azul de plano técnico. En pantallas táctiles, y al terminar la
   carga, una pasada automática muestra el efecto sin que haga falta
   tocar nada. */
function iniciarEstela(gsap: typeof import("gsap").gsap, coarse: boolean, progreso: () => number) {
  const arco = $("#arco");
  const cv = $<HTMLCanvasElement>("#heroTrazo");
  const video = $<HTMLVideoElement>("#heroVideo");
  if (!arco || !cv || !video) return { parar: () => {}, barrido: () => {} };
  const ctx = cv.getContext("2d");
  const mascara = document.createElement("canvas");
  const mctx = mascara.getContext("2d");
  if (!ctx || !mctx) return { parar: () => {}, barrido: () => {} };

  const poster = new Image();
  poster.src = video.poster;
  let w = 0;
  let h = 0;
  const medir = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = cv.width = mascara.width = Math.round(arco.offsetWidth * dpr);
    h = cv.height = mascara.height = Math.round(arco.offsetHeight * dpr);
  };
  medir();
  addEventListener("resize", medir);

  const ptr = { x: 0, y: 0, lx: 0, ly: 0, vivo: false };
  const aLocal = (cx: number, cy: number) => {
    const r = arco.getBoundingClientRect();
    return { x: ((cx - r.left) / r.width) * w, y: ((cy - r.top) / r.height) * h };
  };
  const mover = (cx: number, cy: number) => {
    if (progreso() > 0.3) return;
    const p = aLocal(cx, cy);
    if (!ptr.vivo) {
      ptr.lx = p.x;
      ptr.ly = p.y;
    }
    ptr.x = p.x;
    ptr.y = p.y;
    ptr.vivo = true;
  };
  const onMove = (e: PointerEvent) => mover(e.clientX, e.clientY);
  addEventListener("pointermove", onMove, { passive: true });

  const sello = (x: number, y: number, r: number) => {
    const g = mctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.55, "rgba(0,0,0,.7)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    mctx.fillStyle = g;
    mctx.fillRect(x - r, y - r, r * 2, r * 2);
  };

  const dibujar = () => {
    if (progreso() > 0.45 || document.hidden) return;
    // la máscara se apaga de a poco
    mctx.globalCompositeOperation = "destination-out";
    mctx.fillStyle = "rgba(0,0,0,0.045)";
    mctx.fillRect(0, 0, w, h);
    mctx.globalCompositeOperation = "source-over";
    if (ptr.vivo) {
      const r = Math.max(w, h) * 0.13;
      const dx = ptr.x - ptr.lx;
      const dy = ptr.y - ptr.ly;
      const pasos = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * 0.25)));
      for (let i = 1; i <= pasos; i++) sello(ptr.lx + (dx * i) / pasos, ptr.ly + (dy * i) / pasos, r);
      ptr.lx = ptr.x;
      ptr.ly = ptr.y;
    }
    // el cuadro a color, sólo donde la máscara lo deja
    const fuente: CanvasImageSource = video.readyState >= 2 ? video : poster;
    const fw = video.readyState >= 2 ? video.videoWidth : poster.naturalWidth;
    const fh = video.readyState >= 2 ? video.videoHeight : poster.naturalHeight;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    if (fw && fh) {
      const s = Math.max(w / fw, h / fh);
      ctx.drawImage(fuente, (w - fw * s) / 2, (h - fh * s) / 2, fw * s, fh * s);
    }
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mascara, 0, 0);
  };
  gsap.ticker.add(dibujar);

  /* una pasada sola, en zigzag, para que se entienda el juego */
  let intervalo = 0;
  const barrido = (delay = 0) => {
    const o = { t: 0 };
    gsap.to(o, {
      t: 1,
      delay,
      duration: 2.6,
      ease: "power1.inOut",
      onUpdate: () => {
        if (progreso() > 0.3) return;
        const r = arco.getBoundingClientRect();
        const x = r.left + r.width * (0.12 + 0.76 * o.t);
        const y = r.top + r.height * (0.55 + 0.22 * Math.sin(o.t * Math.PI * 3));
        mover(x, y);
      },
    });
    if (coarse && !intervalo) intervalo = window.setInterval(() => barrido(0), 7000);
  };

  return {
    barrido,
    parar: () => {
      gsap.ticker.remove(dibujar);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", medir);
      if (intervalo) window.clearInterval(intervalo);
    },
  };
}
