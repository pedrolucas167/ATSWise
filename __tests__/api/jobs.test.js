require('dotenv').config();
const { createRequest, createResponse } = require('node-mocks-http');
const handler = require('../../pages/api/jobs').default;
const prismaModule = require('../../lib/prisma');
const prisma = prismaModule.default;

afterAll(async () => {
  await prismaModule.closePrisma();
});

test('POST /api/jobs creates a job', async () => {
  const req = createRequest({
    method: 'POST',
    body: { text: 'Test job description for jest' },
  });
  const res = createResponse();

  await handler(req, res);

  expect(res.statusCode).toBe(201);
  const data = res._getJSONData();
  expect(data.job).toBeDefined();
  expect(data.job.text).toBe('Test job description for jest');

  // cleanup
  await prisma.job.deleteMany({ where: { text: 'Test job description for jest' } });
});

test('GET /api/jobs returns array', async () => {
  const req = createRequest({ method: 'GET' });
  const res = createResponse();

  await handler(req, res);

  expect(res.statusCode).toBe(200);
  const data = res._getJSONData();
  expect(Array.isArray(data.jobs)).toBe(true);
});

