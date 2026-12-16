 











import type { Metadata } from 'next';
import { getGraph } from '@/lib/source';
import { EntityPageBody, entityMetadata } from '@/components/entity/EntityPageBody';
import { Reader } from '@/components/research/Reader';
import { extractHeadings } from '@/lib/headings';

const KIND = 'publications' as const;

export const dynamic = 'force-static';

export async function generateStaticParams() {
  const { graph } = await getGraph();
  return graph.list(KIND).map((entity) => ({ slug: entity.data.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return entityMetadata(KIND, slug);
}

export default async function ReadingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <EntityPageBody
      category={KIND}
      slug={slug}
      renderBody={(body) => <Reader markdown={body} headings={extractHeadings(body)} />}
    />
  );
}
