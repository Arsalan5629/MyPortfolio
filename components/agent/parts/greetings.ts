export const SUGGESTIONS = [
  'What systems and technologies do your projects use?',
  'What AI projects have you built?',
  'What are you currently learning?',
] as const;

export function getGreetingMessage(role?: string, candidateName?: string): string {
  const name = candidateName?.trim() || 'me';
  const defaultVariations = [
    `What do you want to know about ${name}? Share a job description or question, and I will give you a grounded, honest answer.`,
    `What would you like to explore about ${name}? Share your requirements or tech stack, and I will provide precise insights.`,
    `Curious about ${name}’s projects or interests? Ask me a question, and I will answer from the information in this portfolio.`,
    `What do you want to analyze today? Paste a job description or query, and I will evaluate ${name}’s exact fit.`,
    `Ready to assist! Ask me about ${name}’s projects, education, or documented skills.`,
  ];

  const qwen05Variations = [
    `Qwen2.5 0.5B Instruct model is ready! Ask me about ${name}’s projects and documented skills.`,
    `Loaded Qwen2.5 0.5B! Share a role or tech stack, and I will compare it with ${name}’s documented portfolio.`,
    `Qwen2.5 0.5B is active locally! What would you like to know about ${name}’s experience or projects?`,
  ];

  const smollmVariations = [
    `SmolLM2 360M Instruct model is ready! Ask me about ${name}’s projects, education, or skills.`,
    `Loaded SmolLM2 360M! Ultra-compact on-device LLM active. Ask me about ${name}’s documented work or evaluate a role fit.`,
    `SmolLM2 360M is running locally in your browser! What would you like to explore about ${name}?`,
  ];

  const embeddingVariations = [
    'All-MiniLM-L6-v2 (~23 MB) is online! Searching 384-dimensional vector space for semantic concept matches across portfolio passages.',
    `Local Semantic Search ready! Powered by all-MiniLM-L6-v2 to search ${name}’s portfolio by semantic meaning.`,
  ];

  let pool = defaultVariations;
  if (role === 'conversation') pool = qwen05Variations;
  else if (role === 'smollm') pool = smollmVariations;
  else if (role === 'embedding') pool = embeddingVariations;

  const randomIndex = Math.floor(Math.random() * pool.length);
  const selected = pool[randomIndex];
  return selected ?? `What do you want to know about ${name}? Share a job description or question, and I will give you a grounded, honest answer.`;
}
