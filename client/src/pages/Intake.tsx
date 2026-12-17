import { useEffect, useMemo, useState } from "react";
import {
  createWorkload, MODEL_SUGGESTIONS, PROVIDERS, QUALITY_REQUIREMENTS, TASK_TYPES,
  type Provider, type Workload
} from "../types/workload";
import { parseWorkloadDescription } from "../services/intakeApi";

const STORAGE_KEY = "optillm-day2-workloads";

export default function Intake() {
  const [workloads, setWorkloads] = useState<Workload[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as Workload[] : [createWorkload()];
    } catch {
      return [createWorkload()];
    }
  });
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
  }, [workloads]);

  const totalRequests = useMemo(
    () => workloads.reduce((sum, item) => sum + item.monthlyRequests, 0),
    [workloads]
  );

  function updateWorkload<K extends keyof Workload>(
    id: string, key: K, value: Workload[K]
  ) {
    setWorkloads(current => current.map(item =>
      item.id === id ? { ...item, [key]: value, inferredFields: item.inferredFields.filter(f => f !== key) } : item
    ));
  }

  function addWorkload() {
    setWorkloads(current => [...current, createWorkload()]);
    setMessage("");
  }

  function removeWorkload(id: string) {
    setWorkloads(current => current.length > 1 ? current.filter(item => item.id !== id) : current);
  }

  async function handleAiIntake() {
    if (description.trim().length < 12) {
      setMessageType("error");
      setMessage("Please describe your workload in a little more detail.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const extracted = await parseWorkloadDescription(description.trim());
      setWorkloads(current => [...current.filter(item => item.monthlyRequests > 0), ...extracted]);
      setMessageType("success");
      setMessage(`${extracted.length} workload${extracted.length === 1 ? "" : "s"} extracted. Review and edit the highlighted inferred values before continuing.`);
    } catch (error) {
      setMessageType("error");
      setMessage(error instanceof Error ? `${error.message} Your existing manual entries are still available.` : "AI intake failed. Please use the manual form.");
    } finally {
      setLoading(false);
    }
  }

  function clearSavedWorkloads() {
    const confirmed = window.confirm("Clear all saved workloads and start again?");
    if (confirmed) {
      setWorkloads([createWorkload()]);
      setDescription("");
      setMessage("Your workload list has been reset.");
      setMessageType("info");
    }
  }

  return (
    <section className="intake" id="analyzer">
      <div className="app-shell">
      <section className="intro">
        <p className="eyebrow">STEP 1 · WORKLOAD INTAKE</p>
        <h1>Tell us how you use <span>AI.</span></h1>
        <p className="intro-copy">Add the workloads behind your LLM bill. We'll use these details in the next step to estimate where you can save.</p>
        <div className="summary-strip">
          <div><strong>{workloads.length}</strong><span>Workload lines</span></div>
          <div><strong>{totalRequests.toLocaleString("en-IN")}</strong><span>Requests / month</span></div>
          <div><strong>Saved locally</strong><span>Persists after refresh</span></div>
        </div>
      </section>

      <section className="ai-panel">
        <div className="panel-heading">
          <div><span className="sparkle">✦</span><h2>Describe it in plain English</h2></div>
          <span className="optional-tag">AI-assisted</span>
        </div>
        <p className="muted">Example: “We run a support chatbot on OpenAI, around 40,000 requests each month. Each request has about 1,200 input tokens and 500 output tokens. Half can wait until tomorrow.”</p>
        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          placeholder="Describe your LLM usage here..."
          rows={4}
          maxLength={5000}
        />
        <div className="ai-actions">
          <small>{description.length}/5000 characters · Your text is sent to your backend for extraction.</small>
          <button className="primary-button" onClick={handleAiIntake} disabled={loading || !description.trim()}>
            {loading ? "Extracting..." : "Extract workloads"}
          </button>
        </div>
        {message && <div className={`notice ${messageType}`} role="status">{message}</div>}
      </section>

      <div className="section-title">
        <div><p className="eyebrow">YOUR USAGE</p><h2>Workload details</h2></div>
        <button className="secondary-button" onClick={addWorkload}>＋ Add workload</button>
      </div>

      <section className="workload-list">
        {workloads.map((item, index) => (
          <article className="workload-card" key={item.id}>
            <div className="card-topline">
              <div className="workload-title"><span className="number">{String(index + 1).padStart(2, "0")}</span><h3>Workload {index + 1}</h3></div>
              <button className="remove-button" onClick={() => removeWorkload(item.id)} disabled={workloads.length === 1}>Remove</button>
            </div>

            <div className="form-grid">
              <label>Provider
                <select value={item.provider} onChange={e => {
                  const provider = e.target.value as Provider;
                  setWorkloads(current => current.map(w => w.id === item.id ? {
                    ...w, provider, model: MODEL_SUGGESTIONS[provider][0], inferredFields: w.inferredFields.filter(f => f !== "provider" && f !== "model")
                  } : w));
                }}>
                  {PROVIDERS.map(provider => <option key={provider}>{provider}</option>)}
                </select>
              </label>

              <label>Model
                <input list={`models-${item.id}`} value={item.model} onChange={e => updateWorkload(item.id, "model", e.target.value)} placeholder="Enter model name" />
                <datalist id={`models-${item.id}`}>
                  {MODEL_SUGGESTIONS[item.provider].map(model => <option key={model} value={model} />)}
                </datalist>
                <small>Suggestions are editable; verify exact model IDs before pricing.</small>
              </label>

              <label>Requests per month
                <input type="number" min="1" value={item.monthlyRequests} onChange={e => updateWorkload(item.id, "monthlyRequests", Math.max(1, Number(e.target.value)))} />
              </label>
              <label>Average input tokens / request
                <input type="number" min="0" value={item.avgInputTokens} onChange={e => updateWorkload(item.id, "avgInputTokens", Math.max(0, Number(e.target.value)))} />
              </label>
              <label>Average output tokens / request
                <input type="number" min="0" value={item.avgOutputTokens} onChange={e => updateWorkload(item.id, "avgOutputTokens", Math.max(0, Number(e.target.value)))} />
              </label>
              <label>Task type
                <select value={item.taskType} onChange={e => updateWorkload(item.id, "taskType", e.target.value as Workload["taskType"])}>
                  {TASK_TYPES.map(task => <option key={task}>{task}</option>)}
                </select>
              </label>
              <label>Quality requirement
                <select value={item.qualityRequirement} onChange={e => updateWorkload(item.id, "qualityRequirement", e.target.value as Workload["qualityRequirement"])}>
                  {QUALITY_REQUIREMENTS.map(value => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label>Repeated input prefix
                <div className="input-suffix"><input type="number" min="0" max="100" value={item.repeatedPrefixPercent} onChange={e => updateWorkload(item.id, "repeatedPrefixPercent", Math.min(100, Math.max(0, Number(e.target.value))))} /><span>%</span></div>
                <small>Share of input tokens repeated across requests.</small>
              </label>
              <label>Requests that can wait 24 hours
                <div className="input-suffix"><input type="number" min="0" max="100" value={item.batchEligiblePercent} onChange={e => updateWorkload(item.id, "batchEligiblePercent", Math.min(100, Math.max(0, Number(e.target.value))))} /><span>%</span></div>
                <small>Share eligible for batch processing.</small>
              </label>
            </div>

            {item.inferredFields.length > 0 && (
              <div className="inferred-note">✦ AI inferred: {item.inferredFields.join(", ")}. Please review these values.</div>
            )}
          </article>
        ))}
      </section>

      <footer className="page-footer">
        <div><strong>Day 2 · Workload intake</strong><p>Your entries are stored in this browser. No cost estimates are calculated yet.</p></div>
        <button className="text-button" onClick={clearSavedWorkloads}>Reset workloads</button>
      </footer>
      </div>
    </section>
  );
}
