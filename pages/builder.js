import { useEffect, useMemo, useState } from 'react';

const initialResume = {
  template: 'classic',
  fullName: 'Seu Nome',
  title: 'Desenvolvedor Frontend',
  location: 'São Paulo, Brasil',
  email: 'seuemail@exemplo.com',
  phone: '(11) 99999-9999',
  links: 'linkedin.com/in/seunome | github.com/seunome | portifolio.com',
  summary:
    'Profissional focado em criar interfaces rápidas, acessíveis e fáceis de manter, com experiência em produtos web modernos.',
  skills: 'Next.js, React, TypeScript, Node.js, PostgreSQL',
  education: 'Bacharelado em Ciência da Computação • 2020 - 2024',
  certifications: 'AWS Cloud Practitioner • 2024',
  languages: 'Português (nativo), Inglês (intermediário)',
  projects: 'ATSWise — builder open source para currículos ATS-friendly\nPortfolio Pessoal — site responsivo com foco em performance',
  experiences: [
    {
      role: 'Frontend Developer',
      company: 'Empresa Exemplo',
      period: '2023 - Atual',
      bullets: [
        'Desenvolvi interfaces responsivas com foco em performance e clareza.',
        'Melhorei a organização do código e a manutenção do produto.',
      ],
    },
  ],
};

const RESUME_TEMPLATES = [
  {
    id: 'classic',
    name: 'Clássico ATS',
    description: 'Layout limpo e equilibrado, ideal para a maioria das vagas.',
  },
  {
    id: 'compact',
    name: 'Compacto',
    description: 'Mais informação por página, útil para currículos objetivos.',
  },
  {
    id: 'modern',
    name: 'Moderno leve',
    description: 'Visual discreto com pequenos destaques, ainda ATS-friendly.',
  },
];

function safeLoadResume() {
  if (typeof window === 'undefined') {
    return initialResume;
  }

  try {
    const stored = window.localStorage.getItem('atswise-resume-draft');
    return stored ? { ...initialResume, ...JSON.parse(stored) } : initialResume;
  } catch {
    return initialResume;
  }
}

