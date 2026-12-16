import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — VIT Alumni (not official)',
  description:
    'Plain-English terms for the independent, volunteer-run VIT alumni community at vitalumni.com.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-3">{title}</h2>
      <div className="space-y-3 text-base text-neutral-700 leading-relaxed">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <>
      <section
        className="relative text-white overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 60%, #0A1A36 100%)' }}
      >
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="container-custom relative z-10 py-16 sm:py-20">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-4 text-white">
              Terms of Service
            </h1>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed">
              Last updated: 16 December 2026
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="container-custom">
          <div className="max-w-3xl">
            <p className="text-base text-neutral-700 leading-relaxed mb-10">
              Welcome to vitalumni.com. By creating an account or using this
              site, you agree to these terms. They are written in plain
              English on purpose — if anything is unclear, email us at{' '}
              <a href="mailto:contact@vitalumni.com" className="font-semibold text-[#0A2A5E] hover:underline">
                contact@vitalumni.com
              </a>{' '}
              and ask.
            </p>

            <Section title="1. Who runs this site">
              <p>
                This site is run by the VIT Alumni community team — an
                independent, volunteer-run group of VITians. It is{' '}
                <strong>not affiliated with, endorsed by, or operated by VIT
                University (Vellore Institute of Technology) or the official
                VIT Alumni Association (VITAA)</strong>, and it does not speak
                for them. References to &ldquo;VIT&rdquo; on this site only
                identify the community the site serves. For official
                information, degrees, transcripts, or alumni services, use
                the institute&apos;s own channels.
              </p>
            </Section>

            <Section title="2. Who can join">
              <p>
                The community is for people who studied at a VIT campus —
                alumni and current students — across all campuses and
                batches. By joining, you confirm that the details you give
                about your campus, batch, and background are true to the best
                of your knowledge. Please do not impersonate another person,
                and do not create an account for someone else.
              </p>
              <p>
                We do not currently verify every member against institute
                records, so a profile here is not proof that someone is a VIT
                alumnus. Use your own judgement when relying on what another
                member tells you.
              </p>
            </Section>

            <Section title="3. Your account">
              <p>
                You sign in with Google or LinkedIn through our authentication
                provider, Clerk. You are responsible for activity under your
                account, so keep your Google/LinkedIn account secure. One
                account per person, please.
              </p>
              <p>
                You can make your profile private, or ask us to delete your
                account entirely, at any time — see the{' '}
                <Link href="/privacy" className="font-semibold text-[#0A2A5E] hover:underline">
                  Privacy Policy
                </Link>{' '}
                for how.
              </p>
            </Section>

            <Section title="4. Your profile is public by default">
              <p>
                If your profile is set to public, anyone on the internet —
                signed in or not — can see the profile details you choose to
                add, such as your name, photo, campus, batch, branch, current
                company and role, city, bio, LinkedIn link, and whether you
                are open to mentoring or referrals. Your email address and
                phone number are never shown publicly.
              </p>
              <p>
                You can switch your profile to private in Settings at any
                time. Only add information you are comfortable with fellow
                VITians — and the public — seeing.
              </p>
            </Section>

            <Section title="5. Messaging, referrals, and mentorship">
              <p>
                Members can message each other, request referrals, and ask
                for mentorship through the site. A few ground rules:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Be respectful. No harassment, abuse, discrimination, or unwanted repeated contact. If someone does not reply, take the hint.</li>
                <li>No spam. Do not use messages, referral requests, or mentorship requests to advertise, sell, recruit for unrelated schemes, or send bulk or automated outreach.</li>
                <li>Be honest in what you ask for and what you offer — your experience, your role, and whether you can actually refer or mentor.</li>
                <li>Do not ask for or share money, passwords, one-time codes, or sensitive documents through the site. A genuine referral or mentor never needs them.</li>
              </ul>
              <p>
                <strong>No guarantees.</strong> Requesting a referral does not
                guarantee one, and receiving a referral does not guarantee an
                interview or a job. Mentors and referrers are volunteers;
                nobody is obliged to reply, and we cannot promise response
                times. Hiring and mentoring decisions are entirely between
                you and the other party or their employer.
              </p>
            </Section>

            <Section title="6. Jobs, events, and perks">
              <p>
                Job listings come from two places: roles posted by members,
                and openings aggregated from companies&apos; public job boards
                (refreshed periodically, so a listing may occasionally be
                filled or changed before we next refresh). Always check the
                details on the employer&apos;s own page before applying.
              </p>
              <p>
                Events are created by members. We do not vet every event or
                venue, and attending is at your own judgement and risk. If
                you organise an event, describe it accurately, only publish
                details you have the right to share, and update or cancel it
                if plans change. Perks are only listed after we verify them
                with the partner; the partner&apos;s own terms apply when you
                redeem one.
              </p>
            </Section>

            <Section title="7. Content you post">
              <p>
                You own the content you add (profile details, posts, job and
                event listings, messages). By posting it, you give us
                permission to display it on the site as needed to run the
                community — for example, showing your public profile in the
                directory. You are responsible for what you post: it must be
                accurate, lawful, and yours to share. Do not post other
                people&apos;s private information.
              </p>
              <p>
                We may remove content or suspend accounts that break these
                terms, without notice where necessary to protect members.
              </p>
            </Section>

            <Section title="8. Fair use of the site">
              <p>
                Please do not scrape the directory, harvest member details,
                attempt to access other members&apos; accounts or private
                data, interfere with the site&apos;s operation, or use the
                site for anything unlawful. Member information is shared for
                community connection, not for building marketing lists.
              </p>
            </Section>

            <Section title="9. The service, as-is">
              <p>
                This is a free, volunteer-run community project. We work to
                keep it accurate and available, but we cannot guarantee it
                will always be up, error-free, or that listings and profiles
                are complete or current. To the extent permitted by law, we
                are not liable for losses arising from your use of the site
                or from interactions with other members, employers, event
                organisers, or partners.
              </p>
            </Section>

            <Section title="10. Changes to these terms">
              <p>
                We may update these terms as the community grows. When we do,
                we will change the &ldquo;Last updated&rdquo; date above, and
                for significant changes we will do our best to notify members
                by email or on the site. Continuing to use the site after a
                change means you accept the updated terms.
              </p>
            </Section>

            <Section title="11. Contact">
              <p>
                Questions, corrections, reports of misuse, or account help:{' '}
                <a href="mailto:contact@vitalumni.com" className="font-semibold text-[#0A2A5E] hover:underline">
                  contact@vitalumni.com
                </a>
                . See also our{' '}
                <Link href="/privacy" className="font-semibold text-[#0A2A5E] hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </Section>
          </div>
        </div>
      </section>
    </>
  );
}
