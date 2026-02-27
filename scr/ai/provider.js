// ═══════════════════════════════════════════════════════════════
// src/ai/provider.js
// Universal AI provider — swap between OpenAI, Groq, OpenRouter,
// Together AI or Ollama by changing AI_PROVIDER in .env
// ═══════════════════════════════════════════════════════════════
const OpenAI = require('openai');

// ── Provider configs ────────────────────────────────────────────
const PROVIDERS = {

  // ── OpenAI ────────────────────────────────────────────────────
  // Paid. Best quality. gpt-4o-mini is cheap and very good.
  // https://platform.openai.com/api-keys
  openai: {
    name:     'OpenAI',
    baseURL:  'https://api.openai.com/v1',
    apiKey:   () => process.env.OPENAI_API_KEY,
    model:    () => process.env.OPENAI_MODEL || 'gpt-4o-mini',
    free:     false,
    notes:    'gpt-4o-mini ~$0.0002/req · gpt-4o ~$0.005/req',
  },

  // ── Groq ──────────────────────────────────────────────────────
  // FREE. Insanely fast (300+ tokens/sec). Uses open-source models.
  // Best free option for development and production.
  // https://console.groq.com
  groq: {
    name:     'Groq',
    baseURL:  'https://api.groq.com/openai/v1',
    apiKey:   () => process.env.GROQ_API_KEY,
    model:    () => process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    free:     true,
    notes:    'Free tier: 14,400 req/day · 500k tokens/day',
  },

  // ── OpenRouter ────────────────────────────────────────────────
  // $1 free credit. Access to 100+ models including Claude, GPT-4,
  // Gemini, Llama etc. Great for testing different models.
  // https://openrouter.ai/keys
  openrouter: {
    name:     'OpenRouter',
    baseURL:  'https://openrouter.ai/api/v1',
    apiKey:   () => process.env.OPENROUTER_API_KEY,
    model:    () => process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct',
    free:     false,
    notes:    '$1 free credit · access to Claude, GPT-4, Gemini, Llama',
    extraHeaders: {
      'HTTP-Referer': 'https://pivot-intel.app',
      'X-Title':      'Pivot Intel',
    },
  },

  // ── Together AI ───────────────────────────────────────────────
  // $1 free credit. Good selection of open-source models.
  // https://api.together.xyz/settings/api-keys
  together: {
    name:     'Together AI',
    baseURL:  'https://api.together.xyz/v1',
    apiKey:   () => process.env.TOGETHER_API_KEY,
    model:    () => process.env.TOGETHER_MODEL || 'meta-llama/Llama-3-70b-chat-hf',
    free:     false,
    notes:    '$1 free credit · good open-source model selection',
  },

  // ── Ollama (fully local, no internet) ─────────────────────────
  // 100% FREE. Runs on your machine. No API key needed.
  // Install: https://ollama.com
  // Then run: ollama pull llama3.2
  // Warning: slow on CPU, needs a decent machine
  ollama: {
    name:     'Ollama (Local)',
    baseURL:  () => `${process.env.OLLAMA_BASE_URL || 'http://localhost:11434'}/v1`,
    apiKey:   () => 'ollama',           // placeholder, not used
    model:    () => process.env.OLLAMA_MODEL || 'llama3.2',
    free:     true,
    notes:    'Fully local — no internet, no cost, needs local install',
  },
};

// ── Build the client ────────────────────────────────────────────
function buildClient() {
  const providerKey = (process.env.AI_PROVIDER || 'groq').toLowerCase();
  const provider    = PROVIDERS[providerKey];

  if (!provider) {
    console.error(`❌ Unknown AI_PROVIDER: "${providerKey}". Valid options: ${Object.keys(PROVIDERS).join(', ')}`);
    process.exit(1);
  }

  const baseURL = typeof provider.baseURL === 'function' ? provider.baseURL() : provider.baseURL;
  const apiKey  = provider.apiKey();
  const model   = provider.model();

  if (!apiKey || apiKey.includes('your-')) {
    console.error(`❌ Missing API key for provider "${providerKey}". Check your .env file.`);
    if (providerKey !== 'ollama') process.exit(1);
  }

  const clientOptions = { apiKey, baseURL };
  if (provider.extraHeaders) {
    clientOptions.defaultHeaders = provider.extraHeaders;
  }

  return {
    client:   new OpenAI(clientOptions),
    model,
    provider: { ...provider, key: providerKey },
  };
}

// ── Singleton ───────────────────────────────────────────────────
const { client: aiClient, model: AI_MODEL, provider: ACTIVE_PROVIDER } = buildClient();

function logProviderInfo() {
  const free = ACTIVE_PROVIDER.free ? '✅ FREE' : '💳 PAID';
  console.log(`🤖 AI Provider : ${ACTIVE_PROVIDER.name} (${free})`);
  console.log(`📦 Model       : ${AI_MODEL}`);
  console.log(`💡 Notes       : ${ACTIVE_PROVIDER.notes}`);
}

module.exports = { aiClient, AI_MODEL, ACTIVE_PROVIDER, logProviderInfo };