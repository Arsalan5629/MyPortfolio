 





import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { getGreetingMessage } from '../components/agent/parts/greetings';

test('greetings contain accurate model descriptions and no JDK typos', () => {
  const defaultGreeting = getGreetingMessage();
  assert.ok(!defaultGreeting.includes('JDK'), 'must not contain JDK typo');

  const embeddingGreeting = getGreetingMessage('embedding');
  assert.match(embeddingGreeting, /384-dimensional|all-MiniLM-L6-v2/);
  assert.ok(!embeddingGreeting.includes('1024-dimensional'));

  const qwenGreeting = getGreetingMessage('conversation');
  assert.match(qwenGreeting, /Qwen2\.5 0\.5B/);
});

test('AgentWidget source verifies UI disable states and startModel boolean contract', () => {
  const widgetSource = readFileSync(
    resolve(process.cwd(), 'components/agent/AgentWidget.tsx'),
    'utf8',
  );

   
  assert.match(
    widgetSource,
    /onClick=\{\(\) => void ask\(suggestion\)\}\s*disabled=\{busy \|\| isDownloading\}/,
    'suggestion chips must be disabled while busy or downloading',
  );

   
  assert.match(
    widgetSource,
    /className=\{styles\.contextResetBtn\}\s*disabled=\{busy \|\| isDownloading\}/,
    'clear context must be disabled while busy or downloading',
  );

   
  assert.match(
    widgetSource,
    /disabled=\{isDownloading \|\| busy\}/,
    'model picker trigger must be disabled while busy or downloading',
  );

   
  assert.match(
    widgetSource,
    /const startModel = useCallback\(\(\): Promise<boolean>/,
    'startModel must return Promise<boolean>',
  );
  assert.match(
    widgetSource,
    /startModel\(\)\.then\(\(ok\) => \{\s*if \(ok/,
    'startChat must chain on startModel returning true',
  );

   
  assert.match(
    widgetSource,
    /inputRef\.current\?\.focus\(\)/,
    'inputRef must be refocused',
  );

   
  assert.match(widgetSource, /Xenova\/all-MiniLM-L6-v2/);
  assert.match(widgetSource, /onnx-community\/Qwen2\.5-0\.5B-Instruct/);
  assert.match(widgetSource, /onnx-community\/SmolLM2-360M-Instruct-ONNX/);
  assert.doesNotMatch(widgetSource, /SmolLM2-360M-Portfolio-ONNX|smollm2_portfolio_custom|nouman/);
  assert.ok(!widgetSource.includes('Qwen3.5-0.8B'), 'stale Qwen 0.8B must not be present in model list');
});

test('AgentWidget maintains separate engines for local LLM vs direct/embeddings', () => {
  const widgetSource = readFileSync(
    resolve(process.cwd(), 'components/agent/AgentWidget.tsx'),
    'utf8',
  );

   
  assert.match(widgetSource, /buildEngineFromKnowledge/);
  assert.match(widgetSource, /buildConversationalEngineFromKnowledge/);

   
  assert.match(widgetSource, /standardEngineRef = useRef<Engine \| null>\(null\)/);
  assert.match(widgetSource, /conversationalEngineRef = useRef<Engine \| null>\(null\)/);

   
  assert.match(widgetSource, /const isLocalLLM = selectedModelChoice === 'conversation' \|\| selectedModelChoice === 'fluent' \|\| selectedModelChoice === 'smollm'/);
  assert.match(widgetSource, /activeEngine\.answer/);
});
