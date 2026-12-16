 

















import type { MetadataRoute } from 'next';
import { getGraph } from '@/lib/source';
import { CATEGORY_LIST } from '@/lib/categories';
import { siteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

 
function entityDate(entity: { data: { period?: { startDate?: string; endDate?: string } } }): string | undefined {
  return entity.data.period?.endDate ?? entity.data.period?.startDate;
}

function entry(
  path: string,
  lastmod?: string,
  priority?: number,
): MetadataRoute.Sitemap[number] {
  return {
    url: `${siteUrl}${path}`,
     
     
    ...(lastmod ? { lastmod } : {}),
    changeFrequency: 'monthly' as const,
    ...(priority !== undefined ? { priority } : {}),
  };
}

 
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { graph, bundle } = await getGraph();

  const fixed = [
     
    entry('/', undefined, 1),
    entry('/explore', undefined, 0.7),
    entry('/future', undefined, 0.6),
  ];

   
   
  if (bundle.data.startup) fixed.push(entry('/startup', undefined, 0.6));

  const categories = CATEGORY_LIST.flatMap((category) => {
    const entities = graph.list(category.kind);
    if (entities.length === 0) return [];
    const newest = entities
      .map((entity) => entityDate(entity) ?? '')
      .filter(Boolean)
      .sort()
      .pop();
    return [entry(`/${category.kind}`, newest, 0.8)];
  });

  const entities = CATEGORY_LIST.flatMap((category) =>
    graph.list(category.kind).map((entity) => entry(entity.href, entityDate(entity), 0.7)),
  );

  return [...fixed, ...categories, ...entities];
}
