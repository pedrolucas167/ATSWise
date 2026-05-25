# ATSWise

ATSWise está sendo moldado como um **resume builder open source**, simples e eficiente, inspirado em ferramentas como resume.io, mas com foco em ATS-friendly por padrão e self-hosting.

## Visão geral
- Framework: Next.js (React)
- Builder: página `/builder` com edição e preview instantâneo
- Builder: página `/builder` com edição, preview instantâneo e exportação em PDF
- ATS helper: página `/analyze`
- Persistência: Prisma 7 + Supabase Postgres
- Servidor Node: Express (exemplo de servidor customizado)

Rápido começo
1. Instale dependências:

```bash
npm install
```

2. Rodar em modo de desenvolvimento (servidor customizado Express):

```bash
npm run dev
```

3. Build e start em produção:

```bash
npm run build
npm start
```

## Rotas úteis
- http://localhost:3000/ - landing page do produto
- http://localhost:3000/builder - editor de currículo simples
- http://localhost:3000/analyze - análise ATS / compatibilidade com vaga
- http://localhost:3000/api/hello - API de exemplo
- http://localhost:3000/health - health check do servidor (exposto pelo servidor Express)

## Como usar o MVP local
1. Instale dependências:

```bash
npm install
```

2. Rode o projeto:

```bash
npm run dev
```

3. Abra no navegador:

```bash
http://localhost:3000/builder
```

## Builder em destaque
- Templates ATS-friendly: `Clássico ATS`, `Compacto` e `Moderno leve`.
- Edição rápida de: nome, resumo, experiências, habilidades, educação, projetos, certificações, idiomas e links.
- Autosave local no navegador.
- Preview ATS-friendly com layout limpo.
- Botão de exportação para PDF usando a impressão do navegador.

## Notas
- O projeto usa um servidor customizado `server.js` que integra Next com Express. Se preferir usar o servidor padrão do Next, altere os scripts em `package.json` para usar `next dev` e `next start`.
- Configure variáveis de ambiente em um arquivo `.env` (não comitado).

Contribuição
- Abra issues e PRs com descrições claras.
- Siga o padrão de commits do time (se houver).

Licença
- Adicione uma licença quando decidir a política do projeto.

## Arquitetura e foco

Consulte `ARCHITECTURE.md` para a direção do produto e as prioridades do MVP.

Boa codificação!

Supabase & Banco de dados (Prisma)
---------------------------------

Para conectar o projeto ao Supabase (Postgres) e preparar migrations com Prisma:

1. Instale o Supabase CLI e faça login localmente:

```bash
supabase login
supabase init
# link ao projeto (exemplo que vais usar):
supabase link --project-ref npxsxhvtwfcfnccinpoj
```

2. Configure a variável de ambiente `DATABASE_URL` apontando para o connection string do Supabase (veja Supabase Dashboard → Settings → Database → Connection string). Coloque em `.env` localmente (não comitar).
   - A URL do banco agora fica em `prisma.config.ts` para migrations.
   - O `PrismaClient` usa o adapter `@prisma/adapter-pg` para conexão direta.

3. Instale dependências (Prisma já adicionado como devDependency):

```bash
npm install
npx prisma generate
```

4. Aplicar migrations (ambiente de desenvolvimento):

```bash
# cria a migration e aplica localmente
npx prisma migrate dev --name init

# em produção / CI (com DATABASE_URL apontando para Supabase):
npx prisma migrate deploy
```

5. Se preferires apenas sincronizar o schema sem gerar migration (útil para prototipagem):

```bash
npx prisma db push
```

Arquitetura proposta
--------------------
O projeto está preparado para usar Supabase (Postgres) como base de dados, AWS S3 para arquivos e OpenRouter/OpenAI para chamadas LLM. Na primeira fase podes testar local usando `npx prisma migrate dev` com a `DATABASE_URL` apontando para o Supabase.

