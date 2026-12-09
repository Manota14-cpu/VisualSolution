import "./interior.css";
import { Barra, PieSitio, WaFlota } from "@/components/inicio/Chrome";
import { MotorInterior } from "@/components/inicio/MotorInterior";

/* ============================================================
   PÁGINA INTERIOR
   Trabajos, legales y 404 con el mismo marco que el inicio: la
   barra (con los enlaces apuntando de vuelta al inicio), el pie en
   tarjeta y el botón de WhatsApp. Sin pantalla de carga ni scroll
   con inercia: acá se viene a leer. MotorInterior suma lo mínimo
   (tema de la barra, entradas suaves); sin JavaScript todo se ve.
   ============================================================ */

export function PaginaInterior({ children, wa }: { children: React.ReactNode; wa?: string }) {
  return (
    <div className="vsd interior">
      <Barra base="/" />
      {children}
      <PieSitio base="/" />
      <WaFlota texto={wa} />
      <MotorInterior />
    </div>
  );
}
