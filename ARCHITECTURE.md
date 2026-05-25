# ATSWise Architecture

ATSWise is evolving into an open-source, self-hostable resume builder inspired by the simplicity of tools like resume.io, but optimized for ATS-friendly output and a minimal learning curve.

## Product goal

Help people create a strong, clean resume in minutes.

### Core principles
- Simple flow: create, edit, preview, export.
- ATS-friendly by default: no tables, no broken layouts, no unnecessary visual noise.
- Fast local-first UX: autosave, instant preview, minimal setup.
- Open-source and self-hostable: easy to run, easy to contribute.

## MVP scope

### Resume Builder
- Personal details
- Professional summary
- Experience
- Education
- Skills
- Live preview
- Local autosave

### ATS Helper
- Keyword detection
- Section order suggestions
- Basic formatting warnings
- Resume-vs-job compatibility score

### Future integrations
- PDF/DOCX import
- OpenRouter-powered suggestions
- Supabase persistence
- S3 file storage
- PDF export pipeline

## Proposed user flow
1. User opens `/builder`.
2. User fills in resume sections.
3. Live preview updates instantly.
4. Resume is autosaved locally.
5. Optional ATS analysis compares the resume with a job description.
6. User exports or copies the final resume text.

## Technical architecture

### Frontend
- Next.js
- React state for editor and preview
- Tailwind CSS later, if desired
- Local autosave with `localStorage`

### Backend
- Next.js API routes for quick local development
- Prisma for persistence
- Supabase Postgres as the main database

### Optional cloud services
- Supabase: auth + database
- AWS S3: file storage
- OpenRouter: AI-based suggestions
- Vercel: frontend hosting

## Data model

Minimum entities:
- `Resume`
- `Job`
- `Analysis`
- `User` (optional)

## Non-goals for the MVP
- Multi-user collaboration
- Team recruiting workflows
- Complex drag-and-drop canvas editing
- Visual-only templates that break ATS parsing

## Recommended page structure
- `/` → simple landing page
- `/builder` → resume editor + preview
- `/analyze` → ATS helper / job matching
- `/api/*` → persistence and analysis endpoints

## Implementation priority
1. Builder UX
2. Preview quality
3. ATS-friendly layout
4. Export
5. AI enhancements
6. Cloud integrations

## Contribution philosophy
Keep changes small, readable, and easy to run locally.

If a feature does not help someone build a better resume faster, it probably does not belong in the MVP.

