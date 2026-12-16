 






















import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getPortfolio } from '@/lib/source';
import { buildIndex, search, type SearchRecord } from '@/lib/search';
import { getPortfolioRepository } from '@/lib/repositories/server';

export const dynamic = 'force-dynamic';

 






let cached: Promise<SearchRecord[]> | null = null;

function getIndex(): Promise<SearchRecord[]> {
  const build = getPortfolio().then((bundle) => buildIndex(bundle.data));
  if (process.env.NODE_ENV !== 'production') return build;
  cached ??= build;
  return cached;
}

 







export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get('q') ?? '';
    const format = request.nextUrl.searchParams.get('format') ?? '';

     
    if (query.trim()) {
      try {
        const portfolioRepo = getPortfolioRepository();
        const ftsHits = await portfolioRepo.search(query.trim(), 10);
        
        if (format === 'spec') {
          const results = ftsHits.map((hit) => ({
            entityId: hit.entityId,
            title: hit.title,
            content: hit.content,
            canonicalUrl: hit.canonicalUrl,
            score: Math.max(0, parseFloat((1 / (1 + Math.abs(hit.rank))).toFixed(3))),
          }));

          return NextResponse.json({ results }, {
            headers: { 'Cache-Control': 'private, max-age=0, must-revalidate' },
          });
        }
      } catch {
         
      }

       
      const entries = await getIndex();
      const results = search(entries, query);
      return NextResponse.json(results, {
        headers: { 'Cache-Control': 'private, max-age=0, must-revalidate' },
      });
    }

    const entries = await getIndex();
    return NextResponse.json(entries, {
      headers: {
        'Cache-Control': 'private, max-age=0, must-revalidate',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Search index unavailable.', detail: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
