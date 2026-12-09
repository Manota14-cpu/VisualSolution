import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/Mark";

/* ============================================================
   LOS TRAZOS DEL INICIO
   El símbolo VS en tres usos:
   - Marca: el sello lleno.
   - Firma: el contorno, que el motor dibuja de punta a punta
     (pathLength=1, así un solo dashoffset sirve a cualquier tamaño).
   - Trazado: el contorno convertido en pista, con dos bordes finos
     y una línea punteada al centro. Es el fondo del sitio: el
     circuito de la marca en vez de un circuito de carreras.
   Son componentes de servidor: sólo SVG en el HTML.
   ============================================================ */

export function Marca({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={MARK_VIEWBOX} aria-hidden="true">
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}

export function Firma({ className }: { className?: string }) {
  return (
    <svg className={`firma ${className ?? ""}`} viewBox="-2 -2 147.5 80" aria-hidden="true">
      <path d={MARK_PATH} pathLength={1} />
    </svg>
  );
}

/* La pista: un trazo ancho al que una máscara le saca el centro, así
   queda transparente y el fondo que pase por debajo —crema, noche—
   se ve a través sin tener que repetir su color acá. */
export function Trazado({ id, className, style }: { id: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`trazado ${className ?? ""}`} style={style} viewBox="-6 -6 155.5 88" aria-hidden="true">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="-6" y="-6" width="155.5" height="88">
          <rect x="-6" y="-6" width="155.5" height="88" fill="#fff" />
          <path d={MARK_PATH} fill="none" stroke="#000" strokeWidth="1.15" strokeLinejoin="round" />
        </mask>
      </defs>
      <path d={MARK_PATH} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" mask={`url(#${id})`} />
      <path
        d={MARK_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth=".1"
        strokeDasharray=".5 1.1"
        strokeLinejoin="round"
        opacity=".7"
      />
    </svg>
  );
}

/* El círculo de la pantalla de carga: el mismo contorno, por donde
   corre un punto. */
export function Circuito() {
  return (
    <svg className="circuito" viewBox="-6 -6 155.5 88" aria-hidden="true">
      <path className="circuito-base" d={MARK_PATH} />
      <path id="vuelta" className="circuito-trazo" d={MARK_PATH} pathLength={1} />
      <circle id="punto" r="2.6" cx="0" cy="0" />
    </svg>
  );
}
