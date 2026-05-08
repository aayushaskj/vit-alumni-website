// =====================================================================
// One-shot seed script — inserts 20 curated US tech jobs (MAG7 + nearby)
// into the database with a system "VIT Alumni Network" poster account.
//
// Run:  npx tsx db/seed-jobs.ts
//
// Re-running is safe: skips jobs that already exist by exact title+company.
// =====================================================================

import 'dotenv/config';
import { eq, and } from 'drizzle-orm';
import { db } from './index';
import { alumniProfiles, jobs } from './schema';

// We need a 'posted_by' alumnus_id. Use a system account so these jobs
// don't appear to be posted by a real user.
const SYSTEM_CLERK_ID = 'system_seed_vit_alumni';
const SYSTEM_EMAIL = 'team@vitalumni.com';
const SYSTEM_NAME = 'VIT Alumni Network';

async function getOrCreateSystemPoster(): Promise<string> {
  const [existing] = await db
    .select({ id: alumniProfiles.id })
    .from(alumniProfiles)
    .where(eq(alumniProfiles.clerkUserId, SYSTEM_CLERK_ID))
    .limit(1);
  if (existing) return existing.id;

  const [created] = await db
    .insert(alumniProfiles)
    .values({
      clerkUserId: SYSTEM_CLERK_ID,
      email: SYSTEM_EMAIL,
      fullName: SYSTEM_NAME,
      campus: 'Vellore',
      currentCompany: 'VIT Alumni Network',
      currentPosition: 'Curated for VITians',
      isProfilePublic: false, // hide from alumni directory
      isVerified: true,
      profileCompletionPct: 100,
    })
    .returning({ id: alumniProfiles.id });
  return created.id;
}

