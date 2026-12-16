'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Briefcase,
  Users,
  Calendar,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';

interface HomeStats {
  openToRefer: number;
  openToMentor: number;
  upcomingEvents: number;
}

const Home: React.FC = () => {
  // null until a fetch succeeds — the stats panel is only shown with real,
  // non-zero counts. On error/empty it stays hidden (no placeholder dashes).
  const [stats, setStats] = useState<HomeStats | null>(null);
  const [liveJobs, setLiveJobs] = useState<number | null>(null);
  const [referrerCompanies, setReferrerCompanies] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/home/stats');
        if (!res.ok) return;
        const data = await res.json();
        const parsed: HomeStats = {
          openToRefer: Number(data?.openToRefer) || 0,
          openToMentor: Number(data?.openToMentor) || 0,
          upcomingEvents: Number(data?.upcomingEvents) || 0,
        };
        if (!cancelled) setStats(parsed);
      } catch { /* panel stays hidden */ }
    })();
    (async () => {
      try {
        const res = await fetch('/api/external-jobs');
        if (!res.ok) return;
        const data = await res.json();
        const total =
          typeof data?.total === 'number'
            ? data.total
            : Array.isArray(data?.jobs)
              ? data.jobs.length
              : null;
        if (!cancelled && total !== null && total > 0) setLiveJobs(total);
      } catch { /* generic copy without a number */ }
    })();
    (async () => {
      try {
        const res = await fetch('/api/alumni?referrer=1&limit=100');
        if (!res.ok) return;
        const data = await res.json();
        const alumni = Array.isArray(data) ? data : data?.alumni;
        if (!Array.isArray(alumni)) return;
        const counts = new Map<string, number>();
        for (const a of alumni) {
          // Client-side guard in case the referrer filter is not applied:
          // only count members who actually opted in to referrals.
          if (a?.isOpenToReferrals === false) continue;
          const company = typeof a?.currentCompany === 'string' ? a.currentCompany.trim() : '';
          if (company) counts.set(company, (counts.get(company) || 0) + 1);
        }
        const companies = [...counts.entries()]
          .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
          .slice(0, 10)
          .map(([name]) => name);
        if (!cancelled) setReferrerCompanies(companies);
      } catch { /* strip stays hidden */ }
    })();
    return () => { cancelled = true; };
  }, []);

  const showStats =
    stats !== null &&
    (stats.openToRefer > 0 || stats.openToMentor > 0 || stats.upcomingEvents > 0);

  return (
    <>
      {/* ============================================================ */}
      {/* HERO                                                          */}
      {/* ============================================================ */}
      <section
        className="relative text-white overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 60%, #0A1A36 100%)' }}
      >
        {/* subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* glow */}
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-32 w-[600px] h-[600px] rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />

        <div className="container-custom relative z-10 py-20 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              className={showStats ? 'lg:col-span-7' : 'lg:col-span-12 max-w-3xl'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Built by VITians, for VITians
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] mb-6 text-white">
                The home for VITians who actually
                <span className="block text-amber-300">help each other.</span>
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-white/80 max-w-xl mb-9 leading-relaxed">
                Referrals from fellow VITians, mentors who&apos;ve been there, and
                meetups in your city. Find a VITian at the company you want to
                join — and reach out warm.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm sm:text-base text-neutral-900 hover:opacity-90 transition shadow-lg shadow-amber-500/20"
                  style={{ backgroundColor: '#FBBF24' }}
                >
                  Join the Network
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/network"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm sm:text-base text-white border border-white/25 hover:bg-white/10 transition"
                >
                  Browse alumni
                </Link>
              </div>

              {/* Trust strip */}
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/65">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  Free, no spam
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  Open to all VIT campuses
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  All batches welcome
                </div>
              </div>
            </motion.div>

            {/* Stats panel — only rendered with real, non-zero counts */}
            {showStats && stats && (
            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <div className="bg-white rounded-2xl shadow-2xl shadow-blue-900/40 p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-5">
                  What VITians are doing here
                </p>
                <div className="space-y-4">
                  {stats.openToRefer > 0 && (
                    <StatRow
                      icon={Briefcase}
                      label="Alumni open to refer"
                      value={stats.openToRefer}
                    />
                  )}
                  {stats.openToMentor > 0 && (
                    <StatRow
                      icon={Users}
                      label="Alumni open to mentor"
                      value={stats.openToMentor}
                    />
                  )}
                  {stats.upcomingEvents > 0 && (
                    <StatRow
                      icon={Calendar}
                      label="Upcoming meetups & webinars"
                      value={stats.upcomingEvents}
                    />
                  )}
                </div>
                <Link
                  href="/network"
                  className="mt-6 flex items-center justify-center gap-1 w-full py-2.5 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: '#0A2A5E' }}
                >
                  Browse the network
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* COMPANIES STRIP                                               */}
      {/* ============================================================ */}
      {referrerCompanies.length >= 3 && (
      <section className="bg-white border-y border-neutral-100">
        <div className="container-custom py-10 sm:py-12">
          <p className="text-center text-xs sm:text-sm font-medium uppercase tracking-wider text-neutral-500 mb-6">
            Members open to refer at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-12 gap-y-4">
            {referrerCompanies.map((c) => (
              <span
                key={c}
                className="text-base sm:text-lg font-bold tracking-tight text-neutral-400 hover:text-neutral-700 transition-colors"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ============================================================ */}
      {/* WHAT YOU GET                                                  */}
      {/* ============================================================ */}
      <section className="bg-neutral-50">
        <div className="container-custom py-20 sm:py-24">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
              What you actually get
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight max-w-3xl mx-auto leading-tight">
              Three things every VITian wishes they had after graduation.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <FeatureCard
              icon={Briefcase}
              tag="01"
              title="Get a warm referral"
              description="Find a VIT alumnus at your dream company, ping them with one click, and skip the cold-application graveyard."
              bullets={[
                liveJobs
                  ? `${liveJobs.toLocaleString()} live openings from top companies, updated hourly`
                  : 'Live openings from top companies, updated hourly',
                'Filter by company, role, batch',
              ]}
              cta={{ label: 'Browse jobs', href: '/jobs' }}
            />
            <FeatureCard
              icon={Users}
              tag="02"
              title="Talk to a senior who's been there"
              description="VITians further along in their careers who have opted in to mentor. Browse real member profiles and ask for a chat."
              bullets={['Quick chat or long-term mentorship', 'Browse by company, batch and city']}
              cta={{ label: 'Find a mentor', href: '/mentorship' }}
              accent
            />
            <FeatureCard
              icon={Calendar}
              tag="03"
              title="Meet VITians in your city"
              description="See upcoming events near you, or host a small meetup for VITians in your city and invite the network."
              bullets={[
                stats && stats.upcomingEvents > 0
                  ? `${stats.upcomingEvents.toLocaleString()} upcoming meetup${stats.upcomingEvents === 1 ? '' : 's'} & webinar${stats.upcomingEvents === 1 ? '' : 's'} listed`
                  : 'IRL events + virtual sessions, as members schedule them',
                'Open to all batches',
              ]}
              cta={{ label: 'See events', href: '/events' }}
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* TESTIMONIAL / SOCIAL PROOF                                    */}
      {/* ============================================================ */}
      <section className="bg-white">
        <div className="container-custom py-20 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
                Why this exists
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight leading-tight mb-5">
                The strongest network most VITians don&apos;t realize they have.
              </h2>
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed mb-6">
                A large alumni network across VIT campuses, working in every
                domain — yet finding the right person still relies on cold
                LinkedIn DMs and scattered WhatsApp groups that go silent.
              </p>
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
                We built this so that when you need a referral at <em>that</em> company, a senior in <em>that</em> role,
                or just want to grab chai with a fellow VITian in your city,
                you can find them in one place. We&apos;re early, and every
                count on this page comes live from the member directory.
              </p>
            </div>

            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-5">
                What you can do here
              </p>
              <ul className="space-y-4">
                {[
                  { label: 'Browse the member directory', desc: 'Search VITians by company, city, batch and campus.', href: '/network' },
                  { label: 'See live job openings', desc: liveJobs ? `${liveJobs.toLocaleString()} openings from top companies, updated hourly.` : 'Live openings from top companies, updated hourly.', href: '/jobs' },
                  { label: 'Ask a mentor', desc: 'Members who opted in to mentor, listed with their real profiles.', href: '/mentorship' },
                  { label: 'Find or host an event', desc: 'Upcoming meetups and webinars, as members schedule them.', href: '/events' },
                ].map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="group flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0 text-emerald-500" />
                      <span>
                        <span className="block font-semibold text-neutral-900 group-hover:underline">{item.label}</span>
                        <span className="block text-sm text-neutral-600">{item.desc}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* HOW IT WORKS                                                  */}
      {/* ============================================================ */}
      <section className="bg-neutral-50 border-y border-neutral-100">
        <div className="container-custom py-20 sm:py-24">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
              How it works
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
              Set up once. Reach out when you need to.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Step
              n="1"
              title="Sign up with Google or LinkedIn"
              desc="No long forms. We pre-fill what we can; you add your batch, campus, company and city."
            />
            <Step
              n="2"
              title="Browse the directory"
              desc="Filter by your batch, branch, city, or company. Find batchmates and seniors who can actually help."
            />
            <Step
              n="3"
              title="Reach out warm"
              desc="Request a referral, a mentor, or just message someone directly. They get a notification and an email; replying is up to them."
            />
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* FINAL CTA                                                     */}
      {/* ============================================================ */}
      <section
        className="relative overflow-hidden text-white"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}
      >
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="container-custom py-20 sm:py-24 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-5 leading-tight text-white">
              Your next opportunity is probably a VITian away.
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-white/75 mb-9 leading-relaxed">
              Join free. Find your batchmates, request a referral, or offer to mentor someone — your call.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg font-semibold text-base text-neutral-900 hover:opacity-90 transition shadow-xl shadow-amber-500/20"
                style={{ backgroundColor: '#FBBF24' }}
              >
                Create your profile
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/network"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg font-semibold text-base text-white border border-white/25 hover:bg-white/10 transition"
              >
                <MessageSquare className="w-4 h-4" />
                See who&apos;s here first
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

// =====================================================================
// Subcomponents
// =====================================================================

function StatRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EFF4FB' }}>
        <Icon className="w-5 h-5 text-[#0A2A5E]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-neutral-900 tabular-nums leading-none">
            {value.toLocaleString()}
          </span>
        </div>
        <div className="text-xs text-neutral-600 leading-tight mt-0.5">{label}</div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  tag,
  title,
  description,
  bullets,
  cta,
  accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
  title: string;
  description: string;
  bullets: string[];
  cta: { label: string; href: string };
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`group relative rounded-2xl p-7 transition-all hover:-translate-y-1 hover:shadow-xl ${
        accent
          ? 'bg-gradient-to-br from-[#0A2A5E] to-[#082149] text-white shadow-lg'
          : 'bg-white border border-neutral-200 hover:border-neutral-300 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-5">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            accent ? 'bg-white/10' : 'bg-blue-50'
          }`}
        >
          <Icon className={`w-5 h-5 ${accent ? 'text-amber-300' : 'text-[#0A2A5E]'}`} />
        </div>
        <span className={`text-xs font-mono font-semibold ${accent ? 'text-white/40' : 'text-neutral-300'}`}>
          {tag}
        </span>
      </div>
      <h3 className={`text-xl font-bold mb-2.5 ${accent ? 'text-white' : 'text-neutral-900'}`}>
        {title}
      </h3>
      <p className={`text-sm mb-5 leading-relaxed ${accent ? 'text-white/75' : 'text-neutral-600'}`}>
        {description}
      </p>
      <ul className="space-y-2 mb-6">
        {bullets.map((b) => (
          <li key={b} className={`flex items-start gap-2 text-sm ${accent ? 'text-white/80' : 'text-neutral-700'}`}>
            <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${accent ? 'text-amber-300' : 'text-emerald-500'}`} />
            {b}
          </li>
        ))}
      </ul>
      <Link
        href={cta.href}
        className={`inline-flex items-center gap-1 text-sm font-semibold ${
          accent ? 'text-amber-300 hover:text-amber-200' : 'text-[#0A2A5E] hover:text-[#082149]'
        }`}
      >
        {cta.label}
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </motion.div>
  );
}

function Step({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-md transition-shadow"
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold mb-4"
        style={{ backgroundColor: '#0A2A5E' }}
      >
        {n}
      </div>
      <h3 className="font-semibold text-neutral-900 text-lg mb-2">{title}</h3>
      <p className="text-sm text-neutral-600 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

export default Home;
