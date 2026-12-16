'use client';

import { useState } from 'react';
import { Rows } from '@/components/entity/Row';
import type { ResolvedEntity } from '@/types/portfolio';
import styles from './ProjectFilters.module.css';

function categoryFor(entity: ResolvedEntity) {
  return String(('category' in entity.data ? entity.data.category : undefined) ?? 'Other');
}

export function ProjectFilters({ entities }: { entities: ResolvedEntity[] }) {
  const categories = [...new Set(entities.map(categoryFor))].sort();
  const [selected, setSelected] = useState('All');
  const filtered = selected === 'All'
    ? entities
    : entities.filter((entity) => categoryFor(entity) === selected);

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Filter projects by category">
        {['All', ...categories].map((category) => (
          <button
            key={category}
            className={styles.filter}
            type="button"
            aria-pressed={selected === category}
            onClick={() => setSelected(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <p className={styles.count} aria-live="polite">
        Showing {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
      </p>
      <Rows entities={filtered} />
    </>
  );
}
