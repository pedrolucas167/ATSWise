import prisma from '../../lib/prisma';
import { parseResumeText } from '../../lib/parser';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const { latest } = req.query || {};
      if (latest === 'true') {
        const resume = await prisma.resume.findFirst({ orderBy: { createdAt: 'desc' } });
        return res.status(200).json({ resume });
      }

      const resumes = await prisma.resume.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      return res.status(200).json({ resumes });
    }

    if (req.method === 'POST') {
      const { text = '', s3Key = null, userId = null, parsed = null } = req.body || {};

      if (!text && !s3Key) {
        return res.status(400).json({ error: 'text or s3Key is required' });
      }

      const resume = await prisma.resume.create({
        data: {
          text: text || null,
          s3Key,
          userId,
          parsed,
        },
      });

      return res.status(201).json({ resume });
    }

    // update existing resume
    if (req.method === 'PUT') {
      const { id, text = null, parsed = null } = req.body || {};
      if (!id) return res.status(400).json({ error: 'id is required for update' });

      const existing = await prisma.resume.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ error: 'resume not found' });

      const updated = await prisma.resume.update({
        where: { id },
        data: {
          text: text !== null ? text : existing.text,
          parsed: parsed !== null ? parsed : existing.parsed,
        },
      });

      return res.status(200).json({ resume: updated });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Resumes API error', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

