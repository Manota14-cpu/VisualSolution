"use client";

import { useEffect } from "react";

/* El motor de las páginas interiores, mínimo a propósito:
   - la barra se vuelve clara u oscura según lo que tenga debajo
     (las secciones marcan data-tema, igual que en el inicio);
   - los bloques con .aparece entran suaves al llegar a la vista.
   Con movimiento reducido no hay entradas; sin JavaScript, todo
   queda visible porque .listo nunca se agrega. */
export function MotorInterior() {
  useEffect(() => {
    const root = document.documentElement;
    let actual = "";
    let raf = 0;

    const tema = () => {
      raf = 0;
      let t = "claro";
      const debajo = document.elementsFromPoint(innerWidth / 2, 36).find((e) => (e as HTMLElement).closest?.("[data-tema]")) as HTMLElement | undefined;
      const sec = debajo?.closest("[data-tema]") as HTMLElement | null;
      if (sec) t = sec.dataset.tema as string;
      if (sec?.id === "pie" && !debajo!.closest(".panel")) t = "claro";
      if (root.classList.contains("menu-abierto")) t = "oscuro";
      if (t !== actual) root.dataset.barra = actual = t;
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(tema);
    };
    tema();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    // el menú cambia la clase del <html>: la barra tiene que enterarse
    const mo = new MutationObserver(pedir);
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });

    let io: IntersectionObserver | undefined;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const els = document.querySelectorAll<HTMLElement>(".aparece");
      io = new IntersectionObserver(
        (entradas) =>
          entradas.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("visto");
              io!.unobserve(e.target);
            }
          }),
        { rootMargin: "0px 0px -8% 0px" },
      );
      els.forEach((el) => {
        // lo que ya está a la vista al cargar no se esconde
        if (el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add("visto");
        else io!.observe(el);
      });
      root.classList.add("listo");
    }

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", pedir);
      removeEventListener("resize", pedir);
      mo.disconnect();
      io?.disconnect();
      root.classList.remove("listo");
      delete root.dataset.barra;
    };
  }, []);

  return null;
}
