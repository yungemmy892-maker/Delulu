/** Two-step progress indicator: 1 = details, 2 = checkout, 3 = done. */
export function Steps({ step }: { step: 1 | 2 | 3 }) {
  const items = ["Your details", "Checkout"];
  return (
    <ol className="steps" aria-label="Registration progress">
      {items.map((l, i) => {
        const n = i + 1, state = step > n || step === 3 ? "done" : step === n ? "now" : "todo";
        return <li key={l} className={state} aria-current={state === "now" ? "step" : undefined}><b>{state === "done" ? "✓" : n}</b><span>{l}</span></li>;
      })}
    </ol>
  );
}
