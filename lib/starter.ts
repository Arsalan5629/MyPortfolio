import 'server-only';
import { readFileSync } from 'fs';
import { join } from 'path';

 


export function getStarterJson(): string {
  const path = join(process.cwd(), 'content/starter.json');
  return readFileSync(path, 'utf8');
}

 


export function getStarterConfig(): string {
  const path = join(process.cwd(), 'content/starter.config.txt');
  return readFileSync(path, 'utf8');
}
