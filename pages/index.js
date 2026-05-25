export default function Home() {
  return (
    <main style={{ minHeight: '100vh', padding: '3rem 2rem', fontFamily: 'Inter, system-ui, sans-serif', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
      <section style={{ maxWidth: 1120, margin: '0 auto' }}>
        <p style={{ textTransform: 'uppercase', letterSpacing: 1.5, fontSize: 12, color: '#64748b', marginBottom: 12 }}>
          ATSWise • open-source resume builder
        </p>
        <h1 style={{ fontSize: 'clamp(2.6rem, 5vw, 4.4rem)', lineHeight: 1.02, margin: '0 0 16px', maxWidth: 860 }}>
          Crie um currículo bonito, simples e ATS-friendly em poucos minutos.
        </h1>
        <p style={{ fontSize: 18, lineHeight: 1.7, color: '#475569', maxWidth: 760, margin: '0 0 28px' }}>
          Uma alternativa open source inspirada na experiência do resume.io, mas focada em velocidade, clareza e controle dos seus dados.
        </p>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 32 }}>
          <a href="/builder" style={primaryButton}>Abrir builder</a>
          <a href="/analyze" style={secondaryButton}>Ver análise ATS</a>
          <a href="/api/hello" style={textLink}>API demo</a>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {cards.map((card) => (
            <article key={card.title} style={cardStyle}>
              <h2 style={{ marginTop: 0 }}>{card.title}</h2>
              <p style={{ marginBottom: 0, color: '#475569', lineHeight: 1.7 }}>{card.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

const cards = [
  {
    title: 'Builder simples',
    text: 'Edite currículo com blocos claros: perfil, resumo, experiência, educação e habilidades.',
  },
  {
    title: 'ATS-friendly',
    text: 'Layouts limpos, sem tabelas pesadas e com estrutura que os sistemas de seleção conseguem ler.',
  },
  {
    title: 'Open source',
    text: 'Fácil de rodar localmente, contribuir e adaptar para um fluxo próprio ou self-hosted.',
  },
];

const primaryButton = {
  background: '#0f172a',
  color: '#fff',
  borderRadius: 12,
  padding: '12px 18px',
  textDecoration: 'none',
  fontWeight: 600,
};

const secondaryButton = {
  background: '#e2e8f0',
  color: '#0f172a',
  borderRadius: 12,
  padding: '12px 18px',
  textDecoration: 'none',
  fontWeight: 600,
};

const textLink = {
  color: '#334155',
  alignSelf: 'center',
};

const cardStyle = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 16,
  padding: 20,
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.05)',
};

