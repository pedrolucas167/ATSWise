import prisma from '../../lib/prisma';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { latest } = req.query || {};
      if (latest === 'true') {
        const analysis = await prisma.analysis.findFirst({ orderBy: { createdAt: 'desc' }, include: { resume: true, job: true } });
        return res.status(200).json({ analysis });
      }

      const analyses = await prisma.analysis.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          resume: true,
          job: true,
        },
      });
      return res.status(200).json({ analyses });
    }

    if (req.method === 'POST') {
      const { resumeId, jobId, result } = req.body || {};

      if (!resumeId || !result) {
        return res.status(400).json({ error: 'resumeId and result are required' });
      }

      const analysis = await prisma.analysis.create({
        data: {
          resumeId,
          jobId: jobId || null,
          result,
        },
      });

      return res.status(201).json({ analysis });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Analyses API error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

