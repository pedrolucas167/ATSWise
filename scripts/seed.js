// Simple seed script to populate the database with demo data for ATSWise
const prisma = require('../lib/prisma').default || require('../lib/prisma');

async function main() {
  console.log('Running seed...');

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@atswise.local' },
    update: {},
    create: { email: 'demo@atswise.local', name: 'Demo User' },
  });

  // Create a sample resume
  const resume = await prisma.resume.create({
    data: {
      userId: user.id,
      text: 'Sample resume text',
      parsed: {
        fullName: 'Demo User',
        email: 'demo@atswise.local',
      },
    },
  });

  // Create a sample job
  const job = await prisma.job.create({
    data: {
      userId: user.id,
      text: 'Frontend developer with React and Next.js experience',
      parsed: { skills: ['react', 'next.js'] },
    },
  });

  // Create a sample analysis
  await prisma.analysis.create({
    data: {
      resumeId: resume.id,
      jobId: job.id,
      result: { totalScore: 80, breakdown: { skills: 90 } },
    },
  });

  console.log('Seed finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

