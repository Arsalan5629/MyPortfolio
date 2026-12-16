 












import type { Metadata } from 'next';
import { getGraph } from '@/lib/source';
import { CATEGORY_LIST, isReadingKind } from '@/lib/categories';
import { EntityPageBody, entityMetadata } from '@/components/entity/EntityPageBody';

export async function generateStaticParams() {
  const { graph } = await getGraph();
  return CATEGORY_LIST.filter((category) => !isReadingKind(category.kind)).flatMap((category) =>
    graph.list(category.kind).map((entity) => ({ category: category.kind, slug: entity.data.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  return entityMetadata(category, slug);
}

export default async function EntityPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  return <EntityPageBody category={category} slug={slug} />;
}
