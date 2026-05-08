'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth, SignIn } from '@clerk/nextjs';
import { Suspense, useEffect } from 'react';
import { GraduationCap, Users, Briefcase, Sparkles, Loader2 } from 'lucide-react';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
        </div>
      }
    >
      <LoginPageInner />
    </Suspense>
  );
}

function LoginPageInner() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect_url') || '/profile';
  // After auth, route through onboarding — it auto-skips for completed profiles.
  const postAuthUrl = `/onboarding?redirect_url=${encodeURIComponent(redirectUrl)}`;

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace(postAuthUrl);
    }
  }, [isLoaded, isSignedIn, router, postAuthUrl]);

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left: brand panel — hidden on mobile, full half on desktop */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden text-white p-12 flex-col justify-between"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}
      >
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-white/90 hover:text-white">
            <GraduationCap className="w-5 h-5" />
            <span className="font-semibold">VIT Alumni Network</span>
          </Link>
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl font-semibold leading-tight mb-3 text-white">
            Reconnect with your alma mater.
          </h2>
          <p className="text-white/80 text-base leading-relaxed mb-10">
            The home for VITians — find classmates, request referrals,
            attend city meetups, and mentor the next batch.
          </p>

          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-3 text-white/90">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
              Find batchmates and seniors in your city
            </li>
            <li className="flex items-center gap-3 text-white/90">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
              Warm referrals — VITian to VITian
            </li>
            <li className="flex items-center gap-3 text-white/90">
              <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              Mentor juniors, or get matched with a senior
            </li>
          </ul>
        </div>

        <div className="text-xs text-white/50">
          © {new Date().getFullYear()} VIT Alumni Association
        </div>
      </div>

      {/* Right: sign-in panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 lg:py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-2 text-neutral-700">
              <GraduationCap className="w-5 h-5 text-primary-700" />
              <span className="font-semibold">VIT Alumni Network</span>
            </Link>
          </div>

          <div className="mb-7 text-center lg:text-left">
            <h1 className="text-2xl font-semibold text-neutral-900 mb-1.5">Welcome</h1>
            <p className="text-sm text-neutral-600">
              Sign in or create your account to continue.
            </p>
          </div>

          <SignIn
            routing="hash"
            signUpUrl="/login?mode=signup"
            fallbackRedirectUrl={postAuthUrl}
            appearance={{
              variables: {
                colorPrimary: '#0A2A5E',
                colorText: '#0F172A',
                colorTextSecondary: '#64748B',
                colorBackground: '#ffffff',
                colorInputBackground: '#ffffff',
                colorInputText: '#0F172A',
                fontFamily: 'inherit',
                borderRadius: '0.625rem',
              },
              elements: {
                rootBox: 'w-full',
                cardBox: 'shadow-none border-0 bg-transparent w-full',
                card: 'shadow-none border-0 bg-transparent p-0 w-full',
                header: 'hidden',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                main: 'gap-4',
                socialButtons: 'gap-2',
                socialButtonsBlockButton:
                  'border border-neutral-200 hover:bg-neutral-50 normal-case font-medium text-sm h-11 rounded-lg shadow-none',
                socialButtonsBlockButtonText: 'font-medium',
                dividerRow: 'my-2',
                dividerLine: 'bg-neutral-200',
                dividerText: 'text-neutral-400 text-[11px] uppercase tracking-widest',
                form: 'gap-3',
                formFieldRow: 'gap-1.5',
                formFieldLabel: 'text-sm font-medium text-neutral-700',
                formFieldInput:
                  'h-11 rounded-lg border border-neutral-300 focus:border-[#0A2A5E] focus:ring-1 focus:ring-[#0A2A5E] shadow-none',
                formButtonPrimary:
                  'h-11 rounded-lg font-semibold normal-case bg-[#0A2A5E] hover:bg-[#082149] text-white shadow-none w-full',
                formButtonPrimaryArrow: 'hidden',
                footer: 'hidden',
                footerAction: 'hidden',
                identityPreviewEditButton: 'text-[#0A2A5E]',
                formResendCodeLink: 'text-[#0A2A5E]',
              },
            }}
          />

          <div className="mt-6 text-center text-xs text-neutral-500">
            By continuing, you agree to our{' '}
            <a href="/terms" className="text-neutral-700 hover:text-neutral-900 underline">Terms</a>
            {' '}and{' '}
            <a href="/privacy" className="text-neutral-700 hover:text-neutral-900 underline">Privacy Policy</a>.
          </div>
        </div>
      </div>
    </div>
  );
}
