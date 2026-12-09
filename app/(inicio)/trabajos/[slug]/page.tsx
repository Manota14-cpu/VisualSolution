import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaginaInterior } from "@/components/inicio/Interior";
import { Caso, consultaPorTrabajo } from "@/components/inicio/Caso";
import { works, site } from "@/lib/content";

/* Página real por proyecto: la que abre la grilla del inicio, el enlace
   directo o un buscador. */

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
    <PaginaInterior wa={consultaPorTrabajo(work)}>
      <Caso work={work} />
    </PaginaInterior>
  );
}
