/* Portadas del archivo: cada trabajo en su propio color, con la captura
   asomando en una ventana de navegador (o como pieza impresa, si es un
   afiche). Las usa la grilla del inicio y la cabecera de cada trabajo.
   Un trabajo nuevo sin entrada acá usa la portada base. */
export type Portada = { fondo: string; marco: "web" | "afiche"; clara?: boolean };

const portadaBase: Portada = { fondo: "linear-gradient(160deg, #1d2030, #0f1117)", marco: "web" };

const portadas: Record<string, Portada> = {
  neweb: { fondo: "radial-gradient(90% 80% at 78% 20%, rgba(255, 128, 40, .55), transparent 60%), radial-gradient(60% 60% at 10% 100%, rgba(80, 60, 255, .35), transparent 70%), #08080c", marco: "web" },
  "pack-distribuidora": { fondo: "radial-gradient(80% 90% at 85% 10%, #2f8a5a, transparent 65%), linear-gradient(160deg, #134a30, #0b2a1c)", marco: "web" },
  "recuperar-el-planeta": { fondo: "linear-gradient(180deg, #7fb2e0 0%, #bcd6ee 55%, #eef3f8 100%)", marco: "web", clara: true },
  "app-visual": { fondo: "radial-gradient(70% 70% at 30% 20%, #5b72ff, transparent 70%), #2238e0", marco: "afiche" },
};

export const portadaDe = (id: string): Portada => portadas[id] ?? portadaBase;