export default function BuilderPage() {
  const [resume, setResume] = useState(initialResume);
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error
  const [resumeDbId, setResumeDbId] = useState(null);
  const templateConfig = useMemo(() => getTemplateConfig(resume.template), [resume.template]);

  useEffect(() => {
    async function init() {
      setHydrated(true);
      // try load latest from server
      try {
        const resp = await fetch('/api/resumes?latest=true');
        if (resp.ok) {
          const data = await resp.json();
          if (data.resume) {
            const r = data.resume;
            // if parsed exists, merge
            const parsed = r.parsed || null;
            if (parsed) {
              setResume((cur) => ({ ...cur, ...parsed }));
              setResumeDbId(r.id);
              return;
            }
            // try parse text
            if (r.text) {
              try {
                const parsedText = JSON.parse(r.text);
                setResume((cur) => ({ ...cur, ...parsedText }));
                setResumeDbId(r.id);
                return;
              } catch (e) {
                // ignore parse
              }
            }
          }
        }
      } catch (e) {
        // ignore and fallback
      }

      // fallback: localStorage
      if (typeof window !== 'undefined') {
        const stored = window.localStorage.getItem('atswise-resume-draft');
        if (stored) {
          try {
            setResume((cur) => ({ ...cur, ...JSON.parse(stored) }));
          } catch (e) {}
        }
      }
    }

    init();
  }, []);

  // autosave to DB (debounced)
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    setSaveStatus('idle');

    const t = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        const payload = { text: JSON.stringify(resume), parsed: resume };
        let resp;
        if (resumeDbId) {
          resp = await fetch('/api/resumes', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: resumeDbId, ...payload }) });
        } else {
          resp = await fetch('/api/resumes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        }

        const data = await resp.json();
        if (!cancelled) {
          if (resp.ok) {
            setSaveStatus('saved');
            setResumeDbId(data.resume.id);
            // also mirror to localStorage for quick reload
            if (typeof window !== 'undefined') window.localStorage.setItem('atswise-resume-draft', JSON.stringify(resume));
          } else {
            setSaveStatus('error');
          }
        }
      } catch (e) {
        if (!cancelled) setSaveStatus('error');
      }
    }, 1500);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [resume, hydrated, resumeDbId]);

  const skillsList = useMemo(
    () => resume.skills.split(',').map((item) => item.trim()).filter(Boolean),
    [resume.skills],
  );

  function updateField(field, value) {
    setResume((current) => ({ ...current, [field]: value }));
  }

  function updateExperience(index, field, value) {
    setResume((current) => ({
      ...current,
      experiences: current.experiences.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    }));
  }

  function updateBullet(expIndex, bulletIndex, value) {
    setResume((current) => ({
      ...current,
      experiences: current.experiences.map((item, i) => {
        if (i !== expIndex) return item;
        return {
          ...item,
          bullets: item.bullets.map((bullet, j) => (j === bulletIndex ? value : bullet)),
        };
      }),
    }));
  }

  function addExperience() {
    setResume((current) => ({
      ...current,
      experiences: [
        ...current.experiences,
        { role: 'Novo cargo', company: 'Nova empresa', period: '2024 - 2025', bullets: ['Escreva um resultado objetivo.'] },
      ],
    }));
  }

  function addBullet(expIndex) {
    setResume((current) => ({
      ...current,
      experiences: current.experiences.map((item, i) =>
        i === expIndex ? { ...item, bullets: [...item.bullets, 'Novo ponto de impacto.'] } : item,
      ),
    }));
  }

  function removeExperience(index) {
    setResume((current) => ({
      ...current,
      experiences: current.experiences.filter((_, i) => i !== index),
    }));
  }

  function resetDraft() {
    setResume(initialResume);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('atswise-resume-draft');
    }
  }

  function exportToPdf() {
    if (typeof window === 'undefined') return;

    const printWindow = window.open('', '_blank', 'width=1100,height=900');
    if (!printWindow) return;

    const printableHtml = buildPrintableResumeHtml(resume, templateConfig);

    printWindow.document.open();
    printWindow.document.write(printableHtml);
    printWindow.document.close();

    printWindow.focus();
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
  }

  return (
    <main style={{ padding: 24, fontFamily: 'Inter, system-ui, sans-serif', background: '#f8fafc', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <header style={{ marginBottom: 24 }}>
          <p style={{ textTransform: 'uppercase', letterSpacing: 1.4, fontSize: 12, color: '#475569' }}>
            ATSWise • Open-source resume builder
          </p>
          <h1 style={{ margin: '8px 0 12px', fontSize: 40, lineHeight: 1.1 }}>Crie um currículo bom, rápido e ATS-friendly</h1>
          <p style={{ maxWidth: 760, color: '#475569', fontSize: 16 }}>
            Editor simples, preview ao vivo e estrutura limpa para quem quer um CV bonito sem perder compatibilidade com ATS.
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 24, alignItems: 'start' }}>
          <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: 20, boxShadow: '0 8px 24px rgba(15,23,42,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 16, alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Editor</h2>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={exportToPdf} style={buttonAccentStyle}>Exportar PDF</button>
                <button type="button" onClick={addExperience} style={buttonStyle}>Adicionar experiência</button>
                <button type="button" onClick={resetDraft} style={buttonSecondaryStyle}>Resetar</button>
                <button type="button" onClick={async () => {
                  try {
                    const resp = await fetch('/api/resumes', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ text: JSON.stringify(resume), parsed: resume })
                    });
                    const data = await resp.json();
                    if (resp.ok) alert('Salvo com ID: ' + data.resume.id);
                    else alert('Erro ao salvar: ' + (data.error || resp.statusText));
                  } catch (e) { alert('Erro: ' + e); }
                }} style={buttonSecondaryStyle}>Salvar no DB</button>
                <div style={{ display: 'flex', alignItems: 'center', marginLeft: 8 }}>
                  {saveStatus === 'saving' && <span style={{ color: '#2563eb' }}>Salvando...</span>}
                  {saveStatus === 'saved' && <span style={{ color: '#0f766e' }}>Salvo</span>}
                  {saveStatus === 'error' && <span style={{ color: '#b91c1c' }}>Erro ao salvar</span>}
                  {saveStatus === 'idle' && <span style={{ color: '#64748b' }}>Pronto</span>}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Template</h3>
                <span style={{ fontSize: 13, color: '#64748b' }}>Escolha um visual ATS-friendly</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
                {RESUME_TEMPLATES.map((template) => {
                  const active = resume.template === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => updateField('template', template.id)}
                      style={{
                        ...templateTileStyle,
                        borderColor: active ? templateConfig.accent : '#cbd5e1',
                        boxShadow: active ? `0 0 0 2px ${templateConfig.accent}22` : 'none',
                        background: active ? templateConfig.softBackground : '#fff',
                      }}
                    >
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{template.name}</div>
                      <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.5 }}>{template.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={grid2}>
              <Field label="Nome" value={resume.fullName} onChange={(value) => updateField('fullName', value)} />
              <Field label="Título" value={resume.title} onChange={(value) => updateField('title', value)} />
              <Field label="Localização" value={resume.location} onChange={(value) => updateField('location', value)} />
              <Field label="Email" value={resume.email} onChange={(value) => updateField('email', value)} />
              <Field label="Telefone" value={resume.phone} onChange={(value) => updateField('phone', value)} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Resumo</label>
              <textarea value={resume.summary} onChange={(e) => updateField('summary', e.target.value)} rows={4} style={textareaStyle} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Habilidades separadas por vírgula</label>
              <input value={resume.skills} onChange={(e) => updateField('skills', e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Links principais</label>
              <input value={resume.links} onChange={(e) => updateField('links', e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginTop: 20 }}>
              <h3 style={{ margin: '0 0 12px' }}>Experiência</h3>
              <div style={{ display: 'grid', gap: 14 }}>
                {resume.experiences.map((exp, expIndex) => (
                  <article key={expIndex} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, background: '#f8fafc' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10 }}>
                      <input value={exp.role} onChange={(e) => updateExperience(expIndex, 'role', e.target.value)} style={inputStyle} placeholder="Cargo" />
                      <input value={exp.company} onChange={(e) => updateExperience(expIndex, 'company', e.target.value)} style={inputStyle} placeholder="Empresa" />
                      <input value={exp.period} onChange={(e) => updateExperience(expIndex, 'period', e.target.value)} style={inputStyle} placeholder="Período" />
                      <button type="button" onClick={() => removeExperience(expIndex)} style={buttonDangerStyle}>Remover</button>
                    </div>
                    <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                      {exp.bullets.map((bullet, bulletIndex) => (
                        <input
                          key={bulletIndex}
                          value={bullet}
                          onChange={(e) => updateBullet(expIndex, bulletIndex, e.target.value)}
                          style={inputStyle}
                          placeholder={`Ponto ${bulletIndex + 1}`}
                        />
                      ))}
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <button type="button" onClick={() => addBullet(expIndex)} style={buttonSecondaryStyle}>Adicionar ponto</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Educação</label>
              <input value={resume.education} onChange={(e) => updateField('education', e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Certificações</label>
              <textarea value={resume.certifications} onChange={(e) => updateField('certifications', e.target.value)} rows={2} style={textareaStyle} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Idiomas</label>
              <input value={resume.languages} onChange={(e) => updateField('languages', e.target.value)} style={inputStyle} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={labelStyle}>Projetos</label>
              <textarea value={resume.projects} onChange={(e) => updateField('projects', e.target.value)} rows={4} style={textareaStyle} />
            </div>
          </section>

          <aside style={{ background: templateConfig.previewBackground, color: templateConfig.previewText, borderRadius: 16, padding: 20, boxShadow: '0 8px 24px rgba(15,23,42,0.16)', position: 'sticky', top: 20 }}>
            <h2 style={{ marginTop: 0 }}>Preview ATS-friendly</h2>
            <div style={{ background: templateConfig.previewCardBackground, borderRadius: 12, padding: 18, border: `1px solid ${templateConfig.previewBorder}` }}>
              <h3 style={{ margin: '0 0 6px', color: '#fff' }}>{resume.fullName}</h3>
              <p style={{ margin: 0, color: templateConfig.previewMuted }}>{resume.title}</p>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: templateConfig.previewMuted }}>
                {resume.location} • {resume.email} • {resume.phone}
              </p>
              <p style={{ margin: '8px 0 0', fontSize: 13, color: templateConfig.accent }}>{resume.links}</p>
              <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 999, background: templateConfig.badgeBackground, color: templateConfig.badgeText, fontSize: 12, fontWeight: 700 }}>
                {templateConfig.label}
              </div>

              <section style={{ marginTop: 18 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Resumo profissional</h4>
                <p style={previewText}>{resume.summary}</p>
              </section>

              <section style={{ marginTop: 16 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Experiência</h4>
                {resume.experiences.map((exp, index) => (
                  <div key={index} style={{ marginBottom: 12 }}>
                    <div style={{ fontWeight: 600 }}>{exp.role}</div>
                    <div style={{ color: '#cbd5e1', fontSize: 14 }}>{exp.company} • {exp.period}</div>
                    <ul style={{ margin: '8px 0 0 18px', padding: 0 }}>
                      {exp.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex} style={{ marginBottom: 6, lineHeight: 1.5 }}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>

              <section style={{ marginTop: 16 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Habilidades</h4>
                <p style={previewText}>{skillsList.join(' • ')}</p>
              </section>

              <section style={{ marginTop: 16 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Educação</h4>
                <p style={previewText}>{resume.education}</p>
              </section>

              <section style={{ marginTop: 16 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Projetos</h4>
                <p style={previewText}>{resume.projects}</p>
              </section>

              <section style={{ marginTop: 16 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Certificações</h4>
                <p style={previewText}>{resume.certifications}</p>
              </section>

              <section style={{ marginTop: 16 }}>
                <h4 style={{ ...previewHeading, color: templateConfig.accent }}>Idiomas</h4>
                <p style={previewText}>{resume.languages}</p>
              </section>
            </div>

            <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: templateConfig.softBackground, border: `1px solid ${templateConfig.softBorder}` }}>
              <strong>ATS-friendly por padrão</strong>
              <p style={{ margin: '6px 0 0', color: '#cbd5e1', fontSize: 14 }}>
                Estrutura simples, texto claro e sem tabelas para evitar problemas de parsing.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
    </div>
  );
}

const labelStyle = {
  display: 'block',
  marginBottom: 6,
  fontSize: 13,
  fontWeight: 600,
  color: '#334155',
};

const inputStyle = {
  width: '100%',
  borderRadius: 10,
  border: '1px solid #cbd5e1',
  padding: '11px 12px',
  fontSize: 14,
  background: '#fff',
  boxSizing: 'border-box',
};

const textareaStyle = {
  ...inputStyle,
  resize: 'vertical',
  minHeight: 110,
};

const buttonStyle = {
  border: 'none',
  background: '#0f172a',
  color: '#fff',
  borderRadius: 10,
  padding: '10px 14px',
  cursor: 'pointer',
};

const buttonAccentStyle = {
  ...buttonStyle,
  background: '#2563eb',
};

const templateTileStyle = {
  border: '1px solid #cbd5e1',
  borderRadius: 14,
  padding: 14,
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'all 120ms ease',
};

const buttonSecondaryStyle = {
  ...buttonStyle,
  background: '#e2e8f0',
  color: '#0f172a',
};

const buttonDangerStyle = {
  ...buttonStyle,
  background: '#fee2e2',
  color: '#991b1b',
};

const grid2 = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 12,
};

const previewHeading = {
  margin: '0 0 6px',
  textTransform: 'uppercase',
  letterSpacing: 1,
  fontSize: 12,
  color: '#93c5fd',
};

const previewText = {
  margin: 0,
  color: '#e2e8f0',
  lineHeight: 1.6,
  fontSize: 14,
};

function getTemplateConfig(templateId) {
  switch (templateId) {
    case 'compact':
      return {
        label: 'Compacto',
        accent: '#0f766e',
        softBackground: 'rgba(15, 118, 110, 0.12)',
        softBorder: 'rgba(15, 118, 110, 0.25)',
        previewBackground: '#0f172a',
        previewCardBackground: '#111827',
        previewBorder: 'rgba(255,255,255,0.08)',
        previewText: '#e2e8f0',
        previewMuted: '#cbd5e1',
        badgeBackground: 'rgba(15, 118, 110, 0.18)',
        badgeText: '#7dd3fc',
      };
    case 'modern':
      return {
        label: 'Moderno leve',
        accent: '#7c3aed',
        softBackground: 'rgba(124, 58, 237, 0.12)',
        softBorder: 'rgba(124, 58, 237, 0.25)',
        previewBackground: '#111827',
        previewCardBackground: '#0f172a',
        previewBorder: 'rgba(255,255,255,0.08)',
        previewText: '#e2e8f0',
        previewMuted: '#cbd5e1',
        badgeBackground: 'rgba(124, 58, 237, 0.18)',
        badgeText: '#c4b5fd',
      };
    case 'classic':
    default:
      return {
        label: 'Clássico ATS',
        accent: '#2563eb',
        softBackground: 'rgba(59,130,246,0.12)',
        softBorder: 'rgba(96,165,250,0.25)',
        previewBackground: '#0f172a',
        previewCardBackground: '#111827',
        previewBorder: 'rgba(255,255,255,0.08)',
        previewText: '#e2e8f0',
        previewMuted: '#cbd5e1',
        badgeBackground: 'rgba(37, 99, 235, 0.18)',
        badgeText: '#93c5fd',
      };
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatBullets(text = '') {
  return String(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join('');
}

function buildPrintableResumeHtml(resume, templateConfig) {
  const experienceHtml = resume.experiences
    .map(
      (exp) => `
        <section class="block">
          <div class="row">
            <strong>${escapeHtml(exp.role)}</strong>
            <span>${escapeHtml(exp.period)}</span>
          </div>
          <div class="muted">${escapeHtml(exp.company)}</div>
          <ul>${exp.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join('')}</ul>
        </section>
      `,
    )
    .join('');

  return `
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(resume.fullName)} — Curriculum</title>
        <style>
          @page { margin: 18mm; }
          body { font-family: Inter, Arial, sans-serif; color: #0f172a; margin: 0; }
          .page { max-width: 840px; margin: 0 auto; }
          h1 { margin: 0 0 6px; font-size: 28px; }
          h2 { margin: 0 0 10px; font-size: 14px; text-transform: uppercase; letter-spacing: .08em; color: ${templateConfig.accent}; }
          h3 { margin: 18px 0 8px; font-size: 15px; }
          p, li, span, div { font-size: 12.5px; line-height: 1.55; }
          .muted { color: #475569; }
          .top { margin-bottom: 16px; }
          .row { display: flex; justify-content: space-between; gap: 16px; }
          .block { margin-bottom: 14px; page-break-inside: avoid; }
          .section { margin-top: 14px; }
          ul { margin: 8px 0 0 18px; padding: 0; }
          li { margin-bottom: 4px; }
          .hr { border-top: 1px solid #e2e8f0; margin: 14px 0; }
          .tagline { margin-top: 4px; color: #64748b; }
          .template-tag { display: inline-block; margin-top: 8px; padding: 4px 10px; border-radius: 999px; background: rgba(37, 99, 235, 0.08); color: ${templateConfig.accent}; font-size: 11px; font-weight: 700; }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="top">
            <h1>${escapeHtml(resume.fullName)}</h1>
            <div class="tagline">${escapeHtml(resume.title)}</div>
            <div class="muted">${escapeHtml(resume.location)} • ${escapeHtml(resume.email)} • ${escapeHtml(resume.phone)}</div>
            <div class="muted">${escapeHtml(resume.links)}</div>
            <div class="template-tag">${escapeHtml(templateConfig.label)}</div>
          </div>
          <div class="hr"></div>

          <div class="section">
            <h2>Resumo profissional</h2>
            <p>${escapeHtml(resume.summary)}</p>
          </div>

          <div class="section">
            <h2>Experiência</h2>
            ${experienceHtml}
          </div>

          <div class="section">
            <h2>Habilidades</h2>
            <p>${escapeHtml(resume.skills)}</p>
          </div>

          <div class="section">
            <h2>Educação</h2>
            <p>${escapeHtml(resume.education)}</p>
          </div>

          <div class="section">
            <h2>Projetos</h2>
            <ul>${formatBullets(resume.projects)}</ul>
          </div>

          <div class="section">
            <h2>Certificações</h2>
            <p>${escapeHtml(resume.certifications)}</p>
          </div>

          <div class="section">
            <h2>Idiomas</h2>
            <p>${escapeHtml(resume.languages)}</p>
          </div>
        </div>
      </body>
    </html>
  `;
}


