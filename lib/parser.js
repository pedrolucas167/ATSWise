// Minimal heuristic parser and ATS scoring helpers.
// This is a prototype for local testing. Replace or extend with
// pdf/docx extraction, OCR and LLM-assisted parsing in production.

const DEFAULT_SKILLS = [
  'javascript','typescript','react','next.js','node.js','node','express','python','django','flask','java','spring','docker','kubernetes','aws','azure','gcp','postgres','mysql','graphql','rest','html','css','sass','redux','git','ci/cd','terraform'
];

function normalize(text) {
  return (text || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function parseResumeText(text) {
  const normalized = normalize(text);

  // basic email/phone extraction
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d[\d ()-]{6,}\d)/);

  // split into lines and try to detect sections
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  // heuristics: find section headers by common words
  const sections = {};
  let current = 'header';
  sections[current] = [];
  const sectionTitles = ['experience','work experience','professional experience','education','skills','summary','about','projects'];

  for (const line of lines) {
    const l = line.toLowerCase();
    const isTitle = sectionTitles.find(t => l.startsWith(t));
    if (isTitle) {
      current = isTitle;
      sections[current] = sections[current] || [];
      continue;
    }
    sections[current] = sections[current] || [];
    sections[current].push(line);
  }

  const skills = detectSkills(normalized);

  // very naive experience extraction: group contiguous lines from 'experience' section
  const experiences = (sections['experience'] || sections['work experience'] || []).join('\n');

  return {
    text,
    name: lines[0] || null,
    email: emailMatch ? emailMatch[0] : null,
    phone: phoneMatch ? phoneMatch[0] : null,
    skills,
    sections,
    experiences
  };
}

export function extractSkillsFromJob(jobText) {
  const norm = normalize(jobText);
  const detected = [];
  for (const s of DEFAULT_SKILLS) {
    if (norm.includes(s)) detected.push(s);
  }
  // also try to extract capitalized phrases as possible skills (simple)
  // return unique
  return Array.from(new Set(detected));
}

function detectSkills(normText) {
  const detected = [];
  for (const s of DEFAULT_SKILLS) {
    if (normText.includes(s)) detected.push(s);
  }
  return Array.from(new Set(detected));
}

// compute a simple ATS score with breakdown
export function computeATSScores(parsedResume, jobSkills, jobText) {
  // skills match
  const resumeSkills = parsedResume.skills || [];
  const required = jobSkills || [];
  const matched = resumeSkills.filter(s => required.includes(s));
  const skillMatchRatio = required.length ? (matched.length / required.length) : 0;
  const score_skills = Math.round(Math.min(1, skillMatchRatio) * 100);

  // parsing issues heuristics
  const issues = [];
  // detect if resume contains images/tables cannot be parsed (we only have text)
  // we flag if very short extracted text
  if (!parsedResume.text || parsedResume.text.length < 200) {
    issues.push({ type: 'short_text', description: 'Resume text is very short or could not be fully extracted' });
  }

  // structure score: presence of sections
  const hasExperience = parsedResume.sections && (parsedResume.sections['experience'] || parsedResume.sections['work experience']);
  const score_structure = hasExperience ? 90 : 60;

  // relevance: naive - if experience contains any required skill tokens
  const expLower = (parsedResume.experiences || '').toLowerCase();
  const expMatches = required.filter(r => expLower.includes(r));
  const score_relevance = required.length ? Math.round((expMatches.length / required.length) * 100) : 50;

  // keyword density: ratio of matched keywords appearances
  let keywordDensity = 0;
  if (required.length) {
    let totalFound = 0;
    for (const r of required) {
      const re = new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const matches = (parsedResume.text || '').match(re);
      if (matches) totalFound += matches.length;
    }
    keywordDensity = Math.min(100, Math.round((totalFound / Math.max(1, required.length)) * 10));
  }

  // parsing score from issues
  const score_parsing = Math.max(0, 100 - (issues.length * 20));

  const total = Math.round(
    0.4 * score_skills +
    0.25 * score_relevance +
    0.15 * score_parsing +
    0.1 * score_structure +
    0.1 * keywordDensity
  );

  const missingKeywords = (required || []).filter(r => !resumeSkills.includes(r));

  const suggestions = [];
  if (missingKeywords.length) {
    suggestions.push(`Add or highlight these keywords: ${missingKeywords.slice(0,6).join(', ')}`);
  }
  if (!parsedResume.email) suggestions.push('Add email to header.');
  if (!parsedResume.phone) suggestions.push('Add phone number to header.');

  return {
    totalScore: total,
    breakdown: {
      compatibility: total,
      skills: score_skills,
      parsing: score_parsing,
      relevance: score_relevance,
      structure: score_structure,
      keywordDensity
    },
    matched,
    missingKeywords,
    parsingIssues: issues,
    suggestions
  };
}

export default {
  parseResumeText,
  extractSkillsFromJob,
  computeATSScores
};

