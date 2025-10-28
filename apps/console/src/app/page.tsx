
'use client';
import { useEffect, useState } from 'react';

export default function Home() {
  const [health, setHealth] = useState<any>(null);
  const [issues, setIssues] = useState<any>(null);
  const [traces, setTraces] = useState<any>(null);

  useEffect(() => {
    fetch('/api/health').then(r => r.json()).then(setHealth);
    fetch('/api/issues').then(r => r.json()).then(setIssues);
    fetch('/api/traces/recent').then(r => r.json()).then(setTraces);
  }, []);

  return (
    <main style={{padding: 24, fontFamily: 'Inter, ui-sans-serif'}}>
      <h1>Monitoring Console</h1>
      <section>
        <h2>API Health</h2>
        <pre>{JSON.stringify(health, null, 2)}</pre>
      </section>
      <section>
        <h2>Issues</h2>
        <pre>{JSON.stringify(issues, null, 2)}</pre>
      </section>
      <section>
        <h2>Recent Traces</h2>
        <pre>{JSON.stringify(traces, null, 2)}</pre>
      </section>
      <section>
        <h2>Try Browser SDK</h2>
        <button onClick={() => { throw new Error('Demo error from console UI'); }}>Throw Error</button>
      </section>
    </main>
  );
}
