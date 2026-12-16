// =====================================================================
// One-shot seed — inserts 25 sample VIT alumni profiles into the DB.
// =====================================================================
// Distribution chosen to make the directory look real for first visitors:
//   - Bangalore-heavy (matches reality of where VIT alumni cluster)
//   - 2010–2024 batches
//   - Mix of CS / EC / Mech / IT / MBA
//   - Companies people will recognize: Stripe, Meta, Microsoft, Apple,
//     PhonePe, Razorpay, Flipkart, Swiggy, Zomato, JP Morgan, etc.
//   - 2 founders, 2 PhD/researchers, balance ICs + managers
//
// Run:
//   npm run db:seed-alumni
//
// Idempotent: each fake alumnus has a stable clerkUserId; rerunning skips
// existing rows.
// =====================================================================

import 'dotenv/config';

// HARD GUARD: these scripts insert fake sample data. Refuse to run unless
// explicitly opted in for a non-production environment. The check runs
// before the DB module is imported (dynamic import in main()).
if (process.env.ALLOW_SEED !== 'true' || process.env.NODE_ENV === 'production') {
  console.error(
    'Refusing to seed: set ALLOW_SEED=true and ensure NODE_ENV is not "production" ' +
      '(never run this against a production database).'
  );
  process.exit(1);
}
import { eq } from 'drizzle-orm';
import { alumniProfiles } from './schema';

interface SeedAlumnus {
  handle: string; // unique identifier — used to derive clerkUserId
  fullName: string;
  email: string;
  campus: 'Vellore' | 'Chennai' | 'Bhopal' | 'AP' | 'Bangalore' | 'Mauritius';
  batchYear: number;
  department: string;
  degree: string;
  currentCompany: string;
  currentPosition: string;
  industry?: string;
  city: string;
  state?: string;
  country?: string;
  bio: string;
  profileImageUrl?: string | null;
  linkedinUrl?: string;
  isOpenToMentor?: boolean;
  isOpenToReferrals?: boolean;
}

