
'use client';
import { useEffect, useMemo, useState } from 'react';

function SpanBar({ name, left, width, level }:{ name:string; left:number; width:number; level:number }) {
  return (
    <div style={{ position:'relative', marginLeft: level*12, height: 24 }}>
      <div style={{
        position:'absolute', left: left, width: width, height: 16,
        background:'#e5e7eb', border:'1px solid #d1d5db', borderRadius:4
      }} />
      <div style={{ position:'relative', paddingLeft: 6, lineHeight:'24px', fontSize:12 }}>{name}</div>
    </div>
  );
}

function renderTree(nodes:any[], scale:number, level=0) {
  const items:any[] = [];
  for (const n of nodes) {
    const left = Math.round(n.start_rel_ms * scale);
    const width = Math.max(3, Math.round(n.duration_ms * scale));
    items.push(<SpanBar key={n.span_id} name={n.name} left={left} width={width} level={level} />);
    if (n.children?.length) {
      items.push(...renderTree(n.children, scale, level+1));
    }
  }
  return items;
}

export default function TraceDetail({ params }:{ params:{ id:string } }) {
  const [data, setData] = useState<any>(null);

  useEffect(()=>{
    fetch(`/api/traces/${params.id}/structured`).then(r=>r.json()).then(setData);
  }, [params.id]);

  const maxEnd = useMemo(()=> {
    if (!data?.items?.length) return 0;
    return Math.max(...data.items.map((s:any)=> s.start_rel_ms + s.duration_ms));
  }, [data]);

  const scale = useMemo(()=> {
    // pixels per ms
    const maxPx = 1000;
    return maxEnd ? Math.min(1, maxPx / maxEnd) : 1;
  }, [maxEnd]);

  if (!data) return <main style={{padding:24}}>Loading...</main>;
  if (!data.items?.length) return <main style={{padding:24}}>No spans for this trace.</main>;

  return (
    <main style={{ padding: 24, fontFamily:'Inter, ui-sans-serif' }}>
      <h1>Trace {params.id}</h1>
      <div style={{ display:'flex', gap: 24 }}>
        <div style={{ flex: 1 }}>
          <div style={{ position:'relative', borderTop:'1px solid #eee', paddingTop:8 }}>
            {renderTree(data.tree || [], scale, 0)}
          </div>
        </div>
        <aside style={{ width: 260 }}>
          <h3>Meta</h3>
          <p>Total duration: {Math.round(maxEnd)} ms</p>
          <p>Spans: {data.items?.length}</p>
        </aside>
      </div>
    </main>
  );
}
