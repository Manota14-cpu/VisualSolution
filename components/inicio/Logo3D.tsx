"use client";

import { useEffect, useRef } from "react";
import { MARK_PATH } from "@/components/brand/Mark";

/* El símbolo VS en 3D, en tiempo real. Se arma con el mismo path del
   logo: cada polígono se extruye con bisel, las caras en azul cobalto
   laqueado y los cantos en cromo, con reflejos de estudio.
   Three.js se descarga sólo cuando la pieza se acerca a la pantalla y
   el dibujo se pausa cuando sale. Flota, gira con el scroll y se inclina
   hacia el puntero; con movimiento reducido queda quieto. */

type Three = typeof import("three");
type Ambiente = typeof import("three/examples/jsm/environments/RoomEnvironment.js").RoomEnvironment;

export function Logo3D({ className }: { className?: string }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    let desmontar = () => {};
    let cancelado = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        Promise.all([import("three"), import("three/examples/jsm/environments/RoomEnvironment.js")])
          .then(([THREE, amb]) => {
            if (!cancelado) desmontar = montar(el, THREE, amb.RoomEnvironment);
          })
          .catch(() => {});
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => {
      cancelado = true;
      io.disconnect();
      desmontar();
    };
  }, []);

  return <div ref={caja} className={className} role="img" aria-label="El símbolo de Visual Solution en 3D" />;
}

/* El path del logo en formas de Three: "M x,y L x,y … Z" por polígono. */
function formas(THREE: Three) {
  const lista: import("three").Shape[] = [];
  for (const sub of MARK_PATH.split("Z")) {
    const pts = [...sub.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [parseFloat(m[1]), parseFloat(m[2])]);
    if (pts.length < 3) continue;
    // centrado en el viewBox de 143.5 x 76 y con la y hacia arriba
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - 71.75) / 36, -(y - 38) / 36)));
    lista.push(s);
  }
  return lista;
}

function montar(el: HTMLDivElement, THREE: Three, RoomEnvironment: Ambiente) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  // el mapeo neutro respeta el tono: el cobalto no se lava a lavanda
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  el.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  escena.environment = entorno;

  const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camara.position.set(0, 0.15, 9);

  const luz = new THREE.DirectionalLight(0xffffff, 2.2);
  luz.position.set(3, 4, 5);
  escena.add(luz);
  const contra = new THREE.DirectionalLight(0x9fb0ff, 1.4);
  contra.position.set(-4, -1, -3);
  escena.add(contra);

  const geo = new THREE.ExtrudeGeometry(formas(THREE), {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 8,
    curveSegments: 1,
  });
  geo.center();
  const cara = new THREE.MeshPhysicalMaterial({
    color: 0x2340ff,
    metalness: 0.25,
    roughness: 0.3,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.75,
  });
  const canto = new THREE.MeshPhysicalMaterial({ color: 0xe4e7f0, metalness: 1, roughness: 0.18 });
  const logo = new THREE.Mesh(geo, [cara, canto]);
  const grupo = new THREE.Group();
  grupo.add(logo);
  escena.add(grupo);

  /* sombra de contacto: una mancha suave en el piso */
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 128;
  const ctx = lienzo.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(20,24,60,.42)");
  g.addColorStop(1, "rgba(20,24,60,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const texSombra = new THREE.CanvasTexture(lienzo);
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.1),
    new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }),
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -1.55;
  escena.add(sombra);

  const medir = () => {
    const w = el.clientWidth || 1;
    const h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // que el logo entre siempre, sea la pieza ancha o angosta
    camara.position.z = w / h < 1.3 ? 11.5 : 9;
    camara.updateProjectionMatrix();
  };
  medir();

  /* puntero y scroll, suavizados */
  const obj = { x: 0, y: 0 };
  const act = { x: 0, y: 0 };
  const alMover = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    obj.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    obj.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2)));
  };

  let raf = 0;
  const t0 = performance.now();
  const dibujar = () => {
    const t = (performance.now() - t0) / 1000;
    const r = el.getBoundingClientRect();
    const scroll = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1 … 1 mientras cruza
    act.x += (obj.x - act.x) * 0.06;
    act.y += (obj.y - act.y) * 0.06;
    const flota = quieto ? 0 : Math.sin(t * 0.9) * 0.08;
    grupo.rotation.y = (quieto ? -0.35 : Math.sin(t * 0.35) * 0.25 - scroll * 0.9) + act.x * 0.55;
    grupo.rotation.x = 0.12 + act.y * 0.3;
    grupo.position.y = flota;
    sombra.scale.setScalar(1 - flota * 0.8);
    (sombra.material as import("three").MeshBasicMaterial).opacity = 0.9 - flota * 2;
    renderer.render(escena, camara);
  };
  /* El collage revela cada pieza con un clip-path animado y un
     IntersectionObserver la da por invisible mientras arranca recortada;
     por eso cada cuadro mide si está en pantalla y, si no, no dibuja. */
  const enPantalla = () => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  const bucle = () => {
    if (enPantalla()) dibujar();
    raf = requestAnimationFrame(bucle);
  };
  if (quieto) dibujar();
  else bucle();
  const ro = new ResizeObserver(() => {
    medir();
    dibujar();
  });
  ro.observe(el);
  if (!quieto) addEventListener("pointermove", alMover, { passive: true });
  requestAnimationFrame(() => el.classList.add("listo"));

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    removeEventListener("pointermove", alMover);
    geo.dispose();
    cara.dispose();
    canto.dispose();
    texSombra.dispose();
    sombra.geometry.dispose();
    (sombra.material as import("three").Material).dispose();
    entorno.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
