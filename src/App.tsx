import { useMemo, useState } from "react";
import DynaPIN from "./components/DynaPIN";

type ExperimentCell = {
  condition: string; observer: string; trials: number;
  exact_recovery_rate: number; exact_recovery_ci95_lower: number; exact_recovery_ci95_upper: number;
  per_digit_accuracy: number; per_digit_accuracy_ci95_lower: number; per_digit_accuracy_ci95_upper: number;
  chance_exact_recovery_rate: number; chance_per_digit_accuracy: number; mean_entry_duration_ms: number;
};
type ExperimentResponse = { trials_per_cell: number; pin_length: number; observer_parameters: Record<string, number>; results: ExperimentCell[] };
const conditions = [["fixed","A · Fixed"],["session_randomized","B · Session shuffle"],["interval_randomized","C · Interval shuffle"],["per_digit_randomized","D · Per-digit shuffle"]] as const;
const observers = [["mapping_aware","Mapping aware"],["mapping_blind","Mapping blind"],["partial_knowledge","Partial knowledge"],["noisy_touch","Noisy touch"],["adaptive","Adaptive label reader"]] as const;
const hfVariables = (window as Window & { huggingface?: { variables?: Record<string, string> } }).huggingface?.variables;
const API_BASE = (hfVariables?.DYNAPIN_API_BASE_URL ?? import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const percent = (value: number) => (value * 100).toFixed(2) + "%";

export default function App() {
  const [view,setView] = useState<"overview"|"keypad"|"research">("overview");
  const [trials,setTrials] = useState(10000), [seed,setSeed] = useState(42);
  const [partial,setPartial] = useState(0.5), [touch,setTouch] = useState(0.8), [label,setLabel] = useState(0.5);
  const [result,setResult] = useState<ExperimentResponse|null>(null);
  const [loading,setLoading] = useState(false), [error,setError] = useState("");
  const adaptiveSummary = useMemo(() => result ? conditions.map(([key,title]) => ({
    title,
    adaptive: result.results.find(row => row.condition===key && row.observer==="adaptive"),
    blind: result.results.find(row => row.condition===key && row.observer==="mapping_blind"),
  })) : [],[result]);

  async function runExperiment() {
    setLoading(true); setError("");
    try {
      const response = await fetch(`${API_BASE}/api/experiment`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({trials,seed,pin_length:4,partial_knowledge_fraction:partial,touch_accuracy:touch,label_read_accuracy:label})});
      if(!response.ok){const payload=await response.json().catch(()=>({}));throw new Error(payload.detail??`Experiment request failed (${response.status})`);}
      setResult(await response.json());
    } catch(reason) { setError(reason instanceof Error?reason.message:"Unable to run experiment."); }
    finally { setLoading(false); }
  }

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#top" onClick={()=>setView("overview")}><span className="brand-mark">D</span><span>DynaPIN <small>RESEARCH LAB · v0.3.2</small></span></a>
      <nav aria-label="Main navigation">
        <button className={view==="overview"?"nav active":"nav"} onClick={()=>setView("overview")}>Overview</button>
        <button className={view==="keypad"?"nav active":"nav"} onClick={()=>setView("keypad")}>Keypad</button>
        <button className={view==="research"?"nav active":"nav"} onClick={()=>setView("research")}>Experiments</button>
      </nav><span className="live-status"><i/> RESEARCH BUILD</span>
    </header>
    {view==="overview" && <section className="hero" id="top">
      <div className="hero-copy"><p className="kicker">DYNAMIC POSITIONAL AUTHENTICATION SYSTEM</p><h1>Can a moving keypad<br/><em>move the attacker's odds?</em></h1>
        <p className="lead">DynaPIN studies randomized numeric keypad layouts and how different observer capabilities may affect PIN inference. Explore the interaction and run reproducible synthetic experiments.</p>
        <div className="hero-actions"><button className="primary" onClick={()=>setView("keypad")}>Explore the keypad ↗</button><button className="quiet" onClick={()=>setView("research")}>Open research lab</button></div>
        <p className="hero-note">A research question, not a security claim.</p></div>
      <div className="hero-panel"><div className="panel-top"><span>MODEL SPACE</span><span>4 × 5 GRID</span></div><div className="mini-grid">{["A","B","C","D"].map((letter,i)=><div key={letter}><b>{letter}</b><span>{["Fixed","Session","Interval","Per digit"][i]}</span></div>)}</div><div className="panel-rule"/><div className="panel-bottom"><span>4 CONDITIONS</span><strong>20 EXPERIMENT CELLS</strong></div></div>
    </section>}
    {view==="keypad" && <section className="workspace"><div className="section-heading"><p className="kicker">INTERACTIVE COMPONENT</p><h2>Randomized keypad</h2><p>Explore the reference UI lifecycle. The callback is a local no-op and does not authenticate anyone.</p></div>
      <DynaPIN pinLength={4} minIntervalMs={1500} maxIntervalMs={3500} onSubmit={async()=>new Promise(resolve=>window.setTimeout(resolve,250))}/></section>}
    {view==="research" && <section className="workspace research">
      <div className="section-heading"><p className="kicker">SYNTHETIC EXPERIMENT ENGINE</p><h2>Observer model laboratory</h2><p>Run the complete 4-condition × 5-observer grid with a reproducible seed and inspect recovery estimates with Wilson 95% intervals.</p></div>
      <div className="lab-layout">
        <form className="controls" onSubmit={event=>{event.preventDefault();void runExperiment();}}>
          <div className="control-title"><span>EXPERIMENT CONFIGURATION</span><span>01 / SETUP</span></div>
          <label>Trials per cell <strong>{trials.toLocaleString()}</strong><input type="range" min="100" max="25000" step="100" value={trials} onChange={event=>setTrials(Number(event.target.value))}/></label>
          <label>Random seed<input type="number" min="0" max="2147483647" value={seed} onChange={event=>setSeed(Number(event.target.value))}/></label>
          <div className="control-divider"/><p className="control-subtitle">OBSERVER ASSUMPTIONS</p>
          <label>Partial mapping knowledge <strong>{Math.round(partial*100)}%</strong><input type="range" min="0" max="1" step="0.05" value={partial} onChange={event=>setPartial(Number(event.target.value))}/></label>
          <label>Touch-position accuracy <strong>{Math.round(touch*100)}%</strong><input type="range" min="0" max="1" step="0.05" value={touch} onChange={event=>setTouch(Number(event.target.value))}/></label>
          <label>Label-reading accuracy <strong>{Math.round(label*100)}%</strong><input type="range" min="0" max="1" step="0.05" value={label} onChange={event=>setLabel(Number(event.target.value))}/></label>
          <button className="primary run-button" disabled={loading}>{loading?"Running simulation…":"Run 20 experiment cells →"}</button>
          {error&&<p className="error" role="alert">{error}</p>}<p className="small-note">Maximum 100,000 trials per cell. No real PINs or recordings are used.</p>
        </form>
        <div className="results"><div className="results-title"><span>02 / RESULTS</span><span>{result?`${result.trials_per_cell.toLocaleString()} TRIALS / CELL`:"AWAITING RUN"}</span></div>
          {!result&&<div className="empty-state"><div className="empty-icon">∑</div><h3>Experiment output will appear here</h3><p>Configure the assumptions and run the synthetic observer grid. The same seed and parameters reproduce the same result.</p></div>}
          {result&&<><div className="result-summary"><div><strong>20</strong><span>EXPERIMENT CELLS</span></div><div><strong>{(result.trials_per_cell*20).toLocaleString()}</strong><span>SYNTHETIC SESSIONS</span></div><div><strong>{result.pin_length}</strong><span>DIGITS / PIN</span></div></div>
            <div className="table-wrap"><table><thead><tr><th>Condition</th><th>Observer</th><th>Exact recovery</th><th>Exact 95% CI</th><th>Digit accuracy</th><th>Digit 95% CI</th></tr></thead><tbody>{conditions.flatMap(([condition,title])=>result.results.filter(row=>row.condition===condition).map(row=><tr key={row.condition+row.observer}><td>{title}</td><td>{observers.find(([key])=>key===row.observer)?.[1]??row.observer}</td><td className="metric">{percent(row.exact_recovery_rate)}</td><td>{percent(row.exact_recovery_ci95_lower)}–{percent(row.exact_recovery_ci95_upper)}</td><td>{percent(row.per_digit_accuracy)}</td><td>{percent(row.per_digit_accuracy_ci95_lower)}–{percent(row.per_digit_accuracy_ci95_upper)}</td></tr>))}</tbody></table></div>
            <div className="insight-grid">{adaptiveSummary.map(item=><article key={item.title}><span>{item.title}</span><p>Mapping-blind <b>{item.blind?percent(item.blind.exact_recovery_rate):"n/a"}</b></p><p>Adaptive <b>{item.adaptive?percent(item.adaptive.exact_recovery_rate):"n/a"}</b></p></article>)}</div>
            <button className="quiet export" onClick={()=>{const blob=new Blob([JSON.stringify(result,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const anchor=document.createElement("a");anchor.href=url;anchor.download="dynapin-experiment-results.json";anchor.click();URL.revokeObjectURL(url);}}>Export results as JSON ↓</button>
          </>}
        </div>
      </div>
      <aside className="method-warning"><strong>Interpretation boundary</strong><p>These are parameterized toy observers, not computer-vision systems or measured human attackers. Confidence intervals quantify simulation sampling uncertainty, not uncertainty in model assumptions. Results do not establish shoulder-surfing resistance or production security.</p></aside>
    </section>}
    <footer className="site-footer"><span>DynaPIN · Open research project</span><span><a href="https://github.com/Litap-AI/dynapin" target="_blank" rel="noreferrer">Source on GitHub ↗</a> · Apache-2.0</span></footer>
  </main>;
}
