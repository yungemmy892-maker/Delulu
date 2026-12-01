"use client";
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const net = /fetch|network|load failed|timeout/i.test(error.message || "");
  return (
    <main className="login">
      <div className="sheet err-card">
        <div className="logo">DELU<i /></div>
        <h1>{net ? "Connection problem" : "Something went wrong"}</h1>
        <p className="fine">{net ? "We couldn't reach the server. Check your internet connection and try again." : "The dashboard hit an unexpected error. Your data is safe."}</p>
        {error.digest && <p className="fine mono">Reference: {error.digest}</p>}
        <div className="actions"><button className="btn btn-ink" onClick={reset}>Try again</button><a className="btn btn-ghost" href="/admin">Reload dashboard</a></div>
      </div>
    </main>
  );
}
