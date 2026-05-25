import prisma from '../../lib/prisma';
import { extractSkillsFromJob } from '../../lib/parser';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { latest } = req.query || {};
      if (latest === 'true') {
        const job = await prisma.job.findFirst({ orderBy: { createdAt: 'desc' } });
        return res.status(200).json({ job });
      }

      const jobs = await prisma.job.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      return res.status(200).json({ jobs });
    }

    if (req.method === 'POST') {
      const { text = '', userId = null } = req.body || {};

      if (!text) {
        return res.status(400).json({ error: 'text is required' });
      }

      const parsed = {
        skills: extractSkillsFromJob(text),
      };

      const job = await prisma.job.create({
        data: {
          text,
          userId,
          parsed,
        },
      });

      return res.status(201).json({ job });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Jobs API error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

