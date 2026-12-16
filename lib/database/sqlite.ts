 


















import 'server-only';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import Database from 'better-sqlite3';

function resolveDbPath(): string {
  const candidates = [
    resolve(process.cwd(), 'portfolio.db'),
    resolve(process.cwd(), 'portfolio-os/portfolio.db'),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return candidates[0]!;
}

const DB_PATH = resolveDbPath();

 

let _db: Database.Database | null = null;

function openDb(): Database.Database {
  if (_db) return _db;
  if (!existsSync(DB_PATH)) {
    throw new Error(
      `portfolio.db not found at ${DB_PATH}. Run \`npm run index\` to generate it.`,
    );
  }
  _db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
  return _db;
}

 

export interface DbEntity {
  id: string;
  type: string;
  name: string;
  slug: string | null;
  canonical_url: string | null;
  metadata_json: string;
  content_hash: string;
  created_at: string;
  updated_at: string;
}

export interface DbChunk {
  id: string;
  entity_id: string;
  chunk_type: string;
  title: string;
  content: string;
  content_hash: string;
  embedding_json: string | null;
  created_at: string;
}

export interface FtsResult {
  id: string;
  entity_id: string;
  entity_name: string;
  canonical_url: string | null;
  chunk_type: string;
  title: string;
  content: string;
  content_hash: string;
  embedding_json: string | null;
  created_at: string;
   
  rank: number;
}

import { getPortfolioRepository } from '../repositories/server';

 

 
export function getEntity(id: string): DbEntity | null {
  const entity = getPortfolioRepository().getEntity(id);
  if (!entity) return null;
  return {
    id: entity.id,
    type: entity.type,
    name: entity.name,
    slug: entity.slug,
    canonical_url: entity.canonicalUrl,
    metadata_json: entity.metadataJson,
    content_hash: entity.contentHash,
    created_at: entity.createdAt ?? '',
    updated_at: entity.updatedAt ?? '',
  };
}

 
export function getAllEntities(): DbEntity[] {
  return getPortfolioRepository().getAllEntities().map((entity) => ({
    id: entity.id,
    type: entity.type,
    name: entity.name,
    slug: entity.slug,
    canonical_url: entity.canonicalUrl,
    metadata_json: entity.metadataJson,
    content_hash: entity.contentHash,
    created_at: entity.createdAt ?? '',
    updated_at: entity.updatedAt ?? '',
  }));
}

 
export function getChunksByEntityId(entityId: string): DbChunk[] {
  return getPortfolioRepository().getChunksByEntityId(entityId).map((chunk) => ({
    id: chunk.id,
    entity_id: chunk.entityId,
    chunk_type: chunk.chunkType,
    title: chunk.title,
    content: chunk.content,
    content_hash: chunk.contentHash,
    embedding_json: chunk.embeddingJson ?? null,
    created_at: chunk.createdAt ?? '',
  }));
}

 
export function getChunk(id: string): DbChunk | null {
  const chunk = getPortfolioRepository().getChunk(id);
  if (!chunk) return null;
  return {
    id: chunk.id,
    entity_id: chunk.entityId,
    chunk_type: chunk.chunkType,
    title: chunk.title,
    content: chunk.content,
    content_hash: chunk.contentHash,
    embedding_json: chunk.embeddingJson ?? null,
    created_at: chunk.createdAt ?? '',
  };
}

 




export function ftsSearch(query: string, limit = 20): FtsResult[] {
  const hits = getPortfolioRepository().search(query, limit);
  return (hits as any[]).map((hit) => ({
    id: hit.id,
    entity_id: hit.entityId,
    entity_name: hit.entityName,
    canonical_url: hit.canonicalUrl,
    chunk_type: hit.chunkType,
    title: hit.title,
    content: hit.content,
    content_hash: hit.contentHash,
    embedding_json: hit.embeddingJson ?? null,
    created_at: hit.createdAt ?? '',
    rank: hit.rank,
  }));
}

 


function sanitiseFtsQuery(raw: string): string | null {
  const tokens = raw
    .trim()
    .replace(/["""]/g, '')
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return null;
  return tokens.map((t) => `"${t}"`).join(' OR ');
}

 









export function resolveEntityUrls(ids: string[]): Map<string, { name: string; type: string; canonical_url: string }> {
  return getPortfolioRepository().resolveEntityUrls(ids) as Map<string, { name: string; type: string; canonical_url: string }>;
}

 
export function healthCheck(): { ok: boolean; entityCount: number; chunkCount: number } {
  const health = getPortfolioRepository().healthCheck();
  return {
    ok: health.ok,
    entityCount: health.entityCount,
    chunkCount: health.chunkCount,
  };
}

