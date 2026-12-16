 







import test from 'node:test';
import assert from 'node:assert/strict';
import { healthCheck, ftsSearch, getEntity, resolveEntityUrls } from '../lib/database/sqlite';

test('portfolio.db exists, is valid, and health check succeeds', () => {
  const health = healthCheck();
  assert.equal(health.ok, true, 'database health check must be ok');
  assert.ok(health.entityCount > 0, `must have indexed entities (got ${health.entityCount})`);
  assert.ok(health.chunkCount > 0, `must have generated chunks (got ${health.chunkCount})`);
});

test('FTS5 retrieves exact technical terms properly', () => {
  const pythonHits = ftsSearch('Python', 5);
  assert.ok(pythonHits.length > 0, 'Python search should return matches');
  assert.ok(
    pythonHits.some((h) => h.content.toLowerCase().includes('python') || h.title.toLowerCase().includes('python')),
    'Results must mention Python',
  );

  const fastapiHits = ftsSearch('FastAPI', 5);
  assert.ok(fastapiHits.length > 0, 'FastAPI search should return matches');
  assert.ok(
    fastapiHits.some((h) => h.content.toLowerCase().includes('fastapi') || h.title.toLowerCase().includes('fastapi')),
    'Results must mention FastAPI',
  );
});

test('FTS5 retrieves core projects and entities (VisionDetect AI, QBS)', () => {
  const visionDetectHits = ftsSearch('VisionDetect AI', 5);
  assert.ok(visionDetectHits.length > 0, 'VisionDetect AI search must return hits');
  assert.ok(
    visionDetectHits.some((h) => h.entity_id === 'proj-visiondetect-ai' || h.title.includes('VisionDetect AI')),
    'VisionDetect AI search must return a matching project record',
  );

  const qbsHits = ftsSearch('QBS', 5);
  assert.ok(qbsHits.length > 0, 'QBS search must return hits');
  assert.ok(
    qbsHits.some((h) => h.entity_id.includes('qbs') || h.content.includes('QBS')),
    'QBS must return relevant records',
  );
});

test('Canonical URL lookup resolves verified entity IDs without inventing URLs', () => {
  const resolved = resolveEntityUrls([
    'proj-visiondetect-ai',
    'sk-python',
    'exp-qbs-internship',
    'fake-project',
    'https://malicious.example.com',
  ]);

   
  assert.equal(resolved.has('proj-visiondetect-ai'), true);
  assert.equal(resolved.get('proj-visiondetect-ai')?.canonical_url, '/projects/visiondetect-ai');

  assert.equal(resolved.has('sk-python'), true);
  assert.equal(resolved.get('sk-python')?.canonical_url, '/skills/python');

  assert.equal(resolved.has('exp-qbs-internship'), true);
  assert.equal(resolved.get('exp-qbs-internship')?.canonical_url, '/experience/qbs-co-internship');

   
  assert.equal(resolved.has('fake-project'), false, 'fake-project ID must be discarded');
  assert.equal(resolved.has('https://malicious.example.com'), false, 'Injected URL must be discarded');
});

test('Missing technology yields no hallucinated entities (e.g. Rust, AWS Lambda)', () => {
   
  const rustHits = ftsSearch('Rust', 10);
  const falseMatches = rustHits.filter((h) => h.content.toLowerCase().split(/\W+/).includes('rust'));
  assert.equal(falseMatches.length, 0, 'Rust should not be found as a technology in the portfolio');
});

test('SQLite database and public/data/vectors.json contain valid pre-computed embeddings', async () => {
  const { readFileSync } = await import('node:fs');
  const { resolve } = await import('node:path');
  const Database = (await import('better-sqlite3')).default;

  const db = new Database(resolve(process.cwd(), 'portfolio.db'), { readonly: true });
  const row = db.prepare('SELECT embedding_json FROM chunks WHERE embedding_json IS NOT NULL LIMIT 1').get() as { embedding_json: string } | undefined;
  const embeddedChunkCount = db.prepare('SELECT COUNT(*) AS count FROM chunks WHERE embedding_json IS NOT NULL').get() as { count: number };
  db.close();

  assert.ok(row, 'at least one chunk must have embedding_json');
  const parsed = JSON.parse(row.embedding_json);
  assert.ok(Array.isArray(parsed));
  assert.equal(parsed.length, 384, 'all-MiniLM-L6-v2 Embedding vectors must have exactly 384 dimensions');

  const vectorsRaw = readFileSync(resolve(process.cwd(), 'public/data/vectors.json'), 'utf-8');
  const vectors = JSON.parse(vectorsRaw);
  assert.ok(Array.isArray(vectors) && vectors.length > 0, 'public/data/vectors.json must contain pre-computed vectors');
  assert.equal(vectors.length, embeddedChunkCount.count, 'public vector index must match embedded chunks in the database');
  assert.equal(vectors[0].vector.length, 384, 'Vector array elements must be 384 dimensions');
});

