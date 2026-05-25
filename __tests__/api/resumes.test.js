require('dotenv').config();
const { createRequest, createResponse } = require('node-mocks-http');
const handler = require('../../pages/api/resumes').default;
const prismaModule = require('../../lib/prisma');
const prisma = prismaModule.default;

beforeAll(async () => {
  // nothing special for now
});

afterAll(async () => {
  await prismaModule.closePrisma();
});

test('POST /api/resumes creates a resume', async () => {
  const req = createRequest({
    method: 'POST',
    body: { text: 'Test resume text for jest' },
  });
  const res = createResponse();

  await handler(req, res);

  expect(res.statusCode).toBe(201);
  const data = res._getJSONData();
  expect(data.resume).toBeDefined();
  expect(data.resume.text).toBe('Test resume text for jest');

  // cleanup
  await prisma.resume.deleteMany({ where: { text: 'Test resume text for jest' } });
});

test('GET /api/resumes returns array', async () => {
  const req = createRequest({ method: 'GET' });
  const res = createResponse();

  await handler(req, res);

  expect(res.statusCode).toBe(200);
  const data = res._getJSONData();
  expect(Array.isArray(data.resumes)).toBe(true);
});

