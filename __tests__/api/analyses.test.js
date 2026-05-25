require('dotenv').config();
const { createRequest, createResponse } = require('node-mocks-http');
const handler = require('../../pages/api/analyses').default;
const prismaModule = require('../../lib/prisma');
const prisma = prismaModule.default;

afterAll(async () => {
  await prismaModule.closePrisma();
});

test('POST /api/analyses creates an analysis', async () => {
  // create resume and job to link
  const r = await prisma.resume.create({ data: { text: 'analysis-test-resume', parsed: {} } });
  const j = await prisma.job.create({ data: { text: 'analysis-test-job', parsed: {} } });

  const req = createRequest({
    method: 'POST',
    body: { resumeId: r.id, jobId: j.id, result: { totalScore: 77 } },
  });
  const res = createResponse();

  await handler(req, res);

  expect(res.statusCode).toBe(201);
  const data = res._getJSONData();
  expect(data.analysis).toBeDefined();
  expect(data.analysis.result.totalScore).toBe(77);

  // cleanup
  await prisma.analysis.deleteMany({ where: { resumeId: r.id } });
  await prisma.resume.delete({ where: { id: r.id } });
  await prisma.job.delete({ where: { id: j.id } });
});

test('GET /api/analyses returns array', async () => {
  const req = createRequest({ method: 'GET' });
  const res = createResponse();

  await handler(req, res);

  expect(res.statusCode).toBe(200);
  const data = res._getJSONData();
  expect(Array.isArray(data.analyses)).toBe(true);
});

