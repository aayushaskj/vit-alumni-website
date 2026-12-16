import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — VIT Alumni (not official)',
  description:
    'What data the independent, volunteer-run VIT alumni community collects, what is public, and how to control or delete it.',
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 mb-3">{title}</h2>
      <div className="space-y-3 text-base text-neutral-700 leading-relaxed">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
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
              Privacy Policy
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
              This site is run by the VIT Alumni community team — an
              independent, volunteer-run group, not affiliated with or
              endorsed by VIT University or the official VIT Alumni
              Association (VITAA). This page explains, in plain English, what
              data we collect, what other people can see, and how you can
              control or delete it. Questions:{' '}
              <a href="mailto:contact@vitalumni.com" className="font-semibold text-[#0A2A5E] hover:underline">
                contact@vitalumni.com
              </a>
              .
            </p>

            <Section title="1. What we collect">
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong>Account details.</strong> When you sign in with
                  Google or LinkedIn through our authentication provider,
                  Clerk, we receive your name, email address, and profile
                  photo from that provider. We never see or store your
                  Google or LinkedIn password.
                </li>
                <li>
                  <strong>Profile details you add.</strong> Campus, batch,
                  branch, current company and role, city, bio, LinkedIn
                  link, photo, phone number (if you add one), and whether
                  you are open to mentoring, referrals, or job opportunities.
                </li>
                <li>
                  <strong>Activity on the site.</strong> Messages you send,
                  referral and mentorship requests, event RSVPs, jobs and
                  events you post, and your notification and email
                  preferences.
                </li>
                <li>
                  <strong>Basic usage analytics.</strong> We use Google
                  Analytics 4 and Vercel Analytics, which set cookies or
                  similar identifiers to count visits and understand which
                  pages are used. We do not use this to build advertising
                  profiles, and we do not sell personal data.
                </li>
              </ul>
            </Section>

            <Section title="2. What is public — and what is not">
              <p>
                <strong>If your profile is set to public</strong> (the
                default), anyone on the internet — signed in or not — can see
                the profile details you have added: name, photo, campus,
                batch, branch, current company and role, city, bio, LinkedIn
                link, and your mentoring/referral availability. This is what
                makes the directory, mentorship list, and city counts work.
              </p>
              <p>
                <strong>Never public:</strong> your email address and phone
                number. They are used only to run your account and send you
                notifications you have opted into, and are not shown in the
                directory or on your profile.
              </p>
              <p>
                <strong>Private between members:</strong> your messages are
                visible only to you and the member you are talking to.
                Referral and mentorship requests are visible to you and the
                member they involve. Event organisers can see RSVPs for
                their events.
              </p>
              <p>
                You can switch your profile to private at any time in
                Settings; private profiles do not appear in the directory or
                city counts. Think before adding anything to a public
                profile that you would not want a stranger to see.
              </p>
            </Section>

            <Section title="3. Email notifications">
              <p>
                We send transactional emails about activity you asked for —
                for example a welcome email, new messages, referral and
                mentorship requests, and event RSVPs or reminders. You can
                turn each type on or off in Settings under &ldquo;Email
                notifications&rdquo;. We do not send marketing email on
                behalf of third parties.
              </p>
            </Section>

            <Section title="4. Who processes data for us">
              <p>
                We use a small set of service providers (&ldquo;processors&rdquo;)
                to run the site. They handle data only to provide their
                service to us:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Clerk</strong> — sign-in with Google/LinkedIn and account sessions.</li>
                <li><strong>Neon</strong> — the database where profiles, messages, requests, and RSVPs are stored.</li>
                <li><strong>Vercel</strong> — hosting the site, storing profile photos, and privacy-friendly usage analytics.</li>
                <li><strong>Resend</strong> — sending notification emails.</li>
                <li><strong>Pusher</strong> — delivering messages and notifications in real time.</li>
                <li><strong>Google Analytics 4</strong> — aggregate visit statistics.</li>
              </ul>
              <p>
                Some of these providers process data outside India. By using
                the site you understand your data may be stored and processed
                in the countries where these providers operate.
              </p>
            </Section>

            <Section title="5. How long we keep data">
              <p>
                We keep your account and profile for as long as your account
                exists. Messages, requests, and RSVPs are kept so you and
                the other member can see your history. If you delete your
                account, we remove your profile and personal data from our
                live database; copies in routine backups, if any, age out in
                the normal backup cycle. Messages you sent may remain in the
                other member&apos;s inbox in anonymised or deleted-account
                form where removing them would break their records — email
                us if that is a concern.
              </p>
            </Section>

            <Section title="6. Your choices: access, correction, deletion">
              <p>
                You can view and edit most of your data yourself in Profile
                and Settings. For anything else — a copy of your data, a
                correction you cannot make yourself, making your profile
                private, or deleting your account and data — email{' '}
                <a href="mailto:contact@vitalumni.com" className="font-semibold text-[#0A2A5E] hover:underline">
                  contact@vitalumni.com
                </a>{' '}
                from the email address on your account. We are volunteers,
                but we aim to respond within a reasonable time and will tell
                you when deletion is done.
              </p>
              <p>
                You can also control cookies through your browser settings;
                blocking analytics cookies does not affect your ability to
                use the site.
              </p>
            </Section>

            <Section title="7. Safety and misuse">
              <p>
                Do not share passwords, one-time codes, or sensitive
                documents with other members — we will never ask for them.
                If someone misuses your information or contacts you in a way
                that breaks our{' '}
                <Link href="/terms" className="font-semibold text-[#0A2A5E] hover:underline">
                  Terms of Service
                </Link>
                , report it to{' '}
                <a href="mailto:contact@vitalumni.com" className="font-semibold text-[#0A2A5E] hover:underline">
                  contact@vitalumni.com
                </a>{' '}
                and we will look into it.
              </p>
            </Section>

            <Section title="8. Children">
              <p>
                This community is for VIT students and alumni and is not
                directed at children. If you believe a child&apos;s data has
                been provided to us, contact us and we will remove it.
              </p>
            </Section>

            <Section title="9. Changes to this policy">
              <p>
                We may update this policy as the site changes. When we do,
                we will change the &ldquo;Last updated&rdquo; date above, and
                for significant changes we will do our best to notify members
                by email or on the site.
              </p>
            </Section>

            <Section title="10. Contact">
              <p>
                Privacy questions or requests:{' '}
                <a href="mailto:contact@vitalumni.com" className="font-semibold text-[#0A2A5E] hover:underline">
                  contact@vitalumni.com
                </a>
                . See also our{' '}
                <Link href="/terms" className="font-semibold text-[#0A2A5E] hover:underline">
                  Terms of Service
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