const ALUMNI: SeedAlumnus[] = [
  // === Bangalore (8) ===
  {
    handle: 'aarav-mehta-2018',
    fullName: 'Aarav Mehta',
    email: 'aarav.mehta+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2018,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Stripe',
    currentPosition: 'Senior Software Engineer',
    industry: 'Fintech',
    city: 'Bangalore',
    state: 'Karnataka',
    country: 'India',
    bio:
      'Working on payments infrastructure at Stripe. Backend systems, distributed databases, and the occasional weekend hike around Coorg.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'priya-iyer-2019',
    fullName: 'Priya Iyer',
    email: 'priya.iyer+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2019,
    department: 'Information Technology',
    degree: 'B.Tech',
    currentCompany: 'PhonePe',
    currentPosition: 'Product Manager',
    industry: 'Fintech',
    city: 'Bangalore',
    country: 'India',
    bio:
      'PM on the merchant payments team. Previously SDE at Amazon. Open to chatting about transitioning from engineering to product.',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },
  {
    handle: 'rahul-shenoy-2016',
    fullName: 'Rahul Shenoy',
    email: 'rahul.shenoy+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2016,
    department: 'Electronics and Communication Engineering',
    degree: 'B.Tech',
    currentCompany: 'NVIDIA',
    currentPosition: 'Staff Engineer — GPU Architecture',
    industry: 'Semiconductors',
    city: 'Bangalore',
    country: 'India',
    bio: 'GPU architect at NVIDIA, working on Hopper successor. Hardware-software co-design nerd.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'sneha-kapoor-2020',
    fullName: 'Sneha Kapoor',
    email: 'sneha.kapoor+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2020,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Razorpay',
    currentPosition: 'Senior SDE',
    city: 'Bangalore',
    country: 'India',
    bio:
      'Building merchant onboarding flows at Razorpay. Side project: an open-source Postgres migrations tool. Happy to refer for SDE roles.',
    isOpenToMentor: false,
    isOpenToReferrals: true,
  },
  {
    handle: 'vikram-rao-2014',
    fullName: 'Vikram Rao',
    email: 'vikram.rao+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2014,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Cred',
    currentPosition: 'Director of Engineering',
    city: 'Bangalore',
    country: 'India',
    bio:
      '10 years in. Currently leading platform engineering at Cred. Previously at Flipkart and Paytm. Mentor to mid-level engineers looking to break into senior roles.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'ananya-nair-2021',
    fullName: 'Ananya Nair',
    email: 'ananya.nair+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2021,
    department: 'Mechanical Engineering',
    degree: 'B.Tech',
    currentCompany: 'Ola Electric',
    currentPosition: 'Battery Systems Engineer',
    industry: 'EV / Mobility',
    city: 'Bangalore',
    country: 'India',
    bio:
      'EV battery thermals and BMS work. Pivoted from core mech to embedded — happy to share what worked.',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },
  {
    handle: 'arjun-bhattacharya-2017',
    fullName: 'Arjun Bhattacharya',
    email: 'arjun.b+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2017,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Swiggy',
    currentPosition: 'Engineering Manager — Search & Discovery',
    city: 'Bangalore',
    country: 'India',
    bio:
      'Manage 8 engineers on the search ranking team. Big fan of Bangalore food scene; ironic given my job.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'meera-suresh-2022',
    fullName: 'Meera Suresh',
    email: 'meera.suresh+sample@vitalumni.dev',
    campus: 'Chennai',
    batchYear: 2022,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Postman',
    currentPosition: 'Software Engineer',
    city: 'Bangalore',
    country: 'India',
    bio: 'API tooling at Postman. Active in the Indian Python community — happy to talk about open source contribution.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },

  // === Hyderabad (4) ===
  {
    handle: 'karthik-reddy-2015',
    fullName: 'Karthik Reddy',
    email: 'karthik.reddy+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2015,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Microsoft',
    currentPosition: 'Principal Software Engineer',
    industry: 'Cloud',
    city: 'Hyderabad',
    state: 'Telangana',
    country: 'India',
    bio:
      'Azure storage internals. M.S. Carnegie Mellon ’17. Mentor to alumni considering MS in the US.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'lakshmi-narayanan-2019',
    fullName: 'Lakshmi Narayanan',
    email: 'lakshmi.n+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2019,
    department: 'Information Technology',
    degree: 'B.Tech',
    currentCompany: 'Salesforce',
    currentPosition: 'Lead Engineer',
    city: 'Hyderabad',
    country: 'India',
    bio: 'Slack-first product surfaces. Active mentor — coached 12 grads through hiring at FAANG-tier cos.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'sai-teja-2020',
    fullName: 'Sai Teja Vemula',
    email: 'sai.teja+sample@vitalumni.dev',
    campus: 'AP',
    batchYear: 2020,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Amazon',
    currentPosition: 'SDE II',
    city: 'Hyderabad',
    country: 'India',
    bio:
      'Working on AWS networking. Big fan of leetcode + system design — share my notes with anyone prepping.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'divya-prasad-2017',
    fullName: 'Divya Prasad',
    email: 'divya.prasad+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2017,
    department: 'Biotechnology',
    degree: 'B.Tech',
    currentCompany: 'Dr. Reddy’s Laboratories',
    currentPosition: 'Senior Research Scientist',
    industry: 'Pharma',
    city: 'Hyderabad',
    country: 'India',
    bio:
      'Drug discovery — small molecules for oncology. Career path is unusual for VIT — happy to talk about it.',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },

  // === Mumbai (3) ===
  {
    handle: 'rohan-shah-2016',
    fullName: 'Rohan Shah',
    email: 'rohan.shah+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2016,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech + MBA',
    currentCompany: 'JP Morgan',
    currentPosition: 'VP — Algorithmic Trading',
    industry: 'Finance',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    bio:
      'Quant + engineering hybrid. ISB ’21. If you’re thinking MBA after a few years of tech — happy to share the math.',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },
  {
    handle: 'isha-gupta-2018',
    fullName: 'Isha Gupta',
    email: 'isha.gupta+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2018,
    department: 'Information Technology',
    degree: 'B.Tech',
    currentCompany: 'Goldman Sachs',
    currentPosition: 'Associate — Strats',
    city: 'Mumbai',
    country: 'India',
    bio: 'Risk modeling for FICC desks. Side: writing about quant interviews on Substack.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'aditya-deshmukh-2013',
    fullName: 'Aditya Deshmukh',
    email: 'aditya.d+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2013,
    department: 'Mechanical Engineering',
    degree: 'B.Tech',
    currentCompany: 'Sequence (founder)',
    currentPosition: 'Co-founder & CEO',
    industry: 'Healthtech',
    city: 'Mumbai',
    country: 'India',
    bio:
      'Building Sequence — telehealth for chronic care. ex-McKinsey. Hiring engineers + clinicians, message me.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },

  // === Pune (3) ===
  {
    handle: 'siddharth-kulkarni-2019',
    fullName: 'Siddharth Kulkarni',
    email: 'siddharth.k+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2019,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'PhonePe',
    currentPosition: 'Senior SDE',
    city: 'Pune',
    state: 'Maharashtra',
    country: 'India',
    bio: 'Recommendations and growth experiments. Quietly build OSS tools on weekends.',
    isOpenToMentor: false,
    isOpenToReferrals: true,
  },
  {
    handle: 'tanvi-joshi-2020',
    fullName: 'Tanvi Joshi',
    email: 'tanvi.joshi+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2020,
    department: 'Electronics and Communication Engineering',
    degree: 'B.Tech',
    currentCompany: 'BrowserStack',
    currentPosition: 'Software Engineer',
    city: 'Pune',
    country: 'India',
    bio:
      'Test infrastructure at BrowserStack. Got into BrowserStack via campus — happy to walk students through the process.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'nikhil-pawar-2015',
    fullName: 'Nikhil Pawar',
    email: 'nikhil.pawar+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2015,
    department: 'Mechanical Engineering',
    degree: 'B.Tech + M.Tech',
    currentCompany: 'Tata Motors',
    currentPosition: 'Lead Engineer — Powertrain',
    industry: 'Automotive',
    city: 'Pune',
    country: 'India',
    bio: 'EV powertrain engineering. M.Tech VIT ’17. Core mech career path advice — ask away.',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },

  // === Gurgaon / Delhi NCR (3) ===
  {
    handle: 'ishaan-malhotra-2018',
    fullName: 'Ishaan Malhotra',
    email: 'ishaan.m+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2018,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'MongoDB',
    currentPosition: 'Senior Solutions Architect',
    city: 'Gurgaon',
    state: 'Haryana',
    country: 'India',
    bio:
      'Helping enterprises scale on MongoDB Atlas. Curious about pre-sales engineering as a career path? DM.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'kavya-sharma-2021',
    fullName: 'Kavya Sharma',
    email: 'kavya.sharma+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2021,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'McKinsey & Company',
    currentPosition: 'Senior Analyst — Tech Practice',
    industry: 'Consulting',
    city: 'Gurgaon',
    country: 'India',
    bio:
      'Tech consulting after a brief SDE stint at TCS. Happy to talk about the engineering→consulting path.',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },
  {
    handle: 'devansh-aggarwal-2014',
    fullName: 'Devansh Aggarwal',
    email: 'devansh.a+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2014,
    department: 'Information Technology',
    degree: 'B.Tech + MBA (IIM-A)',
    currentCompany: 'Zomato',
    currentPosition: 'VP — New Initiatives',
    city: 'Gurgaon',
    country: 'India',
    bio:
      '10 years across product, ops, and now general management. IIM-A ’20. Long-form mentor for ambitious 2-5 yr alumni.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },

  // === Global (4) ===
  {
    handle: 'anika-balaji-2017',
    fullName: 'Anika Balaji',
    email: 'anika.balaji+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2017,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech, M.S. Stanford',
    currentCompany: 'Meta',
    currentPosition: 'ML Engineer — Reality Labs',
    city: 'Menlo Park',
    state: 'CA',
    country: 'USA',
    bio:
      'Computer vision for Quest. Stanford M.S. ’20. Mentor for VITians applying to US grad schools — done it twice (helped 6 admits).',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'rishi-sundaram-2015',
    fullName: 'Rishi Sundaram',
    email: 'rishi.s+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2015,
    department: 'Electronics and Communication Engineering',
    degree: 'B.Tech, PhD MIT',
    currentCompany: 'Apple',
    currentPosition: 'Research Scientist — Silicon',
    city: 'Cupertino',
    state: 'CA',
    country: 'USA',
    bio:
      'Apple Silicon — perf and power. MIT PhD ’22. Ask me about the PhD route from VIT (it’s rarer than you think).',
    isOpenToMentor: true,
    isOpenToReferrals: false,
  },
  {
    handle: 'preeti-nambiar-2019',
    fullName: 'Preeti Nambiar',
    email: 'preeti.nambiar+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2019,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Atlassian',
    currentPosition: 'Senior Software Engineer',
    city: 'Sydney',
    country: 'Australia',
    bio:
      'Moved to Sydney in 2022 via the Atlassian global mobility program. Happy to share the visa/relocation playbook for VITians.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
  {
    handle: 'arnav-chaturvedi-2016',
    fullName: 'Arnav Chaturvedi',
    email: 'arnav.c+sample@vitalumni.dev',
    campus: 'Vellore',
    batchYear: 2016,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    currentCompany: 'Cohere (formerly Google)',
    currentPosition: 'Founding ML Engineer',
    industry: 'AI',
    city: 'Toronto',
    country: 'Canada',
    bio:
      'Joined Cohere as engineer #14 after 4 years at Google Brain. LLM training infra. Building VIT alumni AI study circle — DM.',
    isOpenToMentor: true,
    isOpenToReferrals: true,
  },
];

async function main() {
  const { db } = await import('./index');
  console.log(`Seeding ${ALUMNI.length} sample alumni profiles…`);
  let inserted = 0;
  let skipped = 0;
  for (const a of ALUMNI) {
    const clerkUserId = `seed_${a.handle}`;
    const [existing] = await db
      .select({ id: alumniProfiles.id })
      .from(alumniProfiles)
      .where(eq(alumniProfiles.clerkUserId, clerkUserId))
      .limit(1);
    if (existing) {
      skipped++;
      continue;
    }
    await db.insert(alumniProfiles).values({
      clerkUserId,
      email: a.email,
      fullName: a.fullName,
      campus: a.campus,
      batchYear: a.batchYear,
      department: a.department,
      degree: a.degree,
      currentCompany: a.currentCompany,
      currentPosition: a.currentPosition,
      industry: a.industry || null,
      city: a.city,
      state: a.state || null,
      country: a.country || 'India',
      bio: a.bio,
      profileImageUrl: a.profileImageUrl || null,
      linkedinUrl: a.linkedinUrl || null,
      isVerified: true,
      isOpenToMentor: !!a.isOpenToMentor,
      isOpenToReferrals: !!a.isOpenToReferrals,
      isProfilePublic: true,
      profileCompletionPct: 90,
    });
    inserted++;
  }
  console.log(`✓ Inserted ${inserted}, skipped ${skipped} existing.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
