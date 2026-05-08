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
  Quote,
  MapPin,
  GraduationCap,
} from 'lucide-react';

interface FeedItem {
  kind: 'alumni' | 'event' | 'job';
  title: string;
  subtitle: string;
  badge: string;
  badgeTone: 'green' | 'purple' | 'blue' | 'amber';
  initials: string;
}

// Hardcoded fallback used during SSR + when API returns nothing.
const FALLBACK_FEED: FeedItem[] = [
  { kind: 'alumni', title: 'Aditya Sharma', subtitle: "VIT Vellore '19 · Razorpay", badge: 'Open to refer', badgeTone: 'purple', initials: 'AS' },
  { kind: 'alumni', title: 'Priya Venkatesh', subtitle: "VIT Chennai '17 · Stripe", badge: 'Open to mentor', badgeTone: 'green', initials: 'PV' },
  { kind: 'alumni', title: 'Rohan Kumar', subtitle: "VIT AP '21 · Microsoft", badge: 'New job posted', badgeTone: 'blue', initials: 'RK' },
];

const Home: React.FC = () => {
  const [feed, setFeed] = useState<FeedItem[]>(FALLBACK_FEED);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/home/feed');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.items) && data.items.length > 0) {
          // Pad with fallback if API returned <3 items so card stays full
          const merged = [...data.items];
          for (let i = 0; merged.length < 3 && i < FALLBACK_FEED.length; i++) {
            if (!merged.some((m) => m.title === FALLBACK_FEED[i].title)) merged.push(FALLBACK_FEED[i]);
          }
          setFeed(merged.slice(0, 3));
        }
      } catch {/* silent — fallback is fine */}
    })();
    return () => { cancelled = true; };
  }, []);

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
              className="lg:col-span-7"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Built by VITians, for VITians
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05] mb-6">
                The home for VITians who actually
                <span className="block text-amber-300">help each other.</span>
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-white/80 max-w-xl mb-9 leading-relaxed">
                Real referrals. Senior mentors who reply. City meetups that happen.
                Find a VITian at the company you want to join — and reach out warm.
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
                  Verified VIT email
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  All campuses
                </div>
              </div>
            </motion.div>

            {/* Floating preview card */}
            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <div className="relative">
                {/* main card */}
                <div className="relative bg-white text-neutral-900 rounded-2xl shadow-2xl shadow-blue-900/40 p-5 sm:p-6 overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Today on the network
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> live
                    </span>
                  </div>

                  {feed.map((item, i) => (
                    <ActivityRow
                      key={`${item.kind}-${item.title}`}
                      avatarBg="#0A2A5E"
                      initials={item.initials}
                      title={item.title}
                      sub={item.subtitle}
                      badge={item.badge}
                      badgeTone={item.badgeTone}
                      last={i === feed.length - 1}
                    />
                  ))}

                  <Link
                    href="/network"
                    className="mt-4 flex items-center justify-center gap-1 w-full py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                    style={{ backgroundColor: '#0A2A5E' }}
                  >
                    Open the directory
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                {/* decorative chip */}
                <div className="absolute -top-3 -right-3 bg-amber-400 text-neutral-900 text-xs font-bold px-2.5 py-1 rounded-full rotate-3 shadow-lg">
                  ₹50,000+ in perks
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* COMPANIES STRIP                                               */}
      {/* ============================================================ */}
      <section className="bg-white border-y border-neutral-100">
        <div className="container-custom py-10 sm:py-12">
          <p className="text-center text-xs sm:text-sm font-medium uppercase tracking-wider text-neutral-500 mb-6">
            VITians work at — and refer for — places like
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-12 gap-y-4">
            {[
              'Google', 'Microsoft', 'Amazon', 'Stripe', 'Razorpay',
              'Flipkart', 'Zomato', 'Swiggy', 'Goldman Sachs', 'Meta',
            ].map((c) => (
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
              bullets={['282+ live openings aggregated', 'Filter by company, role, batch']}
              cta={{ label: 'Browse jobs', href: '/jobs' }}
            />
            <FeatureCard
              icon={Users}
              tag="02"
              title="Talk to a senior who's been there"
              description="Mentors from Google, Stripe, McKinsey, and more — VITians who genuinely reply because they remember being you."
              bullets={['Quick chat or long-term mentorship', 'Topic-matched, not random']}
              cta={{ label: 'Find a mentor', href: '/mentorship' }}
              accent
            />
            <FeatureCard
              icon={Calendar}
              tag="03"
              title="Show up at city meetups"
              description="Bangalore, Hyderabad, Mumbai, Pune — VITians meet up, swap notes, and get jobs done. Find your city or host one."
              bullets={['IRL events + virtual fireside chats', 'Open to all batches']}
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
                The strongest network most VITians don't realize they have.
              </h2>
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed mb-6">
                100,000+ alumni, top companies in every domain, and almost zero infrastructure
                connecting us. Most LinkedIn cold-DMs go nowhere. WhatsApp groups go silent.
                The college portal feels like 2009.
              </p>
              <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
                We built this so when you need a referral at <em>that</em> company, a senior in <em>that</em> role,
                or just want to grab chai with a fellow VITian in your city — it takes you ten seconds, not ten months.
              </p>
            </div>

            <div className="space-y-4">
              <Testimonial
                quote="Got referred to my first PM role by a 2014 batch VITian I'd never met. Two emails, one call. They remembered Vellore."
                name="Ankit Mehta"
                role="Product Manager · Razorpay"
                campus="VIT Vellore '20"
              />
              <Testimonial
                quote="As a senior, mentoring juniors is the best 30 minutes I spend each week. The platform actually gets the matching right."
                name="Nikhil Gupta"
                role="Engineering Lead · Microsoft"
                campus="VIT Chennai '13"
              />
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
              Five minutes today. Real value tomorrow.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Step
              n="1"
              title="Sign up with Google or LinkedIn"
              desc="No long forms. We pre-fill what we can; you finish a 4-step profile in two minutes."
            />
            <Step
              n="2"
              title="Browse the directory"
              desc="Filter by your batch, branch, city, or company. Find batchmates and seniors who can actually help."
            />
            <Step
              n="3"
              title="Reach out warm"
              desc="Request a referral, a mentor, or just message someone directly. They get an email — most reply within days."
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
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-5 leading-tight">
              Your next opportunity is probably a VITian away.
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-white/75 mb-9 leading-relaxed">
              Join free in under a minute. Find your batchmates, request your first referral, or mentor someone — your call.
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
                See who's here first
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

function ActivityRow({
  avatarBg,
  initials,
  title,
  sub,
  badge,
  badgeTone,
  last,
}: {
  avatarBg: string;
  initials: string;
  title: string;
  sub: string;
  badge: string;
  badgeTone: 'green' | 'purple' | 'blue' | 'amber';
  last?: boolean;
}) {
  const tones: Record<string, string> = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
  };
  return (
    <div className={`flex items-center gap-3 py-3 ${last ? '' : 'border-b border-neutral-100'}`}>
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
        style={{ backgroundColor: avatarBg }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-neutral-900 truncate">{title}</div>
        <div className="text-xs text-neutral-500 truncate">{sub}</div>
      </div>
      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border whitespace-nowrap ${tones[badgeTone]}`}>
        {badge}
      </span>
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

function Testimonial({
  quote,
  name,
  role,
  campus,
}: {
  quote: string;
  name: string;
  role: string;
  campus: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-7"
    >
      <Quote className="w-6 h-6 text-amber-500 mb-3" />
      <p className="text-base sm:text-lg text-neutral-800 leading-relaxed mb-5">
        “{quote}”
      </p>
      <div className="flex items-center gap-3 pt-4 border-t border-neutral-200">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
          style={{ backgroundColor: '#0A2A5E' }}
        >
          {name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-neutral-900 text-sm">{name}</div>
          <div className="text-xs text-neutral-500 flex flex-wrap gap-x-2">
            <span>{role}</span>
            <span className="text-neutral-300">·</span>
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="w-3 h-3" />
              {campus}
            </span>
          </div>
        </div>
      </div>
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
