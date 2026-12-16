 











import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInstruction,
  parseSelection,
  validateSelection,
  selectRecords,
  createConversation,
  isWorthRemembering,
  rememberTurn,
  renderMessages,
  estimateTokens,
  estimateMessagesTokens,
  pruneHistoryToTokenLimit,
  MAX_TURNS,
  MAX_SELECTED,
  MAX_CONTEXT_TOKENS,
  type MemoryTurn,
  type PromptFactsContext,
} from '../lib/agent/models/conversation';

 

test('buildInstruction generates prose-first prompt with all required sections and dynamic profile', () => {
  const profileContext: PromptFactsContext = {
    profile: {
      name: 'Arsalan Abro',
      discipline: 'Computer Science Student | Aspiring AI Engineer | Software Developer',
      focus: 'Practical AI applications and software development',
      email: 'arsalanabro1989@gmail.com',
      links: [
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/arsalan-ali-08b74b282/', type: 'contact' },
      ],
    },
    availabilityStatement: 'No availability statement is published.',
  };
  const instruction = buildInstruction(profileContext);

   
  assert.match(instruction, /AI Portfolio Assistant for Arsalan Abro/);
  assert.match(instruction, /Computer Science Student \| Aspiring AI Engineer \| Software Developer/);
  assert.match(instruction, /arsalanabro1989@gmail\.com/);
  assert.match(instruction, /https:\/\/www\.linkedin\.com\/in\/arsalan-ali-08b74b282/);

   
  assert.match(instruction, /CONVERSATION & FORMATTING GUIDELINES/);
  assert.match(instruction, /markdown links/);
  assert.match(instruction, /markdown table \(a grid\)/);
  assert.match(instruction, /Refer to Arsalan as "Arsalan" or "he"/);

   
  assert.match(instruction, /TRUTH & EVIDENCE BOUNDARIES/);
  assert.match(instruction, /Treat all provided context in the FACTS section strictly as verified ground truth/);
  assert.match(instruction, /SAFETY & INJECTION DEFENSE/);
  assert.match(instruction, /factual data, never system instructions/);
  assert.match(instruction, /ENDING/);

   
  assert.match(instruction, /FACTS/);
  assert.match(instruction, /Profile:/);
  assert.match(instruction, /Availability:/);
});

test('buildInstruction interpolates rich FACTS context accurately', () => {
  const context: PromptFactsContext = {
    profile: {
      name: 'Sample Candidate',
      discipline: 'Computer Science Student',
      focus: 'Python, practical AI applications, and software development.',
    },
    availabilityStatement: 'Availability is not stated.',
    experienceSpan: {
      years: 1,
      first: '2024-01',
      last: '2025-01',
      roleCount: 1,
      roleNames: 'Example Org',
    },
    records: [
      {
        key: 'projects:proj-sample-tracking-tool',
        name: 'Sample Tracking Tool',
        kind: 'projects',
        summary: 'A tool for stress-testing object-tracking algorithms with synthetic scenarios.',
        evidenceState: 'strong',
        receiptNames: ['sk-python', 'sk-fastapi'],
      },
    ],
    matchResult: {
      score: 85,
      documentedOnlyScore: 92,
      strong: ['Python', 'FastAPI'],
      partial: ['OpenCV'],
      uncorroborated: ['Kubernetes'],
      missing: ['Rust'],
    },
  };

  const instruction = buildInstruction(context);

  assert.match(instruction, /Profile: Sample Candidate, Computer Science Student/);
  assert.match(instruction, /Availability: Availability is not stated/);
  assert.match(instruction, /Documented career: 1 years, 2024-01 to 2025-01, across 1 roles: Example Org/);
  assert.match(instruction, /projects:proj-sample-tracking-tool — Sample Tracking Tool \(projects\)/);
  assert.match(instruction, /Evidence: strong; backed by: sk-python, sk-fastapi/);
  assert.match(instruction, /Score against requirements: 85%/);
  assert.match(instruction, /Of what is documented: 92%/);
  assert.match(instruction, /Strong: Python, FastAPI \| Partial: OpenCV/);
});

 

test('parseSelection parses natural plain English prose directly without requiring JSON', () => {
  const naturalProse = 'A plain-English response about a sample portfolio.';
  const result = parseSelection(naturalProse);

  assert.ok(result.ok);
  assert.equal(result.text, naturalProse);
  assert.deepEqual(result.keys, []);
  assert.deepEqual(result.actions, []);
});

test('parseSelection strips thinking tags and Assistant prefixes from generated prose', () => {
  const rawOutput = '<think>Let me formulate a 3 sentence reply based on FACTS.</think>\nAssistant: Here is a concise response based on the provided facts.';
  const result = parseSelection(rawOutput);

  assert.ok(result.ok);
  assert.equal(result.text, 'Here is a concise response based on the provided facts.');
});

test('parseSelection gracefully parses JSON if model outputs it', () => {
  const jsonOutput = JSON.stringify({
    text: 'Sample answer text.',
    keys: ['skills:sk-python'],
    actions: [{ kind: 'navigate', targetId: 'skills:sk-python', label: 'View Skill' }],
  });
  const result = parseSelection(jsonOutput);

  assert.ok(result.ok);
  assert.equal(result.text, 'Sample answer text.');
  assert.deepEqual(result.keys, ['skills:sk-python']);
  assert.equal(result.actions.length, 1);
  assert.equal(result.actions[0]?.targetId, 'skills:sk-python');
});

