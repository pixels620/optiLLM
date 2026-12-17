import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));

type IntakeWorkload = {
  provider: string;
  model: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: string;
  qualityRequirement: string;
  repeatedPrefixPercent: number;
  batchEligiblePercent: number;
  inferredFields: string[];
};

const allowedProviders = ["OpenAI", "Anthropic", "Google Gemini", "Mistral", "DeepSeek", "Hosted open-weight"];
const allowedTasks = ["chat", "classification/extraction", "summarisation", "code generation", "RAG/Q&A", "agentic/multi-step"];
const allowedQuality = ["must stay frontier", "good enough is fine", "cheapest that works"];

function isApiKeyConfigured(): boolean {
  const key = (process.env.OPENAI_API_KEY || "").trim();
  return key.length > 0 && key !== "your_openai_api_key_here";
}

function isNumberInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function validateWorkloads(value: unknown): IntakeWorkload[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 20) return null;

  const result: IntakeWorkload[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const w = item as Record<string, unknown>;
    if (typeof w.provider !== "string" || !allowedProviders.includes(w.provider)) return null;
    if (typeof w.model !== "string" || !w.model.trim() || w.model.length > 120) return null;
    if (!isNumberInRange(w.monthlyRequests, 1, 1_000_000_000)) return null;
    if (!isNumberInRange(w.avgInputTokens, 0, 10_000_000)) return null;
    if (!isNumberInRange(w.avgOutputTokens, 0, 10_000_000)) return null;
    if (typeof w.taskType !== "string" || !allowedTasks.includes(w.taskType)) return null;
    if (typeof w.qualityRequirement !== "string" || !allowedQuality.includes(w.qualityRequirement)) return null;
    if (!isNumberInRange(w.repeatedPrefixPercent, 0, 100)) return null;
    if (!isNumberInRange(w.batchEligiblePercent, 0, 100)) return null;

    const inferred = Array.isArray(w.inferredFields)
      ? w.inferredFields.filter((field): field is string => typeof field === "string")
      : [];
    result.push({
      provider: w.provider,
      model: w.model.trim(),
      monthlyRequests: w.monthlyRequests,
      avgInputTokens: w.avgInputTokens,
      avgOutputTokens: w.avgOutputTokens,
      taskType: w.taskType,
      qualityRequirement: w.qualityRequirement,
      repeatedPrefixPercent: w.repeatedPrefixPercent,
      batchEligiblePercent: w.batchEligiblePercent,
      inferredFields: inferred
    });
  }
  return result;
}

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "OptiLLM API is running successfully!",
    day: 2
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    service: "OptiLLM Backend",
    aiIntakeConfigured: isApiKeyConfigured()
  });
});

app.post("/api/intake/parse", async (req, res) => {
  const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";

  if (description.length < 12) {
    return res.status(400).json({ message: "Please provide a more detailed workload description." });
  }
  if (description.length > 5000) {
    return res.status(400).json({ message: "Description must be 5,000 characters or fewer." });
  }

  const apiKey = (process.env.OPENAI_API_KEY || "").trim();
  if (!isApiKeyConfigured()) {
    return res.status(503).json({
      message: "AI intake is not configured yet. Add OPENAI_API_KEY to server/.env. You can continue using the manual workload form."
    });
  }

  const systemPrompt = `You extract LLM API workloads from a user's plain-English description.
Return ONLY a JSON object with this exact shape:
{"workloads":[{"provider":"OpenAI|Anthropic|Google Gemini|Mistral|DeepSeek|Hosted open-weight","model":"string","monthlyRequests":1,"avgInputTokens":0,"avgOutputTokens":0,"taskType":"chat|classification/extraction|summarisation|code generation|RAG/Q&A|agentic/multi-step","qualityRequirement":"must stay frontier|good enough is fine|cheapest that works","repeatedPrefixPercent":0,"batchEligiblePercent":0,"inferredFields":["fieldName"]}]}
Rules:
- Extract one workload per distinct task/model combination, maximum 20.
- Use only the allowed enum values exactly.
- Never invent exact token counts or request counts. If absent, use a conservative estimate and include that field name in inferredFields.
- If provider/model is unclear, use the closest provider stated; if no provider is stated, use OpenAI and mark provider as inferred.
- Convert phrases such as "half the input is repeated" to 50; "a quarter can wait" to batchEligiblePercent 25.
- Percentages must be numbers from 0 to 100.
- For missing task type use chat and mark it inferred.
- For missing quality requirement use good enough is fine and mark it inferred.
- Do not include markdown fences or extra keys.`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: description }
        ]
      })
    });
    clearTimeout(timeout);

    if (!aiResponse.ok) {
      const errorBody = await aiResponse.json().catch(() => ({})) as { error?: { message?: string } };
      return res.status(502).json({ message: errorBody.error?.message || "The AI provider returned an error. Please use manual entry." });
    }

    const payload = await aiResponse.json() as {
      choices?: Array<{ message?: { content?: string } }>
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) return res.status(502).json({ message: "The AI returned an empty response. Please use manual entry." });

    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      return res.status(502).json({ message: "The AI response was not valid JSON. Please use manual entry." });
    }

    const candidate = (parsed as { workloads?: unknown })?.workloads;
    const validated = validateWorkloads(candidate);
    if (!validated) {
      return res.status(502).json({ message: "The AI response did not match the workload schema. Please use manual entry." });
    }

    return res.json({ workloads: validated });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return res.status(502).json({
      message: timedOut
        ? "AI intake timed out after 20 seconds. Your manual entries are still available."
        : "Could not reach the AI service. Please use manual entry."
    });
  }
});

app.listen(PORT, () => {
  console.log(`OptiLLM backend running at http://localhost:${PORT}`);
});
