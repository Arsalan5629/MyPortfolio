#!/usr/bin/env node
 


























import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const buildIdPath = join(here, '..', '.next', 'BUILD_ID');

const port = Number(process.argv[2] ?? 3100);
const origin = `http://localhost:${port}`;

async function main() {
  let expected;
  try {
    expected = (await readFile(buildIdPath, 'utf8')).trim();
  } catch {
    console.error(`✗ No build on disk at ${buildIdPath}. Run \`npm run build\` first.`);
    process.exit(1);
  }

  let html;
  try {
    const response = await fetch(origin, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) {
      console.error(`✗ ${origin} answered ${response.status}. Not a usable server.`);
      process.exit(1);
    }
    html = await response.text();
  } catch (error) {
    console.error(`✗ Nothing answering on ${origin} (${error.message}).`);
    console.error('  If that is expected, this check has nothing to say — start the server first.');
    process.exit(1);
  }

   
   
  if (!html.includes(expected)) {
    console.error(
      `✗ ${origin} is serving a build whose id is not ${expected}, or no longer embeds one.`,
    );
    console.error('  Restart the server:  pkill -f next-server && npm run start');
    process.exit(1);
  }

   
   
   
  const chunk = html.match(/\/_next\/static\/chunks\/[^"'\\]+\.js/)?.[0];
  if (chunk) {
    const chunkResponse = await fetch(`${origin}${chunk}`, { signal: AbortSignal.timeout(10_000) });
    if (!chunkResponse.ok) {
      console.error(`✗ ${origin} references ${chunk} but serves ${chunkResponse.status} for it.`);
      console.error('  The build directory changed under a running server. Restart it.');
      process.exit(1);
    }
  }

  console.log(`✓ ${origin} is serving the build on disk (${expected}).`);
}

await main();