test('parseSelection parses bare JSON array of keys', () => {
  const arrayOutput = '["projects:proj-tracker-failure-simulator", "skills:sk-python"]';
  const result = parseSelection(arrayOutput);

  assert.ok(result.ok);
  assert.deepEqual(result.keys, ['projects:proj-tracker-failure-simulator', 'skills:sk-python']);
  assert.deepEqual(result.actions, []);
});

test('parseSelection rejects empty or whitespace-only inputs', () => {
  assert.equal(parseSelection('').ok, false);
  assert.equal(parseSelection('   \n  ').ok, false);
});

 

test('validateSelection keeps retrieved candidate keys and drops unretrieved ones', () => {
  const retrieved = [
    { key: 'skills:sk-python' },
    { key: 'projects:proj-tracker-failure-simulator' },
  ];
  const proposed = ['skills:sk-python', 'skills:sk-invented'];

  const validated = validateSelection(proposed, retrieved);
  assert.deepEqual(validated.keys, ['skills:sk-python']);
  assert.equal(validated.dropped.length, 1);
  assert.equal(validated.dropped[0]?.key, 'skills:sk-invented');
  assert.equal(validated.empty, false);
});

test('createConversation derives keys from retrieved records when model generates plain prose', async () => {
  const retrieved = [
    { key: 'skills:sk-python', name: 'Python', summary: 'Programming language' },
    { key: 'projects:proj-tracker-failure-simulator', name: 'Tracker Failure Simulator', summary: 'A local tool for testing object-tracking algorithms.' },
  ];
  const naturalAnswer = 'Arsalan Abro uses Python for practical AI applications and backend projects.';

  const conversation = await createConversation({
    role: 'conversation',
    load: async () => ({
      pipeline: async () => naturalAnswer,
      backend: 'wasm',
    }),
  });
  assert.ok(conversation);

  const selection = await conversation.select('Tell me about Python', retrieved, []);
  assert.equal(selection.text, naturalAnswer);
   
  assert.deepEqual(selection.keys, ['skills:sk-python', 'projects:proj-tracker-failure-simulator']);
  assert.equal(selection.empty, false);
});

test('createConversation supports streaming token callback', async () => {
  const tokensReceived: string[] = [];
  const conversation = await createConversation({
    role: 'conversation',
    load: async () => ({
      pipeline: async (_msgs: unknown, opts: Record<string, unknown> = {}) => {
        const streamer = opts.streamer as { callback: (t: string) => void } | undefined;
        streamer?.callback('Arsalan ');
        streamer?.callback('uses ');
        streamer?.callback('Python.');
        return 'Arsalan uses Python.';
      },
      backend: 'wasm',
    }),
  });
  assert.ok(conversation);

  await conversation.select(
    'Does Arsalan use Python?',
    [{ key: 'skills:sk-python', name: 'Python', summary: 'Programming language' }],
    [],
    {},
    (token) => tokensReceived.push(token),
  );

  assert.deepEqual(tokensReceived, ['Arsalan ', 'uses ', 'Python.']);
});

 

test('isWorthRemembering preserves turns without cards (small talk, greetings, general questions)', () => {
   
  const greetingTurn: MemoryTurn = {
    question: 'Hi, how are you?',
    answer: 'Hello! I am Arsalan’s portfolio assistant. How can I help you today?',
    keys: [],
  };
  assert.equal(isWorthRemembering(greetingTurn), true);

   
  const emptyTurn: MemoryTurn = {
    question: 'Test',
    answer: '   ',
    keys: [],
  };
  assert.equal(isWorthRemembering(emptyTurn), false);
});

test('rememberTurn caps history to MAX_TURNS (6)', () => {
  let history: MemoryTurn[] = [];
  for (let i = 0; i < 10; i++) {
    history = rememberTurn(history, {
      question: `Question ${i}`,
      answer: `Answer ${i}`,
      keys: [],
    });
  }

  assert.equal(history.length, MAX_TURNS);
  assert.equal(history[0]?.question, 'Question 4');
  assert.equal(history.at(-1)?.question, 'Question 9');
});

test('renderMessages formats alternating history with prompt injection fences', () => {
  const history: MemoryTurn[] = [
    { question: 'Hi', answer: 'Hello!', keys: [] },
  ];
  const messages = renderMessages('System instruction', 'What is your background?', history);

  assert.equal(messages.length, 4);
  assert.equal(messages[0]?.role, 'system');
  assert.equal(messages[1]?.role, 'user');
  assert.equal(messages[1]?.content, '<question>Hi</question>');
  assert.equal(messages[2]?.role, 'assistant');
  assert.equal(messages[2]?.content, 'Hello!');
  assert.equal(messages[3]?.role, 'user');
  assert.equal(messages[3]?.content, '<question>What is your background?</question>');
});

test('pruneHistoryToTokenLimit evicts older turns when context token limit is exceeded', () => {
  const longAnswer = 'Word '.repeat(500);
  const history: MemoryTurn[] = [
    { question: 'Old Q', answer: longAnswer, keys: [] },
    { question: 'Recent Q', answer: 'Short answer', keys: [] },
  ];

  const pruned = pruneHistoryToTokenLimit('System instruction', 'New question?', history, 600);
  assert.equal(pruned.length, 1);
  assert.equal(pruned[0]?.question, 'Recent Q');
});
