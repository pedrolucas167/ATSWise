import prisma from '../../lib/prisma';
import { parseResumeText, extractSkillsFromJob, computeATSScores } from '../../lib/parser';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { resumeText, jobText, resumeId, jobId, persist = true } = req.body || {};

    if ((!resumeText && !resumeId) || (!jobText && !jobId)) {
      return res.status(400).json({ error: 'resumeText or resumeId, and jobText or jobId are required' });
    }

    // Parse resume and job text when available
    const parsedResume = resumeText ? parseResumeText(resumeText) : null;
    const jobSkills = jobText ? extractSkillsFromJob(jobText) : [];

    // Compute ATS scores and suggestions
    const analysis = computeATSScores(
      parsedResume || { text: '', skills: [], sections: {} },
      jobSkills,
      jobText || ''
    );

    let saved = null;
    if (persist) {
      const resumeRecord = resumeId
        ? { id: resumeId }
        : await prisma.resume.create({
            data: {
              text: resumeText || null,
              parsed: parsedResume,
            },
          });

      const jobRecord = jobId
        ? { id: jobId }
        : await prisma.job.create({
            data: {
              text: jobText || null,
              parsed: { skills: jobSkills },
            },
          });

      const analysisRecord = await prisma.analysis.create({
        data: {
          resumeId: resumeRecord.id,
          jobId: jobRecord.id,
          result: analysis,
        },
      });

      saved = {
        resumeId: resumeRecord.id,
        jobId: jobRecord.id,
        analysisId: analysisRecord.id,
      };
    }

    return res.status(200).json({ parsedResume, jobSkills, analysis, saved });
  } catch (err) {
    console.error('Analyze error', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

