import { useEffect, useMemo, useState } from "react";
import DynaPIN from "./components/DynaPIN";

type ExperimentCell = {
  condition: string;
  observer: string;
  trials: number;
  exact_recovery_rate: number;
  exact_recovery_ci95_lower: number;
  exact_recovery_ci95_upper: number;
  per_digit_accuracy: number;
  per_digit_accuracy_ci95_lower: number;
  per_digit_accuracy_ci95_upper: number;
  chance_exact_recovery_rate: number;
  chance_per_digit_accuracy: number;
  mean_entry_duration_ms: number;
};
type ExperimentResponse = {
  schema_version: string;
  experiment: string;
  generated_at_utc: string;
  seed: number;
  trials_per_cell: number;
  pin_length: number;
  observer_parameters: Record<string, number>;
  synthetic_data_only: boolean;
  interpretation_warning: string;
  results: ExperimentCell[];
};

const conditions = [
  ["A_fixed", "A · Fixed"],
  ["B_session_randomized", "B · Session shuffle"],
  ["C_interval_randomized", "C · Interval shuffle"],
  ["D_per_digit_randomized", "D · Per-digit shuffle"],
] as const;
const observers = [
  ["mapping_aware", "Mapping aware"],
  ["mapping_blind", "Mapping blind"],
  ["partial_knowledge", "Partial knowledge"],
  ["noisy_touch", "Noisy touch"],
  ["adaptive", "Adaptive label reader"],
] as const;
const percent = (value: number) => (value * 100).toFixed(2) + "%";

