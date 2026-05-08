'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Copy, Check, ExternalLink, Mail, ChevronDown, ChevronUp } from 'lucide-react';

interface PerkPlan {
  name: string;
  originalPrice: string;
  discountedPrice: string;
  discountLabel: string;
  bullets: string[];
}

interface Perk {
  id: string;
  partner: string;
  headline: string;
  oneLiner: string;
  category: 'AI Tools' | 'Health' | 'Productivity' | 'Learning' | 'Other';
  // Either a code OR a direct claim URL — sometimes both
  promoCode?: string;
  claimUrl?: string;
  about: string;
  offerDetails?: string;
  bullets?: string[];
  plans?: PerkPlan[];
  howToAvail: string[];
  supportEmail?: string;
  links?: { label: string; href: string }[];
  logo?: string; // emoji or short label fallback
  accent: string; // tailwind color class for header
}

const PERKS: Perk[] = [
  {
    id: 'wispr-flow',
    partner: 'Wispr Flow',
    headline: '6 Months Free Pro Plan',
    oneLiner: 'Get 6 months of Wispr Flow Pro for free.',
    category: 'AI Tools',
    promoCode: 'GROWTHXFLOWS',
    claimUrl: 'https://wisprflow.ai/',
    about:
      "Wispr Flow is reimagining how humans interact with computers — making it as natural and effortless as talking to a close friend. Today, Wispr Flow is the first voice dictation platform people use more than their keyboards. Its context-aware, highly personalized system understands users accurately on the first try and works seamlessly across devices — anywhere you can type. Looking ahead to 2026, Wispr Flow is expanding beyond dictation to build native actions — an agentic framework that doesn't just listen, but understands intent and executes reliably. The team brings together AI researchers, designers, engineers, and growth operators focused on one goal: redefining human-computer interaction from the ground up. With 150% quarter-over-quarter revenue growth and $81M raised from leading VCs and angels, Wispr Flow is rapidly emerging as a category-defining company in AI-first computing.",
    offerDetails: '6 months of free access to the Pro plan',
    howToAvail: [
      'Visit wisprflow.ai and download Wispr Flow',
      'Log in or create your account',
      "Click 'Upgrade Plan'",
      'Select the monthly plan',
      'Apply code GROWTHXFLOWS at checkout',
    ],
    logo: '🎙️',
    accent: 'from-violet-500 to-indigo-600',
  },
  {
    id: 'sarvam-ai',
    partner: 'Sarvam AI',
    headline: '$1,000 in Sarvam AI Credits',
    oneLiner: 'Get 1 lakh credits (~$1,000 value) on Sarvam AI.',
    category: 'AI Tools',
    claimUrl: 'https://tally.so/r/mRN7W9',
    about:
      "Sarvam AI is a full-stack Generative AI company building the foundation of Sovereign AI for India, with sovereign models that deeply understand the country's culture and diversity. It enables governments, enterprises, and nonprofits to deploy AI agents and applications tailored for India, ensuring data sovereignty, cultural alignment, and trust at scale. Backed by Lightspeed, Peak XV, and Khosla Ventures, Sarvam AI is shaping India's AI future.",
    offerDetails: '1 lakh Sarvam AI credits (~$1,000 value)',
    bullets: [
      'Speech-to-text — 23 languages, real-time + batch, speaker diarization',
      'Text-to-speech — 30+ voices across 11 languages',
      'Translation across 23 Indian languages',
      'Document intelligence — OCR + extraction',
      "Access to Sarvam's flagship LLMs (30B / 105B) — free, no credit consumption",
    ],
    howToAvail: [
      'Fill the claim form linked below',
      'Sign up at dashboard.sarvam.ai using the SAME email ID used in the form',
      'Credits will be added automatically within 10–15 minutes',
      "If credits don't appear: Dashboard → Billing → hard refresh, or log out and back in",
    ],
    supportEmail: 'developer@sarvam.ai',
    links: [
      { label: 'Claim form', href: 'https://tally.so/r/mRN7W9' },
      { label: 'Docs', href: 'https://docs.sarvam.ai/' },
      { label: 'Discord', href: 'https://discord.com/invite/5rAsykttcs' },
      { label: 'Dashboard', href: 'https://dashboard.sarvam.ai/' },
    ],
    logo: '🇮🇳',
    accent: 'from-orange-500 to-rose-600',
  },
  {
    id: 'praan-health',
    partner: 'Praan Health',
    headline: 'Up to 67.5% Off on Parents Health Protocol',
    oneLiner: '₹39,999/year plan at ₹12,999 — or ₹20,000/month plan at ₹10,000.',
    category: 'Health',
    claimUrl:
      'https://www.praan.health/consultation?utm_source=growthx&utm_medium=partnership&utm_campaign=praan_partnership_growthx&utm_content=growthx_exclusive_praan_offer',
    about:
      'Praan Health helps families take better care of their parents — especially when health, mobility, energy, or consistency start becoming harder to manage with age. Over 5,000+ families trust Praan because the protocol is built around one simple idea: parents need care that is structured, safe, and human. Instead of juggling multiple doctors, nutritionists, trainers, lab reports, and reminders, Praan brings everything together into one integrated care team that works with your parents every single day.',
    offerDetails: 'For parents, in-laws, or any aging family member. You can enroll both parents together.',
    bullets: [
      'Daily guidance, not just monthly check-ins',
      'Structured exercises that are safe, slow-paced, and tailored to fitness levels',
      'Food plans matched to routines, culture, and preferences',
      'Praan Doctors oversee the entire protocol',
      'Families stay updated and can track progress anytime',
      'Small wins — better sleep, better energy, less pain — show up quickly',
    ],
    plans: [
      {
        name: 'Essential Protocol',
        originalPrice: '₹39,999/year',
        discountedPrice: '₹12,999/year',
        discountLabel: '67.5% off',
        bullets: [
          'Live group strength training, 3×/week (144 sessions/year) — medically supervised, designed for 50+',
          '12 Praan Doctor consultations/year + on-call support',
          'Quarterly blood work & functional assessments',
          'Dedicated 1:1 WhatsApp + app access',
          'Minimum 3-month protocol duration',
        ],
      },
      {
        name: 'Comprehensive Protocol',
        originalPrice: '₹20,000/month',
        discountedPrice: '₹10,000/month',
        discountLabel: '50% off',
        bullets: [
          'Personalised nutrition plan designed for older adults',
          'One-on-one strength training, 3×/week',
          'Doctor-led onboarding + monthly medical check-ins',
          'Mental health support for sleep, stress, and emotional wellbeing',
          'Daily accountability — private WhatsApp group with full care team & family',
          'Welcome kit delivered to your parents home',
        ],
      },
    ],
    howToAvail: [
      'Click "Book a consultation" below',
      'Tell your Praan Advisor up front that you were referred via VIT Alumni Network',
      'Your exclusive pricing is activated instantly',
    ],
    supportEmail: 'suryansh@praan.health',
    logo: '❤️‍🩹',
    accent: 'from-emerald-500 to-teal-600',
  },
];

