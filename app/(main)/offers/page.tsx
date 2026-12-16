import type { Metadata } from 'next';
import { Mail, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Perks — VIT Alumni (not official)',
  description:
    'Member perks for the independent VIT alumni community. Perks are being verified with partners — none live yet.',
};

const SUBMIT_PERK_MAILTO =
  'mailto:contact@vitalumni.com?subject=New%20Perk%20Submission%20-%20VIT%20Alumni&body=Hi%20VIT%20Alumni%20Team%2C%0A%0AI%27d%20like%20to%20offer%20a%20perk%20for%20the%20VIT%20alumni%20community.%0A%0ACompany%3A%20%0AYour%20Name%20%26%20Role%3A%20%0AYour%20VIT%20batch%20(if%20applicable)%3A%20%0A%0APerk%20Details%3A%0A-%20Headline%3A%20%0A-%20Description%3A%20%0A-%20Discount%2FBenefit%3A%20%0A-%20Promo%20code%20or%20claim%20URL%3A%20%0A-%20Validity%20dates%3A%20%0A%0AThanks%2C%0A';

export default function PerksPage() {
  return (
    <>
      <section
        className="relative text-white overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 60%, #0A1A36 100%)' }}
      >
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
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
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-4 text-white">
              Perks for VITians.
            </h1>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed">
              Discounts and credits offered by partners and by VITians who run
              companies — each one verified with the partner before it is
              listed here.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="max-w-2xl mx-auto text-center bg-neutral-50 border border-neutral-200 rounded-2xl p-8 sm:p-10">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-5">
              <ShieldCheck className="w-6 h-6 text-[#0A2A5E]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-3 leading-tight">
              Perks are being verified with partners — none live yet.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-6">
              We would rather list nothing than list an offer we have not
              confirmed. Once a partner confirms an offer for this community
              in writing — including its validity dates — it will appear here.
            </p>
            <a
              href={SUBMIT_PERK_MAILTO}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white hover:opacity-90"
              style={{ backgroundColor: '#0A2A5E' }}
            >
              Submit a perk
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Submit a perk / partnership */}
      <section className="py-16 bg-neutral-50 border-t border-neutral-100">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-neutral-200 p-7 hover:shadow-md transition">
              <p className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#0A2A5E' }}>
                Founders
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-3 leading-tight">
                Run a company? Offer a perk for VITians.
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 mb-5 leading-relaxed">
                If you run a startup or product VIT alumni would love, offer
                them a genuine deal here. Tell us the benefit and its validity
                dates, and we will verify it with you before listing.
              </p>
              <a
                href={SUBMIT_PERK_MAILTO}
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
                Events, hiring drives, hackathons, sponsorships. We are open
                to anything that genuinely helps VITians and your team.
                Let&apos;s talk.
              </p>
              <a
                href="mailto:contact@vitalumni.com?subject=Partnership%20Inquiry%20-%20VIT%20Alumni"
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
