import "../globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { MetalRig } from "@/components/brand/MetalRig";
import { BackToTop, Grain, Preloader, ScrollProgress } from "@/components/motion/Chrome";
import { WhatsAppFlotante } from "@/components/site/WhatsAppFlotante";

/* Las páginas de cada trabajo siguen en Tinta Azul, con sus elementos
   fijos de siempre. El inicio tiene su propio sistema en app/(inicio). */
export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Preloader />
      <ScrollProgress />
      <Grain />
      <MotionProvider />
      <MetalRig />

      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pills focus:bg-azul focus:px-5 focus:py-3 focus:text-papel"
        href="#main"
      >
        Ir al contenido
      </a>

      {children}

      <WhatsAppFlotante />
      <BackToTop />
    </>
  );
}