const CATEGORIES = ['All', 'AI Tools', 'Health', 'Productivity', 'Learning', 'Other'] as const;

export default function PerksPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const filteredPerks = selectedCategory === 'All' ? PERKS : PERKS.filter((p) => p.category === selectedCategory);

  const totalValue = '₹50,000+';

  return (
    <>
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/15 text-xs font-medium mb-4">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Hand-picked partner deals
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-3">
                Perks of being a VITian.
              </h1>
              <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
                Real deals from real founders — credits on Sarvam AI, free Wispr Flow Pro, big discounts on parent-care, and more on the way.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-5 inline-flex items-center gap-4">
                <div className="text-3xl">🎁</div>
                <div>
                  <p className="text-3xl font-bold text-amber-300 leading-none">{totalValue}</p>
                  <p className="text-xs text-white/65 mt-1">in deals you can use today</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 bg-white">
        <div className="container-custom">
          {/* Category filter */}
          <div className="flex overflow-x-auto pb-3 mb-6 -mx-4 px-4 scrollbar-hide">
            <div className="flex space-x-2">
              {CATEGORIES.map((c) => {
                const count = c === 'All' ? PERKS.length : PERKS.filter((p) => p.category === c).length;
                return (
                  <button
                    key={c}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-sm font-medium border transition ${
                      selectedCategory === c
                        ? 'text-white border-transparent'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                    }`}
                    style={selectedCategory === c ? { backgroundColor: '#0A2A5E' } : undefined}
                    onClick={() => setSelectedCategory(c)}
                  >
                    {c}
                    <span className={`ml-1.5 text-[11px] ${selectedCategory === c ? 'text-white/70' : 'text-neutral-400'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Perks grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPerks.map((perk) => (
              <PerkCard key={perk.id} perk={perk} />
            ))}
          </div>

          {filteredPerks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-neutral-600">No perks in this category yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Submit a perk */}
      <section className="py-16 bg-neutral-50 border-t border-neutral-100">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-neutral-200 p-7 hover:shadow-md transition">
              <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
                Founders
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-3 leading-tight">
                Run a company? Add a perk for VITians.
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 mb-5 leading-relaxed">
                If you run a startup or product VIT alumni would love, give them an
                exclusive deal here. Engineers, founders, and operators read this page.
              </p>
              <a
                href="mailto:perks@vitalumni.com?subject=New%20Perk%20Submission%20-%20VIT%20Alumni&body=Hi%20VIT%20Alumni%20Team%2C%0A%0AI%27d%20like%20to%20add%20a%20perk%20for%20the%20VIT%20alumni%20community.%0A%0ACompany%3A%20%0AYour%20Name%20%26%20Role%3A%20%0AYour%20VIT%20batch%20(if%20applicable)%3A%20%0A%0APerk%20Details%3A%0A-%20Headline%3A%20%0A-%20Description%3A%20%0A-%20Discount%2FBenefit%3A%20%0A-%20Promo%20code%20or%20claim%20URL%3A%20%0A-%20Validity%3A%20%0A%0AThanks%2C%0A"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white hover:opacity-90"
                style={{ backgroundColor: '#0A2A5E' }}
              >
                Submit a perk
                <Mail className="w-4 h-4" />
              </a>
            </div>
            <div className="rounded-2xl p-7 text-white" style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}>
              <p className="text-sm font-semibold uppercase tracking-wider mb-2 text-amber-300">
                Bigger ideas
              </p>
              <h2 className="text-xl sm:text-2xl font-bold mb-3 leading-tight">
                Want a partnership instead?
              </h2>
              <p className="text-sm sm:text-base text-white/75 mb-5 leading-relaxed">
                Events, hiring drives, hackathons, sponsorships. We're open to anything that
                helps VITians and your team. Let's talk.
              </p>
              <a
                href="mailto:perks@vitalumni.com?subject=Partnership%20Inquiry%20-%20VIT%20Alumni&body=Hi%20VIT%20Alumni%20Team%2C%0A%0AInterested%20in%20a%20partnership.%0A%0ACompany%3A%20%0AYour%20Name%20%26%20Role%3A%20%0A%0APartnership%20Type%3A%20%0AGoal%3A%20%0A%0AThanks%2C%0A"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-neutral-900 hover:opacity-90"
                style={{ backgroundColor: '#FBBF24' }}
              >
                Contact us
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PerkCard({ perk }: { perk: Perk }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    if (!perk.promoCode) return;
    try {
      await navigator.clipboard.writeText(perk.promoCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Older browsers — silently ignore
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl bg-white border border-neutral-200 shadow-sm hover:shadow-lg overflow-hidden transition-shadow"
    >
      {/* Accent header strip */}
      <div className={`h-2 bg-gradient-to-r ${perk.accent}`} />
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className={`text-2xl w-12 h-12 rounded-lg bg-gradient-to-br ${perk.accent} flex items-center justify-center text-white shadow-sm`}>
              {perk.logo || '🎁'}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {perk.partner} · {perk.category}
              </p>
              <h3 className="text-lg font-bold text-neutral-900 leading-tight">{perk.headline}</h3>
            </div>
          </div>
        </div>

        <p className="text-neutral-700 mb-5">{perk.oneLiner}</p>

        {/* Code + claim */}
        <div className="flex flex-col sm:flex-row gap-2 mb-5">
          {perk.promoCode && (
            <button
              onClick={copyCode}
              className="flex-1 inline-flex items-center justify-between px-4 py-3 rounded-lg border-2 border-dashed border-neutral-300 hover:border-primary-500 transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs uppercase tracking-wide text-neutral-500 flex-shrink-0">Code</span>
                <span className="font-mono font-bold text-neutral-900 truncate">{perk.promoCode}</span>
              </div>
              {copied ? (
                <span className="flex items-center gap-1 text-sm text-emerald-700 flex-shrink-0">
                  <Check className="w-4 h-4" /> Copied
                </span>
              ) : (
                <span className="flex items-center gap-1 text-sm text-neutral-500 group-hover:text-primary-600 flex-shrink-0">
                  <Copy className="w-3.5 h-3.5" /> Copy
                </span>
              )}
            </button>
          )}
          {perk.claimUrl && (
            <a
              href={perk.claimUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm whitespace-nowrap"
            >
              {perk.promoCode ? 'Visit site' : 'Claim now'}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Plans (Praan only — but generic) */}
        {perk.plans && perk.plans.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {perk.plans.map((plan) => (
              <div key={plan.name} className="rounded-lg border border-neutral-200 p-4 bg-neutral-50">
                <div className="flex items-baseline justify-between mb-1">
                  <h4 className="font-semibold text-neutral-900">{plan.name}</h4>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {plan.discountLabel}
                  </span>
                </div>
                <p className="text-sm text-neutral-500 line-through">{plan.originalPrice}</p>
                <p className="text-lg font-bold text-neutral-900 mb-2">{plan.discountedPrice}</p>
                <ul className="text-xs text-neutral-600 space-y-1">
                  {plan.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 flex-shrink-0">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* What you get bullets */}
        {perk.bullets && perk.bullets.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-semibold text-neutral-800 mb-2">What you get</p>
            <ul className="space-y-1.5">
              {perk.bullets.map((b, i) => (
                <li key={i} className="text-sm text-neutral-700 flex items-start gap-2">
                  <span className="text-primary-600 mt-1 flex-shrink-0">•</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Expand for full details */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? 'Hide details' : 'How to redeem & about'}
        </button>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-neutral-200 space-y-4">
            {perk.offerDetails && (
              <div>
                <p className="text-sm font-semibold text-neutral-800 mb-1">Offer details</p>
                <p className="text-sm text-neutral-600">{perk.offerDetails}</p>
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-neutral-800 mb-2">How to claim</p>
              <ol className="space-y-1.5 text-sm text-neutral-700 list-decimal list-inside">
                {perk.howToAvail.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
            <div>
              <p className="text-sm font-semibold text-neutral-800 mb-1">About {perk.partner}</p>
              <p className="text-sm text-neutral-600 leading-relaxed">{perk.about}</p>
            </div>
            {(perk.supportEmail || (perk.links && perk.links.length > 0)) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                {perk.supportEmail && (
                  <a href={`mailto:${perk.supportEmail}`} className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-800">
                    <Mail className="w-3.5 h-3.5" />
                    {perk.supportEmail}
                  </a>
                )}
                {perk.links?.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-800">
                    {l.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
