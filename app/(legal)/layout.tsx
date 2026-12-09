import "./legal.css";
/* La capa de experiencia va después: gana en los empates. */
import "./experiencia.css";

/* Términos y privacidad. Tienen su propia hoja de estilos (la de Tinta
   Azul con la que se escribieron), separada del resto del sitio: así
   cambiar estas páginas no toca el inicio ni los trabajos, y al revés.
   Los enlaces que salen de acá son <a> comunes: cruzar de grupo de
   rutas recarga la página y no arrastra estos estilos. */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="ambiente" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pills focus:bg-azul focus:px-5 focus:py-3 focus:text-papel"
        href="#main"
      >
        Ir al contenido
      </a>
      {children}
    </>
  );
}
