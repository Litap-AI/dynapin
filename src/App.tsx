import DynaPIN from "./components/DynaPIN";

export default function App() {
  const demoCallback = async (_pin: string) => {
    // Demonstrates the integration contract only.
    // Do not log, persist, transmit, or validate real credentials here.
    await new Promise((resolve) => setTimeout(resolve, 300));
  };

  return (
    <main className="page">
      <DynaPIN
        pinLength={4}
        minIntervalMs={1500}
        maxIntervalMs={3500}
        onSubmit={demoCallback}
      />
      <footer>DynaPIN v0.2.0 · Experimental research prototype</footer>
    </main>
  );
}