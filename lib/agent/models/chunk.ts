 












































 
export const E5_MAX_TOKENS = 512;

 







const CHARS_PER_TOKEN = 3.5;

 
export const TARGET_CHUNK_TOKENS = 380;

 
export const OVERLAP_TOKENS = 60;

 
export const PASSAGE_PREFIX = 'passage: ';
export const QUERY_PREFIX = 'query: ';

export interface Chunk {
   
  readonly recordKey: string;
   
  readonly index: number;
   
  readonly text: string;
   
  readonly tokens: number;
}

 
function charsFor(tokens: number): number {
  return Math.floor(tokens * CHARS_PER_TOKEN);
}

 







interface Unit {
  text: string;
  hard: boolean;
}

function units(text: string): Unit[] {
  const blocks = text.split(/\n{2,}/);
  const result: Unit[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

     
     
    const pieces = trimmed.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/);
    if (pieces.length === 1) {
      result.push({ text: trimmed, hard: true });
      continue;
    }
    for (const piece of pieces) {
      const text = piece.trim();
      if (text) result.push({ text, hard: false });
    }
     
    result.push({ text: '', hard: true });
  }

  return result.filter((unit) => unit.text.length > 0);
}

 






function pack(units: Unit[], limit: number): string[] {
  const chunks: string[] = [];
  let current = '';

  const flush = (): void => {
    if (current.trim()) chunks.push(current.trim());
    current = '';
  };

  for (const unit of units) {
    if (unit.text.length > limit) {
      flush();
      for (const part of splitOnWords(unit.text, limit)) chunks.push(part);
      continue;
    }

    const candidate = current ? `${current} ${unit.text}` : unit.text;
    if (candidate.length > limit && current) {
      flush();
      current = unit.text;
    } else {
      current = candidate;
    }

     
     
    if (unit.hard) flush();
  }

  flush();
  return chunks;
}

function splitOnWords(text: string, limit: number): string[] {
  const parts: string[] = [];
  let current = '';

  for (const word of text.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > limit && current) {
      parts.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);

   
   
   
  return parts;
}

 
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}



export function chunkRecord(recordKey: string, text: string): Chunk[] {
  const clean = text.trim();
  if (!clean) return [];

  const limit = charsFor(TARGET_CHUNK_TOKENS);
  const overlapChars = charsFor(OVERLAP_TOKENS);
  const pieces = pack(units(clean), limit);

  const result: Chunk[] = [];
  for (let index = 0; index < pieces.length; index += 1) {
    const piece = pieces[index];
    if (piece === undefined) continue;
    let body = piece;

     
     
     
    if (index > 0 && overlapChars > 0) {
      const previous = pieces[index - 1];
      const tail = previous === undefined ? '' : previous.slice(-overlapChars);
      if (tail.trim()) body = `${tail.trim()} ${body}`;
    }

    result.push({
      recordKey,
      index,
      text: body,
      tokens: estimateTokens(body),
    });
  }

  return result;
}

 
export function chunkAll(
  records: readonly { key: string; text: string }[],
): Chunk[] {
  return records.flatMap((record) => chunkRecord(record.key, record.text));
}



export function oversizedChunks(chunks: readonly Chunk[]): Chunk[] {
  return chunks.filter((chunk) => chunk.tokens + estimateTokens(PASSAGE_PREFIX) > E5_MAX_TOKENS);
}

 
export function countChunks(records: readonly { key: string; text: string }[]): number {
  return chunkAll(records).length;
}
