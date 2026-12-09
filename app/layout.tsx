import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist, Geist_Mono, Unbounded } from "next/font/google";
import { legal, services, site, siteUrl } from "@/lib/content";

/* next/font descarga y sirve las tipografías desde el propio dominio:
   sin pedido a Google en runtime y sin salto de layout al cargar. */
/* DM Sans va solo en 500. El sistema no admite ni 400 ni 700: en 400
   se ve anémica al lado del display ultrabold y en 700 le compite. */
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-dm-sans",
  display: "swap",
});

/* El inicio usa otra voz: Unbounded para los titulares, en dos pesos que
   conversan (el grueso afirma, el ultrafino en azul subraya), Geist para
   el texto y Geist Mono para las etiquetas. Las páginas de trabajos
   siguen con DM Sans. */
const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["200", "300", "600", "700"],
  variable: "--font-unbounded",
  display: "swap",
});
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
});


export const metadata: Metadata = {
  /* Sin metadataBase, cualquier ruta relativa de las tarjetas de
     compartir queda sin resolver y el enlace se ve vacío. */
  metadataBase: new URL(siteUrl),
  title: {
    default: site.title,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: siteUrl }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    title: site.title,
    description: site.shortDescription,
    url: "/",
    siteName: site.name,
    type: "website",
    locale: "es_AR",
  },
  /* La imagen la genera app/opengraph-image.tsx: no hace falta
     nombrarla acá, Next la engancha sola. */
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  verification: site.googleVerification ? { google: site.googleVerification } : undefined,
  /* El ícono sale de la pieza del estudio: el VS azul sobre papel
     cuadriculado. Los tamaños chicos van recortados más cerca de la marca
     para que a 32px no sea casi todo fondo; el de 180 es la pieza entera. */
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

/* Datos estructurados. Es lo que le permite a un buscador entender que
   esto es un estudio y no un blog: nombre, qué hace, dónde encontrarlo
   y qué servicios ofrece. Sólo se afirma lo que es verdad — nada de
   dirección, teléfono ni reseñas inventadas. */
const datosDelEstudio = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  description: site.description,
  url: siteUrl,
  email: site.email,
  telephone: `+${site.whatsapp}`,
  image: `${siteUrl}/opengraph-image`,
  sameAs: [site.instagram.url, site.tiktok, site.youtube],
  copyrightHolder: { "@type": "Organization", name: legal.holder, url: siteUrl },
  copyrightYear: legal.year,
  /* Los datos del titular sólo salen cuando están cargados en
     lib/content: un buscador no puede recibir un CUIT vacío. */
  ...(legal.titular ? { legalName: legal.titular } : {}),
  ...(legal.cuit ? { taxID: legal.cuit } : {}),
  ...(legal.domicilio ? { address: legal.domicilio } : {}),
  areaServed: "AR",
  knowsLanguage: "es",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Servicios",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.body },
    })),
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F2EB",
};

/* La raíz sólo pone lo común: tipografías, datos estructurados y el
   documento. El sistema visual lo trae cada grupo de rutas: el inicio
   (app/(inicio)) tiene el suyo y las páginas de trabajos
   (app/(sitio)) conservan Tinta Azul con sus elementos fijos. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${unbounded.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          /* El JSON se arma en el servidor a partir de lib/content: no hay
             nada de lo que escribe un visitante acá adentro. */
          dangerouslySetInnerHTML={{ __html: JSON.stringify(datosDelEstudio) }}
        />
        {children}
      </body>
    </html>
  );
}