const SEED_JOBS = [
  // Apple
  {
    title: 'Software Engineer, iOS',
    company: 'Apple',
    location: 'Cupertino, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 2,
    experienceMax: 6,
    salaryMin: 145000,
    salaryMax: 240000,
    salaryCurrency: 'USD',
    description:
      "Join Apple's iOS team to build the apps that power millions of devices. We're looking for engineers passionate about Swift, SwiftUI, and clean architecture. Strong CS fundamentals, hands-on iOS shipping experience, and an eye for product polish.",
    requiredSkills: ['Swift', 'SwiftUI', 'iOS', 'Xcode', 'UIKit'],
    applyUrl: 'https://jobs.apple.com/en-us/search?team=apps-and-frameworks-SFTWR-AF',
  },
  {
    title: 'Machine Learning Engineer',
    company: 'Apple',
    location: 'Seattle, WA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 8,
    salaryMin: 170000,
    salaryMax: 280000,
    salaryCurrency: 'USD',
    description:
      'Build the ML systems behind Siri, Photos, and Apple Intelligence. You will design, train, and ship models that run on-device for hundreds of millions of users. PhD or equivalent industry experience preferred.',
    requiredSkills: ['Python', 'PyTorch', 'TensorFlow', 'ML', 'Deep Learning'],
    applyUrl: 'https://jobs.apple.com/en-us/search?team=machine-learning-and-ai-MLAI',
  },

  // Microsoft
  {
    title: 'Software Engineer II — Azure',
    company: 'Microsoft',
    location: 'Redmond, WA',
    isRemote: true,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 7,
    salaryMin: 130000,
    salaryMax: 215000,
    salaryCurrency: 'USD',
    description:
      'Work on the core Azure platform — distributed systems, networking, and reliability at planet scale. You will design, code, and ship services used by Fortune 500 customers. Strong systems background and a love for debugging hard problems.',
    requiredSkills: ['C#', 'Go', 'Azure', 'Distributed Systems', 'Kubernetes'],
    applyUrl: 'https://careers.microsoft.com/v2/global/en/search?query=software+engineer',
  },
  {
    title: 'Product Manager — Microsoft 365',
    company: 'Microsoft',
    location: 'Bangalore, India',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 4,
    experienceMax: 9,
    salaryMin: 4000000,
    salaryMax: 7500000,
    salaryCurrency: 'INR',
    description:
      'Own a slice of Microsoft 365 used by hundreds of millions of users globally. Define roadmap, work with engineering and design, ship features, measure impact. Strong technical background + customer empathy required.',
    requiredSkills: ['Product Management', 'Analytics', 'Roadmapping', 'A/B Testing'],
    applyUrl: 'https://careers.microsoft.com/v2/global/en/search?query=product+manager',
  },

  // Amazon
  {
    title: 'SDE II — AWS',
    company: 'Amazon',
    location: 'Seattle, WA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 7,
    salaryMin: 150000,
    salaryMax: 230000,
    salaryCurrency: 'USD',
    description:
      'Design and build AWS services that power millions of businesses. You will own services end-to-end: design, code, deploy, monitor. Strong CS fundamentals, hands-on cloud experience, ability to handle on-call.',
    requiredSkills: ['Java', 'AWS', 'DynamoDB', 'Distributed Systems', 'CI/CD'],
    applyUrl: 'https://www.amazon.jobs/en/teams/aws',
  },
  {
    title: 'Applied Scientist — Alexa AI',
    company: 'Amazon',
    location: 'New York, NY',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 4,
    experienceMax: 10,
    salaryMin: 160000,
    salaryMax: 260000,
    salaryCurrency: 'USD',
    description:
      'Push the frontier of conversational AI. Train large language models, work on speech recognition, and ship to a billion+ devices. PhD or strong publication record preferred.',
    requiredSkills: ['Python', 'PyTorch', 'NLP', 'LLMs', 'Speech Recognition'],
    applyUrl: 'https://www.amazon.jobs/en/job_categories/research-science',
  },

  // Google / Alphabet
  {
    title: 'Software Engineer — Google Cloud',
    company: 'Google',
    location: 'Mountain View, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 2,
    experienceMax: 6,
    salaryMin: 155000,
    salaryMax: 250000,
    salaryCurrency: 'USD',
    description:
      'Build infrastructure that powers Google Cloud customers worldwide. You will work on container platforms, data services, or networking. Strong systems and software design fundamentals required.',
    requiredSkills: ['Go', 'Kubernetes', 'GCP', 'Distributed Systems', 'C++'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results/?q=software%20engineer',
  },
  {
    title: 'Senior Software Engineer — YouTube',
    company: 'Google',
    location: 'San Bruno, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 5,
    experienceMax: 12,
    salaryMin: 200000,
    salaryMax: 340000,
    salaryCurrency: 'USD',
    description:
      'Help build the next generation of YouTube — recommendations, creator tools, monetization, or live. You will lead technical design and mentor engineers. Strong product sense + scale experience required.',
    requiredSkills: ['Java', 'C++', 'Python', 'ML', 'Large-scale Systems'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results/?q=youtube',
  },

  // Meta
  {
    title: 'Software Engineer — Reality Labs',
    company: 'Meta',
    location: 'Menlo Park, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 8,
    salaryMin: 165000,
    salaryMax: 270000,
    salaryCurrency: 'USD',
    description:
      'Build the future of AR/VR at Meta Reality Labs. Work on systems software, computer graphics, computer vision, or input/perception. We ship to Quest devices used by millions.',
    requiredSkills: ['C++', 'Unity', 'Computer Vision', 'Graphics', 'AR/VR'],
    applyUrl: 'https://www.metacareers.com/jobs?q=reality%20labs',
  },
  {
    title: 'Production Engineer — Infra',
    company: 'Meta',
    location: 'Remote, US',
    isRemote: true,
    jobType: 'full-time' as const,
    experienceMin: 4,
    experienceMax: 10,
    salaryMin: 175000,
    salaryMax: 285000,
    salaryCurrency: 'USD',
    description:
      "Keep Meta's infrastructure running for 3.5 billion users. You will own services, design systems for scale, and respond to production incidents. Hybrid SWE + SRE skill set.",
    requiredSkills: ['Linux', 'Python', 'Go', 'Distributed Systems', 'On-call'],
    applyUrl: 'https://www.metacareers.com/jobs?q=production%20engineer',
  },

  // Tesla
  {
    title: 'Software Engineer — Autopilot',
    company: 'Tesla',
    location: 'Palo Alto, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 8,
    salaryMin: 160000,
    salaryMax: 260000,
    salaryCurrency: 'USD',
    description:
      "Build the software stack behind Full Self-Driving. You will work on perception, planning, or vehicle integration. Strong C++/Python skills, comfort working close to hardware, and a bias for shipping.",
    requiredSkills: ['C++', 'Python', 'Computer Vision', 'Robotics', 'Real-time Systems'],
    applyUrl: 'https://www.tesla.com/careers/search/?type=3&site=US&query=autopilot',
  },

  // NVIDIA
  {
    title: 'Senior Deep Learning Engineer',
    company: 'NVIDIA',
    location: 'Santa Clara, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 4,
    experienceMax: 10,
    salaryMin: 190000,
    salaryMax: 320000,
    salaryCurrency: 'USD',
    description:
      "Train and optimize state-of-the-art models on NVIDIA's GPU stack. Work on CUDA kernels, model parallelism, and inference optimization. Hands-on experience with LLMs and large-scale training a plus.",
    requiredSkills: ['CUDA', 'PyTorch', 'C++', 'LLMs', 'Distributed Training'],
    applyUrl: 'https://www.nvidia.com/en-us/about-nvidia/careers/',
  },

  // Netflix
  {
    title: 'Senior Software Engineer — Streaming',
    company: 'Netflix',
    location: 'Los Gatos, CA',
    isRemote: true,
    jobType: 'full-time' as const,
    experienceMin: 5,
    experienceMax: 12,
    salaryMin: 280000,
    salaryMax: 480000,
    salaryCurrency: 'USD',
    description:
      'Own backend services that deliver streaming to 270M+ members worldwide. Microservices, fault tolerance, latency optimization. Netflix engineers move fast and own outcomes — bring strong judgement and high agency.',
    requiredSkills: ['Java', 'Kotlin', 'AWS', 'Microservices', 'Cassandra'],
    applyUrl: 'https://jobs.netflix.com/search',
  },

  // Stripe
  {
    title: 'Software Engineer — Payments',
    company: 'Stripe',
    location: 'San Francisco, CA',
    isRemote: true,
    jobType: 'full-time' as const,
    experienceMin: 2,
    experienceMax: 7,
    salaryMin: 175000,
    salaryMax: 280000,
    salaryCurrency: 'USD',
    description:
      'Build payment infrastructure used by millions of businesses. Strong systems thinking, attention to detail, and a focus on correctness over cleverness. New grads with strong fundamentals welcome.',
    requiredSkills: ['Ruby', 'Go', 'TypeScript', 'PostgreSQL', 'Payments'],
    applyUrl: 'https://stripe.com/jobs/search',
  },

  // OpenAI
  {
    title: 'Member of Technical Staff — Applied',
    company: 'OpenAI',
    location: 'San Francisco, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 4,
    experienceMax: 12,
    salaryMin: 250000,
    salaryMax: 500000,
    salaryCurrency: 'USD',
    description:
      'Ship ChatGPT and the API to billions of users. Work across systems, ML, and product. We move fast — strong execution and a high bar for craft are required.',
    requiredSkills: ['Python', 'TypeScript', 'LLMs', 'Distributed Systems'],
    applyUrl: 'https://openai.com/careers/search/',
  },

  // Anthropic
  {
    title: 'Frontend Engineer — Claude',
    company: 'Anthropic',
    location: 'San Francisco, CA',
    isRemote: true,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 8,
    salaryMin: 220000,
    salaryMax: 380000,
    salaryCurrency: 'USD',
    description:
      'Build the interfaces millions of people use to talk to Claude. React, performance, accessibility. Strong product taste and ability to ship polished UX at speed.',
    requiredSkills: ['React', 'TypeScript', 'Next.js', 'Performance', 'Accessibility'],
    applyUrl: 'https://www.anthropic.com/jobs',
  },

  // Databricks
  {
    title: 'Software Engineer — Lakehouse Platform',
    company: 'Databricks',
    location: 'San Francisco, CA',
    isRemote: true,
    jobType: 'full-time' as const,
    experienceMin: 3,
    experienceMax: 8,
    salaryMin: 185000,
    salaryMax: 310000,
    salaryCurrency: 'USD',
    description:
      "Build the lakehouse platform — Spark internals, Delta Lake, query optimization, and the platform UX on top. Strong distributed systems and data infrastructure experience.",
    requiredSkills: ['Scala', 'Spark', 'SQL', 'Distributed Systems', 'Cloud'],
    applyUrl: 'https://www.databricks.com/company/careers/open-positions',
  },

  // Snowflake
  {
    title: 'Senior Software Engineer — Query Engine',
    company: 'Snowflake',
    location: 'San Mateo, CA',
    isRemote: false,
    jobType: 'full-time' as const,
    experienceMin: 5,
    experienceMax: 12,
    salaryMin: 195000,
    salaryMax: 320000,
    salaryCurrency: 'USD',
    description:
      "Work on Snowflake's query engine — optimization, vectorized execution, distributed query planning. Strong databases and systems background required. C++/Java performance work.",
    requiredSkills: ['C++', 'Java', 'SQL', 'Query Optimization', 'Databases'],
    applyUrl: 'https://careers.snowflake.com/us/en/search-results',
  },

  // Internships
  {
    title: 'Software Engineering Intern (Summer 2026)',
    company: 'Google',
    location: 'Bangalore, India',
    isRemote: false,
    jobType: 'internship' as const,
    experienceMin: 0,
    experienceMax: 1,
    salaryMin: 100000,
    salaryMax: 150000,
    salaryCurrency: 'INR',
    description:
      'Summer 2026 internship for current students (B.Tech, M.Tech, MS). Strong CS fundamentals (DSA, OS, networks), one strong programming language, and a project portfolio.',
    requiredSkills: ['DSA', 'C++', 'Python', 'Java'],
    applyUrl: 'https://www.google.com/about/careers/applications/jobs/results/?q=intern&location=India',
  },
  {
    title: 'Product Manager Intern',
    company: 'Microsoft',
    location: 'Hyderabad, India',
    isRemote: false,
    jobType: 'internship' as const,
    experienceMin: 0,
    experienceMax: 1,
    salaryMin: 80000,
    salaryMax: 120000,
    salaryCurrency: 'INR',
    description:
      'Summer PM internship for MBA / final-year B.Tech students with strong analytical and communication skills. Work on a real Microsoft 365 problem with mentorship from senior PMs.',
    requiredSkills: ['Product Sense', 'Analytics', 'Communication', 'SQL'],
    applyUrl: 'https://careers.microsoft.com/v2/global/en/search?query=intern&location=India',
  },
];

async function main() {
  console.log('Starting job seed...');
  const posterId = await getOrCreateSystemPoster();
  console.log(`System poster id: ${posterId}`);

  let inserted = 0;
  let skipped = 0;
  for (const job of SEED_JOBS) {
    // Skip if a job with same title + company already exists from this poster
    const [existing] = await db
      .select({ id: jobs.id })
      .from(jobs)
      .where(
        and(eq(jobs.title, job.title), eq(jobs.company, job.company), eq(jobs.postedBy, posterId))
      )
      .limit(1);
    if (existing) {
      skipped++;
      continue;
    }

    await db.insert(jobs).values({
      postedBy: posterId,
      ...job,
      acceptsReferrals: true,
      isActive: true,
    });
    inserted++;
  }

  console.log(`✓ Inserted ${inserted} jobs, skipped ${skipped} existing.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
