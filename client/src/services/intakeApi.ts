import type { Workload } from "../types/workload";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

export async function parseWorkloadDescription(description: string): Promise<Workload[]> {
  const response = await fetch(`${API_BASE}/api/intake/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "AI intake could not process this description.");
  }

  if (!Array.isArray(data.workloads) || data.workloads.length === 0) {
    throw new Error("The AI did not return any workload entries. Please use the manual form.");
  }

  return data.workloads as Workload[];
}
