export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "Hosted open-weight";

export type TaskType =
  | "chat"
  | "classification/extraction"
  | "summarisation"
  | "code generation"
  | "RAG/Q&A"
  | "agentic/multi-step";

export type QualityRequirement =
  | "must stay frontier"
  | "good enough is fine"
  | "cheapest that works";

export interface Workload {
  id: string;
  provider: Provider;
  model: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
  inferredFields: string[];
}

export const PROVIDERS: Provider[] = [
  "OpenAI", "Anthropic", "Google Gemini", "Mistral", "DeepSeek", "Hosted open-weight"
];

export const TASK_TYPES: TaskType[] = [
  "chat", "classification/extraction", "summarisation",
  "code generation", "RAG/Q&A", "agentic/multi-step"
];

export const QUALITY_REQUIREMENTS: QualityRequirement[] = [
  "must stay frontier", "good enough is fine", "cheapest that works"
];

export const MODEL_SUGGESTIONS: Record<Provider, string[]> = {
  "OpenAI": ["GPT-4.1", "GPT-4.1-mini", "GPT-4.1-nano"],
  "Anthropic": ["Claude Opus", "Claude Sonnet", "Claude Haiku"],
  "Google Gemini": ["Gemini Pro", "Gemini Flash", "Gemini Flash-Lite"],
  "Mistral": ["Mistral Large", "Mistral Medium", "Mistral Small"],
  "DeepSeek": ["DeepSeek Reasoner", "DeepSeek Chat", "DeepSeek distilled model"],
  "Hosted open-weight": ["Llama hosted by Groq", "Llama hosted by Together", "Qwen hosted model"]
};

export function createWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    provider: "OpenAI",
    model: MODEL_SUGGESTIONS.OpenAI[0],
    monthlyRequests: 40000,
    avgInputTokens: 1200,
    avgOutputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good enough is fine",
    repeatedPrefixPercent: 0,
    batchEligiblePercent: 0,
    inferredFields: []
  };
}
