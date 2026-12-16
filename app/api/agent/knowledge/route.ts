 

































import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createHash } from 'node:crypto';

import { getPortfolio } from '@/lib/source';
import { buildGraph } from '@/lib/graph';
import { buildKnowledge } from '@/lib/agent/knowledge';
import type { KnowledgePayload } from '@/lib/agent/types';

export const dynamic = 'force-dynamic';

type CacheEntry = { body: string; etag: string; generatedAt: string };
let cache: Map<'full' | 'lean', CacheEntry> | null = null;

async function payloadFor(variant: 'full' | 'lean'): Promise<CacheEntry> {
  if (process.env.NODE_ENV === 'production' && cache) {
    const hit = cache.get(variant);
    if (hit) return hit;
  }

  const bundle = await getPortfolio();
  const knowledge = buildKnowledge(bundle.data, buildGraph(bundle.data));

  const corpusBytes = knowledge.records.reduce((sum, record) => sum + record.text.length, 0);
  const records =
    variant === 'lean'
      ? knowledge.records.map(({ text: _text, ...rest }) => rest)
      : knowledge.records;

  const payload: KnowledgePayload = {
    profile: knowledge.profile,
    availability: knowledge.availability,
    services: knowledge.services,
    records,
    experienceSpan: knowledge.experienceSpan,
    navigation: knowledge.navigation,
    corpusIncluded: variant === 'full',
    ...(variant === 'lean' ? { corpusBytes } : {}),
  };

  const body = JSON.stringify(payload);
   
   
   
  const etag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 27)}"`;

  const generatedAt = knowledge.generatedAt;
  if (process.env.NODE_ENV === 'production') {
    cache ??= new Map();
    cache.set(variant, { body, etag, generatedAt });
  }

  return { body, etag, generatedAt };
}

export async function GET(request: NextRequest) {
  try {
    const variant = request.nextUrl.searchParams.get('corpus') === 'none' ? 'lean' : 'full';
    const { body, etag, generatedAt } = await payloadFor(variant);

     
     
    const inm = request.headers.get('if-none-match');
    if (inm && inm.split(',').some((tag) => tag.trim() === etag)) {
      return new NextResponse(null, {
        status: 304,
        headers: { ETag: etag, 'X-Knowledge-Generated-At': generatedAt },
      });
    }

    return new NextResponse(body, {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ETag: etag,
         
         
         
        'Cache-Control': 'public, max-age=0, must-revalidate',
         
         
         
        'X-Knowledge-Generated-At': generatedAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Knowledge payload unavailable.',
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
