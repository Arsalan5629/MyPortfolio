 







import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { validatePortfolio } from '../lib/validate';
import { buildGraph, evidenceForSkill, hrefFor } from '../lib/graph';
import { buildIndex, search } from '../lib/search';
import type { Portfolio } from '../types/portfolio';

const raw = readFileSync(resolve(process.cwd(), 'content/portfolio.json'), 'utf8');
const parsed = validatePortfolio(JSON.parse(raw));
assert.ok(parsed.ok, 'example content must be valid before the graph can be tested');
const portfolio: Portfolio = parsed.data;
const graph = buildGraph(portfolio);

test('every entity in the content file is indexed by kind and by slug', () => {
  for (const product of portfolio.products) {
    assert.ok(graph.get('products', product.slug), `products/${product.slug} is missing`);
    assert.ok(graph.get('products', product.id), `products#${product.id} is missing`);
  }
  assert.equal(graph.list('products').length, portfolio.products.length);
});

test('the example content contains no dangling references', () => {
  assert.deepEqual(graph.warnings, []);
});

test('a dangling reference is reported, not thrown', () => {
  const broken = structuredClone(portfolio);
  broken.projects[0]!.relatedSkills = ['a-skill-that-does-not-exist'];
  const result = validatePortfolio(broken);
  assert.ok(result.ok);

  const brokenGraph = buildGraph(result.data);
  assert.ok(brokenGraph.warnings.some((warning) => warning.includes('a-skill-that-does-not-exist')));

  const entity = brokenGraph.get('projects', broken.projects[0]!.slug);
  assert.ok(entity, 'the entity itself must still resolve');
  assert.ok(entity.danglingRefs.some((ref) => ref === 'relatedSkills: a-skill-that-does-not-exist'));
  assert.ok(
    brokenGraph.neighbours(entity).every((edge) => edge.href && edge.name),
    'a dangling reference is dropped from the edges, not rendered as a broken link',
  );
});

test('relationships are navigable in both directions', () => {
  const testPortfolio = structuredClone(portfolio);
  if (!testPortfolio.projects.some((project) => (project.relatedSkills ?? []).length > 0)) {
    testPortfolio.projects[0]!.relatedSkills = [testPortfolio.skills[0]!.id];
  }
  const testGraph = buildGraph(testPortfolio);
  const withSkills = testPortfolio.projects.find((project) => (project.relatedSkills ?? []).length > 0)!;

  const skillId = withSkills.relatedSkills![0]!;
  const skill = testGraph.get('skills', skillId);
  assert.ok(skill, `skill ${skillId} should resolve`);

  const backlinks = testGraph.neighbours(skill).map((edge) => edge.id);
  assert.ok(backlinks.includes(withSkills.id), 'the product should appear as a backlink on the skill');
});

test('skill evidence answers "where was this actually used"', () => {
  const testPortfolio = structuredClone(portfolio);
  if (!testPortfolio.skills.some((candidate) => testPortfolio.projects.some((project) => (project.relatedSkills ?? []).includes(candidate.id)))) {
    testPortfolio.projects[0]!.relatedSkills = [testPortfolio.skills[0]!.id];
  }
  const testGraph = buildGraph(testPortfolio);
  const skill = testPortfolio.skills.find((candidate) =>
    testPortfolio.projects.some((project) => (project.relatedSkills ?? []).includes(candidate.id)),
  )!;
  assert.ok(skill);

  const evidence = evidenceForSkill(testGraph, skill.id);
  assert.ok(evidence.length > 0);
  assert.ok(evidence.every((edge) => edge.kind !== 'skills'), 'a skill is not evidence for itself');
});

test('siblings give every entity a previous and a next without wrapping off the ends', () => {
  const list = graph.list('projects');
  assert.ok(list.length >= 2, 'the portfolio needs at least two projects for this test');

  const first = graph.siblings(list[0]!);
  const last = graph.siblings(list[list.length - 1]!);

  assert.equal(first.previous, undefined);
  assert.equal(first.next?.data.slug, list[1]!.data.slug);
  assert.equal(last.next, undefined);
});

test('hrefs are stable and match the routing table', () => {
  assert.equal(hrefFor('products', 'sample-product'), '/products/sample-product');
  assert.equal(hrefFor('research', 'identity-drift'), '/research/identity-drift');
});

test('search finds entities by name and reports their kind', () => {
  const index = buildIndex(portfolio);
  const target = portfolio.projects[0]!;

  const results = search(index, target.name);
  assert.ok(results.length > 0);
  assert.equal(results[0]!.id, target.id);
  assert.equal(results[0]!.kind, 'projects');
  assert.equal(results[0]!.href, `/projects/${target.slug}`);
});

test('search matches on technologies, not only titles', () => {
  const index = buildIndex(portfolio);
  const technology = portfolio.projects.flatMap((project) => project.technologies ?? [])[0];
  assert.ok(technology, 'the portfolio should list project technologies');
  assert.ok(search(index, technology).length > 0);
});

test('search returns nothing for nonsense rather than everything', () => {
  const index = buildIndex(portfolio);
  assert.equal(search(index, 'zzzqqqxxx').length, 0);
});