export default function App() {
  const [view, setView] = useState<"overview" | "keypad" | "research">("overview");
  const [result, setResult] = useState<ExperimentResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/data/baseline.json")
      .then((response) => {
        if (!response.ok) throw new Error(`Unable to load published results (${response.status}).`);
        return response.json() as Promise<ExperimentResponse>;
      })
      .then(setResult)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : "Unable to load published results.");
      });
  }, []);

  const adaptiveSummary = useMemo(
    () =>
      result
        ? conditions.map(([key, title]) => ({
            title,
            adaptive: result.results.find((row) => row.condition === key && row.observer === "adaptive"),
            blind: result.results.find((row) => row.condition === key && row.observer === "mapping_blind"),
          }))
        : [],
    [result],
  );

  function exportResults() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "dynapin-baseline-results.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#top" onClick={() => setView("overview")}>
          <span className="brand-mark">D</span>
          <span>DynaPIN <small>RESEARCH LAB · v0.4.0</small></span>
        </a>
        <nav aria-label="Main navigation">
          <button className={view === "overview" ? "nav active" : "nav"} onClick={() => setView("overview")}>Overview</button>
          <button className={view === "keypad" ? "nav active" : "nav"} onClick={() => setView("keypad")}>Keypad</button>
          <button className={view === "research" ? "nav active" : "nav"} onClick={() => setView("research")}>Experiments</button>
        </nav>
        <span className="live-status"><i /> STATIC RESEARCH BUILD</span>
      </header>

      {view === "overview" && (
        <section className="hero" id="top">
          <div className="hero-copy">
            <p className="kicker">DYNAMIC POSITIONAL AUTHENTICATION SYSTEM</p>
            <h1>Can a moving keypad<br /><em>move the observer's odds?</em></h1>
            <p className="lead">DynaPIN studies randomized numeric keypad layouts and how different observer assumptions affect synthetic PIN inference. Explore the interaction and inspect a reproducible Python experiment dataset.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => setView("keypad")}>Explore the keypad ↗</button>
              <button className="quiet" onClick={() => setView("research")}>View published results</button>
            </div>
            <p className="hero-note">A research question, not a security claim.</p>
          </div>
          <div className="hero-panel">
            <div className="panel-top"><span>MODEL SPACE</span><span>4 × 5 GRID</span></div>
            <div className="mini-grid">
              {["Fixed", "Session", "Interval", "Per digit"].map((name, i) => (
                <div key={name}><b>{String.fromCharCode(65 + i)}</b><span>{name}</span></div>
              ))}
            </div>
            <div className="panel-rule" />
            <div className="panel-bottom"><span>4 CONDITIONS</span><strong>20 EXPERIMENT CELLS</strong></div>
          </div>
        </section>
      )}

      {view === "keypad" && (
        <section className="workspace">
          <div className="section-heading">
            <p className="kicker">INTERACTIVE COMPONENT</p>
            <h2>Randomized keypad</h2>
            <p>Explore the reference UI lifecycle. The callback is a local no-op and does not authenticate anyone.</p>
          </div>
          <DynaPIN pinLength={4} minIntervalMs={1500} maxIntervalMs={3500} onSubmit={async () => new Promise((resolve) => window.setTimeout(resolve, 250))} />
        </section>
      )}

      {view === "research" && (
        <section className="workspace research">
          <div className="section-heading">
            <p className="kicker">PUBLISHED SYNTHETIC EXPERIMENT</p>
            <h2>Observer model results</h2>
            <p>Read-only baseline generated by the Python research engine. The static application does not run a server-side experiment.</p>
          </div>
          <div className="lab-layout">
            <aside className="controls">
              <div className="control-title"><span>DATASET PROVENANCE</span><span>01 / CONFIG</span></div>
              {result ? (
                <>
                  <p><strong>{result.trials_per_cell.toLocaleString()}</strong> trials per condition-observer cell</p>
                  <p><strong>{result.results.length}</strong> experiment cells</p>
                  <p><strong>{result.pin_length}</strong> digits per synthetic PIN</p>
                  <p>Seed: <strong>{result.seed}</strong></p>
                  <p>Partial knowledge: <strong>{percent(result.observer_parameters.partial_knowledge_fraction)}</strong></p>
                  <p>Touch accuracy: <strong>{percent(result.observer_parameters.touch_accuracy)}</strong></p>
                  <p>Label-read accuracy: <strong>{percent(result.observer_parameters.label_read_accuracy)}</strong></p>
                  <p className="small-note">Generated: {new Date(result.generated_at_utc).toLocaleString()}</p>
                  <button className="primary run-button" onClick={exportResults}>Export dataset as JSON ↓</button>
                </>
              ) : error ? <p className="error" role="alert">{error}</p> : <p>Loading published experiment data…</p>}
            </aside>
            <div className="results">
              <div className="results-title"><span>02 / RESULTS</span><span>{result ? `${result.trials_per_cell.toLocaleString()} TRIALS / CELL` : "LOADING DATA"}</span></div>
              {!result && !error && <div className="empty-state"><div className="empty-icon">∑</div><h3>Loading published results</h3><p>The static research dataset is being read from this repository.</p></div>}
              {result && (
                <>
                  <div className="result-summary">
                    <div><strong>{result.results.length}</strong><span>EXPERIMENT CELLS</span></div>
                    <div><strong>{(result.trials_per_cell * result.results.length).toLocaleString()}</strong><span>SYNTHETIC SESSIONS</span></div>
                    <div><strong>{result.pin_length}</strong><span>DIGITS / PIN</span></div>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Condition</th><th>Observer</th><th>Exact recovery</th><th>Exact 95% CI</th><th>Digit accuracy</th><th>Digit 95% CI</th></tr></thead>
                      <tbody>
                        {conditions.flatMap(([condition, title]) =>
                          result.results.filter((row) => row.condition === condition).map((row) => (
                            <tr key={row.condition + row.observer}>
                              <td>{title}</td>
                              <td>{observers.find(([key]) => key === row.observer)?.[1] ?? row.observer}</td>
                              <td className="metric">{percent(row.exact_recovery_rate)}</td>
                              <td>{percent(row.exact_recovery_ci95_lower)}–{percent(row.exact_recovery_ci95_upper)}</td>
                              <td>{percent(row.per_digit_accuracy)}</td>
                              <td>{percent(row.per_digit_accuracy_ci95_lower)}–{percent(row.per_digit_accuracy_ci95_upper)}</td>
                            </tr>
                          )),
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="insight-grid">
                    {adaptiveSummary.map((item) => (
                      <article key={item.title}>
                        <span>{item.title}</span>
                        <p>Mapping-blind <b>{item.blind ? percent(item.blind.exact_recovery_rate) : "n/a"}</b></p>
                        <p>Adaptive <b>{item.adaptive ? percent(item.adaptive.exact_recovery_rate) : "n/a"}</b></p>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
          <aside className="method-warning">
            <strong>Interpretation boundary</strong>
            <p>These are parameterized toy observers, not computer-vision systems or measured human attackers. Confidence intervals quantify simulation sampling uncertainty, not uncertainty in model assumptions. Results do not establish shoulder-surfing resistance or production security.</p>
          </aside>
        </section>
      )}

      <footer className="site-footer">
        <span>DynaPIN · Open research project</span>
        <span><a href="https://github.com/Litap-AI/dynapin" target="_blank" rel="noreferrer">Source on GitHub ↗</a> · Apache-2.0</span>
      </footer>
    </main>
  );
}
