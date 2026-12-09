import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/site/CaseStudy";
import { Mark } from "@/components/brand/Mark";
import { legal, paginasLegales, works, site } from "@/lib/content";

/* Página real por proyecto: la que recibe quien abre el enlace directo
   o llega desde un buscador. Dentro del sitio, la grilla abre el mismo
   contenido en una capa que morfea desde la tarjeta. */

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((w) => w.id === slug);
  if (!work) return { title: "Trabajo no encontrado" };

  const description = work.summary ?? `${work.kind}, ${work.year}. Un trabajo de ${site.name}.`;
  return {
    title: work.title,
    description,
    alternates: { canonical: `/trabajos/${work.id}` },
    openGraph: {
      title: `${work.title} — ${site.name}`,
      description,
      url: `/trabajos/${work.id}`,
      type: "article",
      /* La imagen la genera opengraph-image.tsx de esta misma carpeta.
         Antes se compartía work.full, que hoy es una foto de relleno de
         picsum: el enlace mostraba una imagen que no era del proyecto. */
    },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const work = works.find((w) => w.id === slug);
  if (!work) notFound();

  return (
    <main id="main">
      <div className="case-bar">
        <div className="mx-auto flex w-full max-w-[1100px] items-center justify-between gap-4 px-4 md:px-10">
          <a className="case-back" href="/#trabajos">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 2 4 8l6 6"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Catálogo
          </a>
          <a className="inline-flex items-center gap-2" href="/" aria-label={`${site.name}, inicio`}>
            <Mark className="block h-auto w-[22px]" />
            <span className="text-sm font-medium text-azul">
              Visual <span className="text-azul/80">Solution</span>
            </span>
          </a>
        </div>
      </div>

      <CaseStudy work={work} />

      <footer className="mx-auto flex w-full max-w-[1100px] flex-wrap justify-center gap-x-5 gap-y-2 px-4 pb-10 pt-4 text-xs text-azul/80 md:px-10">
        <span>
          © {legal.year} {legal.holder}
        </span>
        {paginasLegales.map((l) => (
          <a key={l.href} className="underline underline-offset-4" href={l.href}>
            {l.label}
          </a>
        ))}
        <a className="underline underline-offset-4" href={legal.consumidor.url} target="_blank" rel="noopener noreferrer">
          {legal.consumidor.leyenda}
        </a>
      </footer>
    </main>
  );
}
