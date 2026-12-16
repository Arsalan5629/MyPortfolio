 










import { promises as fs } from 'node:fs';
import { dirname, join } from 'node:path';

export interface SerializedDay {
  key: string;
  scalars: Record<string, number>;
  sectionViews: [string, number][];
  sectionDurationMs: [string, number][];
  clicksByNamespace: [string, number][];
  clicksByTarget: [string, number][];
  scroll: number[];
  exitSections: [string, number][];
  countries: [string, number][];
  devices: [string, number][];
  browsers: [string, number][];
  oss: [string, number][];
  referrers: [string, number][];
  referrerHosts: [string, number][];
  utm: [string, number][];
  perf: Record<string, [number, number]>;
  sketch: number[];
}

export interface SerializedSnapshot {
  schema: 1;
  writtenAt: number;
  deployments: {
    id: string;
    firstSeenAt: number;
    days: SerializedDay[];
  }[];
}

export interface AnalyticsStore {
  readonly kind: string;
  write(snapshot: SerializedSnapshot): Promise<void>;
  read(): Promise<SerializedSnapshot | null>;
}

export class MemoryStore implements AnalyticsStore {
  readonly kind = 'memory';
  async write(): Promise<void> {
     
  }
  async read(): Promise<SerializedSnapshot | null> {
    return null;
  }
}

export class NullStore implements AnalyticsStore {
  readonly kind = 'null';
  async write(): Promise<void> {}
  async read(): Promise<SerializedSnapshot | null> {
    return null;
  }
}

 
export class FileSnapshotStore implements AnalyticsStore {
  readonly kind = 'file';
  private dir: string;

  constructor(dir: string) {
    this.dir = dir;
  }

  private get path(): string {
    return join(this.dir, 'analytics-snapshot.json');
  }

  async write(snapshot: SerializedSnapshot): Promise<void> {
    try {
      await fs.mkdir(dirname(this.path), { recursive: true });
      const tmp = `${this.path}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(snapshot), 'utf8');
      await fs.rename(tmp, this.path);
    } catch {
       
    }
  }

  async read(): Promise<SerializedSnapshot | null> {
    try {
      const raw = await fs.readFile(this.path, 'utf8');
      const parsed = JSON.parse(raw) as SerializedSnapshot;
      if (parsed?.schema !== 1) return null;
      return parsed;
    } catch {
      return null;
    }
  }
}

export function resolveStore(): AnalyticsStore {
  const dir = process.env.ANALYTICS_SNAPSHOT_DIR?.trim();
  if (!dir) return new MemoryStore();
  return new FileSnapshotStore(dir);
}