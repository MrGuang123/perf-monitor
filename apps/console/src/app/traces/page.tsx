
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function TracesPage() {
  const [data, setData] = useState<any>({ items: [] });
  useEffect(()=>{
    fetch('/api/traces/recent?limit=50').then(r=>r.json()).then(setData);
  }, []);
  return (
    <main style={{ padding: 24, fontFamily: 'Inter, ui-sans-serif' }}>
      <h1>Recent Traces</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: 8 }}>Trace ID</th>
            <th style={{ textAlign: 'left', padding: 8 }}>Project</th>
            <th style={{ textAlign: 'left', padding: 8 }}>Duration (ms)</th>
            <th style={{ textAlign: 'left', padding: 8 }}>Start</th>
            <th style={{ textAlign: 'left', padding: 8 }}>End</th>
          </tr>
        </thead>
        <tbody>
          {data.items?.map((t:any)=> (
            <tr key={t.trace_id} style={{ borderTop: '1px solid #eee' }}>
              <td style={{ padding: 8 }}>
                <Link href={`/traces/${t.trace_id}`}>{t.trace_id}</Link>
              </td>
              <td style={{ padding: 8 }}>{t.project}</td>
              <td style={{ padding: 8 }}>{Math.round(t.duration_ms)}</td>
              <td style={{ padding: 8 }}>{t.start_ts}</td>
              <td style={{ padding: 8 }}>{t.end_ts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
