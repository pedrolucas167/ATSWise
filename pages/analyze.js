import { useMemo, useState } from 'react';
import supabaseHelpers from '../lib/supabase';

export default function AnalyzePage() {
  const supabaseReady = useMemo(() => Boolean(supabaseHelpers.createSupabaseBrowserClient()), []);
  const [resumeText, setResumeText] = useState('');
  const [jobText, setJobText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText, jobText })
      });
      const data = await resp.json();
      setResult(data);
    } catch (err) {
      setResult({ error: String(err) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>ATSWise — Analisar CV x Vaga (Local)</h1>
      <p>Cole o texto do currículo e a descrição da vaga para testar o pipeline local.</p>
      <p style={{ fontSize: 14, color: supabaseReady ? '#0a7a2f' : '#a16207' }}>
        Supabase no frontend: {supabaseReady ? 'configurado' : 'ainda não configurado'}
      </p>
      <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
        <label>
          Descrição da vaga:
          <textarea value={jobText} onChange={e => setJobText(e.target.value)} rows={8} style={{ width: '100%' }} />
        </label>

        <label>
          Texto do currículo (ou cole o texto extraído do PDF):
          <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={12} style={{ width: '100%' }} />
        </label>

        <div>
          <button type="submit" disabled={loading} style={{ padding: '8px 16px' }}>{loading ? 'Processando...' : 'Analisar'}</button>
        </div>
      </form>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h2>Resultado</h2>
          <pre style={{ whiteSpace: 'pre-wrap', background: '#f7f7f7', padding: 12 }}>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

