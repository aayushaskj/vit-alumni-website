'use client';

import React from 'react';
import Link from 'next/link';
import {
  Mail,
  Linkedin,
  MapPin,
  Sparkles,
  ArrowRight,
  Users,
  Calendar,
  Globe,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface OfficeBearer {
  name: string;
  position: string;
  affiliation: string;
  city: string;
  email?: string;
  linkedin?: string;
  imageUrl?: string;
}

const OFFICE_BEARERS: OfficeBearer[] = [
  {
    name: 'Dr. Karthikeyan S',
    position: 'Director, Alumni Affairs',
    affiliation: 'VIT University',
    city: 'Vellore, India',
    email: 'skk@vitalumni.com',
    linkedin: 'https://www.linkedin.com/in/skk55/',
  },
  {
    name: 'Dr. Vino S',
    position: 'Deputy Director, Alumni Affairs',
    affiliation: 'VIT University',
    city: 'Vellore, India',
    email: 'vino@vitalumni.com',
    linkedin: 'https://www.linkedin.com/in/vino-sundararajan-89166320/',
  },
];

const OPEN_ROLES = [
  { region: 'Bangalore', focus: 'Tech & Startup chapter' },
  { region: 'Mumbai', focus: 'Finance & Media chapter' },
  { region: 'Hyderabad', focus: 'IT & Pharma chapter' },
  { region: 'Delhi NCR', focus: 'Policy & Consulting chapter' },
  { region: 'United States', focus: 'Bay Area / NYC chapters' },
  { region: 'Singapore', focus: 'APAC chapter' },
];

export default function OfficeBearersPage() {
  return (
    <>
      {/* HERO */}
      <section
        className="relative text-white overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 60%, #0A1A36 100%)' }}
      >
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-32 w-[600px] h-[600px] rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="container-custom relative z-10 py-16 sm:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-medium mb-5">
              <Users className="w-3.5 h-3.5 text-amber-300" />
              The humans behind the network
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-4 text-white">
              Office bearers across cities.
            </h1>
            <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
              The alumni who actually do the work — organizing meetups, vetting referrals,
              keeping the platform alive in your city.
            </p>
          </div>
        </div>
      </section>

      {/* CURRENT BEARERS */}
      <section className="bg-white">
        <div className="container-custom py-16 sm:py-20">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
              Leadership
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              VIT Alumni Affairs
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {OFFICE_BEARERS.map((b, i) => (
              <BearerCard key={b.name} b={b} delay={i * 0.06} />
            ))}
          </div>
        </div>
      </section>

      {/* OPEN ROLES — what we wish we had */}
      <section className="bg-neutral-50 border-y border-neutral-100">
        <div className="container-custom py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
                We're hiring
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight mb-5">
                Run the chapter in your city.
              </h2>
              <p className="text-base text-neutral-600 leading-relaxed mb-6">
                We're looking for VITians to lead chapters across India and key
                international hubs. It's a few hours a month, all volunteer, and
                you get to help build the strongest alumni community in the country.
              </p>
              <ul className="space-y-2.5 mb-7 text-sm">
                {[
                  'Organize 1–2 meetups a quarter in your city',
                  'Vet referral requests, smooth out connections',
                  'Be the face of VIT Alumni at industry events',
                  'Get matched with a co-lead so you’re never alone',
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2 text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
              <a
                href="mailto:team@vitalumni.com?subject=Chapter%20leader%20application"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white shadow-sm hover:opacity-90"
                style={{ backgroundColor: '#0A2A5E' }}
              >
                Apply to lead a chapter
                <ArrowRight className="w-4 h-4" />
              </a>
              <p className="text-xs text-neutral-500 mt-3">
                Email <a href="mailto:team@vitalumni.com" className="underline hover:text-neutral-800">team@vitalumni.com</a>
                {' '}with your batch, current role, and the city you'd like to lead.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {OPEN_ROLES.map((r, i) => (
                  <motion.div
                    key={r.region}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.04 }}
                    className="bg-white rounded-xl border border-neutral-200 p-4 sm:p-5 hover:border-neutral-300 hover:shadow-sm transition flex items-start gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#FEF3C7' }}>
                      <Globe className="w-5 h-5" style={{ color: '#B45309' }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-neutral-900 text-sm">{r.region}</span>
                        <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                          Open
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">{r.focus}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY APPLY */}
      <section className="bg-white">
        <div className="container-custom py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <PerkPanel
              icon={Calendar}
              title="Run real events"
              desc="Quarterly meetups, fireside chats with senior alumni, founder dinners — your call. We give you a budget and a city of VITians waiting."
            />
            <PerkPanel
              icon={Sparkles}
              title="Build your network, fast"
              desc="As a chapter lead, every alumnus in your city becomes a meaningful connection. Best networking shortcut you'll ever take."
              accent
            />
            <PerkPanel
              icon={Users}
              title="Help the next batch"
              desc="The thing most VITians say they wish they had after graduation? A senior who picks up. Be that senior for hundreds of people."
            />
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm text-neutral-500 mb-3">Already a chapter lead in your city?</p>
            <Link
              href="/network"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:opacity-80"
              style={{ color: '#0A2A5E' }}
            >
              Find your batchmates first
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function BearerCard({ b, delay }: { b: OfficeBearer; delay: number }) {
  const initials = b.name
    .replace(/^Dr\.?\s+/i, '')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="bg-white border border-neutral-200 rounded-2xl p-6 hover:border-neutral-300 hover:shadow-md transition"
    >
      <div className="flex items-start gap-4 mb-5">
        {b.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={b.imageUrl} alt={b.name} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
        ) : (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
            style={{ backgroundColor: '#0A2A5E' }}
          >
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="font-semibold text-neutral-900 text-base leading-tight mb-0.5 truncate">
            {b.name}
          </h3>
          <p className="text-sm font-medium" style={{ color: '#0A2A5E' }}>{b.position}</p>
          <p className="text-xs text-neutral-500 mt-0.5 flex items-center gap-1">
            <GraduationCap className="w-3 h-3" />
            {b.affiliation}
          </p>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-neutral-600">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{b.city}</span>
        </div>
        {b.email && (
          <a href={`mailto:${b.email}`} className="flex items-center gap-2 text-neutral-700 hover:text-[#0A2A5E] transition truncate">
            <Mail className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{b.email}</span>
          </a>
        )}
        {b.linkedin && (
          <a
            href={b.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-neutral-700 hover:text-[#0A77B5] transition"
          >
            <Linkedin className="w-3.5 h-3.5 flex-shrink-0" />
            LinkedIn profile
          </a>
        )}
      </div>
    </motion.div>
  );
}

function PerkPanel({
  icon: Icon,
  title,
  desc,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`rounded-2xl p-6 sm:p-7 ${
        accent
          ? 'bg-gradient-to-br from-[#0A2A5E] to-[#082149] text-white'
          : 'bg-neutral-50 border border-neutral-200'
      }`}
    >
      <div
        className={`w-11 h-11 rounded-lg flex items-center justify-center mb-4 ${
          accent ? 'bg-white/10' : 'bg-blue-50'
        }`}
      >
        <Icon className={`w-5 h-5 ${accent ? 'text-amber-300' : 'text-[#0A2A5E]'}`} />
      </div>
      <h3 className={`font-semibold text-lg mb-2 ${accent ? 'text-white' : 'text-neutral-900'}`}>{title}</h3>
      <p className={`text-sm leading-relaxed ${accent ? 'text-white/75' : 'text-neutral-600'}`}>{desc}</p>
    </motion.div>
  );
}
