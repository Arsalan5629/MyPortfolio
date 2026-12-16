 











 







export function normaliseTerm(raw: string): string {
  return raw
    .toLowerCase()
     
    .replace(/[‘’]/g, "'")
     
     
    .replace(/[^a-z0-9+.#\-/_ ]/g, ' ')
     
     
    .replace(/[-/_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

 





export function squashed(raw: string): string {
  return normaliseTerm(raw).replace(/[\s.]/g, '');
}
